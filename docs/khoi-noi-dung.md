---
type: spec
status: draft
created: 2026-12-12
source: index.html (1160 dòng, nhánh main tại thời điểm đọc)
author: Thùy Linh
---

# Khối nội dung trang công khai (index.html)

Mục đích: liệt kê mọi khối nội dung đang có trên trang để Đức Minh dựng mô hình dữ liệu cho trang quản trị. Tài liệu chỉ ghi lại hiện trạng, không đề xuất sửa nội dung.

## 1. Danh sách 13 khối theo thứ tự trên trang

| # | Khối | id / dấu hiệu nhận biết | Dòng | Phần tử con |
|---|---|---|---|---|
| 1 | Thanh thông báo | không có id, comment `TOP NOTIFICATION BAR` | 79-98 | nhãn "HOT", câu thông báo, link hotline (tel), dòng "Có dịch vụ xe đưa đón" (ẩn trên điện thoại) |
| 2 | Header và menu | `<header>`, `#mobile-menu-button`, `#mobile-menu` | 100-168 | logo (emoji 🏫), tên trường, nhãn "TK ACADEMY", khẩu hiệu phụ, menu desktop 6 mục, nút CTA "ĐĂNG KÝ HỌC THỬ", nút hamburger, menu mobile 6 mục + 1 nút CTA |
| 3 | Banner | `#banner-block` | 170-284 | nhãn năm học, H1, 3 thẻ nhãn, đoạn giới thiệu, 2 nút (đăng ký, gọi), 2 ô địa chỉ cơ sở, ảnh chính + chú thích 2 dòng, badge "TK ACADEMY", badge "Xe đưa đón", sóng trang trí |
| 4 | Tổng quan và form đăng ký | `#tong-quan`, form nằm trong `#dang-ky` | 286-452 | nhãn, H2, mô tả; cột 1: form (2 ô chữ, chọn cơ sở 2 lựa chọn, chọn lớp 7 lựa chọn, SĐT, email, nút gửi, dòng cam kết); cột 2: "LỢI THẾ VƯỢT TRỘI" 5 ý + link hotline; cột 3: slider `.uommam-swiper` 3 ảnh, mỗi ảnh 2 dòng chú thích |
| 5 | Môi trường học tập | `#moi-truong-hoc-tap` | 454-516 | nhãn, H2, mô tả, 4 thẻ (icon emoji, tiêu đề, mô tả) |
| 6 | Ưu điểm nổi bật | `#uu-diem` | 518-636 | nhãn, H2, mô tả, slider `.swiper-activities` 5 thẻ (ảnh, alt, tiêu đề, mô tả) |
| 7 | Cơ sở vật chất | `#co-so-vat-chat` | 638-737 | nhãn, H2, mô tả, slider `.swiper-campus-full` 3 ảnh (ảnh, alt, nhãn, tiêu đề, mô tả), 2 thẻ địa chỉ (tiêu đề, địa chỉ, ghi chú) |
| 8 | Các lớp học | `#cac-lop-hoc` | 739-875 | nhãn, H2, mô tả, 6 thẻ lớp (độ tuổi, emoji, tên, tên tiếng Anh/phụ đề, mô tả, nhãn chân thẻ, link đăng ký) |
| 9 | Quy trình 5 bước | KHÔNG có id, comment `BLOCK 6: 05 BƯỚC ĐẾN TRƯỜNG` | 877-935 | nhãn, H2, 5 bước (số, tiêu đề, mô tả) |
| 10 | Học phí và ưu đãi | `#hoc-phi` | 937-1033 | nhãn, H2, mô tả, 3 mục mở/gập `<details>` (mục 1 mở sẵn), nút "NHẬN BÁO PHÍ CHI TIẾT & ƯU ĐÃI" |
| 11 | Footer | `#foooter-block` (id gõ sai 3 chữ o) | 1035-1111 | logo emoji, tên, khẩu hiệu, đoạn giới thiệu, nút gọi, nút Zalo; cột Cơ sở 1 (địa chỉ, ghi chú, giờ mở cửa); cột Cơ sở 2 (địa chỉ, dịch vụ, hotline); dòng bản quyền, khẩu hiệu 4 giá trị |
| 12 | Nút nổi | `.floating-actions`, `#back-to-top` | 1113-1129 | nút gọi hotline, nút Zalo, nút lên đầu trang |
| 13 | Hộp báo đăng ký thành công | `#success-modal` | 1131-1149 | emoji, tiêu đề, câu cảm ơn (chèn tên phụ huynh), 2 dòng cam kết (chèn SĐT), nút "ĐÃ HIỂU" |

Không có khối "Liên hệ" riêng: thông tin liên hệ rải ở khối 1, 3, 4, 7, 11, 12.

Phần `<head>` (dòng 7-22) chứa SEO: title, description, keywords, author, og:type, og:title, og:description, og:image, favicon emoji 🌱.

## 2. Giá trị ban đầu (chép nguyên văn từ index.html)

Quy ước: cột "Nguyên văn" chép đúng chữ trong file, giữ nguyên hoa thường, dấu câu, ký hiệu HTML (`&rarr;`, `&copy;`). Thẻ `<strong>`, `<em>`, `<br>` được bỏ, chữ bên trong giữ nguyên. Không sửa, không suy đoán giá trị nào.

### 2.1. Số liệu và cam kết cần thành trường sửa được

