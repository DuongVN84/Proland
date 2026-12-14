"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

type ContactMethod =
  | "phone"
  | "zalo"
  | "messenger"
  | "whatsapp"
  | "viber";

type ContactMethodOption = {
  value: ContactMethod;
  label: string;
  fieldLabel: string;
  inputType: "tel" | "text";
  hint: string;
};

type PropertyOption = {
  id: string;
  title: string;
};

const contactMethods: ContactMethodOption[] = [
  {
    value: "phone",
    label: "Điện thoại",
    fieldLabel: "Số điện thoại",
    inputType: "tel",
    hint: "Nhập số điện thoại có thể nhận cuộc gọi.",
  },
  {
    value: "zalo",
    label: "Zalo",
    fieldLabel: "Tài khoản hoặc đường dẫn Zalo",
    inputType: "text",
    hint: "Nhập tài khoản hoặc đường dẫn Zalo bạn muốn dùng.",
  },
  {
    value: "messenger",
    label: "Facebook Messenger",
    fieldLabel: "Tài khoản hoặc đường dẫn Messenger",
    inputType: "text",
    hint: "Nhập tài khoản hoặc đường dẫn Messenger bạn muốn dùng.",
  },
  {
    value: "whatsapp",
    label: "WhatsApp",
    fieldLabel: "Số điện thoại hoặc tài khoản WhatsApp",
    inputType: "text",
    hint: "Nhập thông tin WhatsApp bạn muốn dùng để nhận phản hồi.",
  },
  {
    value: "viber",
    label: "Viber",
    fieldLabel: "Số điện thoại hoặc tài khoản Viber",
    inputType: "text",
    hint: "Nhập thông tin Viber bạn muốn dùng để nhận phản hồi.",
  },
];

type ConsultationFormProps = {
  properties: PropertyOption[];
};

type FormStatus = {
  kind: "error" | "notice" | "success";
  message: string;
};

type TurnstileApi = {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    },
  ): string;
  reset(widgetId?: string): void;
  remove(widgetId: string): void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const leadsApiUrl = process.env.NEXT_PUBLIC_LEADS_API_URL?.trim() ?? "";
const supabasePublishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? "";
const turnstileSiteKey =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";

function isAllowedApiUrl(value: string) {
  try {
    const url = new URL(value);
    return (
      url.pathname.endsWith("/functions/v1/submit-lead") &&
      ((url.protocol === "https:" && !url.username && !url.password) ||
        (url.protocol === "http:" &&
          (url.hostname === "localhost" || url.hostname === "127.0.0.1")))
    );
  } catch {
    return false;
  }
}

function messageForApiError(code: string | null) {
  switch (code) {
    case "invalid_input":
      return "Một số thông tin chưa đúng. Vui lòng kiểm tra lại biểu mẫu.";
    case "invalid_property":
      return "Bất động sản đã chọn không còn nhận tư vấn. Vui lòng chọn lại.";
    case "consent_required":
      return "Vui lòng xác nhận đồng ý để chúng tôi phản hồi yêu cầu.";
    case "challenge_required":
    case "challenge_failed":
      return "Xác minh chống spam chưa hoàn tất. Vui lòng thử lại.";
    case "rate_limited":
      return "Bạn đã gửi nhiều yêu cầu trong thời gian ngắn. Vui lòng đợi 15 phút rồi thử lại.";
    case "origin_not_allowed":
      return "Website này chưa được cho phép gửi yêu cầu. Vui lòng liên hệ quản trị viên.";
    default:
      return "Chưa gửi được yêu cầu do lỗi kết nối hoặc máy chủ. Vui lòng thử lại sau.";
  }
}

