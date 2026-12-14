type ContactMethod = "phone" | "zalo" | "messenger" | "whatsapp" | "viber";

type ValidLead = {
  name: string | null;
  contact_method: ContactMethod;
  contact_value: string;
  property_id: string | null;
  message: string | null;
  consent: true;
  turnstile_token: string;
};

type EdgeRuntime = {
  env: {
    get(name: string): string | undefined;
  };
  serve(handler: (request: Request) => Promise<Response>): void;
};

type FunctionConfig = {
  allowedOrigins: Set<string>;
  allowedPropertyIds: Set<string>;
  supabaseUrl: string;
  serviceRoleKey: string;
  turnstileSecret: string;
  rateLimitSecret: string;
};

type ValidationResult =
  | { valid: true; lead: ValidLead }
  | { valid: false; error: string };

const runtime = (globalThis as typeof globalThis & { Deno?: EdgeRuntime }).Deno;
const contactMethods = new Set<ContactMethod>([
  "phone",
  "zalo",
  "messenger",
  "whatsapp",
  "viber",
]);
const maximumBodyBytes = 8 * 1024;

if (!runtime) {
  throw new Error("This module must run in the Supabase Edge Runtime.");
}

const edgeRuntime = runtime;

function getConfig(): FunctionConfig | null {
  const env = edgeRuntime.env;
  const rawOrigins = env.get("ALLOWED_ORIGINS")?.trim();
  const supabaseUrl = env.get("SUPABASE_URL")?.trim();
  const serviceRoleKey = env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim();
  const turnstileSecret = env.get("TURNSTILE_SECRET_KEY")?.trim();
  const rateLimitSecret = env.get("LEADS_RATE_LIMIT_HMAC_SECRET")?.trim();

  if (
    !rawOrigins ||
    !supabaseUrl ||
    !serviceRoleKey ||
    !turnstileSecret ||
    !rateLimitSecret ||
    new TextEncoder().encode(rateLimitSecret).length < 32
  ) {
    return null;
  }

  const allowedOrigins = new Set<string>();
  for (const candidate of rawOrigins.split(",")) {
    const origin = candidate.trim();
    try {
      const parsed = new URL(origin);
      const isLocalHttp =
        parsed.protocol === "http:" &&
        (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1");

      if (
        parsed.origin !== origin ||
        (parsed.protocol !== "https:" && !isLocalHttp)
      ) {
        return null;
      }

      allowedOrigins.add(origin);
    } catch {
      return null;
    }
  }

  let parsedSupabaseUrl: URL;
  try {
    parsedSupabaseUrl = new URL(supabaseUrl);
  } catch {
    return null;
  }

  if (
    parsedSupabaseUrl.protocol !== "https:" &&
    parsedSupabaseUrl.hostname !== "127.0.0.1" &&
    parsedSupabaseUrl.hostname !== "localhost" &&
    parsedSupabaseUrl.hostname !== "kong"
  ) {
    return null;
  }

  const allowedPropertyIds = new Set(
    (env.get("ALLOWED_PROPERTY_IDS") ?? "")
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean),
  );

  if (
    [...allowedPropertyIds].some(
      (id) => !/^[a-z0-9][a-z0-9_-]{0,99}$/.test(id),
    )
  ) {
    return null;
  }

  return {
    allowedOrigins,
    allowedPropertyIds,
    supabaseUrl: parsedSupabaseUrl.origin,
    serviceRoleKey,
    turnstileSecret,
    rateLimitSecret,
  };
}

function corsHeaders(origin: string): Headers {
  return new Headers({
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "apikey, authorization, content-type",
    "access-control-max-age": "86400",
    vary: "Origin",
  });
}

function jsonResponse(
  status: number,
  body: Record<string, unknown>,
  headers = new Headers(),
): Response {
  headers.set("cache-control", "no-store");
  headers.set("content-type", "application/json; charset=utf-8");
  return new Response(JSON.stringify(body), { status, headers });
}

function invalid(error: string): ValidationResult {
  return { valid: false, error };
}

function normalizedOptionalText(
  value: unknown,
  maximumLength: number,
): string | null | false {
  if (value === undefined || value === null || value === "") {
    return null;
  }
  if (typeof value !== "string") {
    return false;
  }

  const normalized = value.trim();
  if (
    normalized.length === 0 ||
    [...normalized].length > maximumLength ||
    /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(normalized)
  ) {
    return false;
  }
  return normalized;
}

