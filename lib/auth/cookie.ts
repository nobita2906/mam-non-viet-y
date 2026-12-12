/** Tên cookie phiên. __Host- bắt buộc Secure, Path=/, không Domain. */
export function sessionCookieName() {
  if (process.env.NODE_ENV !== "production" && process.env.DEV_INSECURE_COOKIE === "1") {
    return "session-dev"; // chỉ để thử qua http://<IP-LAN> trên điện thoại
  }
  return "__Host-session";
}

/**
 * Cookie chỉ là vật mang token, sống 30 ngày. Hạn thật (7 ngày, tự gia hạn khi đang dùng)
 * do bảng sessions quyết, nên Server Component không cần ghi lại cookie khi gia hạn.
 */
export function sessionCookieOptions() {
  const secure = sessionCookieName().startsWith("__Host-");
  return { httpOnly: true, secure, sameSite: "lax" as const, path: "/", maxAge: 30 * 24 * 60 * 60 };
}