| # | Mục | Khối | Nguyên văn | Dòng |
|---|---|---|---|---|
| 1 | Ưu đãi 20% | Thanh thông báo | Tuyển sinh năm học mới: Tặng 1 tuần học thử trải nghiệm miễn phí & Ưu đãi học phí 20%! | 84 |
| 2 | Ưu đãi 20% | Form đăng ký | Đăng ký sớm nhận ngay ưu đãi 20% & Balo đồng phục | 318 |
| 3 | Ưu đãi 20% | Lợi thế vượt trội | Ưu đãi lên đến 20% học phí cùng nhiều phần quà hấp dẫn cho năm học mới. | 383 |
| 4 | Ưu đãi 20% | Học phí, mục 1 | Đang áp dụng ưu đãi giảm 20% học phí khi đóng theo học kỳ/năm! | 973 |
| 5 | Ưu đãi 20% | Hộp thành công | • Suất ưu đãi 20% học phí & 1 tuần trải nghiệm miễn phí đã được giữ cho bé. | 1143 |
| 6 | 10% bé thứ hai | Học phí, mục 3 | 🎁 Giảm 10% học phí cho bé thứ hai: Nếu gia đình có 2 bé ruột cùng theo học. | 1017 |
| 7 | 30 bé đầu tháng | Học phí, mục 3 | 🎁 Tặng 1 tuần học thử miễn phí: Cho 30 bé đăng ký sớm nhất trong tháng. | 1016 |
| 8 | 1 tuần học thử | Banner, nút | ĐĂNG KÝ HỌC THỬ 1 TUẦN | 210 |
| 9 | 1 tuần học thử | Lợi thế vượt trội | 01 tuần học thử miễn phí để bé làm quen trường lớp một cách tự nhiên, vui vẻ. | 386 |
| 10 | 1 tuần học thử | Quy trình, bước 3 | 01 Tuần Học Thử / Bé được trải nghiệm học thử hoàn toàn miễn phí để làm quen và thích nghi. | 912-913 |
| 11 | 1 tuần học thử | SEO og:description | Nhận trẻ từ 6 tháng - 6 tuổi & Bán trú tiểu học. Có dịch vụ xe đưa đón tận nơi. Đăng ký nhận 1 tuần học thử miễn phí! | 18 |
| 12 | Camera 24/7 | Môi trường, thẻ 2 (tiêu đề) | An Toàn Tuyệt Đối & Camera 24/7 | 487 |
| 13 | Camera 24/7 | Môi trường, thẻ 2 (mô tả) | Nội thất bo tròn góc, thảm sàn chống trơn trượt. Hệ thống camera trực tuyến giúp ba mẹ có thể dõi theo từng khoảnh khắc con sinh hoạt mọi lúc mọi nơi. | 489 |
| 14 | 100% giáo viên đạt chuẩn | Ưu điểm, thẻ 1 | 100% giáo viên đạt chuẩn sư phạm mầm non, tận tụy và giàu tình thương yêu con trẻ. | 552 |
| 15 | 100% nguyên liệu | Môi trường, thẻ 3 | Thực đơn 3 bữa/ngày phong phú, đảm bảo đủ 4 nhóm chất dinh dưỡng, nguồn nguyên liệu sạch hữu cơ có nguồn gốc kiểm định an toàn 100%. | 499 |
| 16 | Giờ mở cửa (chỉ có ở Cơ sở 1) | Footer, cột Cơ sở 1 | Thời gian mở cửa: Thứ 2 - Thứ 7 (6:30 - 18:00) | 1079 |
| 17 | Gọi lại 15 phút | Form đăng ký, chân form | Cam kết bảo mật thông tin • Cô Vinh sẽ liên hệ hỗ trợ trong 15 phút! | 363 |
| 18 | Gọi lại 15 phút | Hộp thành công | • Cô Vinh sẽ liên hệ qua SĐT: ... trong vòng 15 phút. | 1142 |
| 19 | Năm học | Banner, nhãn | CHÀO ĐÓN NĂM HỌC MỚI 2026 - 2027 | 183 |
| 20 | Năm học | Tổng quan, nhãn | Tuyển Sinh Năm Học 2026 - 2027 | 293 |
| 21 | Năm học | Học phí, H2 | BIỂU PHÍ & CHÍNH SÁCH ƯU ĐÃI NĂM HỌC 2026 | 946 |
| 22 | Năm bản quyền | Footer | &copy; 2026 Trường Mầm Non Việt Ý - Bán Trú TK Academy. All rights reserved. | 1104 |

### 2.2. Tuổi nhận trẻ (chung và theo từng cơ sở)

