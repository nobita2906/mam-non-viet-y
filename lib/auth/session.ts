import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { sessions, users, type User } from "../db/schema";
import type { Db } from "../db/connect";

export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const RENEW_BEFORE_MS = 3.5 * 24 * 60 * 60 * 1000;

export function sha256(s: string) {
  return createHash("sha256").update(s).digest("hex");
}

export async function createSession(
  db: Db,
  userId: string,
  meta: { ipHash?: string; userAgent?: string | null } = {},
) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db.insert(sessions).values({
    idHash: sha256(token),
    userId,
    expiresAt,
    ipHash: meta.ipHash ?? null,
    userAgent: meta.userAgent?.slice(0, 300) ?? null,
  });
  return { token, expiresAt };
}

export type SessionUser = Pick<User, "id" | "email" | "name" | "role" | "canViewRegistrations">;

/** Kiểm token trong DB. Tự gia hạn khi còn dưới 3.5 ngày. */
export async function validateSessionToken(
  db: Db,
  token: string | undefined | null,
): Promise<{ user: SessionUser; sessionId: string; expiresAt: Date; renewed: boolean } | null> {
  if (!token || token.length > 200) return null;
  const now = new Date();
  const [row] = await db
    .select({
      sessionId: sessions.id,
      expiresAt: sessions.expiresAt,
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      canViewRegistrations: users.canViewRegistrations,
      isActive: users.isActive,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(and(eq(sessions.idHash, sha256(token)), gt(sessions.expiresAt, now)))
    .limit(1);
  if (!row || !row.isActive) return null;

  let expiresAt = row.expiresAt;
  let renewed = false;
  if (expiresAt.getTime() - now.getTime() < RENEW_BEFORE_MS) {
    expiresAt = new Date(now.getTime() + SESSION_TTL_MS);
    renewed = true;
    await db.update(sessions).set({ expiresAt, lastSeenAt: now }).where(eq(sessions.id, row.sessionId));
  }
  const { sessionId, isActive: _a, expiresAt: _e, ...user } = row;
  return { user, sessionId, expiresAt, renewed };
}

export async function deleteSessionByToken(db: Db, token: string) {
  await db.delete(sessions).where(eq(sessions.idHash, sha256(token)));
}

/** Đăng xuất mọi nơi: khi đổi mật khẩu, khoá tài khoản. */
export async function deleteUserSessions(db: Db, userId: string) {
  await db.delete(sessions).where(eq(sessions.userId, userId));
}

export function canViewRegistrations(u: Pick<User, "role" | "canViewRegistrations">) {
  return u.role === "admin" || u.canViewRegistrations;
}
