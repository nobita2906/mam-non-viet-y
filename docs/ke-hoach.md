---
type: spec
status: draft
created: 2026-12-12
author: Đức Minh (backend và CMS)
input: docs/khoi-noi-dung.md (Thùy Linh)
branch: feat/cms-nen-tang
---

# Kế hoạch kỹ thuật: CMS cho website Mầm Non Việt Ý & Bán Trú TK Academy

Mục tiêu: biến trang tĩnh hiện tại (`index.html`, `css/style.css`, `js/main.js`) thành website Next.js có cơ sở dữ liệu và trang quản trị, để nhà trường tự sửa MỌI nội dung (chữ, ảnh, con số, cam kết, lớp học, học phí, menu, SEO) mà không cần lập trình viên.

Ba nguyên tắc xuyên suốt:

1. **Giữ nguyên thiết kế trang công khai.** Giữ nguyên HTML, class Tailwind, màu, font, slider. Chỉ thay nguồn dữ liệu, không thiết kế lại.
2. **Không có con số viết cứng.** Mọi số liệu và cam kết là một trường dữ liệu sửa được trong quản trị. Giá trị seed lấy nguyên văn từ `index.html` (theo `docs/khoi-noi-dung.md` mục 2), không ai tự sửa số.
3. **Không lộ bí mật.** Khoá, mật khẩu, chuỗi kết nối chỉ nằm trong biến môi trường (`.env.local` khi chạy máy, Vercel Environment Variables khi deploy). `.env*` nằm trong `.gitignore`.

Quy ước trong tài liệu: "(cần xác minh)" là thông tin chưa kiểm lại trên trang giá chính thức tại thời điểm viết (2026-12-12). Trước khi anh Đăng quyết chi phí, Đức Minh mở trang giá của từng dịch vụ đối chiếu lại.

---

## 1. Stack đề xuất

| Lớp | Chọn | Lý do |
|---|---|---|
| Khung web | **Next.js (App Router) + TypeScript**, bản ổn định mới nhất lúc khởi tạo | Anh Đăng đã chọn. Server Components đọc DB trực tiếp, Server Actions cho form quản trị, ISR để trang công khai chạy như trang tĩnh. |
| CSS | **Tailwind CSS build thật** (PostCSS), ghim phiên bản | Thay bản CDN thử nghiệm. Chép nguyên cấu hình màu/font đang khai báo trong `<script>` của `index.html` sang cấu hình Tailwind. `css/style.css` giữ nguyên, import vào `globals.css`. |
| Thư viện giao diện | `swiper@11` (npm, ghim), `lucide-react` (ghim), font Nunito và Montserrat qua `next/font/google` | Bỏ CDN và `@latest`. `next/font` tự host font, nhanh hơn và không phụ thuộc Google lúc chạy. |
| ORM | **Drizzle ORM** + `drizzle-kit` (migration) | Nhẹ, không có engine nhị phân, khởi động lạnh nhanh trên serverless Vercel, chạy tốt với driver HTTP của Neon. Schema viết bằng TypeScript, migration là file SQL đọc được, dễ review. Prisma cũng dùng được nhưng nặng hơn khi deploy serverless; nếu đội quen Prisma hơn thì đổi được, mô hình dữ liệu bên dưới không đổi. |
| Cơ sở dữ liệu | **Postgres trên Neon, gói Free** | Có tích hợp sẵn trong Vercel Marketplace. Tự tắt khi không dùng nên không tốn tiền. Có nhánh DB (branching) để thử migration. Supabase Free là phương án dự phòng, nhưng dự án Free bị tạm dừng sau khoảng 1 tuần không hoạt động (cần xác minh), rủi ro với một trang ít người sửa. |
| Lưu ảnh | **Vercel Blob** | Cùng hệ Vercel, một biến môi trường `BLOB_READ_WRITE_TOKEN`, tải lên từ Server Action. Ảnh được nén và đổi sang WebP bằng `sharp` ngay lúc tải lên (tạo 3 cỡ: 640, 1280, 1920 px), nên không phụ thuộc hạn mức tối ưu ảnh của Vercel. Cloudinary là phương án dự phòng nếu cần cắt ảnh nâng cao. |
| Kiểm tra dữ liệu | `zod` | Một schema dùng cho cả form quản trị, API và kiểm tra JSON của từng khối. |
| Mật khẩu | `@node-rs/argon2` (argon2id) | Chuẩn khuyến nghị hiện nay, có bản dựng sẵn chạy được trên Vercel. |
| Soạn bài viết | Tiptap (lưu JSON), xuất HTML qua bộ lọc `sanitize-html` | Biên tập viên không cần biết HTML, chặn chèn mã độc. |
| Gửi thông báo đăng ký | **Resend** (email) hoặc Zalo, anh Đăng chọn (mục 7) | Xem bảng chi phí. |
| Kiểm thử | Vitest (đơn vị), Playwright (đầu cuối và so ảnh chụp giao diện) | So ảnh chụp trang mới với trang cũ để chứng minh giữ nguyên thiết kế. |
| Chống spam form | Ô bẫy ẩn (honeypot) + giới hạn tần suất theo IP. Cloudflare Turnstile (miễn phí) bật thêm nếu bị spam | Không làm phiền phụ huynh khi chưa cần. |

### 1.1. Giới hạn gói miễn phí và chi phí khi vượt

Toàn bộ con số trong bảng là **(cần xác minh)** trên trang giá chính thức trước khi quyết.

| Dịch vụ | Gói miễn phí (ước tính) | Khi vượt / gói trả phí (ước tính) | Mức dùng dự kiến của trường |
|---|---|---|---|
| Vercel Hobby | Băng thông khoảng 100 GB/tháng, serverless có hạn mức, cron chạy tối đa 1 lần/ngày. **Điều khoản Hobby chỉ cho dùng cá nhân, phi thương mại** | Vercel Pro khoảng 20 USD/thành viên/tháng | Trang một trường mầm non, lượng truy cập thấp, nằm trong hạn mức. Vướng chính là **điều khoản phi thương mại**: website tuyển sinh của trường tư có thể bị coi là thương mại. Cần anh Đăng quyết (mục 7). |
| Neon Free | Khoảng 0,5 GB lưu trữ/dự án, giới hạn giờ tính toán mỗi tháng, tự tắt khi rảnh (lần truy cập đầu chậm thêm khoảng 0,5 đến 1 giây) | Gói Launch tính theo dùng, khoảng từ 5 USD/tháng trở lên | Nội dung + vài nghìn lượt đăng ký chỉ vài chục MB. Trang công khai lấy từ bộ nhớ đệm ISR nên gần như không đánh thức DB. |
| Vercel Blob (Hobby) | Khoảng 1 GB lưu trữ, có hạn mức băng thông và số thao tác/tháng | Tính theo GB lưu trữ và GB truyền tải | Khoảng 50 đến 150 ảnh WebP đã nén, dưới 200 MB. |
| Resend Free | Khoảng 3.000 email/tháng, 100 email/ngày, 1 tên miền gửi | Gói Pro khoảng 20 USD/tháng | Vài chục đến vài trăm thông báo/tháng. Cần tên miền riêng để gửi từ địa chỉ của trường (xác thực DNS). |
| Cloudflare Turnstile | Miễn phí | Miễn phí | Chỉ bật khi bị spam. |
| Tên miền | Không có gói miễn phí | `.vn` khoảng 450.000 đến 800.000 đ năm đầu, `.com` khoảng 300.000 đ/năm (cần xác minh theo nhà đăng ký) | Chưa rõ trường đã có tên miền chưa (mục 7). |

