import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/next";
import { canViewRegistrations } from "@/lib/auth/session";

export default async function AdminHome() {
  const user = await requireUser();
  if (canViewRegistrations(user)) redirect("/admin/dang-ky");
  return <p>Chào {user.name}. Các mục sửa nội dung sẽ có ở bước sau (B5).</p>;
}