| # | Phạm vi | Khối | Nguyên văn | Dòng |
|---|---|---|---|---|
| 23 | Chung | SEO title | Trường Mầm Non Việt Ý & Bán Trú TK Academy \| Tuyển Sinh 6 Tháng - 6 Tuổi & Bán Trú Tiểu Học | 7 |
| 24 | Chung | SEO description | Trường Mầm Non Việt Ý & Bán trú TK Academy tại Thới An, Quận 12. Tuyển sinh trẻ từ 6 tháng - 6 tuổi & Bán trú tiểu học. Có dịch vụ xe đưa đón. Hotline: 0363.839.446 (Ms. Vinh) | 9 |
| 25 | Chung | Banner, thẻ nhãn 1 | 👶 Nhận trẻ 6 tháng - 6 tuổi | 193 |
| 26 | Chung | Tổng quan, H2 | MẦM NON VIỆT Ý NHẬN HỌC SINH TỪ 6 THÁNG ĐẾN 6 TUỔI | 296-297 |
| 27 | Cơ sở 1 | Học phí, mục 1 | • Nhóm Trẻ (6 tháng - 24 tháng): Chăm sóc chuyên sâu 1-1, bao gồm bữa ăn dặm dinh dưỡng, sữa và hoa quả theo cữ. | 969 |
| 28 | Cơ sở 1 | Học phí, mục 1 | • Khối Mẫu Giáo (3 - 6 tuổi): Đã bao gồm chương trình chuẩn mầm non, làm quen tiếng Anh, năng khiếu và kỹ năng sống. | 970 |
| 29 | Cơ sở 2 | Học phí, mục 2 | • Mầm Non Toàn Diện: Đầy đủ các độ tuổi từ 18 tháng đến 6 tuổi với mức học phí ưu đãi cho phụ huynh khu vực TX43 và lân cận. | 993 |
| 30 | Cơ sở 2 | Footer, cột Cơ sở 2 | Dịch vụ nổi bật: Nhận bé 6 tháng - 6 tuổi & Bán trú tiểu học TK Academy, có xe đưa đón tận nơi. | 1093 |

Ghi chú: Cơ sở 2 có hai giá trị khác nhau trên cùng trang (dòng 993 ghi 18 tháng, dòng 1093 ghi 6 tháng). Chép nguyên cả hai, không chọn.

### 2.3. Địa chỉ 2 cơ sở

| # | Cơ sở | Khối | Nguyên văn | Dòng |
|---|---|---|---|---|
| 31 | Cơ sở 1 | Banner | Cơ sở 1: 511/14 Tô Ngọc Vân, Thới An, Q.12 (Cổng sau TH Nguyễn Văn Thệ) | 224 |
| 32 | Cơ sở 2 | Banner | Cơ sở 2: Số 33 - Đường TX43, Thới An, Q.12 | 228 |
| 33 | Cơ sở 1 | Form, lựa chọn (value / chữ hiện) | value="Cơ sở 1: 511/14 Tô Ngọc Vân, Thới An" / Cơ sở 1: 511/14 Tô Ngọc Vân, P. Thới An | 332 |
| 34 | Cơ sở 2 | Form, lựa chọn (value / chữ hiện) | value="Cơ sở 2: Số 33 - TX43, Thới An" / Cơ sở 2: Số 33 - TX43, P. Thới An | 333 |
| 35 | Cơ sở 1 | Cơ sở vật chất, thẻ 1 | CƠ SỞ 1 - TÔ NGỌC VÂN / Địa chỉ: 511/14 Tô Ngọc Vân, P. Thới An, Quận 12, TP.HCM / (Ngay cổng sau trường Tiểu học Nguyễn Văn Thệ - cực kỳ thuận tiện đón bé bán trú) | 712-718 |
| 36 | Cơ sở 2 | Cơ sở vật chất, thẻ 2 | CƠ SỞ 2 - ĐƯỜNG TX43 / Địa chỉ: Số 33 - Đường TX43, P. Thới An, Quận 12, TP.HCM / (Khuôn viên yên tĩnh, an ninh, thoáng đãng, có bãi đậu xe ô tô đón con thuận tiện) | 725-731 |
| 37 | Cơ sở 1 | Học phí, tiêu đề mục 1 | Biểu Phí Cơ Sở 1: 511/14 Tô Ngọc Vân, P. Thới An | 963 |
| 38 | Cơ sở 2 | Học phí, tiêu đề mục 2 | Biểu Phí Cơ Sở 2: Số 33 - Đường TX43, P. Thới An | 987 |
| 39 | Cơ sở 1 | Footer | CƠ SỞ 1 (TÔ NGỌC VÂN) / Địa chỉ: 511/14 Tô Ngọc Vân, P. Thới An, Quận 12, TP.HCM / (Cổng sau trường Tiểu học Nguyễn Văn Thệ) | 1070-1076 |
| 40 | Cơ sở 2 | Footer | CƠ SỞ 2 (TX43) / Địa chỉ: Số 33 - Đường TX43, P. Thới An, Quận 12, TP.HCM | 1087-1090 |

### 2.4. Liên hệ: số điện thoại, email, mạng xã hội

| # | Mục | Khối | Nguyên văn | Dòng |
|---|---|---|---|---|
| 41 | Hotline | Thanh thông báo | href="tel:0363839446" / Hotline: 0363.839.446 (Ms. Vinh) | 87-89 |
| 42 | Hotline | Banner, nút gọi | href="tel:0363839446" / 0363.839.446 (Ms. Vinh) | 212-216 |
| 43 | Hotline | Tổng quan, cột 2 | href="tel:0363839446" / Hotline tư vấn nhanh / Ms. Vinh | 398-402 |
| 44 | Hotline | Quy trình, bước 1 | Điền form hoặc gọi hotline 0363.839.446 để nhận tư vấn học phí & lớp học. | 897 |
| 45 | Hotline | Footer, nút | href="tel:0363839446" / 0363.839.446 (Ms. Vinh) | 1056-1058 |
| 46 | Hotline / Zalo | Footer, cột Cơ sở 2 | Hotline / Zalo tiếp nhận hồ sơ: 0363.839.446 | 1096 |
| 47 | Hotline | Nút nổi | href="tel:0363839446" title="Gọi hotline 0363.839.446" | 1116 |
| 48 | Zalo | Footer, nút | href="https://zalo.me/0363839446" / Zalo Tư Vấn | 1060-1061 |
| 49 | Zalo | Nút nổi | href="https://zalo.me/0363839446" title="Chat Zalo Ms. Vinh" / Zalo | 1121-1122 |
| 50 | Email | Toàn trang | KHÔNG có email liên hệ của trường (chỉ có ô nhập email của phụ huynh trong form, dòng 350) | 350 |
| 51 | Facebook, YouTube, TikTok... | Toàn trang | KHÔNG có link mạng xã hội nào ngoài Zalo | - |