**Chi phí dự kiến:**

- Phương án A, toàn gói miễn phí: **0 đ/tháng**, chỉ trả tên miền nếu chưa có. Rủi ro là điều khoản phi thương mại của Vercel Hobby.
- Phương án B, Vercel Pro, còn lại miễn phí: khoảng **20 USD/tháng** (khoảng 500.000 đ, cần xác minh), cộng tên miền.

Không tạo tài khoản dịch vụ trả phí nào khi chưa có anh Đăng duyệt.

---

## 2. Mô hình dữ liệu

### 2.1. Sơ đồ tổng quát

```
User ─< Session            Page ─< Block (type + data JSON)
User ─< AuditLog           Page ── Seo        Post ── Seo
LoginAttempt               Category ─< Post   Media (dùng chung)
Menu ─< MenuItem           SiteSettings (1 dòng)
Campus ─< TuitionSection ─< TuitionItem
ClassGroup                 Promotion
Registration >─ Campus, Registration >─ ClassGroup, Registration >─ User (người phụ trách)
```

Kiểu dữ liệu ghi theo Postgres. Mọi bảng có `id` (uuid hoặc serial), `createdAt`, `updatedAt`. Bảng nội dung có thêm `updatedById` để biết ai sửa.

### 2.2. Các bảng

**User** (người dùng quản trị)
- `email` (duy nhất, chữ thường), `name`, `passwordHash` (argon2id), `role`: `admin` | `editor`, `isActive`, `canViewRegistrations` (bool, admin luôn có), `lastLoginAt`, `passwordChangedAt`.
- Quyền: `admin` sửa tất cả, quản lý người dùng, cài đặt chung, xoá và xuất đăng ký. `editor` sửa nội dung, bài viết, ảnh, menu, SEO; xem đăng ký chỉ khi `canViewRegistrations = true` (dữ liệu cá nhân của phụ huynh và trẻ).

**Session**: `idHash` (SHA-256 của token, không lưu token gốc), `userId`, `expiresAt`, `ip`, `userAgent`, `lastSeenAt`.

**LoginAttempt**: `key` (email hoặc IP), `success`, `createdAt`. Dùng cho chặn dò mật khẩu (mục 3).

**AuditLog**: `userId`, `action` (create/update/delete/login), `entity`, `entityId`, `diff` (jsonb), `createdAt`. Giúp truy ai sửa con số nào, khi nào.

**Page**: `slug` (trang chủ là `home`; sau có `tin-tuc`, trang bài viết), `title`, `status` (`draft` | `published`), `seoId`.

**Block** (khối trên trang)
- `pageId`, `type` (một trong 13 kiểu ở mục 2.3), `anchorId` (id HTML để menu trỏ tới, vd `tong-quan`), `sortOrder`, `isEnabled`, `data` (jsonb, kiểm bằng schema zod riêng của từng kiểu), `updatedById`.
- Mỗi kiểu khối có một component React chép nguyên HTML hiện tại, nhận `data` làm props.

**Media**: `url`, `blobKey`, `variants` (jsonb: các cỡ 640/1280/1920 và URL), `alt` (bắt buộc), `width`, `height`, `sizeBytes`, `mime`, `originalName`, `uploadedById`. Trong JSON của khối, ảnh lưu dạng `{ mediaId, alt }` hoặc `{ url, alt }` (giai đoạn đầu giữ URL Unsplash nguyên văn, mục 6 bước B9 chuyển dần).

**Post** (tin tức, bài viết): `slug` (duy nhất), `title`, `excerpt`, `content` (Tiptap JSON), `contentHtml` (đã lọc), `coverMediaId`, `categoryId`, `status` (`draft` | `published`), `publishedAt`, `authorId`, `seoId`.

**Category**: `slug`, `name`, `description`, `sortOrder`, `seoId`.

**Menu**: `key` là `header-desktop` | `header-mobile` | `footer` (để dành). Desktop và mobile tách riêng vì nhãn khác nhau.
**MenuItem**: `menuId`, `label`, `href` (`#tong-quan`, `/tin-tuc`, link ngoài), `isCta` (nút "ĐĂNG KÝ HỌC THỬ"), `sortOrder`, `isEnabled`, `openInNewTab`.

**SiteSettings** (một dòng duy nhất, chia nhóm trong giao diện quản trị)
- Nhận diện: `schoolName`, `brandName`, `brandTag`, `headerTagline`, `footerName`, `footerTagline`, `footerIntro`, `logoEmoji`, `logoMediaId` (ưu tiên nếu có), `faviconEmoji`, `faviconMediaId`, `coreValues`.
- Liên hệ: `hotlineTel` (chỉ số, dùng cho `tel:`), `hotlineDisplay` (chữ hiển thị), `contactName` ("Ms. Vinh"), `contactNameVi` ("Cô Vinh"), `zaloUrl`, `email` (để trống), `socialLinks` (jsonb, để trống).
- Tuyển sinh: `academicYear`, `admissionMinText`, `admissionMaxText`, `hasShuttle`, `shuttleText`.
- Cam kết: `callbackMinutes`, `cameraHoursText`, `qualifiedTeacherPercent`, `safeIngredientPercent`.
- Khác: `copyrightYear`, `copyrightText`, `openingHoursLabel`.
- Thông báo đăng ký: `notifyEmails` (danh sách email nhận báo), `notifyZalo` (để trống đến khi anh Đăng chọn kênh).

**Campus** (cơ sở)
- `code` (`co-so-1`, `co-so-2`), `label` ("Cơ sở 1"), `nickname` ("TÔ NGỌC VÂN", "TX43"), `addressFull`, `addressShort`, `addressBanner`, `bannerNote`, `facilityTitle`, `facilityNote`, `footerTitle`, `footerNote`, `servicesText`, `openingHours` (có thể trống), `hotlineOverride` (trống thì dùng hotline chung), `hotlineLabel` ("Hotline / Zalo tiếp nhận hồ sơ:", ô trống thì không hiện dòng), `formLabel`, `formValue`, `minAgeMonths` (số, có thể trống), `minAgeText`, `mapUrl`, `sortOrder`, `isEnabled`, `showInForm`.
- Lựa chọn cơ sở trong form đọc từ bảng này (`showInForm = true`, sắp theo `sortOrder`).

**ClassGroup** (lớp học)
- `name`, `subtitle`, `ageLabel`, `ageMinMonths`, `ageMaxMonths` (số, để lọc và JSON-LD), `emoji`, `imageMediaId`, `description`, `footerLabel`, `ctaLabel`, `color` (chọn trong danh sách màu có sẵn: orange, amber, emerald, sky, purple, indigo, để giữ thiết kế), `sortOrder`, `isEnabled`, `showCard` (hiện thẻ ở khối Các lớp học), `showInForm` (hiện trong ô chọn lớp của form), `formLabel`, `formValue`, `campusIds` (cơ sở có lớp này, để dành).
- **Lựa chọn lớp trong form đăng ký đọc từ bảng này**, lọc `isEnabled && showInForm`, sắp theo `sortOrder`. Không viết cứng trong code.

