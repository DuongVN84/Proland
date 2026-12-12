import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PropertyImage } from "../../../components/property-image";
import {
  availableProperties,
  formatArea,
  formatPrice,
  getAvailablePropertyById,
  properties,
  propertyTypeLabel,
} from "../../../lib/properties";

export const dynamicParams = false;

type PropertyDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  const recordsToBuild =
    availableProperties.length > 0 ? availableProperties : properties;

  // Static export requires at least one param; non-public records render as 404.
  return recordsToBuild.length > 0
    ? recordsToBuild.map((property) => ({ id: property.id }))
    : [{ id: "__no-listings__" }];
}

export async function generateMetadata({
  params,
}: PropertyDetailsPageProps): Promise<Metadata> {
  const { id } = await params;
  const property = getAvailablePropertyById(id);

  if (!property) {
    return { title: "Không tìm thấy bất động sản | Proland" };
  }

  return {
    title: `${property.title} | Proland`,
    description: property.description || property.location.displayText,
  };
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  return (
    <div className="detail-item">
      <dt>{label}</dt>
      <dd>{typeof value === "number" ? value.toLocaleString("vi-VN") : value}</dd>
    </div>
  );
}

export default async function PropertyDetailsPage({
  params,
}: PropertyDetailsPageProps) {
  const { id } = await params;
  const property = getAvailablePropertyById(id);

  if (!property) {
    notFound();
  }

  const images =
    property.images.length > 0
      ? property.images
      : ["/properties/placeholder.svg"];

  return (
    <main className="detail-page">
      <div className="page-shell">
        <nav className="breadcrumbs" aria-label="Điều hướng">
          <Link href="/">Trang chủ</Link>
          <span aria-hidden="true">/</span>
          <Link href="/bat-dong-san/">Bất động sản</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{property.title}</span>
        </nav>

        <header className="detail-header">
          <div>
            <p className="section-kicker">
              {propertyTypeLabel(property.type)} · {property.location.displayText}
            </p>
            <h1>{property.title}</h1>
          </div>
          <p className="detail-header__price">{formatPrice(property)}</p>
        </header>

        <section className="detail-layout" aria-label="Thông tin bất động sản">
          <div className="detail-gallery">
            {images.map((image, index) => (
              <div
                className={`detail-gallery__image${index === 0 ? " detail-gallery__image--main" : ""}`}
                key={`${image}-${index}`}
              >
                <PropertyImage
                  src={image}
                  alt={`${property.title} - hình ${index + 1}`}
                  sizes={
                    index === 0
                      ? "(max-width: 800px) 100vw, 65vw"
                      : "(max-width: 800px) 50vw, 30vw"
                  }
                />
              </div>
            ))}
          </div>

          <aside className="detail-summary">
            <p className="detail-summary__label">TỔNG QUAN</p>
            <h2>Thông tin chính</h2>
            <dl className="detail-list">
              <DetailItem label="Diện tích đất" value={formatArea(property.areaM2)} />
              <DetailItem
                label="Loại bất động sản"
                value={propertyTypeLabel(property.type)}
              />
              <DetailItem
                label="Mặt tiền (m)"
                value={property.landDetails?.frontageM}
              />
              <DetailItem label="Chiều sâu (m)" value={property.landDetails?.depthM} />
              <DetailItem
                label="Mục đích sử dụng"
                value={property.landDetails?.useType}
              />
              <DetailItem
                label="Thời hạn sử dụng"
                value={property.landDetails?.useTerm}
              />
              <DetailItem
                label="Diện tích xây dựng"
                value={
                  property.buildingDetails?.constructionAreaM2 == null
                    ? undefined
                    : formatArea(property.buildingDetails.constructionAreaM2)
                }
              />
              <DetailItem
                label="Tổng diện tích sàn"
                value={
                  property.buildingDetails?.floorAreaM2 == null
                    ? undefined
                    : formatArea(property.buildingDetails.floorAreaM2)
                }
              />
              <DetailItem
                label="Số tầng"
                value={property.buildingDetails?.floors}
              />
              <DetailItem
                label="Phòng ngủ"
                value={property.buildingDetails?.bedrooms}
              />
              <DetailItem
                label="Phòng tắm"
                value={property.buildingDetails?.bathrooms}
              />
            </dl>

            <Link className="button button--primary detail-summary__contact" href="/#lien-he">
              Liên hệ tư vấn <span aria-hidden="true">↗</span>
            </Link>
          </aside>
        </section>

        {property.description ? (
          <section className="detail-copy">
            <h2>Mô tả</h2>
            <p>{property.description}</p>
          </section>
        ) : null}

        {property.features && property.features.length > 0 ? (
          <section className="detail-copy">
            <h2>Đặc điểm nổi bật</h2>
            <ul className="feature-list">
              {property.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {property.legalSummary ? (
          <section className="detail-copy detail-copy--legal">
            <h2>Thông tin pháp lý</h2>
            <p>{property.legalSummary}</p>
          </section>
        ) : null}

        <Link className="text-link detail-back" href="/bat-dong-san/">
          ← Quay lại danh sách
        </Link>
      </div>
    </main>
  );
}
