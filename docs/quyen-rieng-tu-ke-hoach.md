# Quyền riêng tư: kế hoạch sự cố, sổ ghi, đánh giá tác động và việc CVCEC cần làm

Đi kèm Chính sách bảo mật bản **2026-12-03** (`bao-mat/`). Chính sách theo 10 nguyên tắc của PIPEDA và hướng dẫn của OPC về quyền riêng tư của trẻ em; tham chiếu Luật 25 của Quebec, GDPR / UK GDPR, COPPA và UK Age Appropriate Design Code.

> **Quan trọng:** kho này công khai. **Không** ghi sổ sự cố thật, email, mã tài khoản đầy đủ hay thông tin của người học vào kho. Sổ thật để ở thư mục riêng của CVCEC (ví dụ Google Drive chỉ ban điều hành xem được). Tệp này chỉ là quy trình và mẫu.

## 1. Người phụ trách

- **Người phụ trách quyền riêng tư của CVCEC**: nhận mọi câu hỏi, yêu cầu, khiếu nại và báo cáo sự cố qua contact@cvcec.org (tiêu đề "Quyền riêng tư"). Ban điều hành CVCEC tự cử một người và một người dự phòng; ghi tên trong hồ sơ nội bộ (không cần công khai tên, chỉ cần chức danh và địa chỉ liên hệ).
- Thời hạn trả lời yêu cầu truy cập / sửa / xoá: **30 ngày** (gia hạn tối đa 30 ngày, báo lý do). Xác minh: chỉ làm theo thư gửi từ email của tài khoản, hoặc hỏi thêm vài thông tin chỉ chủ tài khoản biết (biệt danh, nước, nhóm tuổi). Không hỏi giấy tờ tuỳ thân.
- Thư từ về yêu cầu quyền riêng tư: giữ 24 tháng rồi xoá.

## 2. Kế hoạch xử lý sự cố rò rỉ dữ liệu

"Sự cố" là mọi lần thông tin cá nhân bị truy cập, tiết lộ, mất hoặc xoá trái phép: ví dụ khoá service account bị lộ, luật Firestore sai cho người khác đọc dữ liệu, máy của quản trị viên bị nhiễm mã độc, thư gửi nhầm người.

1. **Phát hiện và báo ngay** (trong ngày): ai thấy dấu hiệu thì báo Người phụ trách qua contact@cvcec.org và điện thoại nội bộ.
2. **Ngăn chặn** (trong 24 giờ): thu hồi khoá bị lộ (Google Cloud Console → IAM → Service accounts → Keys → Delete), xoá secret GitHub cũ, sửa và dán lại luật Firestore, gỡ quyền quản trị (`admins/{uid}`), đổi mật khẩu, bật xác minh 2 bước.
3. **Đánh giá nguy cơ** ("nguy cơ thực sự gây hại nghiêm trọng", RROSH theo PIPEDA s.10.1):
   - Dữ liệu nào, bao nhiêu người, có trẻ em không (trẻ em luôn coi là nhạy cảm hơn)?
   - Mức nhạy cảm: email + tiến độ học thấp hơn; email + nhóm tuổi trẻ em + nước cao hơn.
   - Khả năng bị lạm dụng: dữ liệu đã bị lấy đi chưa, ai lấy, có mã hoá không, đã thu hồi được chưa.
4. **Thông báo** khi có RROSH, càng sớm càng tốt:
   - **Người bị ảnh hưởng** (với hồ sơ cần cha mẹ đồng ý: báo cha mẹ, qua email của tài khoản): chuyện gì xảy ra, khi nào, dữ liệu nào, CVCEC đã làm gì, người dùng nên làm gì, liên hệ ở đâu, quyền khiếu nại với OPC.
   - **OPC**: mẫu báo cáo sự cố trên www.priv.gc.ca (Report a privacy breach at your business).
   - **Quebec** (nếu có người ở Quebec bị ảnh hưởng và có "nguy cơ gây hại nghiêm trọng"): Commission d'accès à l'information.
   - **EU / Anh**: nếu luật nơi đó áp dụng, báo cơ quan bảo vệ dữ liệu trong 72 giờ kể từ khi biết.
   - Tổ chức khác có thể giảm hại (ví dụ Google, GitHub khi khoá bị lộ).
