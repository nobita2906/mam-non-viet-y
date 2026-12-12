import { createHmac } from "node:crypto";

/** IP khách: Vercel đặt x-real-ip / x-forwarded-for (phần tử đầu). */
export function getClientIp(h: Headers): string {
  const xff = h.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]!.trim();
  return h.get("x-real-ip")?.trim() || "unknown";
}

/** Băm IP bằng HMAC-SHA256 với IP_HASH_SALT, không lưu IP thô. */
export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT;
  if (!salt && process.env.NODE_ENV === "production") {
    throw new Error("Thiếu IP_HASH_SALT.");
  }
  return createHmac("sha256", salt || "dev-only-salt").update(ip).digest("hex").slice(0, 32);
}
