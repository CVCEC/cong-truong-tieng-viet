# Xoá tài khoản không dùng và dữ liệu học cũ

Chính sách bảo mật bản **2026-12-07** (mục 10) hứa:

- xoá tài khoản (cùng hồ sơ, tên gọi, tiến độ, lịch sử, kết quả từng câu, các dòng bảng xếp hạng và tài khoản đăng nhập) khi **24 tháng** không dùng;
- xoá **lịch sử từng lượt chơi** (`lichSu`) và **kết quả từng câu** (`chiTiet`) cũ hơn 24 tháng (bản tổng hợp số bài, số sao vẫn giữ khi tài khoản còn dùng).

Chính sách bảo mật bản **2026-12-16** (mục 4a) hứa thêm: **câu trả lời gốc của phiếu khảo sát ẩn danh** (`khaoSat/{maPhieu}/traLoi`) xoá **24 tháng sau ngày đóng phiếu**. Khi đóng một phiếu, CVCEC điền ngày đóng vào `khao-sat/phieu.json` (trường `dongNgay`, dạng `YYYY-MM-DD`; `null` = chưa đóng) và bỏ mã phiếu khỏi `phieuDangMo()` trong `docs/firestore.rules` rồi dán lại luật. Cùng công cụ dưới đây tự xoá khi tới hạn (cờ `--khong-khao-sat` để bỏ qua). Số liệu gộp đã công bố không nằm trong Firestore nên không bị ảnh hưởng.

Dự án Firebase dùng gói Spark nên không có Cloud Functions chạy theo lịch. Việc này chạy trên **GitHub Actions**:

- **Tự chạy ngày 3 hằng tháng** ở chế độ chỉ liệt kê (chạy thử): không xoá gì, chỉ ghi nhật ký để CVCEC đọc.
- **Xoá thật chỉ khi CVCEC bấm tay** chế độ `xoa`.

## Công cụ

| Tệp | Việc làm | Mặc định |
|---|---|---|
| `tools/xoa-tai-khoan-cu.js` | Tìm và xoá tài khoản không dùng quá 24 tháng; xoá `lichSu` và `chiTiet` cũ hơn 24 tháng; `--nhat-ky=tệp` ghi nhật ký ra tệp | Chỉ liệt kê. Cờ `--xoa` mới xoá |
| `tools/chuyen-du-lieu-rieng-tu.js` | Chạy **một lần** sau khi dán rules bản 4 trở lên: bỏ họ tên, email khỏi `users/{uid}`; chuyển tên gọi sang `users/{uid}/rieng/caNhan`; tắt bảng xếp hạng cho hồ sơ 13–17 ở Canada/EU/Anh chưa trả lời câu hỏi tuổi | Chạy thử. Cờ `--ghi` mới ghi |
| `.github/workflows/xoa-tai-khoan-cu.yml` | Chạy hai công cụ trên GitHub Actions: theo lịch (chỉ `lietke`) hoặc bấm tay | Chế độ `lietke` |

"Lần dùng cuối" là mốc mới nhất trong: đăng nhập hoặc làm mới phiên, ngày tạo tài khoản, lần đồng ý điều khoản, lần sửa hồ sơ, lần ghi kết quả học. Quản trị viên (`admins/{uid}`) không bị xoá. Nhật ký chỉ in 6 ký tự đầu của mã tài khoản, không in email, biệt danh hay tên.

## Hướng dẫn cho chị Trang – chuẩn bị một lần (khoảng 15 phút)

Cần: tài khoản Google là **Owner** của dự án Firebase `truong-tieng-viet-cvcec`, và quyền **Admin** của kho GitHub `CVCEC/cong-truong-tieng-viet`.

### Bước 1. Tạo khoá service account (Firebase)

1. Mở https://console.firebase.google.com, chọn dự án **truong-tieng-viet-cvcec**.
2. Bấm biểu tượng bánh răng ⚙ cạnh "Project Overview" → **Project settings**.
3. Chọn thẻ **Service accounts**.
4. Ở mục "Firebase Admin SDK", bấm **Generate new private key** → **Generate key**. Máy tải về một tệp `.json`.
5. Tệp này là **chìa khoá toàn quyền** vào dữ liệu: không gửi qua email, chat; không đưa vào kho; không dán vào tài liệu.

### Bước 2. Thêm secret cho GitHub

1. Mở https://github.com/CVCEC/cong-truong-tieng-viet → **Settings** (thanh trên cùng của kho).
2. Cột trái: **Secrets and variables** → **Actions**.
3. Bấm **New repository secret**.
4. Ô **Name**: gõ đúng `FIREBASE_SERVICE_ACCOUNT`.
5. Ô **Secret**: mở tệp `.json` ở bước 1 bằng Notepad/TextEdit, chọn tất cả, chép và dán vào (cả dấu `{` đầu và `}` cuối).
6. Bấm **Add secret**.
7. Xoá tệp `.json` trên máy (và trong Thùng rác). Nếu cần giữ, cất vào nơi an toàn có mật khẩu.