### 2.5. Sáu thẻ lớp (khối Các lớp học)

| # | Lớp | Độ tuổi (nhãn) | Emoji | Tên | Phụ đề | Mô tả | Nhãn chân thẻ / link | Dòng |
|---|---|---|---|---|---|---|---|---|
| 52 | 1 | 6 - 12 Tháng | 🍼 | LỚP NHÀ TRẺ NHỎ | Pre-Nursery | Chế độ chăm sóc 1-1 chu đáo, massage vận động sớm, luyện lẫy, bò, tập đi và tập phản xạ thị giác - thính giác trong không gian vô trùng ấm áp. | Sĩ số giới hạn / Đăng ký lớp &rarr; | 762-773 |
| 53 | 2 | 12 - 24 Tháng | 🧸 | LỚP NHÀ TRẺ | Nursery | Tập nói, mở rộng vốn từ, làm quen với âm nhạc, trò chơi nhận biết màu sắc và hình khối. Rèn nếp tự xúc ăn và thói quen tự lập cơ bản. | Sĩ số giới hạn / Đăng ký lớp &rarr; | 781-792 |
| 54 | 3 | 3 - 4 Tuổi | 🎨 | LỚP MẦM | Pre-School | Khám phá thế giới qua các giác quan theo phương pháp Montessori. Phát triển năng khiếu vẽ, múa, kịch nghệ và kỹ năng tương tác bạn bè. | Giáo trình Montessori / Đăng ký lớp &rarr; | 800-811 |
| 55 | 4 | 4 - 5 Tuổi | 🧩 | LỚP CHỒI | Pre-Kindergarten | Phát triển tư duy logic, làm quen toán mầm non, khám phá khoa học vui qua thí nghiệm và tăng cường phản xạ giao tiếp tiếng Anh tự tin. | Tư duy logic & Tiếng Anh / Đăng ký lớp &rarr; | 819-830 |
| 56 | 5 | 5 - 6 Tuổi | 🎓 | LỚP LÁ (TIỀN TIỂU HỌC) | Kindergarten | Trang bị hành trang toàn diện vào Lớp 1: Rèn tư thế ngồi chuẩn, cầm bút đúng, làm quen chữ cái, ghép vần, toán tư duy và tâm lý tự tin đến trường. | Vững vàng vào Lớp 1 / Đăng ký lớp &rarr; | 838-849 |
| 57 | 6 | Lớp 1 - Lớp 5 | 🥋 | BÁN TRÚ TK ACADEMY | Bán Trú Tiểu Học Có Xe Đưa Đón | Đón tại cổng trường, lo cơm trưa dinh dưỡng, ngủ trưa máy lạnh. Chiều có giáo viên kèm giải bài tập, rèn chữ đẹp, bồi dưỡng võ thuật Karate & bóng đá. | Có dịch vụ xe đưa đón / Đăng ký ngay &rarr; | 857-868 |

Mỗi thẻ có màu viền riêng (orange, amber, emerald, sky, purple, indigo); đây là thuộc tính giao diện, Đức Minh quyết có cho sửa hay không.

### 2.6. Lựa chọn lớp trong form đăng ký (`select name="ChuongTrinh"`)

| # | value | Chữ hiện | Dòng |
|---|---|---|---|
| 58 | (trống, disabled) | Chọn lớp/cấp học quan tâm: * | 338 |
| 59 | Nhà trẻ nhỏ: 6 - 12 tháng | Lớp Nhà trẻ nhỏ (6 - 12 tháng) | 339 |
| 60 | Nhà trẻ: 12 - 24 tháng | Lớp Nhà trẻ (12 - 24 tháng) | 340 |
| 61 | Mẫu giáo bé: 24 - 36 tháng | Lớp Mẫu giáo bé (24 - 36 tháng) | 341 |
| 62 | Mầm non Mầm: 3 - 4 tuổi | Lớp Mầm (3 - 4 tuổi) | 342 |
| 63 | Mầm non Chồi: 4 - 5 tuổi | Lớp Chồi (4 - 5 tuổi) | 343 |
| 64 | Mầm non Lá: 5 - 6 tuổi | Lớp Lá (5 - 6 tuổi - Chuẩn bị vào Lớp 1) | 344 |
| 65 | Bán trú tiểu học TK Academy (Lớp 1-5) | Bán trú Tiểu học TK Academy (Lớp 1 - Lớp 5) | 345 |

Ghi chú: form có 7 lựa chọn, khối Các lớp học có 6 thẻ. Lựa chọn "Mẫu giáo bé (24 - 36 tháng)" (dòng 341) không có thẻ lớp tương ứng.

