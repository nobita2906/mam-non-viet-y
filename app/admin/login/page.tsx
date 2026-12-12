import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/next";
import { LoginForm } from "./login-form";
import "../admin.css";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/admin");
  return (
    <main className="adm-center">
      <div className="adm-card">
        <h1>Đăng nhập quản trị</h1>
        <p className="adm-mu">Trường Mầm Non Việt Ý & Bán Trú TK Academy</p>
        <LoginForm />
      </div>
    </main>
  );
}