### Bước 3. Chạy thử (không xoá gì)

1. Kho GitHub → thẻ **Actions** → cột trái chọn **Xoá tài khoản không dùng**.
2. Bấm **Run workflow** → giữ chế độ `lietke` → **Run workflow** (nút xanh).
3. Chờ 1–2 phút, bấm vào lần chạy vừa xong → bước **Chạy** để đọc nhật ký. Cuối trang, mục **Artifacts** có tệp `nhat-ky-xoa-…` (giữ 90 ngày).
4. Lần đầu, nhật ký có thể báo **"Cần tạo chỉ mục cho lichSu.thoiDiem"** và/hoặc **"… chiTiet.thoiDiem"** kèm một đường link. Mở từng link (đăng nhập tài khoản Owner), bấm **Create index**, chờ 5–10 phút rồi chạy lại bước 3.
   - Hoặc tạo tay: Firebase Console → Firestore Database → **Indexes** → **Single field** → **Add exemption**: Collection ID `lichSu`, Field path `thoiDiem`, bật **Collection group** cho Ascending → Save. Làm lại một lần nữa với Collection ID `chiTiet`.
5. Khi nhật ký kết thúc bằng "Xong." mà không còn dòng "Cần tạo chỉ mục", phần chuẩn bị đã xong. Từ đây, ngày 3 hằng tháng workflow tự chạy thử.

Nếu chưa làm bước 2, lần tự chạy hằng tháng chỉ hiện lời nhắc (dấu xanh, không báo lỗi); lần bấm tay sẽ báo đỏ "Chưa có secret".

## Mỗi tháng (sau ngày 3)

1. Actions → **Xoá tài khoản không dùng** → mở lần chạy tự động mới nhất → đọc nhật ký: số tài khoản sẽ xoá, số dòng lịch sử và kết quả từng câu quá hạn.
2. (Nên làm) báo trước 30 ngày: chạy trên máy `node tools/xoa-tai-khoan-cu.js --bao-truoc=bao-truoc.csv`, gửi thư từ contact@cvcec.org cho các email trong tệp ("Tài khoản của bạn sẽ bị xoá vào ngày … nếu không đăng nhập"), rồi xoá tệp. Tệp `bao-truoc*.csv` đã nằm trong `.gitignore`. Email không bao giờ ghi vào nhật ký trên GitHub.
3. Nếu danh sách đúng: **Run workflow** → chế độ `xoa` → **Run workflow**. Xoá rồi thì không lấy lại được.
4. Ghi vào sổ lưu giữ (docs/quyen-rieng-tu-ke-hoach.md, mục 3): ngày chạy, số tài khoản đã xoá, số dòng lịch sử và kết quả từng câu đã xoá. Không ghi email hay mã tài khoản đầy đủ.

## Nếu khoá bị lộ

Firebase Console → Project settings → Service accounts → **Manage service account permissions** (mở Google Cloud) → chọn tài khoản `firebase-adminsdk-…` → thẻ **Keys** → xoá khoá bị lộ. Sau đó làm lại bước 1–2 với khoá mới và ghi sự việc vào sổ sự cố (docs/quyen-rieng-tu-ke-hoach.md).

## Chuyển dữ liệu riêng tư (một lần, sau khi dán rules bản 4 trở lên)

1. Dán `docs/firestore.rules` vào Firebase Console → Firestore → Rules → Publish.
2. Run workflow, chế độ `chuyen-thu`: đọc số tài liệu sẽ sửa.
3. Run workflow, chế độ `chuyen-ghi`.

## Chạy trên máy

```bash
cd tools && npm install          # cài firebase-admin (thư mục node_modules không đưa vào kho)
cd ..
export GOOGLE_APPLICATION_CREDENTIALS=/duong/dan/khoa.json   # hoặc FIREBASE_SERVICE_ACCOUNT='{"type":"service_account",…}'
node tools/xoa-tai-khoan-cu.js                       # liệt kê
node tools/xoa-tai-khoan-cu.js --nhat-ky=nhat-ky.txt # liệt kê, ghi thêm nhật ký ra tệp
node tools/xoa-tai-khoan-cu.js --xoa                 # xoá thật
```

Thử trên trình giả lập: đặt `FIRESTORE_EMULATOR_HOST=127.0.0.1:8085` và `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099` rồi chạy như trên (không cần khoá).

## Bản sao lưu

Gói Spark không có sao lưu tự động. Nếu sau này CVCEC bật sao lưu (gói Blaze, Point-in-time recovery hoặc xuất định kỳ), dữ liệu đã xoá còn trong bản sao lưu tối đa bằng thời hạn giữ bản sao lưu; Chính sách bảo mật phải ghi thời hạn đó.
