import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Proland | Nhà đất phù hợp với bạn",
  description:
    "Khám phá thông tin nhà đất được trình bày rõ ràng. Liên hệ để nhận tư vấn.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
