import assert from "node:assert/strict";
import { after, beforeEach, test } from "node:test";

const environment = new Map([
  ["ALLOWED_ORIGINS", "http://localhost:3000"],
  ["ALLOWED_PROPERTY_IDS", "sample-house-01"],
  ["SUPABASE_URL", "https://example-project.supabase.co"],
  ["SUPABASE_SERVICE_ROLE_KEY", "unit-test-only-service-key"],
  ["TURNSTILE_SECRET_KEY", "unit-test-only-turnstile-secret"],
  ["LEADS_RATE_LIMIT_HMAC_SECRET", "unit-test-only-rate-limit-secret-32-bytes"],
]);
let handler;
let calls;
let turnstileResult;
let rateLimitResult;
let insertResponse;
const originalFetch = globalThis.fetch;
const originalConsoleError = console.error;

globalThis.Deno = {
  env: { get: (name) => environment.get(name) },
  serve: (registeredHandler) => {
    handler = registeredHandler;
  },
};

await import("./index.ts?test");

beforeEach(() => {
  calls = [];
  console.error = () => {};
  turnstileResult = {
    success: true,
    hostname: "localhost",
    action: "submit_lead",
  };
  rateLimitResult = true;
  insertResponse = new Response(null, { status: 201 });
  globalThis.fetch = async (input, init = {}) => {
    const url = String(input);
    calls.push({ url, init });
    if (url.endsWith("/siteverify")) {
      return Response.json(turnstileResult);
    }
    if (url.endsWith("/rpc/consume_lead_rate_limit")) {
      return Response.json(rateLimitResult);
    }
    if (url.endsWith("/rest/v1/leads")) {
      return insertResponse;
    }
    throw new Error("Unexpected test URL");
  };
});

after(() => {
  globalThis.fetch = originalFetch;
  console.error = originalConsoleError;
  delete globalThis.Deno;
});

function validPayload(overrides = {}) {
  return {
    name: "  Người thử  ",
    contact_method: "phone",
    contact_value: "  0901234567  ",
    property_id: "sample-house-01",
    message: "  Xin tư vấn  ",
    consent: true,
    turnstile_token: "unit-test-token",
    ...overrides,
  };
}

function makeRequest(payload, options = {}) {
  const headers = new Headers({
    origin: "http://localhost:3000",
    apikey: "unit-test-publishable-key",
    "content-type": "application/json",
    "x-forwarded-for": "192.0.2.10",
    ...options.headers,
  });
  const init = {
    method: options.method ?? "POST",
    headers,
  };
  if (init.method !== "GET" && init.method !== "HEAD") {
    init.body = options.body ?? JSON.stringify(payload);
  }
  return new Request("https://function.example/functions/v1/submit-lead", init);
}

async function responseJson(response) {
  return response.json();
}

test("allows preflight only for configured browser origins", async () => {
  const response = await handler(
    new Request("https://function.example/functions/v1/submit-lead", {
      method: "OPTIONS",
      headers: { origin: "http://localhost:3000" },
    }),
  );

  assert.equal(response.status, 204);
  assert.equal(
    response.headers.get("access-control-allow-origin"),
    "http://localhost:3000",
  );
  assert.equal(calls.length, 0);
});

test("rejects unknown fields and does not call external services", async () => {
  const response = await handler(
    makeRequest(validPayload({ status: "closed" })),
  );

  assert.equal(response.status, 400);
  assert.deepEqual(await responseJson(response), { error: "invalid_input" });
  assert.equal(calls.length, 0);
});

test("rejects unapproved property IDs and missing consent", async () => {
  const invalidProperty = await handler(
    makeRequest(validPayload({ property_id: "not-approved" })),
  );
  assert.equal(invalidProperty.status, 400);
  assert.deepEqual(await responseJson(invalidProperty), {
    error: "invalid_property",
  });

  const noConsent = await handler(
    makeRequest(validPayload({ consent: false })),
  );
  assert.equal(noConsent.status, 400);
  assert.deepEqual(await responseJson(noConsent), {
    error: "consent_required",
  });
  assert.equal(calls.length, 0);
});

test("limits the raw request body size", async () => {
  const oversized = JSON.stringify({ unexpected: "x".repeat(9_000) });
  const response = await handler(
    makeRequest(null, { body: oversized }),
  );

  assert.equal(response.status, 413);
  assert.deepEqual(await responseJson(response), {
    error: "payload_too_large",
  });
  assert.equal(calls.length, 0);
});

test("rejects failed Turnstile verification before database access", async () => {
  turnstileResult = { success: false, hostname: "localhost" };
  const response = await handler(makeRequest(validPayload()));

  assert.equal(response.status, 400);
  assert.deepEqual(await responseJson(response), {
    error: "challenge_failed",
  });
  assert.equal(calls.some(({ url }) => url.includes("/rest/v1/")), false);
});

test("enforces the database-backed rate limit before inserting", async () => {
  rateLimitResult = false;
  const response = await handler(makeRequest(validPayload()));

  assert.equal(response.status, 429);
  assert.equal(response.headers.get("retry-after"), "900");
  assert.deepEqual(await responseJson(response), { error: "rate_limited" });
  assert.equal(calls.some(({ url }) => url.endsWith("/rest/v1/leads")), false);
});

test("inserts only normalized allowed fields and never returns secrets", async () => {
  const response = await handler(makeRequest(validPayload()));

  assert.equal(response.status, 201);
  const result = await responseJson(response);
  assert.deepEqual(result, { ok: true });

  const insertCall = calls.find(({ url }) => url.endsWith("/rest/v1/leads"));
  assert.ok(insertCall);
  assert.deepEqual(JSON.parse(insertCall.init.body), {
    name: "Người thử",
    contact_method: "phone",
    contact_value: "0901234567",
    property_id: "sample-house-01",
    message: "Xin tư vấn",
    consent: true,
  });
  assert.equal(insertCall.init.headers.authorization, "Bearer unit-test-only-service-key");
  assert.equal(insertCall.init.headers.prefer, "return=minimal");
  assert.equal(JSON.stringify(result).includes("unit-test-only-service-key"), false);
});

test("returns a generic error if the database rejects an insert", async () => {
  insertResponse = new Response("private database detail", { status: 500 });
  const response = await handler(makeRequest(validPayload()));
  const body = await response.text();

  assert.equal(response.status, 503);
  assert.equal(body.includes("private database detail"), false);
  assert.equal(body.includes("0901234567"), false);
});

test("rejects unapproved origins and methods", async () => {
  const rejectedOrigin = await handler(
    makeRequest(validPayload(), {
      headers: { origin: "https://unapproved.example" },
    }),
  );
  assert.equal(rejectedOrigin.status, 403);

  const rejectedMethod = await handler(
    makeRequest(null, { method: "GET" }),
  );
  assert.equal(rejectedMethod.status, 405);
  assert.equal(calls.length, 0);
});
