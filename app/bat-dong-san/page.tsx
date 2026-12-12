import type { Metadata } from "next";
import Link from "next/link";
import { PropertyCard } from "../../components/property-card";
import { availableProperties } from "../../lib/properties";

export const metadata: Metadata = {
  title: "Danh sách bất động sản | Proland",
  description: "Xem danh sách nhà và đất đang được giới thiệu bởi Proland.",
};

export default function PropertyListingPage() {
  return (
    <main className="listing-page">
      <div className="page-shell">
        <nav className="breadcrumbs" aria-label="Điều hướng">
          <Link href="/">Trang chủ</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Bất động sản</span>
        </nav>

        <header className="listing-page__header">
          <p className="section-kicker">NHÀ VÀ ĐẤT ĐANG ĐƯỢC GIỚI THIỆU</p>
          <h1>Danh sách bất động sản</h1>
          <p>
            Thông tin được đọc trực tiếp từ tệp dữ liệu của website và cập nhật
            sau mỗi lần phát hành.
          </p>
        </header>

        <div className="listing-page__count">
          {availableProperties.length} bất động sản đang hiển thị
        </div>

        {availableProperties.length > 0 ? (
          <div className="property-grid">
            {availableProperties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-state__icon" aria-hidden="true">
              ⌂
            </span>
            <div>
              <h2>Chưa có tin được duyệt để hiển thị</h2>
              <p>
                Các tin nháp và tin không còn nhận khách được ẩn khỏi danh sách.
                Vui lòng quay lại sau.
              </p>
            </div>
          </div>
        )}

        <Link className="text-link listing-page__back" href="/">
          ← Trở về trang chủ
        </Link>
      </div>
    </main>
  );
}
