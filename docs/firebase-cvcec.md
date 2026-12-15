# Firebase – hệ thống tài khoản Trường Tiếng Việt Của Em

> Tài liệu này KHÔNG chứa mật khẩu hay khoá riêng. Không bao giờ đưa khoá service account vào kho này.
> `firebaseConfig` trong `js/firebase-cvcec.js` là thông tin công khai của ứng dụng web, được phép để trong mã nguồn.

Cập nhật lần cuối: 14-11-2026

## Thông tin dự án

| Mục | Giá trị |
|---|---|
| Tên dự án / Project ID | `truong-tieng-viet-cvcec` |
| Số dự án (Project number) | 1059005743126 |
| Tổ chức Google Cloud | cvcec.org |
| Gói đang dùng | **Spark (miễn phí)**: chưa gắn thẻ thanh toán. Không nâng lên Blaze. |
| Google Analytics | **Tắt**, vì người học là trẻ em |
| Ứng dụng web | "Cong chinh vietclass", App ID `1:1059005743126:web:f7883d1783b19cccb37537`. Không dùng Firebase Hosting; trang chạy trên GitHub Pages |
| Cơ sở dữ liệu | Cloud Firestore, Standard edition, `(default)` |
| Vùng máy chủ | **northamerica-northeast2 (Toronto)**. Không đổi được. |
| Firebase JS SDK | 12.19.0 (modular, tải từ gstatic). Đổi phiên bản ở `js/firebase-cvcec.js`, `js/tai-khoan.js`, `dang-nhap/index.html` và `ho-so/index.html` |

## Những gì đã bật

- **Authentication → Sign-in method**
  - Google: bật. Email hỗ trợ là trang.ptq@cvcec.org. Tên công khai hiện trên màn hình chọn tài khoản là "Trường Tiếng Việt Của Em".
  - Email/Password: bật. "Email link (passwordless sign-in)": **tắt**.
  - Liên kết tài khoản: một tài khoản cho mỗi email (mặc định).
- **Authentication → Settings → Authorized domains**: `localhost`, `truong-tieng-viet-cvcec.firebaseapp.com`, `truong-tieng-viet-cvcec.web.app` (các tên miền mặc định) và `vietclass.cvcec.org`.
- **Authentication → Templates (mẫu email)**: **chưa sửa được**. Firebase báo "hiện không thể cập nhật mẫu email cho dự án này". Đây là giới hạn với dự án mới tạo.
  - Hiện tại trang gửi email bằng mẫu tiếng Việt có sẵn (`auth.languageCode = "vi"`). Lời ký cuối thư là "Đội ngũ Trường Tiếng Việt Của Em".
  - Người gửi tạm thời là `noreply@truong-tieng-viet-cvcec.firebaseapp.com`.
  - **Việc cần làm:** khoảng một tuần sau, thử lại ở Authentication → Templates. Đặt tên người gửi là "Trường Tiếng Việt Của Em" và tiêu đề song ngữ cho email xác nhận và email đặt lại mật khẩu. Nội dung thư xác nhận do Firebase khoá, không sửa được.