Các ô khác của form (giữ để dựng bảng Đăng ký): `HoVaTen` "Họ và tên phụ huynh *" (324), `DoTuoi` "Tên và độ tuổi của bé (VD: Bé Bo 2 tuổi) *" (327), `CoSoQuanTam` "Chọn cơ sở quan tâm: *" (331), `SoDienThoai` "Số điện thoại *" (349), `Email` "Email (nếu có)" (350), nút "GỬI THÔNG TIN ĐĂNG KÝ" (356). Thông báo lỗi trong `js/main.js` dòng 156: "Phụ huynh vui lòng nhập đầy đủ Họ Tên và Số Điện Thoại để trường liên hệ tư vấn ạ!". Dữ liệu hiện chỉ lưu `localStorage` khoá `viety_leads` (`js/main.js` dòng 160-172).

### 2.7. Quy trình 5 bước

| # | Bước | Tiêu đề | Mô tả | Dòng |
|---|---|---|---|---|
| 66 | Nhãn / H2 | Quy Trình Nhập Học Nhanh Chóng | 05 BƯỚC TRỞ THÀNH "TÂN THÀNH VIÊN" MẦM NON VIỆT Ý | 883-886 |
| 67 | 1 | Đăng Ký Tư Vấn | Điền form hoặc gọi hotline 0363.839.446 để nhận tư vấn học phí & lớp học. | 896-897 |
| 68 | 2 | Tham Quan Trường | Ba mẹ cùng bé đến trải nghiệm trực tiếp lớp học, sân chơi và gặp gỡ các cô. | 904-905 |
| 69 | 3 | 01 Tuần Học Thử | Bé được trải nghiệm học thử hoàn toàn miễn phí để làm quen và thích nghi. | 912-913 |
| 70 | 4 | Hoàn Tất Hồ Sơ | Làm thủ tục nhập học nhanh gọn và nhận bộ đồng phục, balo xinh xắn. | 920-921 |
| 71 | 5 | Chính Thức Đi Học | Chào đón bé yêu vào ngôi nhà hạnh phúc Việt Ý & Bán trú TK Academy! | 928-929 |

### 2.8. Ba mục học phí

| # | Mục | Thành phần | Nguyên văn | Dòng |
|---|---|---|---|---|
| 72 | Đầu khối | Nhãn / H2 / mô tả | Học Phí Hợp Lý - Minh Bạch / BIỂU PHÍ & CHÍNH SÁCH ƯU ĐÃI NĂM HỌC 2026 / Cam kết học phí phù hợp với ngân sách của đa số gia đình, hoàn toàn không phát sinh chi phí ẩn trong năm học. | 943-949 |
| 73 | 1 (mở sẵn) | Tiêu đề | Biểu Phí Cơ Sở 1: 511/14 Tô Ngọc Vân, P. Thới An | 963 |
| 74 | 1 | Dòng 1 | • Nhóm Trẻ (6 tháng - 24 tháng): Chăm sóc chuyên sâu 1-1, bao gồm bữa ăn dặm dinh dưỡng, sữa và hoa quả theo cữ. | 969 |
| 75 | 1 | Dòng 2 | • Khối Mẫu Giáo (3 - 6 tuổi): Đã bao gồm chương trình chuẩn mầm non, làm quen tiếng Anh, năng khiếu và kỹ năng sống. | 970 |
| 76 | 1 | Dòng 3 | • Khối Bán Trú TK Academy (Tiểu học): Bao gồm đón tại cổng trường, ăn trưa, phòng ngủ máy lạnh, kèm bài vở buổi chiều. | 971 |
| 77 | 1 | Hộp ghi chú / link | Đang áp dụng ưu đãi giảm 20% học phí khi đóng theo học kỳ/năm! / Nhận bảng phí chi tiết | 973-974 |
| 78 | 2 | Tiêu đề | Biểu Phí Cơ Sở 2: Số 33 - Đường TX43, P. Thới An | 987 |
| 79 | 2 | Dòng 1 | • Mầm Non Toàn Diện: Đầy đủ các độ tuổi từ 18 tháng đến 6 tuổi với mức học phí ưu đãi cho phụ huynh khu vực TX43 và lân cận. | 993 |
| 80 | 2 | Dòng 2 | • Bán Trú Tiểu Học: Có lớp rèn chữ, võ thuật và bóng đá phát triển thể chất. | 994 |
| 81 | 2 | Hộp ghi chú / link | Hỗ trợ xe đưa đón tận nơi theo lộ trình phụ huynh yêu cầu. / Nhận bảng phí chi tiết | 996-997 |
| 82 | 3 | Tiêu đề | Chính Sách Miễn Giảm & Quà Tặng Nhập Học | 1010 |
| 83 | 3 | Dòng 1 | 🎁 Tặng 1 tuần học thử miễn phí: Cho 30 bé đăng ký sớm nhất trong tháng. | 1016 |
| 84 | 3 | Dòng 2 | 🎁 Giảm 10% học phí cho bé thứ hai: Nếu gia đình có 2 bé ruột cùng theo học. | 1017 |
| 85 | 3 | Dòng 3 | 🎁 Tặng bộ quà chào đón: Balo cao cấp, nón đồng phục và bình nước an toàn cho bé. | 1018 |
| 86 | Cuối khối | Nút | NHẬN BÁO PHÍ CHI TIẾT & ƯU ĐÃI | 1028 |

Ghi chú: trang không có con số học phí (đồng) nào.

### 2.9. Menu desktop và mobile