**Promotion** (ưu đãi)
- `key` (duy nhất, dùng trong token), `title`, `percent` (số, có thể trống), `quantity` (số, có thể trống), `durationValue`, `durationUnit`, `description`, `startsAt`, `endsAt`, `isEnabled`, `sortOrder`.

**TuitionSection** + **TuitionItem** (học phí)
- TuitionSection: `title`, `campusId` (có thể trống, vd mục chính sách chung), `icon`, `isOpenByDefault`, `noteText`, `noteLinkLabel`, `sortOrder`, `isEnabled`.
- TuitionItem: `sectionId`, `bullet` ("•" hoặc "🎁"), `label` (phần in đậm), `text`, `amountVnd` (số, để trống: trang hiện không có con số học phí), `promotionId` (liên kết ưu đãi nếu dòng này nói về ưu đãi), `sortOrder`, `isEnabled`.

**Seo** (theo từng trang, bài, danh mục)
- `ownerType` (`page` | `post` | `category`), `ownerId`, `title`, `description`, `keywords`, `author`, `ogType`, `ogTitle`, `ogDescription`, `ogImageMediaId` hoặc `ogImageUrl`, `canonicalPath`, `noindex`, `jsonLdOverride` (jsonb, chỉ admin).

**Registration** (đăng ký tư vấn, ưu tiên số 1)
- Dữ liệu phụ huynh nhập: `parentName`, `childInfo` (ô "Tên và độ tuổi của bé"), `campusId`, `campusLabel` (lưu bản chụp chữ lúc gửi, để sau này sửa tên cơ sở vẫn đọc được), `classGroupId`, `classLabel` (bản chụp), `phone` (chuẩn hoá chỉ số), `email` (có thể trống).
- Vận hành: `status`: `new` | `contacted` | `visited` | `trial` | `enrolled` | `cancelled` | `spam`; `note` (ghi chú của trường), `assignedToId`, `contactedAt`.
- Kỹ thuật: `source` (trang, `utm_*`), `ipHash` (băm, không lưu IP thô), `userAgent`, `notifiedAt`, `notifyError`, `consentText` (chữ cam kết hiển thị lúc gửi).

### 2.3. Mười ba kiểu khối và schema JSON

Token trong chữ: các ô chữ dài (cả ô chữ của bảng `Seo`, thay trong `generateMetadata`) có thể chứa token dạng `{{nhóm.trường}}`, lúc hiển thị được thay bằng giá trị trong bảng tương ứng. Nhờ vậy một con số (vd ưu đãi 20%) sửa MỘT chỗ là đổi ở mọi nơi nhắc tới. Có bộ lọc `|upper` cho chỗ viết hoa. Token sai tên thì giữ nguyên chữ và quản trị báo đỏ khi lưu. Trong quản trị, token hiện thành nhãn có tên dễ đọc ("Ưu đãi học phí: 20"), biên tập viên không phải gõ tay.

Kiểu `Img = { mediaId?: string; url?: string; alt: string }`. Kiểu `Text` là chuỗi, cho phép token.

| # | `type` | Dữ liệu `data` (rút gọn) | Lấy từ bảng khác |
|---|---|---|---|
| 1 | `announcement_bar` | `badge`, `message: Text`, `hotlinePrefix` ("Hotline:"), `secondaryText` | hotline, contactName từ SiteSettings |
| 2 | `header` | (không có trường riêng; nút CTA là `MenuItem` có `isCta = true`, tránh hai nguồn cho cùng một nút) | logo, tên, nhãn, khẩu hiệu từ SiteSettings; menu từ Menu `header-desktop` và `header-mobile` |
| 3 | `hero` (banner) | `eyebrow: Text`, `titleLines: string[]`, `tags: {emoji, text: Text}[]`, `intro`, `primaryCta {label: Text, href}`, `callCtaShow`, `campusBoxes: {campusId}[]`, `image: Img`, `imageCaption {title, subtitle}`, `badge1 {mark, kicker, title, slogan}`, `badge2 {title, subtitle}` | địa chỉ banner từ Campus, hotline từ SiteSettings |
| 4 | `overview_form` | `eyebrow: Text`, `title: Text`, `description`; `form {eyebrow, title, promoLine: Text, placeholders {parentName, childInfo, campus, classGroup, phone, email}, submitLabel, consentLine: Text, requiredMessage}`; `advantages {eyebrow, title, items: Text[], hotlineLabel}`; `slides: {image: Img, title, subtitle}[]` | lựa chọn cơ sở từ Campus, lựa chọn lớp từ ClassGroup |
| 5 | `environment` | `eyebrow`, `title`, `description`, `cards: {emoji, title: Text, description: Text}[]` | |
| 6 | `advantages_slider` | `eyebrow`, `title`, `description`, `cards: {image: Img, title, description: Text}[]` | |
| 7 | `facilities` | `eyebrow`, `title`, `description`, `slides: {image: Img, tag, title, description}[]`, `campusCards: {campusId}[]` | tiêu đề, địa chỉ, ghi chú từ Campus |
| 8 | `classes` | `eyebrow`, `title`, `description` | thẻ lớp từ ClassGroup (`showCard`) |
| 9 | `steps` | `eyebrow`, `title`, `steps: {title: Text, description: Text}[]` (số thứ tự tự đánh) | |
| 10 | `tuition` | `eyebrow`, `title: Text`, `description`, `ctaLabel`, `ctaHref` | các mục từ TuitionSection, TuitionItem |
| 11 | `footer` | `showCallButton`, `zaloLabel`, `campusColumns: {campusId}[]` | tên, khẩu hiệu, giới thiệu, bản quyền, giá trị cốt lõi từ SiteSettings; cột cơ sở từ Campus |
| 12 | `floating_actions` | `showCall`, `showZalo`, `showBackToTop`, `callTitle: Text`, `zaloTitle: Text`, `backToTopTitle` | hotline, Zalo từ SiteSettings |
| 13 | `success_modal` | `emoji`, `title`, `thanksText: Text` (có `{{parentName}}`), `lines: Text[]` (có `{{phone}}`), `buttonLabel` | callbackMinutes, contactNameVi, Promotion |

Hai khối chưa có id (`steps`) hoặc có id gõ sai (`foooter-block`) được gán `anchorId` mới (`quy-trinh`, `footer`). Giữ nguyên class nên giao diện không đổi; id cũ `foooter-block` giữ lại nếu CSS hoặc JS đang dùng (kiểm ở bước B4).

### 2.4. Bảng ánh xạ con số và cam kết