5. **Ghi sổ**: mọi sự cố, kể cả không có RROSH, ghi vào sổ (mẫu ở mục 3) và **giữ ít nhất 24 tháng** (SOR/2018-64, s.6).
6. **Rút kinh nghiệm** (trong 30 ngày): nguyên nhân, việc sửa, cập nhật PIA (mục 5) và tệp này.

### Mẫu thư báo người bị ảnh hưởng

**VI** – Tiêu đề: Thông báo về sự cố dữ liệu ở Trường Tiếng Việt Của Em

> Chào bạn, ngày [ngày], CVCEC phát hiện [mô tả ngắn]. Thông tin có thể bị ảnh hưởng: [ví dụ email đăng nhập và biệt danh]. Không có [mật khẩu / họ tên / ngày sinh] vì chúng tôi không thu hoặc không lưu các thông tin này. Chúng tôi đã [ngăn chặn: …]. Bạn nên [đổi mật khẩu, cảnh giác với thư giả mạo…]. Có câu hỏi, bạn viết cho contact@cvcec.org. Bạn cũng có quyền khiếu nại với Văn phòng Ủy viên Quyền riêng tư Canada (www.priv.gc.ca). – Người phụ trách quyền riêng tư của CVCEC

**EN** – Subject: Notice of a data incident at Trường Tiếng Việt Của Em

> Hello, on [date] CVCEC discovered [short description]. Information that may be affected: [for example sign-in email and nickname]. No [password / full name / date of birth] was involved because we do not collect or store it. We have [containment: …]. We recommend that you [change your password, watch for phishing…]. Questions: contact@cvcec.org. You also have the right to complain to the Office of the Privacy Commissioner of Canada (www.priv.gc.ca). – CVCEC Privacy Officer

## 3. Mẫu sổ ghi sự cố (giữ ở nơi riêng, ít nhất 24 tháng)

| Cột | Ghi gì |
|---|---|
| Mã sự cố | SC-2026-001 |
| Ngày phát hiện / ngày xảy ra (ước tính) | |
| Người phát hiện, người xử lý | chức danh |
| Mô tả | chuyện gì xảy ra, do đâu |
| Dữ liệu liên quan | loại dữ liệu; có trẻ em không |
| Số người bị ảnh hưởng | con số hoặc ước tính |
| Biện pháp ngăn chặn | việc đã làm, ngày giờ |
| Đánh giá RROSH | có / không, lý do (độ nhạy cảm, khả năng lạm dụng) |
| Đã báo người bị ảnh hưởng? | ngày, cách báo |
| Đã báo OPC / CAI / cơ quan khác? | ngày, số hồ sơ |
| Việc sửa lâu dài | |
| Đóng sự cố | ngày |

### Sổ lưu giữ (mỗi lần chạy `tools/xoa-tai-khoan-cu.js`)

| Ngày chạy | Người chạy | Số tài khoản đã xoá | Số dòng lịch sử đã xoá | Ghi chú |
|---|---|---|---|---|

Không ghi email hay mã tài khoản đầy đủ.

## 4. Lưu giữ và huỷ

| Dữ liệu | Nơi | Thời hạn | Cách huỷ |
|---|---|---|---|
| Đăng nhập (email, mật khẩu băm) | Firebase Authentication | đến khi xoá tài khoản; 24 tháng không dùng | người dùng xoá ở Hồ sơ; `tools/xoa-tai-khoan-cu.js` |
| Tài khoản, hồ sơ, tên gọi, tổng hợp, đồng ý nghiên cứu | Firestore (Toronto) | như trên | như trên (xoá đệ quy `users/{uid}`) |
| Lịch sử từng lượt chơi | Firestore `…/lichSu` | 24 tháng | `tools/xoa-tai-khoan-cu.js` |
| Dòng bảng xếp hạng | Firestore `bangXepHang` | đến khi tắt xếp hạng / xoá | xoá ngay khi tắt; xoá cùng tài khoản |
| Dữ liệu nghiên cứu đã xuất | máy của nhóm nghiên cứu | theo quyết định của hội đồng đạo đức | nhóm nghiên cứu huỷ, báo CVCEC |
| Thư từ yêu cầu quyền riêng tư | hộp thư contact@cvcec.org | 24 tháng | xoá thư |
| Sổ sự cố | thư mục riêng của CVCEC | ít nhất 24 tháng | |
| Dữ liệu trên máy (localStorage, sessionStorage) | trình duyệt người dùng | người dùng quyết định | xoá dữ liệu trang web |