function validatePayload(
  payload: unknown,
  allowedPropertyIds: Set<string>,
): ValidationResult {
  if (
    typeof payload !== "object" ||
    payload === null ||
    Array.isArray(payload)
  ) {
    return invalid("invalid_input");
  }

  const record = payload as Record<string, unknown>;
  const allowedFields = new Set([
    "name",
    "contact_method",
    "contact_value",
    "property_id",
    "message",
    "consent",
    "turnstile_token",
  ]);
  if (Object.keys(record).some((key) => !allowedFields.has(key))) {
    return invalid("invalid_input");
  }

  if (
    typeof record.contact_method !== "string" ||
    !contactMethods.has(record.contact_method as ContactMethod)
  ) {
    return invalid("invalid_input");
  }

  if (typeof record.contact_value !== "string") {
    return invalid("invalid_input");
  }
  const contactValue = record.contact_value.trim();
  if (
    [...contactValue].length === 0 ||
    [...contactValue].length > 120 ||
    /[\u0000-\u001f\u007f]/.test(contactValue)
  ) {
    return invalid("invalid_input");
  }
  if (record.contact_method === "phone") {
    const digits = contactValue.replace(/\D/g, "").length;
    if (!/^\+?[\d\s().-]+$/.test(contactValue) || digits < 8 || digits > 15) {
      return invalid("invalid_input");
    }
  }

  const name = normalizedOptionalText(record.name, 80);
  const propertyId = normalizedOptionalText(record.property_id, 100);
  const message = normalizedOptionalText(record.message, 500);
  if (name === false || propertyId === false || message === false) {
    return invalid("invalid_input");
  }
  if (
    propertyId !== null &&
    (!/^[a-z0-9][a-z0-9_-]{0,99}$/.test(propertyId) ||
      !allowedPropertyIds.has(propertyId))
  ) {
    return invalid("invalid_property");
  }

  if (record.consent !== true) {
    return invalid("consent_required");
  }
  if (
    typeof record.turnstile_token !== "string" ||
    record.turnstile_token.trim().length === 0 ||
    record.turnstile_token.length > 2048
  ) {
    return invalid("challenge_required");
  }

  return {
    valid: true,
    lead: {
      name,
      contact_method: record.contact_method as ContactMethod,
      contact_value: contactValue,
      property_id: propertyId,
      message,
      consent: true,
      turnstile_token: record.turnstile_token,
    },
  };
}

async function readJsonBody(request: Request): Promise<unknown> {
  const contentType = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/json") {
    throw new Error("unsupported_media_type");
  }

  const contentEncoding = request.headers.get("content-encoding");
  if (contentEncoding && contentEncoding.toLowerCase() !== "identity") {
    throw new Error("unsupported_media_type");
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    const length = Number(contentLength);
    if (!Number.isSafeInteger(length) || length < 0) {
      throw new Error("invalid_content_length");
    }
    if (length > maximumBodyBytes) {
      throw new Error("payload_too_large");
    }
  }

  if (!request.body) {
    throw new Error("invalid_json");
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    totalBytes += value.byteLength;
    if (totalBytes > maximumBodyBytes) {
      await reader.cancel();
      throw new Error("payload_too_large");
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new Error("invalid_json");
  }
}

function clientIpFromRequest(request: Request): string | null {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip = forwardedFor
    ?.split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .at(-1);

  if (!ip || ip.length > 64) {
    return null;
  }

  if (
    /^(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/.test(
      ip,
    )
  ) {
    return ip;
  }

  if (/^[\da-f:.]+$/i.test(ip) && ip.includes(":")) {
    try {
      return new URL(`http://[${ip}]/`).hostname ? ip : null;
    } catch {
      return null;
    }
  }

  return null;
}

async function hmacIp(ip: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(ip),
  );
  const hex = [...new Uint8Array(signature)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  return `\\x${hex}`;
}

async function verifyTurnstile(
  token: string,
  secret: string,
  expectedHostname: string,
): Promise<boolean> {
  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(5_000),
    },
  );
  if (!response.ok) {
    return false;
  }

  const result: unknown = await response.json();
  if (typeof result !== "object" || result === null || Array.isArray(result)) {
    return false;
  }
  const verification = result as Record<string, unknown>;
  return (
    verification.success === true &&
    verification.hostname === expectedHostname &&
    verification.action === "submit_lead"
  );
}