Cột "Mục" theo số thứ tự trong `docs/khoi-noi-dung.md` mục 2. Chỉ số `[n]` của mảng JSON trong khối đếm từ 0 (`cards[0]` là thẻ 1); `TuitionSection[n]` và `TuitionItem[mục.dòng]` đếm từ 1 như `docs/khoi-noi-dung.md`. Giá trị seed là nguyên văn. "Chữ nhắc lại" là ô chữ sửa được có nhắc tới con số; chỗ nào cùng định dạng thì dùng token, chỗ khác định dạng (vd "01 tuần") giữ nguyên chữ và quản trị hiện nhắc "ô này nhắc lại ưu đãi X, nhớ sửa cùng".

| Con số / cam kết | Bảng.trường | Seed nguyên văn | Mục | Chữ nhắc lại (vị trí lưu) |
|---|---|---|---|---|
| Ưu đãi học phí 20% | `Promotion[uu-dai-hoc-phi].percent` | `20` | 1-5 | `announcement_bar.message`, `overview_form.form.promoLine`, `overview_form.advantages.items[1]`, `TuitionSection[1].noteText`, `success_modal.lines[1]`, đều dùng token `{{promo.uu-dai-hoc-phi.percent}}` |
| Quà đăng ký sớm "Balo đồng phục" | `Promotion[qua-chao-don].description` | `Tặng bộ quà chào đón: Balo cao cấp, nón đồng phục và bình nước an toàn cho bé.` | 2, 85 | `overview_form.form.promoLine`, `TuitionItem[3.3]` |
| Giảm 10% bé thứ hai | `Promotion[giam-be-thu-hai].percent` | `10` | 6 | `TuitionItem[3.2]` |
| 30 bé đầu tháng | `Promotion[hoc-thu-mien-phi].quantity` | `30` | 7 | `TuitionItem[3.1]` |
| 1 tuần học thử | `Promotion[hoc-thu-mien-phi].durationValue` / `durationUnit` | `1` / `tuần` | 8-11 | token ở `announcement_bar.message`, `Seo[home].ogDescription`, `success_modal.lines[1]`; giữ chữ ở `hero.primaryCta.label` ("1 TUẦN"), `overview_form.advantages.items[2]` ("01 tuần"), `steps.steps[2].title` ("01 Tuần") |
| Camera 24/7 | `SiteSettings.cameraHoursText` | `24/7` | 12-13 | `environment.cards[1].title` |
| 100% giáo viên đạt chuẩn | `SiteSettings.qualifiedTeacherPercent` | `100` | 14 | `advantages_slider.cards[0].description` |
| 100% nguyên liệu an toàn | `SiteSettings.safeIngredientPercent` | `100` | 15 | `environment.cards[2].description` |
| Giờ mở cửa Cơ sở 1 | `Campus[co-so-1].openingHours` | `Thứ 2 - Thứ 7 (6:30 - 18:00)` | 16 | footer cột Cơ sở 1, JSON-LD `openingHours` |
| Giờ mở cửa Cơ sở 2 | `Campus[co-so-2].openingHours` | trống (trang hiện không có) | 16 | ô trống thì không hiện dòng |
| Nhãn giờ mở cửa | `SiteSettings.openingHoursLabel` | `Thời gian mở cửa:` | 16 | footer |
| Gọi lại trong 15 phút | `SiteSettings.callbackMinutes` | `15` | 17-18 | `overview_form.form.consentLine`, `success_modal.lines[0]` |
| Người gọi lại | `SiteSettings.contactNameVi` | `Cô Vinh` | 17-18 | như trên |
| Tuổi nhận trẻ chung | `SiteSettings.admissionMinText` / `admissionMaxText` | `6 tháng` / `6 tuổi` | 11, 23-26 | `Seo[home].title`, `description`, `ogDescription`, `hero.tags[0]`, `overview_form.title` (dùng `|upper`) |
| Tuổi nhận trẻ Cơ sở 1 | `Campus[co-so-1].minAgeMonths` / `minAgeText` | `6` / `6 tháng` | 27-28 | `TuitionItem[1.1]`, `TuitionItem[1.2]` (giữ chữ nguyên văn) |
| Tuổi nhận trẻ Cơ sở 2 | `TuitionItem[2.1].text` và `Campus[co-so-2].servicesText` (ô chữ sửa được) | giữ nguyên văn cả hai: "18 tháng" (dòng 993) và "6 tháng" (dòng 1093). `minAgeMonths` / `minAgeText` không gắn token nào trên trang công khai nên không có chỗ nào bị trống | 29-30 | hai câu trên trang hiển thị y như hiện tại. Quản trị hiện nhắc "hai chỗ ghi tuổi khác nhau" (chỉ nhắc, không chặn lưu, tắt bằng nút "Đã rà"); trường tự chọn rồi sửa hai ô chữ |
| Năm học | `SiteSettings.academicYear` | `2026 - 2027` | 19-20 | `hero.eyebrow`, `overview_form.eyebrow` |
| Năm học khối Học phí | `tuition.title` (chữ) | `BIỂU PHÍ & CHÍNH SÁCH ƯU ĐÃI NĂM HỌC 2026` | 21 | giữ nguyên chữ, chưa dùng token vì lệch định dạng (gợi ý 9) |
| Năm bản quyền | `SiteSettings.copyrightYear` | `2026` | 22 | `SiteSettings.copyrightText` |
| Hotline | `SiteSettings.hotlineTel` / `hotlineDisplay` / `contactName` | `0363839446` / `0363.839.446` / `Ms. Vinh` | 24, 41-47, 96, 106 | `Seo[home].description`, thanh thông báo, banner, cột 2 tổng quan, `steps.steps[0].description`, footer (nút gọi và cột Cơ sở 2), nút nổi |
| Zalo | `SiteSettings.zaloUrl` | `https://zalo.me/0363839446` | 48-49 | footer, nút nổi |
| Email, mạng xã hội | `SiteSettings.email`, `socialLinks` | trống | 50-51 | không hiện khi trống |
| Địa chỉ Cơ sở 1 | `Campus[co-so-1].addressFull` / `addressShort` / `addressBanner` | `511/14 Tô Ngọc Vân, P. Thới An, Quận 12, TP.HCM` / `511/14 Tô Ngọc Vân, P. Thới An` / `511/14 Tô Ngọc Vân, Thới An, Q.12` | 31, 33, 35, 37, 39 | banner, form, cơ sở vật chất, tiêu đề học phí, footer |
| Địa chỉ Cơ sở 2 | `Campus[co-so-2].addressFull` / `addressShort` / `addressBanner` | `Số 33 - Đường TX43, P. Thới An, Quận 12, TP.HCM` / `Số 33 - Đường TX43, P. Thới An` / `Số 33 - Đường TX43, Thới An, Q.12` | 32, 34, 36, 38, 40 | như trên. Chữ lựa chọn trong form (`Số 33 - TX43, P. Thới An`, không có chữ "Đường") lưu riêng ở `formLabel`, `formValue` |
| Danh sách lớp (6 thẻ) | `ClassGroup` 6 dòng `showCard = true` | tên, phụ đề, độ tuổi, emoji, mô tả, nhãn chân thẻ đúng mục 52-57 | 52-57 | khối `classes` |
| Lựa chọn lớp trong form (7) | `ClassGroup.formLabel` / `formValue`, `showInForm = true` | đúng mục 59-65 | 58-65 | ô chọn lớp. Lớp "Mẫu giáo bé (24 - 36 tháng)" seed là dòng thứ 7 nhưng `sortOrder` nằm giữa Nhà trẻ và Mầm (đúng vị trí dòng 341), `showCard = false`, `showInForm = true`, giữ đúng trang hiện tại; trường tự quyết bật thẻ hay ẩn |
| Dòng gợi ý chọn lớp | `overview_form.form.placeholders.classGroup` | `Chọn lớp/cấp học quan tâm: *` | 58 | |
| Ba mục học phí | `TuitionSection` 3 dòng, `TuitionItem` 8 dòng | đúng mục 72-86 | 72-86 | khối `tuition` |
| Năm bước quy trình | `steps.steps[0..4]` | đúng mục 66-71 | 66-71 | |
| Menu | `MenuItem` 7 dòng desktop + 7 dòng mobile | đúng mục 87-93 | 87-93 | |