export function ConsultationForm({ properties }: ConsultationFormProps) {
  const [contactMethod, setContactMethod] = useState<ContactMethod>("phone");
  const [status, setStatus] = useState<FormStatus | null>(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const contactValueRef = useRef<HTMLInputElement>(null);
  const turnstileContainerRef = useRef<HTMLDivElement>(null);
  const turnstileWidgetRef = useRef<string | null>(null);
  const requestInFlightRef = useRef(false);
  const apiConfigured =
    Boolean(supabasePublishableKey && turnstileSiteKey) &&
    isAllowedApiUrl(leadsApiUrl);
  const selectedMethod =
    contactMethods.find((method) => method.value === contactMethod) ??
    contactMethods[0];

  function renderTurnstile() {
    if (
      !turnstileSiteKey ||
      !turnstileContainerRef.current ||
      !window.turnstile ||
      turnstileWidgetRef.current
    ) {
      return;
    }

    try {
      turnstileWidgetRef.current = window.turnstile.render(
        turnstileContainerRef.current,
        {
          sitekey: turnstileSiteKey,
          action: "submit_lead",
          callback: (token) => {
            setTurnstileToken(token);
            setStatus(null);
          },
          "expired-callback": () => setTurnstileToken(""),
          "error-callback": () => {
            setTurnstileToken("");
            setStatus({
              kind: "error",
              message:
                "Không tải được bước xác minh chống spam. Vui lòng tải lại trang.",
            });
          },
        },
      );
    } catch {
      setStatus({
        kind: "error",
        message:
          "Không tải được bước xác minh chống spam. Vui lòng tải lại trang.",
      });
    }
  }

  useEffect(
    () => () => {
      if (turnstileWidgetRef.current) {
        window.turnstile?.remove(turnstileWidgetRef.current);
      }
    },
    [],
  );

  function handleContactMethodChange(value: string) {
    const method = contactMethods.find((option) => option.value === value);
    if (method) {
      setContactMethod(method.value);
      contactValueRef.current?.setCustomValidity("");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    if (requestInFlightRef.current) {
      return;
    }

    const contactValue = contactValueRef.current?.value.trim() ?? "";
    let validationMessage = "";

    if (!contactValue) {
      validationMessage = "Vui lòng nhập thông tin để chúng tôi liên hệ.";
    } else if (contactMethod === "phone") {
      const digitCount = contactValue.replace(/\D/g, "").length;
      const allowedPhoneCharacters = /^\+?[\d\s().-]+$/.test(contactValue);

      if (!allowedPhoneCharacters || digitCount < 8 || digitCount > 15) {
        validationMessage =
          "Vui lòng kiểm tra số điện thoại (từ 8 đến 15 chữ số).";
      }
    }

    contactValueRef.current?.setCustomValidity(validationMessage);

    if (!form.reportValidity()) {
      setStatus({
        kind: "error",
        message: "Vui lòng kiểm tra các mục bắt buộc trước khi tiếp tục.",
      });
      return;
    }

    if (!apiConfigured) {
      setStatus({
        kind: "error",
        message:
          "Biểu mẫu chưa được cấu hình đầy đủ. Quản trị viên cần thiết lập URL Function, publishable key và Turnstile rồi build lại website.",
      });
      return;
    }

    if (!turnstileToken) {
      setStatus({
        kind: "error",
        message: "Vui lòng hoàn tất bước xác minh chống spam.",
      });
      return;
    }

    const formData = new FormData(form);
    const payload = {
      name: String(formData.get("name") ?? ""),
      contact_method: String(formData.get("contact_method") ?? ""),
      contact_value: String(formData.get("contact_value") ?? ""),
      property_id: String(formData.get("property_id") ?? "") || null,
      message: String(formData.get("message") ?? ""),
      consent: formData.get("consent") === "on",
      turnstile_token: turnstileToken,
    };

    requestInFlightRef.current = true;
    setIsSubmitting(true);
    setStatus({ kind: "notice", message: "Đang gửi yêu cầu tư vấn..." });

    try {
      const response = await fetch(leadsApiUrl, {
        method: "POST",
        headers: {
          apikey: supabasePublishableKey,
          "content-type": "application/json",
        },
        body: JSON.stringify(payload),
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(15_000),
      });

      let responseBody: unknown = null;
      try {
        responseBody = await response.json();
      } catch {
        responseBody = null;
      }

      if (
        !response.ok ||
        typeof responseBody !== "object" ||
        responseBody === null ||
        !("ok" in responseBody) ||
        responseBody.ok !== true
      ) {
        const errorCode =
          typeof responseBody === "object" &&
          responseBody !== null &&
          "error" in responseBody &&
          typeof responseBody.error === "string"
            ? responseBody.error
            : null;
        setStatus({ kind: "error", message: messageForApiError(errorCode) });
        setTurnstileToken("");
        if (turnstileWidgetRef.current) {
          window.turnstile?.reset(turnstileWidgetRef.current);
        }
        return;
      }

      form.reset();
      setContactMethod("phone");
      contactValueRef.current?.setCustomValidity("");
      setTurnstileToken("");
      if (turnstileWidgetRef.current) {
        window.turnstile?.reset(turnstileWidgetRef.current);
      }
      setStatus({
        kind: "success",
        message:
          "Yêu cầu đã được gửi. Chúng tôi sẽ liên hệ theo thông tin bạn cung cấp.",
      });
    } catch {
      setStatus({
        kind: "error",
        message:
          "Không kết nối được máy chủ. Yêu cầu chưa được xác nhận; vui lòng kiểm tra kết nối và thử lại sau.",
      });
      setTurnstileToken("");
      if (turnstileWidgetRef.current) {
        window.turnstile?.reset(turnstileWidgetRef.current);
      }
    } finally {
      requestInFlightRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <div className="consultation-panel">
      <p className="consultation-panel__eyebrow">GỬI YÊU CẦU TƯ VẤN</p>
      <h3>Để lại thông tin liên hệ</h3>
      <p className="consultation-panel__intro">
        Chỉ nhập thông tin cần thiết; không nhập giấy tờ, mật khẩu hay thông tin
        ngân hàng. Bước xác minh chống spam do{" "}
        <a
          href="https://www.cloudflare.com/privacypolicy/"
          rel="noopener noreferrer"
          target="_blank"
        >
          Cloudflare
        </a>{" "}
        xử lý.
      </p>

      <form
        className="consultation-form"
        method="post"
        onSubmit={(event) => void handleSubmit(event)}
        onChange={() => setStatus(null)}
        onInvalidCapture={() =>
          setStatus({
            kind: "error",
            message: "Vui lòng kiểm tra các mục bắt buộc trước khi tiếp tục.",
          })
        }
      >
        <div className="consultation-form__field">
          <label htmlFor="consultation-name">Tên (không bắt buộc)</label>
          <input
            autoComplete="name"
            id="consultation-name"
            maxLength={80}
            name="name"
            type="text"
          />
        </div>

        <div className="consultation-form__field">
          <label htmlFor="consultation-method">Kênh muốn được liên hệ</label>
          <select
            id="consultation-method"
            onChange={(event) =>
              handleContactMethodChange(event.currentTarget.value)
            }
            name="contact_method"
            required
            value={contactMethod}
          >
            {contactMethods.map((method) => (
              <option key={method.value} value={method.value}>
                {method.label}
              </option>
            ))}
          </select>
        </div>

        <div className="consultation-form__field">
          <label htmlFor="consultation-contact-value">
            {selectedMethod.fieldLabel}
          </label>
          <input
            autoComplete={contactMethod === "phone" ? "tel" : "off"}
            id="consultation-contact-value"
            maxLength={120}
            name="contact_value"
            onInput={() => contactValueRef.current?.setCustomValidity("")}
            ref={contactValueRef}
            required
            type={selectedMethod.inputType}
            aria-describedby="consultation-contact-hint"
          />
          <p className="consultation-form__hint" id="consultation-contact-hint">
            {selectedMethod.hint}
          </p>
        </div>

        <div className="consultation-form__field">
          <label htmlFor="consultation-property">
            Bất động sản quan tâm (không bắt buộc)
          </label>
          <select
            id="consultation-property"
            defaultValue=""
            name="property_id"
          >
            <option value="">Chưa chọn</option>
            {properties.map((property) => (
              <option key={property.id} value={property.id}>
                {property.title}
              </option>
            ))}
          </select>
        </div>

        <div className="consultation-form__field">
          <label htmlFor="consultation-message">
            Nội dung cần tư vấn (không bắt buộc)
          </label>
          <textarea
            id="consultation-message"
            maxLength={500}
            name="message"
            rows={4}
          />
          <p className="consultation-form__hint">Tối đa 500 ký tự.</p>
        </div>

        <label className="consultation-form__consent">
          <input name="consent" required type="checkbox" />
          <span>
            Tôi đồng ý để Proland sử dụng thông tin đã nhập nhằm phản hồi yêu
            cầu tư vấn.
          </span>
        </label>

        {turnstileSiteKey ? (
          <>
            <div
              aria-label="Xác minh chống spam"
              className="consultation-form__challenge"
              ref={turnstileContainerRef}
            />
            <Script
              onError={() =>
                setStatus({
                  kind: "error",
                  message:
                    "Không tải được bước xác minh chống spam. Vui lòng tải lại trang.",
                })
              }
              onReady={renderTurnstile}
              src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
              strategy="afterInteractive"
            />
          </>
        ) : null}

        {!apiConfigured ? (
          <p className="consultation-form__hint">
            Biểu mẫu đang tạm khóa vì chưa cấu hình API, publishable key và
            Turnstile.
          </p>
        ) : null}

        <button
          className="button button--primary consultation-form__submit"
          disabled={!apiConfigured || isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Đang gửi..." : "Gửi yêu cầu tư vấn"}
        </button>

        <p
          aria-atomic="true"
          aria-live="polite"
          className={`consultation-form__status${status ? ` consultation-form__status--${status.kind}` : ""}`}
          role={status?.kind === "error" ? "alert" : "status"}
        >
          {status?.message ?? ""}
        </p>
      </form>
    </div>
  );
}
