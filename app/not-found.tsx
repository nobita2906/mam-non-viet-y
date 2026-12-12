import type { Metadata } from "next";
import "./not-found.css";

export const metadata: Metadata = {
  title: "Không tìm thấy trang | Mầm Non Việt Ý",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="nf-wrap">
      <div className="nf-card">
        <div className="nf-logo" aria-hidden="true">🏫</div>
        <p className="nf-brand">Mầm Non Việt Ý</p>
        <h1>Trang này không có ở đây</h1>
        <p className="nf-text">
          Có thể đường dẫn đã thay đổi hoặc gõ nhầm một chút. Ba mẹ bấm nút bên dưới để quay lại trang chủ
          và xem thông tin lớp học, học phí của trường nhé.
        </p>
        <div className="nf-actions">
          <a className="nf-btn" href="/">
            Về trang chủ
          </a>
          <a className="nf-btn nf-ghost" href="tel:0363839446">
            Gọi tư vấn 0363.839.446
          </a>
        </div>
      </div>
    </main>
  );
}