**Nghiệm thu bảng ánh xạ:** test tự động dựng trang từ dữ liệu seed, lấy chữ hiển thị hoặc thuộc tính (`value`, `href`, `alt`, `title`, `content`) của từng mục 1 đến 148 (mục 50, 51 kiểm là KHÔNG xuất hiện) và so với nguyên văn trong `docs/khoi-noi-dung.md`. Lệch một ký tự là test đỏ.

---

## 3. Đăng nhập quản trị an toàn

Chọn **session tự làm**, không dùng Auth.js: chỉ cần đăng nhập email và mật khẩu cho vài người, Auth.js với Credentials không khuyến khích session lưu DB, tự làm gọn và dễ kiểm hơn.

1. **Mật khẩu**: băm argon2id (`@node-rs/argon2`, tham số mặc định của thư viện hoặc mạnh hơn). Tối thiểu 10 ký tự. Không bao giờ ghi mật khẩu vào log.
2. **Phiên**: tạo token ngẫu nhiên 32 byte, gửi về cookie `__Host-session` với `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`. DB chỉ lưu SHA-256 của token. Hạn 7 ngày, tự gia hạn khi đang dùng. Đăng xuất, đổi mật khẩu hay khoá tài khoản thì xoá mọi phiên của người đó.
3. **Chặn dò mật khẩu**: đếm `LoginAttempt` thất bại trong 15 phút: quá 5 lần theo email hoặc 20 lần theo IP thì khoá tạm 15 phút. Thông báo lỗi chung "Email hoặc mật khẩu không đúng", không lộ email có tồn tại hay không. So sánh hash cả khi email không tồn tại để thời gian phản hồi như nhau.
4. **Chặn /admin hai lớp**: `middleware.ts` chuyển hướng về `/admin/login` nếu không có cookie phiên (lớp nhanh). Lớp chính: mọi layout, trang, Server Action và route `/api/admin/*` đều gọi `requireUser(role)` kiểm phiên trong DB. Không chỉ dựa vào middleware.
5. **CSRF**: Server Action của Next.js đã kiểm Origin; route handler ghi dữ liệu kiểm thêm header `Origin` khớp tên miền.
6. **Tài khoản đầu tiên**: không có trang tự đăng ký. Tạo admin đầu tiên bằng lệnh `pnpm admin:create` chạy ở máy, nhập mật khẩu tương tác. Admin tạo thêm biên tập viên trong quản trị.
7. **Header bảo mật**: `Content-Security-Policy` cơ bản, `X-Frame-Options: DENY` cho `/admin`, `Referrer-Policy`.
8. **Biến môi trường** (ghi mẫu trong `.env.example`, không có giá trị thật): `DATABASE_URL`, `BLOB_READ_WRITE_TOKEN`, `RESEND_API_KEY`, `NOTIFY_FROM_EMAIL`, `IP_HASH_SALT`, `NEXT_PUBLIC_SITE_URL`, `TURNSTILE_SECRET_KEY` (tuỳ chọn).

---

## 4. Cấu trúc thư mục

```
mam-non-viet-y/
├─ app/
│  ├─ (public)/
│  │  ├─ page.tsx                 # trang chủ, dựng từ Block, ISR
│  │  ├─ tin-tuc/page.tsx         # danh sách bài
│  │  ├─ tin-tuc/[slug]/page.tsx  # chi tiết bài
│  │  └─ danh-muc/[slug]/page.tsx
│  ├─ admin/
│  │  ├─ login/page.tsx
│  │  ├─ (protected)/layout.tsx   # requireUser()
│  │  ├─ (protected)/page.tsx     # tổng quan: đăng ký mới, việc cần làm
│  │  ├─ (protected)/dang-ky/     # danh sách, chi tiết, xuất CSV
│  │  ├─ (protected)/trang-chu/   # sửa từng khối
│  │  ├─ (protected)/lop-hoc/  hoc-phi/  uu-dai/  co-so/
│  │  ├─ (protected)/bai-viet/  danh-muc/  anh/  menu/  seo/
│  │  ├─ (protected)/cai-dat/     # SiteSettings
│  │  └─ (protected)/nguoi-dung/  # chỉ admin
│  ├─ api/registrations/route.ts  # nhận form công khai
│  ├─ sitemap.ts  robots.ts
│  └─ layout.tsx  globals.css
├─ components/
│  ├─ blocks/                     # 13 component, chép nguyên HTML hiện tại
│  ├─ admin/                      # form, bảng, tải ảnh, chọn token
│  └─ ui/
├─ lib/
│  ├─ db/  schema.ts  client.ts   # Drizzle
│  ├─ auth/  session.ts  password.ts  rate-limit.ts
│  ├─ blocks/  schemas.ts  render-tokens.ts
│  ├─ media/  upload.ts           # sharp + Vercel Blob
│  ├─ notify/  email.ts  zalo.ts
│  └─ seo/  json-ld.ts
├─ drizzle/                       # migration SQL
├─ scripts/  seed.ts  create-admin.ts  backup.ts
├─ tests/  unit/  e2e/  visual/
├─ legacy/                        # index.html, css, js gốc để so sánh, xoá sau khi nghiệm thu
├─ public/
├─ docs/  khoi-noi-dung.md  ke-hoach.md
├─ .env.example  drizzle.config.ts  next.config.ts  tailwind.config.ts
└─ vercel.json
```

**Sao lưu**: dựa vào khôi phục theo thời điểm của Neon (gói Free giữ lịch sử ngắn, cần xác minh) cộng lệnh `scripts/backup.ts` xuất toàn bộ nội dung và đăng ký ra JSON, chạy tay hằng tuần hoặc qua cron (Vercel Hobby cron tối đa 1 lần/ngày). Nơi lưu bản sao lưu cần anh Đăng chọn (mục 7).

---

## 5. Gợi ý nhà trường rà lại trong quản trị

Không chặn tiến độ. Seed giữ nguyên văn như trang hiện tại; sau khi được giao trang quản trị, nhà trường rà và tự sửa. Trang tổng quan của quản trị hiện danh sách này kèm nút "Đã rà" cho từng mục.

