"use client";

import { useRef, useState } from "react";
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
  kind: "error" | "notice";
  message: string;
};

export function ConsultationForm({ properties }: ConsultationFormProps) {
  const [contactMethod, setContactMethod] = useState<ContactMethod>("phone");
  const [status, setStatus] = useState<FormStatus | null>(null);
  const contactValueRef = useRef<HTMLInputElement>(null);
  const selectedMethod =
    contactMethods.find((method) => method.value === contactMethod) ??
    contactMethods[0];

  function handleContactMethodChange(value: string) {
    const method = contactMethods.find((option) => option.value === value);
    if (method) {
      setContactMethod(method.value);
      contactValueRef.current?.setCustomValidity("");
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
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

    setStatus({
      kind: "notice",
      message:
        "Thông tin hợp lệ, nhưng chưa được gửi hoặc lưu. Biểu mẫu sẽ được kết nối với backend ở bước tiếp theo.",
    });
  }

  return (
    <div className="consultation-panel">
      <p className="consultation-panel__eyebrow">GỬI YÊU CẦU TƯ VẤN</p>
      <h3>Để lại thông tin liên hệ</h3>
      <p className="consultation-panel__intro">
        Đây là giao diện thử nghiệm. Biểu mẫu hiện chưa gửi hoặc lưu thông tin.
        Chỉ nhập thông tin cần thiết; không nhập giấy tờ, mật khẩu hay thông tin
        ngân hàng.
      </p>

      <form
        className="consultation-form"
        method="post"
        onChange={() => setStatus(null)}
        onInvalidCapture={() =>
          setStatus({
            kind: "error",
            message: "Vui lòng kiểm tra các mục bắt buộc trước khi tiếp tục.",
          })
        }
        onSubmit={handleSubmit}
      >
        <div className="consultation-form__field">
          <label htmlFor="consultation-name">Tên (không bắt buộc)</label>
          <input
            autoComplete="name"
            id="consultation-name"
            maxLength={80}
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
          <select id="consultation-property" defaultValue="">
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
            rows={4}
          />
          <p className="consultation-form__hint">Tối đa 500 ký tự.</p>
        </div>

        <label className="consultation-form__consent">
          <input required type="checkbox" />
          <span>
            Tôi đồng ý để Proland sử dụng thông tin đã nhập nhằm phản hồi yêu
            cầu tư vấn. Phiên bản này chưa gửi hoặc lưu thông tin.
          </span>
        </label>

        <button
          className="button button--primary consultation-form__submit"
          type="submit"
        >
          Kiểm tra thông tin (chưa gửi)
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
