/**
 * Nạp dữ liệu DEMO cho anh Đăng xem thử trên máy (không dùng ở production).
 *   DEMO_ADMIN_PASSWORD=... pnpm demo:seed
 * - Tạo hoặc đặt lại mật khẩu tài khoản admin demo (email DEMO_ADMIN_EMAIL, mặc định demo@mamnonvietyy.local).
 *   Mật khẩu CHỈ đọc từ biến môi trường, không ghi vào file nào.
 * - Xoá rồi nạp lại 5 đăng ký mẫu có tên bắt đầu bằng "Dữ liệu thử".
 * Chạy lại bao nhiêu lần cũng được. Tắt dev server trước (PGlite chỉ cho một tiến trình).
 */
import "./env";
import { eq, like } from "drizzle-orm";
import { getDb } from "../lib/db/connect";
import { seedBase } from "../lib/db/seed";
import { campuses, classGroups, registrations, users, type RegistrationStatus } from "../lib/db/schema";
import { createUser } from "../lib/auth/users";
import { hashPassword, MIN_PASSWORD_LENGTH } from "../lib/auth/password";

export const DEMO_PREFIX = "Dữ liệu thử";

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("Không chạy demo:seed ở production.");
  const email = (process.env.DEMO_ADMIN_EMAIL || "demo@mamnonvietyy.local").trim().toLowerCase();
  const password = process.env.DEMO_ADMIN_PASSWORD || "";
  if (password.length < Math.max(16, MIN_PASSWORD_LENGTH)) {
    throw new Error("Đặt DEMO_ADMIN_PASSWORD (tối thiểu 16 ký tự) trong biến môi trường.");
  }

  const db = await getDb();
  await seedBase(db);

  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing) {
    await db
      .update(users)
      .set({
        passwordHash: await hashPassword(password),
        role: "admin",
        canViewRegistrations: true,
        passwordChangedAt: new Date(),
      })
      .where(eq(users.id, existing.id));
    console.log(`Đã đặt lại mật khẩu admin demo: ${email}`);
  } else {
    await createUser(db, { email, name: "Admin demo", password, role: "admin" });
    console.log(`Đã tạo admin demo: ${email}`);
  }

  const cs = await db.select().from(campuses).orderBy(campuses.sortOrder);
  const cls = await db.select().from(classGroups).orderBy(classGroups.sortOrder);
  const pick = <T,>(arr: T[], i: number) => arr[i % arr.length]!;

  const samples: { name: string; child: string; c: number; l: number; phone: string; status: RegistrationStatus; note: string }[] = [
    { name: "Nguyễn An", child: "Bé Na, 10 tháng", c: 0, l: 0, phone: "0900000001", status: "new", note: "phụ huynh mới gửi form" },
    { name: "Trần Bình", child: "Bé Bơ, 18 tháng", c: 1, l: 1, phone: "0900000002", status: "contacted", note: "đã gọi, hẹn tham quan thứ 7" },
    { name: "Lê Chi", child: "Bé Mít, 3 tuổi", c: 0, l: 3, phone: "0900000003", status: "visited", note: "đã tham quan cơ sở 1" },
    { name: "Phạm Dung", child: "Bé Sóc, 4 tuổi", c: 1, l: 4, phone: "0900000004", status: "trial", note: "đang học thử 1 tuần" },
    { name: "Hoàng Em", child: "Bé Gạo, 5 tuổi", c: 0, l: 5, phone: "0900000005", status: "enrolled", note: "đã nhập học" },
  ];

  await db.delete(registrations).where(like(registrations.parentName, `${DEMO_PREFIX}%`));
  const now = Date.now();
  await db.insert(registrations).values(
    samples.map((s, i) => {
      const campus = pick(cs, s.c);
      const cl = pick(cls, s.l);
      return {
        parentName: `${DEMO_PREFIX} - ${s.name}`,
        childInfo: s.child,
        campusId: campus.id,
        campusLabel: campus.formValue,
        classGroupId: cl.id,
        classLabel: cl.formValue,
        phone: s.phone,
        email: `demo${i + 1}@example.com`,
        status: s.status,
        note: `${DEMO_PREFIX}: ${s.note}`,
        contactedAt: s.status === "new" ? null : new Date(now - i * 3600_000),
        source: { page: "demo-seed" },
        notifyChannel: "demo",
        consentText: DEMO_PREFIX,
        createdAt: new Date(now - (i + 1) * 86400_000),
      };
    }),
  );
  console.log(`Đã nạp ${samples.length} đăng ký mẫu (${DEMO_PREFIX}).`);
  process.exit(0);
}

main().catch((e) => {
  console.error("Lỗi:", e instanceof Error ? e.message : e);
  process.exit(1);
});
