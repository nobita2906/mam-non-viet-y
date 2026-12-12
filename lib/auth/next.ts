import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { forbidden, redirect } from "next/navigation";
import { getDb } from "../db/client";
import { canViewRegistrations, validateSessionToken, type SessionUser } from "./session";
import { sessionCookieName } from "./cookie";

/** Đọc phiên hiện tại (cache trong 1 request). */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const jar = await cookies();
  const token = jar.get(sessionCookieName())?.value;
  if (!token) return null;
  const db = await getDb();
  const res = await validateSessionToken(db, token);
  return res?.user ?? null;
});

type Need = { role?: "admin"; registrations?: boolean };

/** Lớp chặn chính: mọi trang, Server Action, route /api/admin/* đều gọi hàm này. */
export async function requireUser(need: Need = {}): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (need.role === "admin" && user.role !== "admin") forbidden();
  if (need.registrations && !canViewRegistrations(user)) forbidden();
  return user;
}

/** Bản cho route handler: trả null thay vì redirect. */
export async function userForApi(need: Need = {}): Promise<SessionUser | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  if (need.role === "admin" && user.role !== "admin") return null;
  if (need.registrations && !canViewRegistrations(user)) return null;
  return user;
}
