import { beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { freshDb } from "../helpers/db";
import type { Db } from "@/lib/db/connect";
import { sessions, users } from "@/lib/db/schema";
import { createUser } from "@/lib/auth/users";
import { attemptLogin, LOGIN_ERROR, LOCKED_ERROR } from "@/lib/auth/login";
import {
  canViewRegistrations,
  createSession,
  deleteUserSessions,
  sha256,
  validateSessionToken,
} from "@/lib/auth/session";
import { sessionCookieName, sessionCookieOptions } from "@/lib/auth/cookie";

let db: Db;
const PW = "mat-khau-dai-123";

beforeEach(async () => {
  db = await freshDb();
  await createUser(db, { email: "Admin@Truong.vn", name: "Admin", password: PW, role: "admin" });
});

describe("mật khẩu", () => {
  it("lưu argon2id, không lưu mật khẩu gốc", async () => {
    const [u] = await db.select().from(users);
    expect(u!.passwordHash.startsWith("$argon2id$")).toBe(true);
    expect(u!.passwordHash).not.toContain(PW);
    expect(u!.email).toBe("admin@truong.vn");
  });
  it("từ chối mật khẩu dưới 10 ký tự", async () => {
    await expect(createUser(db, { email: "a@b.vn", name: "a", password: "ngan", role: "editor" })).rejects.toThrow();
  });
});

describe("đăng nhập", () => {
  it("đúng thì ok, email không phân biệt hoa thường", async () => {
    const r = await attemptLogin(db, { email: " ADMIN@truong.vn ", password: PW, ipHash: "i" });
    expect(r.ok).toBe(true);
  });

  it("sai mật khẩu và email không tồn tại trả cùng một câu", async () => {
    const a = await attemptLogin(db, { email: "admin@truong.vn", password: "sai-mat-khau", ipHash: "i" });
    const b = await attemptLogin(db, { email: "khong@co.vn", password: "sai-mat-khau", ipHash: "i" });
    expect(a).toEqual({ ok: false, reason: "invalid", message: LOGIN_ERROR });
    expect(b).toEqual(a);
  });

  it("sai 5 lần thì lần thứ 6 bị khoá dù đúng mật khẩu, mở lại sau 15 phút", async () => {
    const t0 = new Date("2026-12-12T03:00:00Z");
    for (let i = 0; i < 5; i++) {
      const r = await attemptLogin(db, { email: "admin@truong.vn", password: "sai", ipHash: "x" + i, now: new Date(t0.getTime() + i * 1000) });
      expect(r).toMatchObject({ reason: "invalid" });
    }
    const sixth = await attemptLogin(db, { email: "admin@truong.vn", password: PW, ipHash: "y", now: new Date(t0.getTime() + 10_000) });
    expect(sixth).toEqual({ ok: false, reason: "locked", message: LOCKED_ERROR });
    const after14 = await attemptLogin(db, { email: "admin@truong.vn", password: PW, ipHash: "y", now: new Date(t0.getTime() + 14 * 60_000) });
    expect(after14).toMatchObject({ reason: "locked" });
    const after16 = await attemptLogin(db, { email: "admin@truong.vn", password: PW, ipHash: "y", now: new Date(t0.getTime() + 16 * 60_000) });
    expect(after16.ok).toBe(true);
  });

  it("một IP sai 20 lần (nhiều email) thì bị khoá theo IP", async () => {
    const t0 = new Date("2026-12-12T03:00:00Z");
    for (let i = 0; i < 20; i++) {
      await attemptLogin(db, { email: `u${i}@x.vn`, password: "sai", ipHash: "bad-ip", now: new Date(t0.getTime() + i * 100) });
    }
    const r = await attemptLogin(db, { email: "admin@truong.vn", password: PW, ipHash: "bad-ip", now: new Date(t0.getTime() + 5000) });
    expect(r).toMatchObject({ reason: "locked" });
  });

  it("tài khoản bị khoá (isActive=false) không đăng nhập được", async () => {
    await db.update(users).set({ isActive: false });
    const r = await attemptLogin(db, { email: "admin@truong.vn", password: PW, ipHash: "i" });
    expect(r.ok).toBe(false);
  });
});

describe("phiên", () => {
  it("DB chỉ lưu SHA-256 của token, token đúng thì ra user", async () => {
    const [u] = await db.select().from(users);
    const { token } = await createSession(db, u!.id);
    const [s] = await db.select().from(sessions);
    expect(s!.idHash).toBe(sha256(token));
    expect(s!.idHash).not.toBe(token);
    const v = await validateSessionToken(db, token);
    expect(v?.user.email).toBe("admin@truong.vn");
    expect(await validateSessionToken(db, "token-bia")).toBeNull();
    expect(await validateSessionToken(db, undefined)).toBeNull();
  });

  it("hết hạn thì không dùng được; gần hết hạn thì tự gia hạn", async () => {
    const [u] = await db.select().from(users);
    const { token } = await createSession(db, u!.id);
    await db.update(sessions).set({ expiresAt: new Date(Date.now() - 1000) });
    expect(await validateSessionToken(db, token)).toBeNull();
    await db.update(sessions).set({ expiresAt: new Date(Date.now() + 60_000) });
    const v = await validateSessionToken(db, token);
    expect(v?.renewed).toBe(true);
    expect(v!.expiresAt.getTime()).toBeGreaterThan(Date.now() + 6 * 86_400_000);
  });

  it("xoá mọi phiên của người dùng (đổi mật khẩu, khoá tài khoản)", async () => {
    const [u] = await db.select().from(users);
    const a = await createSession(db, u!.id);
    const b = await createSession(db, u!.id);
    await deleteUserSessions(db, u!.id);
    expect(await validateSessionToken(db, a.token)).toBeNull();
    expect(await validateSessionToken(db, b.token)).toBeNull();
  });

  it("khoá tài khoản thì phiên đang mở bị từ chối", async () => {
    const [u] = await db.select().from(users);
    const { token } = await createSession(db, u!.id);
    await db.update(users).set({ isActive: false }).where(eq(users.id, u!.id));
    expect(await validateSessionToken(db, token)).toBeNull();
  });
});

describe("quyền và cookie", () => {
  it("biên tập viên không có canViewRegistrations thì không xem đăng ký", () => {
    expect(canViewRegistrations({ role: "editor", canViewRegistrations: false })).toBe(false);
    expect(canViewRegistrations({ role: "editor", canViewRegistrations: true })).toBe(true);
    expect(canViewRegistrations({ role: "admin", canViewRegistrations: false })).toBe(true);
  });
  it("cookie __Host-session HttpOnly, Secure, SameSite=Lax, Path=/", () => {
    expect(sessionCookieName()).toBe("__Host-session");
    expect(sessionCookieOptions()).toMatchObject({ httpOnly: true, secure: true, sameSite: "lax", path: "/" });
  });
});