1. **Ưu đãi 20%** xuất hiện 5 chỗ với 3 cách nói: "Ưu đãi học phí 20%", "lên đến 20%", "giảm 20% học phí khi đóng theo học kỳ/năm". Sửa ở **Ưu đãi > Ưu đãi học phí**.
2. **Học thử 1 tuần**: mục chính sách ghi chỉ cho "30 bé đăng ký sớm nhất trong tháng", các chỗ khác ghi miễn phí không giới hạn. Sửa ở **Ưu đãi > Học thử miễn phí**, và 3 ô chữ ghi "01 tuần" / "1 TUẦN".
3. **Giảm 10% bé thứ hai**. Sửa ở **Ưu đãi > Giảm bé thứ hai**.
4. **Camera 24/7, 100% giáo viên đạt chuẩn sư phạm, 100% nguyên liệu kiểm định**. Sửa ở **Cài đặt > Cam kết**.
5. **Giờ mở cửa** chỉ có Cơ sở 1 ("Thứ 2 - Thứ 7 (6:30 - 18:00)"); Cơ sở 2 đang trống. Sửa ở **Cơ sở**.
6. **Cam kết gọi lại trong 15 phút** của Cô Vinh. Sửa ở **Cài đặt > Cam kết**.
7. **Tuổi nhận trẻ Cơ sở 2 lệch**: mục học phí ghi "18 tháng", footer ghi "6 tháng"; cả hai đang hiện nguyên văn trên web. Trường chọn con số đúng rồi sửa hai ô chữ ở **Cơ sở 2** và **Học phí** cho khớp.
8. **Lớp "Mẫu giáo bé (24 - 36 tháng)"** có trong form nhưng không có thẻ lớp. Ở **Lớp học**, chọn bật thẻ hoặc tắt khỏi form.
9. **Năm học** khối Học phí ghi "2026", các chỗ khác ghi "2026 - 2027". Khi sửa tiêu đề Học phí, trường bấm chèn ô "Năm học" thay cho chữ năm; từ đó mọi khối dùng chung một ô, đổi năm học chỉ sửa một chỗ ở **Cài đặt > Tuyển sinh**.
10. **Chưa có email liên hệ, mạng xã hội** ngoài Zalo. Điền ở **Cài đặt > Liên hệ** nếu có.
11. **Ảnh**: toàn bộ là ảnh Unsplash, logo và favicon là emoji. Thay bằng ảnh thật của trường ở **Ảnh** (bước B9).
12. **Học phí** chưa có con số tiền cụ thể nào; trường có `amountVnd` để điền nếu muốn công khai.

---

## 6. Checklist B2 trở đi

Quy ước: mỗi bước làm trên nhánh `feat/*` riêng, có test, Người review code duyệt rồi mới gộp vào `feat/cms-nen-tang`. Không push `main`, không deploy khi chưa có anh Đăng duyệt. Phụ trách chính in đậm.

Thứ tự đổi so với gợi ý ban đầu (dựng khung, chuyển trang, rồi mới tới DB): anh Đăng chốt lỗi form đăng ký là ưu tiên số 1, nên B2 làm khung tối thiểu kèm lưu đăng ký trước, việc chuyển trang sang component dời xuống B4.

Mỗi bước chỉ được đánh dấu xong khi đủ 4 điều:

1. Mọi dòng của bước đạt tiêu chí nghiệm thu, `pnpm build` và `pnpm test` xanh.
2. **Người review code** duyệt nhánh (đúng phạm vi, không lộ khoá bí mật, không có con số tự đặt ra).
3. **Người soát thực tế** mở bản chạy ở máy dev hoặc Preview, làm đúng thao tác của bước trên điện thoại và máy tính, ghi biên bản có ảnh chụp.
4. **Phương Nam** đánh dấu xong trong checklist này và báo nhóm.

| Bước | Nhánh | Người làm chính |
|---|---|---|
| B2 | `feat/b2-dang-ky` | Đức Minh, Khánh Vy |
| B3 | `feat/b3-noi-dung-seed` | Đức Minh, Thùy Linh |
| B4 | `feat/b4-trang-cong-khai` | Thùy Linh, Khánh Vy |
| B5 | `feat/b5-quan-tri-khoi` | Khánh Vy, Đức Minh |
| B6 | `feat/b6-tai-anh` | Đức Minh, Khánh Vy |
| B7 | `feat/b7-tin-tuc` | Đức Minh, Khánh Vy, Mai Anh |
| B8 | `feat/b8-seo` | Đức Minh, Mai Anh |
| B9 | `feat/b9-anh-that` | Mai Anh, Thùy Linh |
| B10 | `feat/b10-kiem-thu` | Người review code, Người soát thực tế |
| B11 | không code mới | Phương Nam, Đức Minh |

Trạng thái (cập nhật 12/12/2026):
- [x] B1: anh Đăng đã duyệt kế hoạch (commit `c79c1ab`).
- [x] B2 bản 1 (chạy trên máy): B2.1 đến B2.5 và B2.7 đạt. Review Đạt (`acb7436`), demo kèm admin demo (`0992ae1`), thử thật 12/12 bước đạt trên máy tính và iPhone 13 giả lập.
  - [ ] B2.6 báo đăng ký qua Zalo: anh Đăng chốt kênh Zalo, làm sau cùng; hiện chỉ ghi log.
  - [ ] B2.8 thử trên điện thoại thật qua LAN và kiểm thông báo về (sau khi có Zalo).
  - [ ] B2.9 xin anh Đăng duyệt deploy Preview rồi Production.
  - Việc nhỏ không chặn, chuyển sau: ngày giờ trong CSV đọc nhầm trên Excel en-US, font nút quản trị trên iPhone, trang 404 tiếng Anh, chữ kỹ thuật trong chi tiết đơn, chưa báo đơn trùng, ảnh đầu trang chủ không hợp mầm non, 1 ảnh Unsplash 404.
- [ ] B3 đến B11 chưa bắt đầu.

### B2. Ưu tiên số 1: đăng ký không bị mất (làm trước mọi thứ)

Cách nhanh và an toàn: dựng khung Next.js tối thiểu, **giữ nguyên `index.html` phục vụ như trang tĩnh**, chỉ đổi đoạn gửi form trong `js/main.js` sang gọi API. Cách phục vụ: đặt `index.html`, `css/`, `js/` vào `public/`, thêm rewrite `/` sang `/index.html` trong `next.config.ts`, chưa tạo `app/(public)/page.tsx` ở B2. Trang công khai không đổi một pixel, nhà trường nhận được đăng ký sớm nhất.

