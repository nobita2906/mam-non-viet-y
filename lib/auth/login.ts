import { and, count, desc, eq, gt } from "drizzle-orm";
import { loginAttempts, users } from "../db/schema";
import type { Db } from "../db/connect";
import { dummyHash, verifyPassword } from "./password";

export const LOCK_WINDOW_MS = 15 * 60 * 1000;
export const MAX_FAILS_PER_EMAIL = 5;
export const MAX_FAILS_PER_IP = 20;
export const LOGIN_ERROR = "Email hoặc mật khẩu không đúng.";
export const LOCKED_ERROR = "Đăng nhập sai quá nhiều lần. Vui lòng thử lại sau 15 phút.";

export type LoginResult =
  | { ok: true; userId: string }
  | { ok: false; reason: "invalid" | "locked"; message: string };

async function recentFailures(db: Db, key: string, now: Date, resetOnSuccess: boolean) {
  const windowStart = new Date(now.getTime() - LOCK_WINDOW_MS);
  // Theo email: lần thành công gần nhất trong cửa sổ thì chỉ đếm thất bại sau đó.
  // Theo IP: không reset, để một tài khoản thật không mở khoá dò mật khẩu tài khoản khác.
  const [lastOk] = !resetOnSuccess ? [] : await db
    .select({ at: loginAttempts.createdAt })
    .from(loginAttempts)
    .where(and(eq(loginAttempts.key, key), eq(loginAttempts.success, true), gt(loginAttempts.createdAt, windowStart)))
    .orderBy(desc(loginAttempts.createdAt))
    .limit(1);
  const since = lastOk && lastOk.at > windowStart ? lastOk.at : windowStart;
  const [r] = await db
    .select({ n: count() })
    .from(loginAttempts)
    .where(and(eq(loginAttempts.key, key), eq(loginAttempts.success, false), gt(loginAttempts.createdAt, since)));
  return Number(r?.n ?? 0);
}

export function normalizeEmail(e: string) {
  return e.trim().toLowerCase();
}

export async function attemptLogin(
  db: Db,
  input: { email: string; password: string; ipHash: string; now?: Date },
): Promise<LoginResult> {
  const now = input.now ?? new Date();
  const email = normalizeEmail(input.email).slice(0, 200);
  const emailKey = `email:${email}`;
  const ipKey = `ip:${input.ipHash}`;

  const [fe, fi] = await Promise.all([recentFailures(db, emailKey, now, true), recentFailures(db, ipKey, now, false)]);
  if (fe >= MAX_FAILS_PER_EMAIL || fi >= MAX_FAILS_PER_IP) {
    // Không ghi thêm lần thử khi đang khoá để khoá không kéo dài mãi.
    return { ok: false, reason: "locked", message: LOCKED_ERROR };
  }

  const [user] = email
    ? await db.select().from(users).where(eq(users.email, email)).limit(1)
    : [];
  const pw = input.password.slice(0, 256);
  let ok = false;
  if (user) ok = await verifyPassword(user.passwordHash, pw);
  else await verifyPassword(await dummyHash(), pw);
  if (ok && !user!.isActive) ok = false;

  await db.insert(loginAttempts).values([
    { key: emailKey, success: ok, createdAt: now },
    { key: ipKey, success: ok, createdAt: now },
  ]);

  if (!ok) return { ok: false, reason: "invalid", message: LOGIN_ERROR };
  await db.update(users).set({ lastLoginAt: now }).where(eq(users.id, user!.id));
  return { ok: true, userId: user!.id };
}
