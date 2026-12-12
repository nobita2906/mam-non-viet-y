# Chạy cục bộ (B2)

1. `pnpm install`
2. `cp .env.example .env.local` rồi điền `IP_HASH_SALT` (chuỗi ngẫu nhiên). Để trống `DATABASE_URL` thì dùng PGlite trong `.data/pglite`.
3. `pnpm db:setup` (tạo bảng và nạp 2 cơ sở, 7 lớp; chạy lại không sao).
4. `pnpm admin:create --email ... --name ... --role admin` (nhập mật khẩu ẩn, tối thiểu 10 ký tự). Biên tập được xem đăng ký: `--role editor --can-view-registrations`.
5. `pnpm dev`, mở `/` (trang chủ giữ nguyên) và `/admin`.

Lưu ý:
- PGlite chỉ cho một tiến trình: tắt `pnpm dev` trước khi chạy script db hay tạo tài khoản.
- Thử bằng điện thoại qua mạng LAN (http) thì đặt `DEV_INSECURE_COOKIE=1`, vì cookie `__Host-` cần https. Không dùng ở production.
- `NOTIFY_CHANNEL=log`: chỉ ghi log khi có đăng ký mới (che số điện thoại). Kênh thật (Zalo, email...) chờ anh Đăng chọn, thêm adapter trong `lib/notify/`.
- Test: `pnpm test`, kiểm kiểu: `pnpm typecheck`.

## Demo cho nhà trường xem trên máy và điện thoại (LAN)

Dùng DB riêng `.data/pglite-demo` để không lẫn dữ liệu test. Mật khẩu admin demo chỉ truyền qua biến môi trường, không ghi vào file.

1. Tắt dev server đang chạy (nếu có), rồi nạp dữ liệu:
   `PGLITE_DIR=./.data/pglite-demo pnpm db:setup`
   `PGLITE_DIR=./.data/pglite-demo DEMO_ADMIN_PASSWORD='<mật khẩu từ 16 ký tự>' pnpm demo:seed`
   (tạo hoặc đặt lại `demo@mamnonvietyy.local`, quyền admin, và nạp lại 5 đăng ký "Dữ liệu thử")
2. Chạy server cho cả mạng LAN (thay IP bằng IP máy, xem `ipconfig`):
   `PGLITE_DIR=./.data/pglite-demo DEV_INSECURE_COOKIE=1 DEV_ALLOWED_ORIGINS=192.168.1.99 NEXT_PUBLIC_SITE_URL=http://192.168.1.99:3107 pnpm dev -H 0.0.0.0 -p 3107`
3. Mở `http://localhost:3107` trên máy, `http://192.168.1.99:3107` trên điện thoại cùng Wi-Fi.

Điện thoại không vào được: Windows Firewall đang chặn Node. Mở PowerShell quyền admin:
`New-NetFirewallRule -DisplayName "MNVY demo 3107" -Direction Inbound -Protocol TCP -LocalPort 3107 -Action Allow -Profile Private`
và đặt mạng Wi-Fi là Private. Xong demo thì xoá: `Remove-NetFirewallRule -DisplayName "MNVY demo 3107"`.

Các lệnh trên là cú pháp bash (Git Bash). Trên PowerShell đặt biến bằng `$env:` trước rồi mới chạy lệnh:
```powershell
$env:PGLITE_DIR="./.data/pglite-demo"; pnpm db:setup
$env:DEMO_ADMIN_PASSWORD="<mật khẩu từ 16 ký tự>"; pnpm demo:seed; Remove-Item Env:DEMO_ADMIN_PASSWORD
$env:DEV_INSECURE_COOKIE="1"; $env:DEV_ALLOWED_ORIGINS="192.168.1.99"; $env:NEXT_PUBLIC_SITE_URL="http://192.168.1.99:3107"; pnpm dev -H 0.0.0.0 -p 3107
```

## Bản xem thử trên Vercel (Preview)

- Dự án Vercel `mam-non-viet-y`, DB Neon gói Free (`free_v3`, không cần thẻ), vùng Singapore, chỉ nối môi trường Preview.
- Biến môi trường Preview đặt trên Vercel (không có trong git): `DATABASE_URL` và các biến `PG*`/`POSTGRES_*` do Neon tự thêm, `IP_HASH_SALT`, `NOTIFY_CHANNEL=log`, `NEXT_PUBLIC_SITE_URL`.
- Migrate và nạp dữ liệu demo: `vercel env pull <file tạm ngoài repo> --environment=preview`, lấy `DATABASE_URL_UNPOOLED`, rồi chạy `pnpm db:migrate` và `pnpm demo:seed` với `DATABASE_URL` đó. Xoá file tạm sau khi chạy.
- Deploy: `vercel deploy` (không có `--prod`), rồi `vercel alias set <url-deploy> mam-non-viet-y-xem-thu.vercel.app`.
