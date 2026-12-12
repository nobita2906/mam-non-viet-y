/** Route ghi dữ liệu: nếu có header Origin thì phải cùng host với request (chặn form từ trang khác). */
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // trình duyệt luôn gửi Origin với fetch POST; công cụ dòng lệnh không gửi
  try {
    const o = new URL(origin);
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    if (host && o.host === host) return true;
    const site = process.env.NEXT_PUBLIC_SITE_URL;
    return !!site && new URL(site).host === o.host;
  } catch {
    return false;
  }
}