async function consumeRateLimit(
  config: FunctionConfig,
  ip: string,
): Promise<boolean> {
  const ipHash = await hmacIp(ip, config.rateLimitSecret);
  const response = await fetch(
    `${config.supabaseUrl}/rest/v1/rpc/consume_lead_rate_limit`,
    {
      method: "POST",
      headers: {
        apikey: config.serviceRoleKey,
        authorization: `Bearer ${config.serviceRoleKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ p_ip_hash: ipHash }),
      signal: AbortSignal.timeout(5_000),
    },
  );
  if (!response.ok) {
    throw new Error("rate_limit_unavailable");
  }

  return (await response.json()) === true;
}

async function insertLead(
  config: FunctionConfig,
  lead: Omit<ValidLead, "turnstile_token">,
): Promise<boolean> {
  const response = await fetch(`${config.supabaseUrl}/rest/v1/leads`, {
    method: "POST",
    headers: {
      apikey: config.serviceRoleKey,
      authorization: `Bearer ${config.serviceRoleKey}`,
      "content-type": "application/json",
      prefer: "return=minimal",
    },
    body: JSON.stringify(lead),
    signal: AbortSignal.timeout(10_000),
  });
  return response.ok;
}

async function handleRequest(request: Request): Promise<Response> {
  const config = getConfig();
  if (!config) {
    return jsonResponse(503, { error: "service_unavailable" });
  }

  const origin = request.headers.get("origin");
  if (!origin || !config.allowedOrigins.has(origin)) {
    return jsonResponse(403, { error: "origin_not_allowed" });
  }
  const headers = corsHeaders(origin);

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }
  if (request.method !== "POST") {
    headers.set("allow", "POST, OPTIONS");
    return jsonResponse(405, { error: "method_not_allowed" }, headers);
  }

  let payload: unknown;
  try {
    payload = await readJsonBody(request);
  } catch (error) {
    const code = error instanceof Error ? error.message : "invalid_json";
    const status =
      code === "payload_too_large"
        ? 413
        : code === "unsupported_media_type"
          ? 415
          : 400;
    return jsonResponse(status, { error: code }, headers);
  }

  const validation = validatePayload(payload, config.allowedPropertyIds);
  if (!validation.valid) {
    return jsonResponse(400, { error: validation.error }, headers);
  }

  let turnstileValid = false;
  try {
    turnstileValid = await verifyTurnstile(
      validation.lead.turnstile_token,
      config.turnstileSecret,
      new URL(origin).hostname,
    );
  } catch {
    console.error("turnstile_verification_unavailable");
    return jsonResponse(503, { error: "service_unavailable" }, headers);
  }
  if (!turnstileValid) {
    return jsonResponse(400, { error: "challenge_failed" }, headers);
  }

  const clientIp = clientIpFromRequest(request);
  if (!clientIp) {
    console.error("trusted_client_ip_missing");
    return jsonResponse(503, { error: "service_unavailable" }, headers);
  }

  let withinRateLimit: boolean;
  try {
    withinRateLimit = await consumeRateLimit(config, clientIp);
  } catch {
    console.error("lead_rate_limit_unavailable");
    return jsonResponse(503, { error: "service_unavailable" }, headers);
  }
  if (!withinRateLimit) {
    headers.set("retry-after", "900");
    return jsonResponse(429, { error: "rate_limited" }, headers);
  }

  const lead: Omit<ValidLead, "turnstile_token"> = {
    name: validation.lead.name,
    contact_method: validation.lead.contact_method,
    contact_value: validation.lead.contact_value,
    property_id: validation.lead.property_id,
    message: validation.lead.message,
    consent: validation.lead.consent,
  };
  try {
    const inserted = await insertLead(config, lead);
    if (!inserted) {
      console.error("lead_insert_failed");
      return jsonResponse(503, { error: "service_unavailable" }, headers);
    }
  } catch {
    console.error("lead_insert_unavailable");
    return jsonResponse(503, { error: "service_unavailable" }, headers);
  }

  return jsonResponse(201, { ok: true }, headers);
}

edgeRuntime.serve(async (request) => {
  try {
    return await handleRequest(request);
  } catch {
    console.error("submit_lead_unexpected_error");
    return jsonResponse(500, { error: "internal_error" });
  }
});
