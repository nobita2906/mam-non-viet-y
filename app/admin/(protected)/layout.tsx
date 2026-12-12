import { requireUser } from "@/lib/auth/next";
import { canViewRegistrations } from "@/lib/auth/session";
import { logoutAction } from "../login/actions";
import "../admin.css";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <>
      <header className="adm-top">
        <b>Quản trị Việt Ý</b>
        <nav>
          {canViewRegistrations(user) ? <a href="/admin/dang-ky">Đăng ký</a> : null}
          <span className="adm-mu">
            {user.name} ({user.role === "admin" ? "Quản trị" : "Biên tập"})
          </span>
          <form action={logoutAction}>
            <button className="adm-btn ghost" type="submit">
              Đăng xuất
            </button>
          </form>
        </nav>
      </header>
      <main className="adm-main">{children}</main>
    </>
  );
}
