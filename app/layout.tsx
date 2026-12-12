import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quản trị Mầm Non Việt Ý",
  robots: { index: false, follow: false },
};

// Layout gốc chỉ phục vụ /admin. Trang chủ vẫn là public/index.html.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