Hướng dẫn chạy xoá: `docs/xoa-tai-khoan-cu.md`.

## 5. Đánh giá tác động quyền riêng tư (PIA ngắn, 03-12-2026)

Cập nhật mỗi khi thêm tính năng thu dữ liệu mới.

**Mục đích:** học tiếng Việt trực tuyến cho mọi lứa tuổi, có trẻ em. **Cơ sở:** dịch vụ người dùng yêu cầu; đồng ý của người dùng / cha mẹ cho phần không bắt buộc.

| Luồng dữ liệu | Dữ liệu | Nơi | Ai đọc |
|---|---|---|---|
| Đăng ký, đăng nhập | email, mật khẩu băm | Firebase Auth (Mỹ và nơi khác) | Google (bên xử lý); CVCEC chỉ qua console khi cần hỗ trợ |
| Tài khoản | nước, vai trò, nhóm tuổi, ngày, phiên bản đồng ý | Firestore (Toronto) | chủ tài khoản; quản trị viên (chỉ xem) |
| Hồ sơ | biệt danh, con vật, nhóm tuổi, đối tượng, nước, có/không dưới ngưỡng, đồng ý của cha mẹ | Firestore | chủ tài khoản; quản trị viên (biệt danh, nhóm tuổi, đối tượng, nước) |
| Tên gọi | tên gọi | Firestore `rieng/caNhan` | chỉ chủ tài khoản |
| Kết quả học | lượt chơi, điểm, sao, thời gian | Firestore | chủ tài khoản; quản trị viên (tổng hợp) |
| Bảng xếp hạng | biệt danh, con vật, nước, số bài, sao | Firestore | công khai (chỉ khi bật, không cho hồ sơ cần cha mẹ đồng ý) |
| Nghiên cứu | dữ liệu đã khử định danh | tệp xuất | nhà nghiên cứu (đã được hội đồng đạo đức duyệt) |
| Luyện nói (micro) | âm thanh | trình duyệt → Google/Apple | không ai ở CVCEC |

| Rủi ro | Mức | Biện pháp | Còn lại |
|---|---|---|---|
| Lộ danh tính trẻ em | Cao | không thu họ tên, ngày sinh; tên gọi chỉ chủ đọc; bảng xếp hạng tắt cho hồ sơ cần cha mẹ đồng ý; quản trị viên không đọc email/tên | Thấp |
| Trẻ tự đăng ký không có cha mẹ | Trung bình | hỏi nhóm tuổi, hỏi thêm có/không ở Canada/EU/Anh, luật Firestore bắt buộc đồng ý của cha mẹ và tài khoản 18+ | Trung bình: tự khai, chưa xác minh cha mẹ bằng email |
| Khoá service account bị lộ | Cao | khoá chỉ ở secret GitHub; công cụ chạy tay; nhật ký chỉ 6 ký tự đầu của mã | Thấp nếu làm mục 6 |
| Giữ dữ liệu quá lâu | Trung bình | xoá 24 tháng không dùng; xoá lịch sử 24 tháng | Thấp nếu chạy đều hằng tháng |
| Dữ liệu ra ngoài Canada | Trung bình | Firestore ở Toronto; nêu rõ trong Chính sách | Trung bình (Auth, GitHub, Google) |
| Bên thứ ba nhận IP | Thấp | tự lưu phông; nêu từng dịch vụ | Thấp; còn esl.trangphan.org, Google Fonts ở một số góc |
| Gửi giọng nói ra ngoài | Trung bình | tắt micro cho dưới 13 và khi chưa đăng nhập; CVCEC không nhận âm thanh | Trung bình cho 13–15 ở Canada/EU (xem mục 6) |