- **Firestore → Rules**: **bản 7** (16-12-2026, Chính sách bảo mật 2026-12-16) – giữ nguyên mọi thứ của bản 6, chỉ thêm `khaoSat/{maPhieu}/traLoi/{ma}`: câu trả lời phiếu khảo sát phụ huynh ẩn danh (trang `/khao-sat/phu-huynh/`). Ai cũng tạo được (không cần đăng nhập) khi phiếu đang mở (`phieuDangMo()`, hiện chỉ `phuHuynh-2026`) và dữ liệu đúng khuôn (chỉ các trường `phienBan`, `luc`, `c1`…`c15`; mỗi câu chọn là mã trong danh sách cho phép; câu tự do ≤ 1000 ký tự; `luc` do máy chủ ghi). Chỉ quản trị viên đọc; không ai sửa, xoá từ trang web. **CVCEC dán và Publish bản 7 vào đúng ngày mở phiếu**; chưa dán thì trang phiếu báo "Phiếu chưa mở" và không lưu gì. Kiểm thử: docs/thu-rules (31 tình huống).
- Trước đó: **bản 6** (07-12-2026, Chính sách bảo mật 2026-12-07) – thêm bộ sưu tập con `users/{uid}/hoSo/{maHoSo}/chiTiet/{maLuot}`: kết quả từng câu của một lượt chơi (chỉ mã câu, đúng/sai, loại lỗi; một chuỗi ≤ 2200 ký tự, tối đa 40 câu, kiểm bằng biểu thức chính quy). Chỉ chủ tài khoản đọc/xoá được, quản trị viên không đọc; không sửa; phải tạo cùng lô với dòng `lichSu` cùng mã. **CVCEC cần dán và Publish bản 6.** Chưa dán thì trang vẫn chạy: lượt chơi và sao ghi bình thường, chỉ bỏ phần kết quả từng câu (js/ghi-ket-qua.js tự thử lại không kèm `chiTiet`). Kiểm thử: docs/thu-rules (28 tình huống).
- Trước đó: **bản 5** (04-12-2026, Chính sách bảo mật 2026-12-04) – chỉ thêm trường không bắt buộc `dongYMicro` (bool) vào hồ sơ học viên: cha mẹ cho dùng micro ở Luyện nói. **CVCEC cần dán và Publish bản 5 TRƯỚC khi gộp nhánh có trang Hồ sơ/Đăng ký mới**; nếu chưa, hồ sơ cần cha mẹ đồng ý mà bật micro sẽ không lưu được (các hồ sơ khác vẫn lưu bình thường).
- Trước đó: **bản 4** (03-12-2026, Chính sách bảo mật 2026-12-03) trong `docs/firestore.rules`: bỏ `hoTen`, `email` khỏi `users/{uid}`; tên gọi chuyển sang `users/{uid}/rieng/caNhan` (chỉ chủ tài khoản, quản trị viên không đọc được); ngưỡng đồng ý của cha mẹ theo nơi ở (ô `duoiNguong` của hồ sơ). **Đã xuất bản 04-12-2026** (CVCEC dán qua Firebase Console; trước đó trang mới chạy với rules bản 3 nên không đăng ký được, xem mục "Khi không đăng ký được"). Còn cần chạy `tools/chuyen-du-lieu-rieng-tu.js` (docs/xoa-tai-khoan-cu.md). Việc còn lại: docs/quyen-rieng-tu-ke-hoach.md, mục 6.
- **Firestore → Rules**: **bản 3** trong `docs/firestore.rules` (thêm `hoSo/chinh/dongY/nghienCuu` cho ô đồng ý nghiên cứu) **đã xuất bản** (25-11-2026, dán qua Firebase Console; bản 2 còn trong lịch sử Rules). Đã chạy thử 18 tình huống trên trình giả lập (`docs/thu-rules/`).
- **Firestore → Rules**: bản mới (bản 2: tài khoản, hồ sơ học viên, tiến độ học, bảng xếp hạng) lưu ở [`docs/firestore.rules`](firestore.rules). **Đã xuất bản** (15-11-2026). Đã chạy thử 15 tình huống trên trình giả lập (xem [`docs/thu-rules/`](thu-rules/)) và 14 tình huống trên dự án thật bằng một tài khoản thử tạm thời, đã xoá sạch sau khi thử.
- Bản 1 (xuất bản 14-11-2026) dưới đây được thay bằng bản 2:
  - Mặc định chặn tất cả.
  - `users/{uid}`: chỉ chính chủ đọc và ghi. Hồ sơ chỉ có 3 trường `hoTen`, `email`, `ngayTao`. `email` phải trùng email đăng nhập; `ngayTao` do máy chủ ghi. Về sau người dùng chỉ được sửa `hoTen`.
  - `admins/{uid}`: người dùng chỉ đọc được mục của chính mình; không ai ghi được từ trang web. Quản trị viên được thêm bằng tay trong console.
  - Đã thử bằng Rules Playground trước khi xuất bản: chưa đăng nhập thì không đọc được; A không đọc được hồ sơ B; không ai tự ghi được vào `admins`.

## Ai là Owner

