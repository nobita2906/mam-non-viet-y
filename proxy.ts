import { NextResponse, type NextRequest } from "next/server";

/**
 * Lớp chặn nhanh: vào /admin mà không có cookie phiên thì về trang đăng nhập.
 * Lớp chính vẫn là requireUser() kiểm phiên trong DB ở từng trang, action, route.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();
  const has = req.cookies.has("__Host-session") || req.cookies.has("session-dev");
  if (!has) {
    if (pathname.startsWith("/api/admin")) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