## 6. Việc CVCEC phải tự làm

Bắt buộc, theo thứ tự:

1. [ ] **Dán luật Firestore bản 4**: Firebase Console → Firestore Database → Rules → dán toàn bộ `docs/firestore.rules` → Publish. (Agent không triển khai luật.)
2. [ ] **Thêm secret** `FIREBASE_SERVICE_ACCOUNT` cho kho cổng (docs/xoa-tai-khoan-cu.md). Bật xác minh 2 bước cho mọi tài khoản Owner của dự án Firebase và tài khoản GitHub của CVCEC.
3. [ ] **Chạy chuyển dữ liệu** một lần: Actions → "Xoá tài khoản không dùng" → `chuyen-thu`, rồi `chuyen-ghi`.
4. [ ] **Đẩy nhánh lên** (merge `claude/rieng-tu-canada` của cổng và của mau-chung) **sau** bước 1. Khi trang có phiên bản 2026-12-03, mọi người được hỏi đồng ý lại.
5. [ ] **Mỗi tháng**: chạy xoá tài khoản không dùng (lần đầu tạo chỉ mục `lichSu.thoiDiem`), ghi sổ lưu giữ.
6. [ ] **Cử Người phụ trách quyền riêng tư** và người dự phòng; ghi trong hồ sơ nội bộ.
7. [ ] **Chấp nhận Điều khoản xử lý dữ liệu** của Firebase / Google Cloud: Firebase Console → Project settings → General → Data processing terms (nếu chưa).
8. [ ] **Giới hạn khoá API** theo tên miền: Google Cloud Console → APIs & Services → Credentials → khoá trình duyệt → Website restrictions: `vietclass.cvcec.org/*`, `*.cvcec.org/*`. Cân nhắc bật Firebase App Check.
9. [ ] **Rà danh sách `admins`** mỗi quý; gỡ người không còn làm.

Nên làm sớm:

10. [ ] **Chép `games.csv`** của tab Hoạt động về kho cổng (hiện tải từ esl.trangphan.org, trang ngoài CVCEC), rồi bỏ dòng esl.trangphan.org khỏi Chính sách.
11. [ ] **Tự lưu hls.js** ở trang Tin tức (bỏ jsDelivr).
12. [ ] **Bỏ Google Fonts ở các góc còn gọi**: truong-tieng-viet (`chung/khung.html`, `chung/mau/phieu-*.html`, các trang `site/bai-*/`), trien-lam-em-hoc-tieng-viet (`index.html`), khampha-vietnam (`index.html`, `studio.html`), khobautiengviet (`index.html`), truyencotich (`index.html`). Bộ mẫu đã có phông tự lưu (`https://mau.cvcec.org/v1/cvcec-chung.css`). Xong thì bỏ dòng Google Fonts khỏi mục 6 của Chính sách.
13. [ ] **Luyện nói**: dùng `canChaMeDongY(hoSo)` (xuất từ `js/tai-khoan.js`, hoặc trường `canChaMe` trong bản tóm tắt hồ sơ) để tắt micro cho mọi hồ sơ cần cha mẹ đồng ý (Canada dưới 14, EU/Anh dưới 16), không chỉ dưới 13; rồi sửa câu trong Chính sách mục 3 và 9.
14. [ ] **Xác minh cha mẹ bằng email** (COPPA "email plus"): hồ sơ trẻ chỉ kích hoạt khi cha mẹ bấm link xác nhận.
15. [ ] **Tên hiển thị và ảnh của Google** trong Firebase Authentication: cổng không dùng; có thể xoá bằng Admin SDK nếu muốn thu ít hơn nữa.
16. [ ] **Nhờ luật sư hoặc chuyên gia quyền riêng tư đọc lại** Chính sách (VI và EN) nếu có điều kiện; quyết định có cần đại diện ở EU / Anh (GDPR Điều 27) khi số người học ở đó tăng.