| # | Đích (href) | Nhãn desktop (dòng) | Nhãn mobile (dòng) |
|---|---|---|---|
| 87 | #tong-quan | Tổng quan (125) | Tổng quan (157) |
| 88 | #moi-truong-hoc-tap | Môi trường (126) | Môi trường học tập (158) |
| 89 | #uu-diem | Ưu điểm (127) | Ưu điểm nổi bật (159) |
| 90 | #co-so-vat-chat | Cơ sở vật chất (128) | Cơ sở vật chất (160) |
| 91 | #cac-lop-hoc | Các lớp học (129) | Các lớp mầm non & bán trú (161) |
| 92 | #hoc-phi | Học phí (130) | Biểu phí & Ưu đãi (162) |
| 93 | #dang-ky (nút CTA) | ĐĂNG KÝ HỌC THỬ (137) | ĐĂNG KÝ TƯ VẤN NGAY (164) |

Menu không có mục trỏ tới khối Quy trình 5 bước (khối này không có id).

### 2.10. Thanh thông báo

| # | Thành phần | Nguyên văn | Dòng |
|---|---|---|---|
| 94 | Nhãn | HOT | 83 |
| 95 | Câu thông báo | Tuyển sinh năm học mới: Tặng 1 tuần học thử trải nghiệm miễn phí & Ưu đãi học phí 20%! | 84 |
| 96 | Hotline | Hotline: 0363.839.446 (Ms. Vinh) | 89 |
| 97 | Dòng phụ | Có dịch vụ xe đưa đón | 94 |

### 2.11. Header (ngoài menu)

| # | Thành phần | Nguyên văn | Dòng |
|---|---|---|---|
| 98 | Logo | 🏫 (emoji, không có file ảnh) | 109 |
| 99 | Tên trường | MẦM NON VIỆT Ý | 114 |
| 100 | Nhãn | TK ACADEMY | 117 |
| 101 | Khẩu hiệu phụ | Bán trú tiểu học • Có xe đưa đón | 118 |

### 2.12. Footer

| # | Thành phần | Nguyên văn | Dòng |
|---|---|---|---|
| 102 | Logo | 🏫 | 1045 |
| 103 | Tên | TRƯỜNG MẦM NON VIỆT Ý | 1048 |
| 104 | Khẩu hiệu | BÁN TRÚ TK ACADEMY • CÓ DỊCH VỤ XE ĐƯA ĐÓN | 1049 |
| 105 | Giới thiệu | Ngôi trường hạnh phúc nơi mỗi đứa trẻ được lắng nghe, thấu hiểu và phát huy tối đa tiềm năng của chính mình. Môi trường an toàn, chuẩn mực và tràn ngập tình yêu thương. | 1053 |
| 106 | Nút gọi | 0363.839.446 (Ms. Vinh) | 1058 |
| 107 | Nút Zalo | Zalo Tư Vấn | 1061 |
| 108 | Cột Cơ sở 1 | CƠ SỞ 1 (TÔ NGỌC VÂN) / Địa chỉ: 511/14 Tô Ngọc Vân, P. Thới An, Quận 12, TP.HCM / (Cổng sau trường Tiểu học Nguyễn Văn Thệ) / Thời gian mở cửa: Thứ 2 - Thứ 7 (6:30 - 18:00) | 1070-1079 |
| 109 | Cột Cơ sở 2 | CƠ SỞ 2 (TX43) / Địa chỉ: Số 33 - Đường TX43, P. Thới An, Quận 12, TP.HCM / Dịch vụ nổi bật: Nhận bé 6 tháng - 6 tuổi & Bán trú tiểu học TK Academy, có xe đưa đón tận nơi. / Hotline / Zalo tiếp nhận hồ sơ: 0363.839.446 | 1087-1096 |
| 110 | Bản quyền | &copy; 2026 Trường Mầm Non Việt Ý - Bán Trú TK Academy. All rights reserved. | 1104 |
| 111 | Khẩu hiệu cuối | Yêu thương • Tận tâm • Trí tuệ • Hạnh phúc | 1106 |

Ghi chú: Cột Cơ sở 2 không có giờ mở cửa.

### 2.13. Các khối còn lại (để mô hình dữ liệu phủ đủ 13 khối)

