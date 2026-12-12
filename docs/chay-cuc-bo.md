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
