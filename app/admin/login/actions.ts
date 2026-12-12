"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db/client";
import { attemptLogin } from "@/lib/auth/login";
import { createSession, deleteSessionByToken } from "@/lib/auth/session";
import { sessionCookieName, sessionCookieOptions } from "@/lib/auth/cookie";
import { getClientIp, hashIp } from "@/lib/ip";

export type LoginState = { error?: string; email?: string };

export async function loginAction(_prev: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "");
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { error: "Vui lòng nhập email và mật khẩu.", email };

  const h = await headers();
  const ipHash = hashIp(getClientIp(h));
  const db = await getDb();
  const res = await attemptLogin(db, { email, password, ipHash });
  if (!res.ok) return { error: res.message, email };

  const { token } = await createSession(db, res.userId, { ipHash, userAgent: h.get("user-agent") });
  const jar = await cookies();
  jar.set(sessionCookieName(), token, sessionCookieOptions());
  redirect("/admin");
}

export async function logoutAction() {
  const jar = await cookies();
  const token = jar.get(sessionCookieName())?.value;
  if (token) {
    const db = await getDb();
    await deleteSessionByToken(db, token);
  }
  jar.delete(sessionCookieName());
  redirect("/admin/login");
}
