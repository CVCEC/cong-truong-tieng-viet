# Thử Security Rules trên máy (trình giả lập)

Chạy được trên máy có Node 18+ và Java. Không đụng tới dự án Firebase thật.

```
cd docs/thu-rules
npm install
npm run thu
```

Bộ thử (`thu.test.mjs`, rules bản 7 ngày 16-12-2026) gồm 31 tình huống: phiếu khảo sát phụ huynh ẩn danh `khaoSat/{maPhieu}/traLoi` (bản 7, thêm 16-12-2026: khách gửi được phiếu đúng khuôn; chặn trường thừa, mã lạ, học khu khi không ở Ontario, câu 10 không khớp câu 9, quá 2 lựa chọn ở câu 13, chữ quá 1000 ký tự, thời điểm không do máy chủ ghi, phiếu chưa mở; chỉ quản trị viên đọc và đếm, không ai sửa/xoá), kết quả từng câu `chiTiet` (bản 6, thêm 07-12-2026: ghi cùng lượt với `lichSu`, chỉ mã câu/đúng sai/loại lỗi, chặn chữ tự do, trường thừa, quá 40 câu, ghi lẻ; chỉ chủ tài khoản đọc, quản trị viên không đọc), trường `dongYMicro` (bool, không bắt buộc – cha mẹ cho dùng micro ở Luyện nói; thêm 04-12-2026), đăng ký đúng như trang /dang-nhap/ gửi lên (thêm 04-12-2026), chưa đăng nhập, tài khoản A đọc dữ liệu B, tài khoản không còn họ tên/email
(tài khoản cũ được ghi đè khi đồng ý lại), mỗi tài khoản một hồ sơ, hồ sơ dưới 13 tuổi cần cha mẹ đồng ý, kiểm tra biệt danh, ghi lượt chơi hợp lệ,
các kiểu gian lận sao/bài/thời gian, bảng xếp hạng chỉ với hồ sơ cho phép, tên gọi ở `rieng/caNhan` chỉ chủ tài khoản đọc/ghi, xoá toàn bộ dữ liệu,
quản trị viên chỉ xem và **không đọc được họ tên, email, tên gọi**, đồng ý nghiên cứu, ngưỡng đồng ý của cha mẹ theo nơi ở (Canada dưới 14,
EU/EEA/Anh dưới 16, nơi khác dưới 13), hồ sơ cũ chưa trả lời câu hỏi tuổi, và `js/dong-y.js` khớp với rules.

Ghi chú (17-11-2026): bản firebase-tools mới báo "../firestore.rules is outside of project directory". Từ 07-12-2026 `npm run thu` dùng `firebase-thu.json` (không có dòng `"firestore": {"rules": …}`); bộ thử tự đọc `../firestore.rules` và nạp vào trình giả lập.
