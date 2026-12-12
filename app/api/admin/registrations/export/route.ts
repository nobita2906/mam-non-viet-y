import { getDb } from "@/lib/db/client";
import { userForApi } from "@/lib/auth/next";
import { exportCsv } from "@/lib/registrations/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Xuất CSV: chỉ admin (dữ liệu cá nhân phụ huynh và trẻ). */
export async function GET(req: Request) {
  const user = await userForApi({ role: "admin" });
  if (!user) return new Response("Không có quyền", { status: 403 });
  const sp = new URL(req.url).searchParams;
  const db = await getDb();
  const csv = await exportCsv(db, {
    status: sp.get("status") ?? "",
    campus: sp.get("campus") ?? "",
    cls: sp.get("cls") ?? "",
  });
  const day = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dang-ky-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
