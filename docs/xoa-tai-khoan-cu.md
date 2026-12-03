# Xoá tài khoản không dùng và chuyển dữ liệu riêng tư (chạy tay)

Chính sách bảo mật bản 2026-12-03 hứa:

- xoá tài khoản (cùng hồ sơ, tên gọi, tiến độ, lịch sử, các dòng bảng xếp hạng và tài khoản đăng nhập) khi **24 tháng** không dùng;
- xoá **lịch sử chi tiết từng lượt chơi** cũ hơn 24 tháng (bản tổng hợp số bài, số sao vẫn giữ khi tài khoản còn dùng).

Dự án Firebase dùng gói Spark nên không có Cloud Functions chạy theo lịch. CVCEC chạy việc này **bằng tay, mỗi tháng một lần**.

## Công cụ

| Tệp | Việc làm | Mặc định |
|---|---|---|
| `tools/xoa-tai-khoan-cu.js` | Tìm và xoá tài khoản không dùng quá 24 tháng; xoá lịch sử cũ hơn 24 tháng | Chỉ liệt kê. Cờ `--xoa` mới xoá |
| `tools/chuyen-du-lieu-rieng-tu.js` | Chạy **một lần** sau khi dán rules bản 4: bỏ họ tên, email khỏi `users/{uid}`; chuyển tên gọi sang `users/{uid}/rieng/caNhan`; tắt bảng xếp hạng cho hồ sơ 13–17 ở Canada/EU/Anh chưa trả lời câu hỏi tuổi | Chạy thử. Cờ `--ghi` mới ghi |
| `.github/workflows/xoa-tai-khoan-cu.yml` | Chạy hai công cụ trên GitHub Actions, chỉ khi bấm tay | Chế độ `lietke` |

"Lần dùng cuối" là mốc mới nhất trong: đăng nhập hoặc làm mới phiên, ngày tạo tài khoản, lần đồng ý điều khoản, lần sửa hồ sơ, lần ghi kết quả học. Quản trị viên (`admins/{uid}`) không bị xoá. Nhật ký chỉ in 6 ký tự đầu của mã tài khoản.

## Chuẩn bị một lần (CVCEC làm)

1. **Tạo khoá service account**: Firebase Console → ⚙ Project settings → Service accounts → Generate new private key. Tệp JSON này là bí mật: không gửi qua email, không đưa vào kho.
2. **Thêm secret cho GitHub**: kho `CVCEC/cong-truong-tieng-viet` → Settings → Secrets and variables → Actions → New repository secret. Tên `FIREBASE_SERVICE_ACCOUNT`, giá trị là toàn bộ nội dung tệp JSON. Sau đó xoá tệp JSON trên máy (hoặc cất ở nơi an toàn).
3. **Chỉ mục cho lịch sử**: lần chạy đầu, công cụ có thể báo "Cần tạo chỉ mục cho lichSu.thoiDiem" kèm một đường link. Mở link (đăng nhập tài khoản Owner), bấm Create, chờ vài phút rồi chạy lại. Hoặc tự tạo: Firestore → Indexes → Single field → Add exemption: Collection ID `lichSu`, Field `thoiDiem`, bật "Collection group" cho Ascending.

## Mỗi tháng

1. Actions → **Xoá tài khoản không dùng** → Run workflow → chế độ `lietke`. Đọc danh sách.
2. (Nên làm) báo trước 30 ngày: chạy trên máy `node tools/xoa-tai-khoan-cu.js --bao-truoc=bao-truoc.csv`, gửi thư từ contact@cvcec.org cho các email trong tệp ("Tài khoản của bạn sẽ bị xoá vào ngày … nếu không đăng nhập"), rồi xoá tệp. Tệp `bao-truoc*.csv` đã nằm trong `.gitignore`.
3. Run workflow lần nữa với chế độ `xoa`.
4. Ghi vào sổ lưu giữ (docs/quyen-rieng-tu-ke-hoach.md): ngày chạy, số tài khoản đã xoá, số dòng lịch sử đã xoá. Không ghi email hay mã tài khoản đầy đủ.

## Chuyển dữ liệu riêng tư (một lần, sau khi dán rules bản 4)

1. Dán `docs/firestore.rules` vào Firebase Console → Firestore → Rules → Publish.
2. Run workflow, chế độ `chuyen-thu`: đọc số tài liệu sẽ sửa.
3. Run workflow, chế độ `chuyen-ghi`.

## Chạy trên máy

```bash
cd tools && npm install          # cài firebase-admin (thư mục node_modules không đưa vào kho)
cd ..
export GOOGLE_APPLICATION_CREDENTIALS=/duong/dan/khoa.json   # hoặc FIREBASE_SERVICE_ACCOUNT='{"type":"service_account",…}'
node tools/xoa-tai-khoan-cu.js            # liệt kê
node tools/xoa-tai-khoan-cu.js --xoa      # xoá thật
```

Thử trên trình giả lập: đặt `FIRESTORE_EMULATOR_HOST=127.0.0.1:8085` và `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099` rồi chạy như trên (không cần khoá).

## Bản sao lưu

Gói Spark không có sao lưu tự động. Nếu sau này CVCEC bật sao lưu (gói Blaze, Point-in-time recovery hoặc xuất định kỳ), dữ liệu đã xoá còn trong bản sao lưu tối đa bằng thời hạn giữ bản sao lưu; Chính sách bảo mật phải ghi thời hạn đó.
