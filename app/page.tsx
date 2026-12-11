import Image from "next/image";
import contact from "../data/contact.json";
import { availableProperties, type Property } from "../lib/properties";

function formatPrice(property: Property) {
  if (property.price === null) {
    return "Liên hệ";
  }

  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: property.currency,
    maximumFractionDigits: 0,
  }).format(property.price);
}

function propertyTypeLabel(type: Property["type"]) {
  return type === "land" ? "Đất" : "Nhà";
}

function PropertyCard({ property }: { property: Property }) {
  const image = property.images[0];

  return (
    <article className="property-card">
      <div className="property-card__image">
        {image ? (
          <Image
            src={image}
            alt={property.title}
            fill
            sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw"
          />
        ) : (
          <div className="property-card__image-empty" aria-label="Chưa có ảnh">
            Ảnh đang được cập nhật
          </div>
        )}
        <span className="property-card__type">
          {propertyTypeLabel(property.type)}
        </span>
      </div>
      <div className="property-card__body">
        <p className="property-card__location">{property.location.displayText}</p>
        <h3>{property.title}</h3>
        <div className="property-card__details">
          <span>{property.areaM2.toLocaleString("vi-VN")} m²</span>
          <strong>{formatPrice(property)}</strong>
        </div>
      </div>
    </article>
  );
}

function ContactLinks() {
  const links = [
    contact.phone
      ? {
          label: "Gọi điện",
          href: `tel:${contact.phone.replace(/[^\d+]/g, "")}`,
          isPhone: true,
        }
      : null,
    contact.zaloUrl
      ? { label: "Zalo", href: contact.zaloUrl, isPhone: false }
      : null,
    contact.messengerUrl
      ? { label: "Messenger", href: contact.messengerUrl, isPhone: false }
      : null,
    contact.whatsappUrl
      ? { label: "WhatsApp", href: contact.whatsappUrl, isPhone: false }
      : null,
    contact.viberUrl
      ? { label: "Viber", href: contact.viberUrl, isPhone: false }
      : null,
  ].filter((link) => link !== null);

  if (links.length === 0) {
    return (
      <p className="contact-note">
        Thông tin liên hệ đang được cập nhật. Vui lòng quay lại sau.
      </p>
    );
  }

  return (
    <div className="contact-links">
      {links.map((link) => (
        <a
          className="button button--light"
          href={link.href}
          key={link.label}
          {...(!link.isPhone
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
        >
          {link.label}
          <span aria-hidden="true">↗</span>
        </a>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <header className="site-header">
        <a className="brand" href="#trang-chu" aria-label="Proland - Trang chủ">
          <span className="brand__mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>proland</span>
        </a>
        <nav className="main-nav" aria-label="Điều hướng chính">
          <a href="#bat-dong-san">Bất động sản</a>
          <a href="#ve-chung-toi">Giới thiệu</a>
          <a className="nav-contact" href="#lien-he">
            Liên hệ <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </header>

      <main>
        <section className="hero" id="trang-chu">
          <div className="hero__content">
            <p className="eyebrow">
              <span className="eyebrow__dot" />
              Thông tin rõ ràng, lựa chọn an tâm
            </p>
            <h1>
              Tìm nơi chốn
              <br />
              <span>bạn muốn gọi là nhà.</span>
            </h1>
            <p className="hero__description">
              Khám phá thông tin nhà đất được trình bày rõ ràng, để bạn tự tin
              hơn trong mỗi quyết định.
            </p>
            <div className="hero__actions">
              <a className="button button--primary" href="#bat-dong-san">
                Khám phá bất động sản <span aria-hidden="true">↓</span>
              </a>
              <a className="text-link" href="#lien-he">
                Trao đổi với chúng tôi <span aria-hidden="true">↗</span>
              </a>
            </div>
            <div className="hero__trust">
              <span className="hero__trust-icon" aria-hidden="true">✓</span>
              <span>Thông tin được trình bày rõ ràng</span>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-art__sun" />
            <div className="hero-art__hill hero-art__hill--back" />
            <div className="hero-art__hill hero-art__hill--front" />
            <div className="hero-art__house">
              <div className="hero-art__roof" />
              <div className="hero-art__building">
                <span className="hero-art__window hero-art__window--one" />
                <span className="hero-art__window hero-art__window--two" />
                <span className="hero-art__door" />
              </div>
            </div>
            <div className="hero-art__caption">
              <span className="hero-art__caption-dot" />
              Bắt đầu từ nhu cầu của bạn
            </div>
          </div>
          <div className="hero__index" aria-hidden="true">01 / 01</div>
        </section>

        <section className="intro section-wrap" id="ve-chung-toi">
          <p className="section-kicker">PROLAND, ĐỒNG HÀNH CÙNG BẠN</p>
          <div className="intro__content">
            <h2>
              Mỗi lựa chọn
              <br />
              <span>xứng đáng được cân nhắc kỹ.</span>
            </h2>
            <p>
              Chúng tôi hướng đến cách giới thiệu bất động sản minh bạch, dễ
              hiểu và tôn trọng quyết định của bạn. Hãy xem thông tin từng tin
              đăng và liên hệ để được trao đổi thêm.
            </p>
          </div>
        </section>

        <section className="listings" id="bat-dong-san">
          <div className="section-wrap">
            <div className="section-heading">
              <div>
                <p className="section-kicker">DANH SÁCH ĐANG MỞ BÁN</p>
                <h2>Bất động sản nổi bật</h2>
              </div>
              <span className="listing-count">
                {availableProperties.length.toString().padStart(2, "0")} tin
              </span>
            </div>
            {availableProperties.length > 0 ? (
              <div className="property-grid">
                {availableProperties.slice(0, 3).map((property) => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-state__icon" aria-hidden="true">⌂</span>
                <div>
                  <h3>Danh sách đang được cập nhật</h3>
                  <p>
                    Hiện chưa có bất động sản nào được duyệt để hiển thị. Mời
                    bạn quay lại sau.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="contact-section" id="lien-he">
          <div className="contact-section__inner">
            <div>
              <p className="section-kicker section-kicker--light">
                BẠN ĐANG TÌM KIẾM?
              </p>
              <h2>
                Hãy cùng bắt đầu
                <br />
                một cuộc trò chuyện.
              </h2>
              <p className="contact-section__description">
                Chọn kênh thuận tiện để trao đổi về nhu cầu của bạn.
              </p>
            </div>
            <ContactLinks />
          </div>
          <div className="contact-section__decoration" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand brand--footer" href="#trang-chu">
          <span className="brand__mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>proland</span>
        </a>
        <p>Thông tin bất động sản được cập nhật theo từng tin đăng.</p>
        <a className="back-to-top" href="#trang-chu">
          Lên đầu trang <span aria-hidden="true">↑</span>
        </a>
      </footer>
    </>
  );
}