| # | Khối | Thành phần | Nguyên văn | Dòng |
|---|---|---|---|---|
| 112 | Banner | Nhãn | CHÀO ĐÓN NĂM HỌC MỚI 2026 - 2027 | 183 |
| 113 | Banner | H1 | TRƯỜNG MẦM NON / VIỆT Ý | 187-188 |
| 114 | Banner | 3 thẻ nhãn | 👶 Nhận trẻ 6 tháng - 6 tuổi / 🎒 Bán trú TK Academy (Tiểu học) / 🚌 Có dịch vụ xe đưa đón | 193-199 |
| 115 | Banner | Đoạn giới thiệu | Nơi khơi nguồn hạnh phúc và chắp cánh ước mơ cho con yêu. Chương trình giáo dục toàn diện kết hợp phương pháp hiện đại Montessori & Reggio Emilia, rèn luyện kỹ năng tự lập, bồi dưỡng năng khiếu và chăm sóc dinh dưỡng chuẩn quốc tế. | 204 |
| 116 | Banner | Ảnh chính / alt / chú thích | https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=800&q=80 / Cô giáo và các bé mầm non Việt Ý vui học / Không gian hạnh phúc / Mỗi ngày đến trường là một ngày vui rạng rỡ | 239-245 |
| 117 | Banner | Badge 1 | TK / Hệ Thống / TK ACADEMY / Unlock Your True Potential | 252-257 |
| 118 | Banner | Badge 2 | Xe đưa đón an toàn / Phục vụ tận tâm 2 chiều | 267-268 |
| 119 | Tổng quan | Nhãn / H2 / mô tả | Tuyển Sinh Năm Học 2026 - 2027 / MẦM NON VIỆT Ý NHẬN HỌC SINH TỪ 6 THÁNG ĐẾN 6 TUỔI / Tạo dựng nền móng vững chắc về thể chất, tư duy trí tuệ và tình cảm xã hội trong những năm tháng đầu đời. | 293-300 |
| 120 | Tổng quan | Đầu form | Đăng Ký Trực Tuyến / TƯ VẤN & THAM QUAN TRƯỜNG | 313-316 |
| 121 | Tổng quan | Cột 2: nhãn / tiêu đề | LỢI THẾ VƯỢT TRỘI / Vì sao phụ huynh luôn an tâm gửi gắm tại Việt Ý? | 372-375 |
| 122 | Tổng quan | Cột 2: ý 1 | Đào tạo chuẩn mầm non tích hợp phương pháp Montessori & phát triển tư duy sáng tạo. | 380 |
| 123 | Tổng quan | Cột 2: ý 4 | Dịch vụ xe đưa đón an toàn tiện lợi cho quý phụ huynh bận rộn. | 389 |
| 124 | Tổng quan | Cột 2: ý 5 | Chế độ dinh dưỡng học đường đạt chuẩn an toàn vệ sinh thực phẩm, thực đơn thay đổi hàng ngày. | 392 |
| 125 | Tổng quan | Slider ảnh 1 | photo-1503454537195-1dcabb73ffb9 / Bé vui học tại Mầm Non Việt Ý / Vui chơi sáng tạo / Khám phá tiềm năng của bé | 412-417 |
| 126 | Tổng quan | Slider ảnh 2 | photo-1596464716127-f2a8298223af / Lớp học năng khiếu / Bán trú tiểu học / Rèn chữ & bồi dưỡng năng khiếu | 423-428 |
| 127 | Tổng quan | Slider ảnh 3 | photo-1544717305-2782549b5136 / Bữa ăn dinh dưỡng chuẩn khoa học / Dinh dưỡng chuẩn y khoa / Bé phát triển khỏe mạnh | 434-439 |
| 128 | Môi trường | Nhãn / H2 / mô tả | Không Gian Nuôi Dưỡng Tuổi Thơ / MÔI TRƯỜNG HỌC TẬP AN TOÀN - THÂN THIỆN - ĐẦY CẢM HỨNG / Tại Mầm Non Việt Ý & Bán Trú TK Academy, mỗi góc phòng học, sân chơi đều được thiết kế tỉ mỉ nhằm kích thích trí tò mò, sự tự tin và lòng yêu thích học hỏi tự nhiên của trẻ. | 460-466 |
| 129 | Môi trường | Thẻ 1 | ☀️ / Không Gian Mở Ngập Tràn Ánh Sáng / Hệ thống phòng học rộng rãi, máy lạnh thoáng mát, tận dụng tối đa ánh sáng và gió tự nhiên, giúp bảo vệ thị lực và sức khỏe hô hấp cho bé. | 475-479 |
| 130 | Môi trường | Thẻ 2 | 🛡️ / (xem mục 12, 13) | 485-489 |
| 131 | Môi trường | Thẻ 3 | 🥗 / Dinh Dưỡng Học Đường Chuẩn Y Khoa / (xem mục 15) | 495-499 |
| 132 | Môi trường | Thẻ 4 | 🚌 / Dịch Vụ Xe Đưa Đón Tận Tình / Xe đưa đón đời mới, có cô giáo phụ trách chăm sóc từng bé suốt lộ trình. Đưa đón đúng giờ, an toàn tuyệt đối khu vực Thới An & lân cận. | 505-509 |
| 133 | Ưu điểm | Nhãn / H2 / mô tả | Vì Sao Chọn Việt Ý & TK Academy / ƯU ĐIỂM GIÁO DỤC VƯỢT TRỘI / Chương trình học cân bằng giữa kiến thức học thuật, kỹ năng mềm và thể chất, giúp bé tự tin hội nhập tương lai. | 525-532 |
| 134 | Ưu điểm | Thẻ 1 | photo-1544717302-de2939b7ef71 / Giáo viên tận tâm / Đội Ngũ Giáo Viên Giỏi, Yêu Nghề, Mến Trẻ / (mô tả xem mục 14) | 544-552 |
| 135 | Ưu điểm | Thẻ 2 | photo-1509062522246-3755977927d7 / Hoạt động ngoại khóa / Hoạt Động Ngoại Khóa & Trải Nghiệm Sinh Động / Tham quan dã ngoại, lễ hội văn hóa và các ngày hội thể thao định kỳ bổ ích. | 562-570 |
| 136 | Ưu điểm | Thẻ 3 | photo-1587654780291-39c9404d746b / Làm quen tiếng Anh / Tiếng Anh Phản Xạ Tự Nhiên Cho Bé / Học tiếng Anh qua bài hát, trò chơi tương tác, thẩm thấu ngôn ngữ thứ hai dễ dàng. | 580-588 |
| 137 | Ưu điểm | Thẻ 4 | photo-1516627145497-ae6968895b74 / Bán trú tiểu học / Bán Trú TK Academy Chuyên Nghiệp / Kèm cặp bài vở, rèn chữ đẹp, bồi dưỡng võ thuật Karate & bóng đá bán trú cho học sinh tiểu học. | 598-606 |
| 138 | Ưu điểm | Thẻ 5 | photo-1502086223501-7ea6ecd79368 / Gắn kết gia đình / Gắn Kết Bền Chặt Giữa Nhà Trường & Gia Đình / Cập nhật nhật ký bữa ăn, giấc ngủ và hình ảnh sinh hoạt của bé đến phụ huynh mỗi ngày. | 616-624 |
| 139 | Cơ sở vật chất | Nhãn / H2 / mô tả | Không Gian Chuẩn Mầm Non Hiện Đại / CƠ SỞ VẬT CHẤT KHANG TRANG TẠI 2 CƠ SỞ / Được đầu tư bài bản với sân chơi ngoài trời rộng mát, phòng học chuẩn hóa, phòng chức năng nghệ thuật và hệ thống tiện ích tối ưu cho con. | 644-650 |
| 140 | Cơ sở vật chất | Ảnh 1 | photo-1580582932707-520aed937b7b / Phòng học mầm non rộng rãi / Phòng Học Chính / Phòng Học Máy Lạnh Thoáng Mát, Tràn Ngập Ánh Sáng / Trang bị góc đọc sách, góc xây dựng, đồ chơi thông minh chuẩn an toàn mầm non. | 661-667 |
| 141 | Cơ sở vật chất | Ảnh 2 | photo-1562774053-701939374585 / Sân chơi ngoài trời / Sân Chơi Vận Động / Khu Vui Chơi Liên Hoàn Cầu Trượt & Thể Thao / Sàn lót đệm an toàn, nơi trẻ rèn luyện thể lực và vui đùa sảng khoái mỗi ngày. | 674-680 |
| 142 | Cơ sở vật chất | Ảnh 3 | photo-1544717305-2782549b5136 / Bếp ăn một chiều / Bếp Ăn Vệ Sinh / Khu Bếp Ăn Một Chiều Chuẩn An Toàn Vệ Sinh / Dụng cụ inox tiệt trùng nhiệt độ cao, nguồn nước tinh khiết uống tại vòi. | 687-693 |
| 143 | Các lớp học | Nhãn / H2 / mô tả | Lộ Trình Đào Tạo Phù Hợp Từng Lứa Tuổi / CÁC KHỐI LỚP MẦM NON & BÁN TRÚ TIỂU HỌC / Giáo trình thiết kế khoa học, tôn trọng sự phát triển cá nhân và tâm sinh lý của từng bé. | 745-751 |
| 144 | Nút nổi | 3 nút | tel:0363839446 "Gọi hotline 0363.839.446" / https://zalo.me/0363839446 "Chat Zalo Ms. Vinh" / "Về đầu trang" | 1116-1126 |
| 145 | Hộp thành công | Tiêu đề / câu cảm ơn / nút | 🎉 / ĐĂNG KÝ THÀNH CÔNG! / Cảm ơn Phụ huynh ... đã tin tưởng và quan tâm đến Trường Mầm Non Việt Ý & Bán Trú TK Academy. / ĐÃ HIỂU | 1135-1146 |
| 146 | SEO | keywords | mầm non việt ý, bán trú tk academy, mầm non thới an, bán trú tiểu học quận 12, trường mầm non tô ngọc vân, mầm non tx43 | 11 |
| 147 | SEO | author / og:type / og:title | Trường Mầm Non Việt Ý / website / Trường Mầm Non Việt Ý & Bán Trú TK Academy \| Ươm Mầm Tương Lai | 12-16 |
| 148 | SEO | og:image / favicon | https://images.unsplash.com/photo-1588072432836-e10032774350?auto=format&fit=crop&w=1200&q=80 / emoji 🌱 | 19-22 |