| # | Việc | Phụ trách | Nghiệm thu |
|---|---|---|---|
| B2.1 | Khung Next.js + TypeScript + Drizzle + Neon (DB thử của dev), bảng `User`, `Session`, `LoginAttempt`, `Registration`, `Campus`, `ClassGroup`; seed 2 cơ sở và 7 lớp nguyên văn | **Đức Minh** | `pnpm build` qua; migration chạy trên DB trống; seed tạo đúng 2 cơ sở và 7 lớp |
| B2.2 | `POST /api/registrations`: kiểm zod (bắt buộc họ tên, SĐT; SĐT Việt Nam 10 số), honeypot, giới hạn 5 lần/10 phút/IP (đếm trong DB theo `ipHash`, không dùng bộ nhớ RAM vì serverless không giữ trạng thái), lưu DB, trả kết quả. Lớp và cơ sở map theo `formValue`; giá trị lạ thì vẫn lưu với `classGroupId`/`campusId` trống và giữ chữ ở `classLabel`/`campusLabel`, không từ chối đăng ký. Chuẩn hoá SĐT (bỏ khoảng trắng, dấu chấm, đổi `+84` thành `0`) trước khi kiểm 10 số | **Đức Minh** | Test: gửi hợp lệ thì có 1 dòng DB; thiếu tên/SĐT thì 400 với đúng câu báo lỗi hiện tại; vượt tần suất thì 429; honeypot có chữ thì không lưu |
| B2.3 | `js/main.js`: thay `localStorage` bằng `fetch` tới API, giữ nguyên hộp báo thành công; lỗi mạng thì báo phụ huynh gọi hotline | **Khánh Vy** | Gửi form trên trang thật ở máy dev, thấy dòng mới trong DB, hộp thành công hiện đúng tên và SĐT; giao diện không đổi (so ảnh chụp) |
| B2.4 | Đăng nhập quản trị đầy đủ theo mục 3 + lệnh tạo admin | **Đức Minh** | Test: sai mật khẩu 6 lần thì bị khoá 15 phút; vào `/admin` không có phiên thì về trang đăng nhập; gọi Server Action không phiên thì bị từ chối; cookie có `HttpOnly`, `Secure` |
| B2.5 | Trang quản trị "Đăng ký": danh sách mới nhất trước, lọc theo trạng thái/cơ sở/lớp, đổi trạng thái, ghi chú, gán người phụ trách, xuất CSV mở được bằng Excel (UTF-8 có BOM), ô bắt đầu bằng `=`, `+`, `-`, `@` được thêm `'` phía trước để chặn chèn công thức | **Khánh Vy** (giao diện), **Đức Minh** (API) | Biên tập viên không có `canViewRegistrations` không xem được; file CSV mở Excel đúng dấu tiếng Việt; đăng ký có tên `=HYPERLINK(...)` xuất ra là chữ thường, không thành công thức |
| B2.6 | Báo cho nhà trường khi có đăng ký mới, chạy sau khi đã lưu (không làm chậm phụ huynh) bằng `after()` của Next.js hoặc `waitUntil`, không dùng promise thả nổi vì Vercel có thể dừng hàm ngay sau khi trả lời; ghi `notifiedAt` hoặc `notifyError`, quản trị có nút gửi lại | **Đức Minh** | Kênh theo anh Đăng chọn (mục 7). Test: dịch vụ gửi lỗi thì đăng ký vẫn được lưu và hiện cảnh báo trong quản trị |
| B2.7 | Review bảo mật API công khai và đăng nhập | **Người review code** | Không có khoá bí mật trong git (`git grep` sạch); không lộ dữ liệu đăng ký qua API công khai |
| B2.8 | Thử thật trên điện thoại và máy tính: gửi 5 đăng ký đủ kiểu, kiểm thông báo về, kiểm danh sách | **Người soát thực tế** | Biên bản thử có ảnh chụp; 5/5 đăng ký có trong quản trị và có thông báo |
| B2.9 | Xin anh Đăng duyệt deploy bản B2 (Preview trước, Production sau) | **Phương Nam** | Anh Đăng duyệt bằng văn bản trong nhóm |

### B3. Mô hình nội dung đầy đủ và seed

| # | Việc | Phụ trách | Nghiệm thu |
|---|---|---|---|
| B3.1 | Đủ các bảng mục 2.2, schema zod 13 kiểu khối, bộ thay token | **Đức Minh** | Test đơn vị cho từng schema và cho token (thiếu token, token sai, `|upper`) |
| B3.2 | `scripts/seed.ts` nạp toàn bộ 148 mục nguyên văn từ `docs/khoi-noi-dung.md` | **Đức Minh** | Chạy seed hai lần không nhân đôi dữ liệu |
| B3.3 | Đối chiếu seed với nguyên văn, viết test so chữ mục 1 đến 148 | **Thùy Linh** | Test so chữ xanh 148/148 |

### B4. Chuyển trang công khai sang component, giữ nguyên thiết kế

| # | Việc | Phụ trách | Nghiệm thu |
|---|---|---|---|
| B4.1 | Cấu hình Tailwind build thật, chép cấu hình màu/font từ `index.html`, `next/font`, Swiper và Lucide ghim phiên bản | **Khánh Vy** | Không còn script CDN nào trong HTML xuất ra |
| B4.2 | 13 component khối, chép nguyên HTML và class, nhận dữ liệu từ DB; trang chủ ISR, lưu nội dung thì `revalidateTag` | **Thùy Linh** (chuyển HTML sang component), **Đức Minh** (truy vấn, cache) | Playwright chụp trang cũ (`legacy/`) và trang mới ở 3 cỡ màn hình (375, 768, 1440 px), khác biệt điểm ảnh dưới 1%; slider, menu mobile, nút lên đầu trang chạy như cũ |
| B4.3 | Form đăng ký đọc cơ sở từ `Campus`, lớp từ `ClassGroup` | **Khánh Vy** | Tắt `showInForm` một lớp trong DB thì lựa chọn biến mất khỏi form sau khi lưu |

### B5. Trang quản trị từng khối

| # | Việc | Phụ trách | Nghiệm thu |
|---|---|---|---|
| B5.1 | Cài đặt chung (nhận diện, liên hệ, tuyển sinh, cam kết) | **Khánh Vy**, **Đức Minh** | Đổi hotline một chỗ thì đổi ở cả 8 vị trí (mục 24, 41-47) trên trang |
| B5.2 | Cơ sở, Lớp học (thêm, sửa, ẩn, kéo thả thứ tự), Ưu đãi, Học phí | **Khánh Vy**, **Đức Minh** | Đổi ưu đãi 20 thành 25 thì cả 5 chỗ trên trang đổi theo; nhắc lệch tuổi Cơ sở 2 hiện trong quản trị nhưng không chặn lưu, tắt được bằng "Đã rà" |
| B5.3 | Sửa 13 khối: form theo schema, chọn token bằng nhãn, xem trước trước khi lưu | **Khánh Vy** | Biên tập viên sửa được mọi mục 1 đến 148 mà không gõ HTML |
| B5.4 | Menu desktop và mobile tách riêng | **Khánh Vy** | Thêm, đổi nhãn, đổi thứ tự, ẩn một mục; trang đổi đúng |
| B5.5 | Nhật ký thay đổi (AuditLog) và trang Người dùng (chỉ admin) | **Đức Minh** | Biên tập viên không vào được trang Người dùng; mỗi lần lưu có một dòng nhật ký |

### B6. Tải ảnh

| # | Việc | Phụ trách | Nghiệm thu |
|---|---|---|---|
| B6.1 | Tải ảnh lên Vercel Blob, kiểm loại file (chỉ JPEG, PNG, WebP), tối đa 10 MB, nén WebP 3 cỡ bằng `sharp`, bắt buộc nhập alt. Lưu ý: hàm Vercel giới hạn thân yêu cầu khoảng 4,5 MB và Server Action mặc định 1 MB (cần xác minh), nên ảnh lớn phải tải thẳng từ trình duyệt lên Blob (`@vercel/blob/client`) rồi mới nén, hoặc nén ở trình duyệt trước khi gửi | **Đức Minh** | Ảnh 5 MB sau nén dưới 400 KB; file `.svg` hay `.exe` đổi đuôi bị từ chối |
| B6.2 | Thư viện ảnh và ô chọn ảnh dùng trong mọi khối | **Khánh Vy** | Chọn ảnh từ thư viện cho banner, trang hiện ảnh mới; không xoá được ảnh đang dùng |

