# Thử Security Rules trên máy (trình giả lập)

Chạy được trên máy có Node 18+ và Java. Không đụng tới dự án Firebase thật.

```
cd docs/thu-rules
npm install
npm run thu
```

Bộ thử (`thu.test.mjs`, rules bản 5 ngày 04-12-2026) gồm 26 tình huống: trường `dongYMicro` (bool, không bắt buộc – cha mẹ cho dùng micro ở Luyện nói; thêm 04-12-2026), đăng ký đúng như trang /dang-nhap/ gửi lên (thêm 04-12-2026), chưa đăng nhập, tài khoản A đọc dữ liệu B, tài khoản không còn họ tên/email
(tài khoản cũ được ghi đè khi đồng ý lại), mỗi tài khoản một hồ sơ, hồ sơ dưới 13 tuổi cần cha mẹ đồng ý, kiểm tra biệt danh, ghi lượt chơi hợp lệ,
các kiểu gian lận sao/bài/thời gian, bảng xếp hạng chỉ với hồ sơ cho phép, tên gọi ở `rieng/caNhan` chỉ chủ tài khoản đọc/ghi, xoá toàn bộ dữ liệu,
quản trị viên chỉ xem và **không đọc được họ tên, email, tên gọi**, đồng ý nghiên cứu, ngưỡng đồng ý của cha mẹ theo nơi ở (Canada dưới 14,
EU/EEA/Anh dưới 16, nơi khác dưới 13), hồ sơ cũ chưa trả lời câu hỏi tuổi, và `js/dong-y.js` khớp với rules.

Ghi chú (17-11-2026): bản firebase-tools mới báo "../firestore.rules is outside of project directory". Bộ thử tự đọc rules và nạp vào trình giả lập, nên khi gặp lỗi này có thể tạm bỏ dòng `"firestore": {"rules": …}` trong `firebase.json` lúc chạy (đừng commit thay đổi đó).