Ảnh rút gọn "photo-xxx" nghĩa là `https://images.unsplash.com/<photo-xxx>?auto=format&fit=crop&w=600&q=80` (slider Tổng quan, Ưu điểm) hoặc `w=1200` (Cơ sở vật chất), đúng như trong file.

## 3. Danh sách gợi ý nhà trường rà lại trong trang quản trị

Không chặn tiến độ. Giá trị ban đầu giữ nguyên như mục 2; nhà trường tự chỉnh sau khi được giao trang quản trị.

1. Mức ưu đãi 20% xuất hiện 5 chỗ với 3 cách diễn đạt khác nhau (mục 1-5): "Ưu đãi học phí 20%", "lên đến 20%", "giảm 20% học phí khi đóng theo học kỳ/năm".
2. Giảm 10% cho bé thứ hai (mục 6), học thử 1 tuần cho "30 bé đăng ký sớm nhất trong tháng" (mục 7) trong khi các chỗ khác ghi học thử miễn phí không giới hạn số bé (mục 8-11).
3. Camera 24/7 (mục 12), 100% giáo viên đạt chuẩn (mục 14), nguyên liệu an toàn 100% (mục 15).
4. Giờ mở cửa chỉ có cho Cơ sở 1 (mục 16); Cơ sở 2 chưa có.
5. Cam kết gọi lại trong 15 phút (mục 17-18).
6. Tuổi nhận trẻ Cơ sở 2: 18 tháng (mục 29) hay 6 tháng (mục 30).
7. Lựa chọn "Mẫu giáo bé (24 - 36 tháng)" trong form (mục 61) không có thẻ lớp tương ứng.
8. Năm học trong khối Học phí ghi "2026" (mục 21), các chỗ khác ghi "2026 - 2027".
9. Chưa có email liên hệ và mạng xã hội ngoài Zalo (mục 50-51).
10. Toàn bộ ảnh là ảnh Unsplash, logo và favicon là emoji.