### B7. Tin tức và trang chi tiết bài

| # | Việc | Phụ trách | Nghiệm thu |
|---|---|---|---|
| B7.1 | Bảng Post, Category, API, lọc HTML | **Đức Minh** | Chèn `<script>` vào bài thì bị lọc mất |
| B7.2 | Trình soạn bài, danh sách bài, nháp và xuất bản | **Khánh Vy** | Bài nháp không xem được từ ngoài |
| B7.3 | Trang `/tin-tuc`, `/tin-tuc/[slug]`, `/danh-muc/[slug]` cùng phong cách trang chủ | **Khánh Vy** | Duyệt qua Người soát thực tế trên điện thoại |
| B7.4 | Viết 3 bài mẫu từ thông tin đã có trên trang (không bịa số liệu) | **Mai Anh** | Bài ở trạng thái nháp, chờ nhà trường duyệt |

### B8. SEO

| # | Việc | Phụ trách | Nghiệm thu |
|---|---|---|---|
| B8.1 | `generateMetadata` từ bảng Seo, thêm canonical, `og:url` | **Đức Minh** | Mỗi trang có đúng 1 canonical |
| B8.2 | `sitemap.xml`, `robots.txt` tự sinh (chặn `/admin`) | **Đức Minh** | Sitemap có trang chủ và mọi bài đã xuất bản |
| B8.3 | JSON-LD `Preschool` / `EducationalOrganization` cho 2 cơ sở (địa chỉ, điện thoại, giờ mở cửa lấy từ Campus, SiteSettings). Khi in thẻ `<script type="application/ld+json">` phải thoát `<` thành `\u003c` (kể cả `jsonLdOverride`) | **Đức Minh**, **Mai Anh** | Qua công cụ kiểm tra kết quả nhiều định dạng của Google không lỗi; ô chữ chứa `</script>` không phá vỡ trang |
| B8.4 | Rà title, description, keywords từng trang trong quản trị | **Mai Anh** | Title dưới 60 ký tự, description dưới 160 ký tự (gợi ý, nhà trường quyết chữ) |

### B9. Chuyển ảnh Unsplash và logo

| # | Việc | Phụ trách | Nghiệm thu |
|---|---|---|---|
| B9.1 | Danh sách mọi ảnh Unsplash đang dùng và chỗ dùng, gửi nhà trường xin ảnh thật | **Thùy Linh** | Danh sách đủ 12 ảnh Unsplash khác nhau ở 13 chỗ dùng (gồm og:image) |
| B9.2 | Tải ảnh thật lên, thay logo và favicon emoji khi có file | **Mai Anh** | Không còn URL `images.unsplash.com` trên trang (hoặc danh sách chỗ còn lại kèm lý do) |

### B10. Kiểm thử tổng thể

| # | Việc | Phụ trách | Nghiệm thu |
|---|---|---|---|
| B10.1 | Bộ test đầu cuối: đăng nhập, sửa từng loại nội dung, gửi đăng ký, nhận thông báo | **Đức Minh**, **Khánh Vy** | `pnpm test` và `pnpm test:e2e` xanh |
| B10.2 | Review toàn bộ code, bảo mật, khoá bí mật | **Người review code** | Không còn lỗi mức nặng |
| B10.3 | Thử thật trên 3 điện thoại, 2 trình duyệt máy tính; Lighthouse trang chủ | **Người soát thực tế** | Lighthouse di động: Performance từ 85, SEO từ 95 (mục tiêu); biên bản có ảnh chụp |
| B10.4 | Viết hướng dẫn dùng quản trị ngắn cho nhà trường | **Mai Anh** | Một người không biết kỹ thuật làm theo sửa được ưu đãi và xem đăng ký |

### B11. Xin duyệt deploy

| # | Việc | Phụ trách | Nghiệm thu |
|---|---|---|---|
| B11.1 | Tổng hợp kết quả B2 đến B10, chi phí thật, danh sách biến môi trường cần đặt trên Vercel | **Phương Nam** | Anh Đăng duyệt bằng văn bản |
| B11.2 | Sau khi duyệt: đặt biến môi trường, chạy migration và seed trên DB thật, tạo admin, gắn tên miền, xoá `legacy/` | **Đức Minh** | Trang chạy trên tên miền thật, gửi thử 1 đăng ký thành công, có bản sao lưu đầu tiên |

---

## 7. Các việc cần anh Đăng quyết

1. **Gói Vercel**: dùng Hobby (miễn phí, điều khoản chỉ cho dùng phi thương mại) hay Pro (khoảng 20 USD/tháng, cần xác minh). Đề xuất của Đức Minh: thử Preview trên Hobby, chạy thật bằng Pro hoặc tài khoản của trường để đúng điều khoản.
2. **Ai đứng tên tài khoản** Vercel, Neon, Resend: tài khoản của anh, của trường hay tài khoản dự án riêng. Đề xuất: email của trường để bàn giao về sau.
3. **Kênh báo đăng ký mới** cho nhà trường: email qua Resend (miễn phí, cần tên miền để gửi), Zalo (Zalo OA gửi tin ZNS tính phí theo tin, cần xác minh), hay Telegram bot (miễn phí). Người nhận là ai (Cô Vinh, ban giám hiệu).
4. **Tên miền**: trường đã có tên miền chưa; nếu chưa thì chọn tên và đuôi (`.vn`, `.edu.vn` cần giấy tờ, `.com`).
5. **Tài khoản quản trị ban đầu**: email của những ai, ai là admin, ai là biên tập, ai được xem danh sách đăng ký.
6. **Dữ liệu cá nhân**: có thêm ô đồng ý xử lý dữ liệu cá nhân trong form không (theo Nghị định 13/2023/NĐ-CP và Luật Bảo vệ dữ liệu cá nhân 2025 có hiệu lực từ 2026, cần xác minh văn bản đang áp dụng và yêu cầu cụ thể với trường), và giữ đăng ký bao lâu.
7. **Nơi lưu bản sao lưu** hằng tuần: Google Drive của trường hay chỗ khác.
8. **Email và số Zalo nhận liên hệ của trường**: địa chỉ nào nhận thông báo đăng ký mới, và có công khai email đó trên web không (hiện trang không có email nào).
9. **Số liệu và cam kết**: không chặn tiến độ. Mọi con số giữ nguyên chữ đang có và thành ô sửa được; danh sách 12 điểm nên rà nằm ở mục 5. Anh chỉ cần chuyển danh sách đó cho trường khi giao trang quản trị.
10. **Duyệt B2 làm ngay** theo cách giữ nguyên `index.html` và chỉ nối form vào cơ sở dữ liệu, để nhà trường nhận được đăng ký sớm nhất.