Dự án có 2 Owner, để tổ chức không phụ thuộc vào một người:

| Email | Vai trò | Người phụ trách |
|---|---|---|
| trang.ptq@cvcec.org | Owner | Phan Thị Quỳnh Trang |
| contact@cvcec.org | Owner | Nguyễn Thế Tùng (Hội đồng quản trị CVCEC) |

Xem và sửa ở **Project settings → Users and permissions**.

## Thêm quản trị viên (admins/{uid})

1. Đăng nhập một lần ở https://vietclass.cvcec.org/dang-nhap/.
2. Trong console, mở **Authentication → Users**, chép cột **User UID** của tài khoản đó.
3. Mở **Firestore Database → Data → Start collection**. Đặt Collection ID là `admins`, Document ID là UID vừa chép. Thêm trường `ten` (string), ví dụ "Phan Thị Quỳnh Trang", rồi bấm **Save**.

## Xem hạn mức sử dụng (Usage)

Gói Spark có hạn mức miễn phí mỗi ngày. Khi vượt hạn mức, dịch vụ tạm dừng tới ngày hôm sau; không bị tính tiền.

- **Firestore:** Firestore Database → tab **Usage** (số lượt đọc, ghi, xoá trong ngày).
- **Đăng nhập:** Authentication → tab **Usage**.
- **Toàn dự án:** biểu tượng bánh răng → **Usage and billing**. Ở đây xem được gói đang dùng là Spark và kiểm tra rằng chưa gắn thẻ thanh toán.

## Trang trong kho này

- `js/firebase-cvcec.js`: cấu hình Firebase dùng chung cho cổng (app, auth, db).
- `dang-nhap/index.html`, `ho-so/index.html`: đăng nhập, đăng ký, hồ sơ (có `noindex`). `thu-dang-nhap/` chỉ còn chuyển hướng sang `dang-nhap/`.
- `js/tai-khoan.js`: thư viện tài khoản dùng chung cho mọi trang của cổng.
- `docs/firestore.rules`: bản sao Security Rules đang xuất bản. Sửa rules thì sửa trong console, thử bằng Rules Playground, xuất bản, rồi chép lại vào tệp này.

## Khi không đăng ký được (ghi 04-12-2026)
Sự cố 03–04-12-2026: trang /dang-nhap/ bản mới (không còn họ tên, email; có câu hỏi "dưới 14/16 tuổi?", tên gọi ở `rieng/caNhan`)
lên mạng ngày 03-12, nhưng máy chủ vẫn chạy Security Rules bản 3 (bắt buộc `hoTen`, `email`). Bước 2 "Thông tin tài khoản" bị máy chủ từ chối
(permission-denied), nên người mới không đăng ký xong và người cũ không đồng ý lại được. Đã thử trên trình giả lập: rules bản 3 + trang mới → lỗi;
rules bản 4 + trang mới → đăng ký xong (cả Canada 13–17, cha mẹ tạo hồ sơ cho con, EU dưới 16, bật bảng xếp hạng, đồng ý nghiên cứu).

Mỗi lần đổi trang đăng ký hay rules, kiểm tra theo thứ tự:
1. Firebase Console → Firestore Database → Rules: dòng đầu là đúng bản trong `docs/firestore.rules` (hiện là "Bản 6"), đã bấm **Publish** (đợi khoảng 1 phút để luật mới có hiệu lực).
2. Authentication → Sign-in method: Email/Password và Google đang **Enabled**.
3. Authentication → Settings → User actions: ô **Enable create (sign-up)** đang bật (nếu tắt, người mới không tạo được tài khoản).
4. Authentication → Settings → Authorized domains: có `vietclass.cvcec.org` (đã có ngày 04-12-2026).
5. Đăng rules trước, rồi mới gộp trang dùng dữ liệu mới vào main (hoặc cùng lúc) để không có khoảng hở.

Người đã tạo tài khoản đăng nhập trong lúc lỗi: chỉ cần **Đăng nhập** (hoặc bấm Đăng ký lại với đúng email, mật khẩu cũ – trang tự đăng nhập) rồi làm tiếp bước 2–3.
