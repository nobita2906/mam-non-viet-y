import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

const adminCsp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

/**
 * CSP cho trang công khai tĩnh (public/index.html). Trang còn dùng Tailwind CDN, Lucide, Swiper
 * và 2 khối script inline nên phải cho 'unsafe-inline'. Vẫn chặn nhúng iframe, plugin, đổi <base>,
 * gửi form hay fetch sang miền lạ. Sang B4 (trang dựng bằng React) thì siết lại, bỏ CDN.
 */
const publicCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com https://unpkg.com https://cdn.jsdelivr.net",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: https://images.unsplash.com",
  "connect-src 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

/**
 * Bản xem thử (preview) trên Vercel: chặn Google lập chỉ mục mọi trang. Vercel chỉ tự gắn noindex cho
 * link deploy tự sinh, còn alias như mam-non-viet-y-xem-thu.vercel.app thì không. Production không bị ảnh hưởng.
 */
const isVercelNonProd = !!process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production";

const nextConfig: NextConfig = {
  // Chỉ dev: cho điện thoại trong LAN tải tài nguyên dev, vd DEV_ALLOWED_ORIGINS=192.168.1.99
  allowedDevOrigins: process.env.DEV_ALLOWED_ORIGINS?.split(",").map((s) => s.trim()).filter(Boolean),
  // B2: giữ nguyên trang tĩnh public/index.html, chưa dựng trang công khai bằng React.
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/index.html" }], afterFiles: [], fallback: [] };
  },
  // Thay cho cleanUrls của vercel.json: Next tự lo đường dẫn, chỉ cần gom /index.html về /.
  async redirects() {
    return [{ source: "/index.html", destination: "/", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          ...(isVercelNonProd ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : []),
        ],
      },
      {
        // mọi đường dẫn trừ /admin và /api (admin có CSP chặt hơn ở dưới)
        source: "/:path((?!admin|api).*)",
        headers: [
          { key: "Content-Security-Policy", value: publicCsp },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: adminCsp },
          { key: "Cache-Control", value: "no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        source: "/api/:path*",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
    ];
  },
  experimental: { authInterrupts: true },
  serverExternalPackages: ["@electric-sql/pglite", "@node-rs/argon2"],
};

export default nextConfig;
