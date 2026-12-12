import "./admin/admin.css";

export default function Forbidden() {
  return (
    <main className="adm-center">
      <div className="adm-card">
        <h1>Không có quyền</h1>
        <p>Tài khoản của bạn chưa được cấp quyền xem mục này. Liên hệ quản trị viên của trường.</p>
        <p>
          <a href="/admin">Về trang quản trị</a>
        </p>
      </div>
    </main>
  );
}
