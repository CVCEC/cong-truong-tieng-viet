# Cơ sở đánh giá học tập – Trường Tiếng Việt Của Em

Cập nhật 29-11-2026 (K5, CVCEC duyệt). Tài liệu này giải thích vì sao trang "Góc học tập của em" đánh giá như hiện nay. Các nguồn đã được tra lại ngày 29-11-2026.

Đây là lộ trình học **tham chiếu** Khung năng lực tiếng Việt dùng cho người nước ngoài, **không phải chứng chỉ**. Các con số (ngưỡng 80%, mốc ôn 1–3–7–21 ngày) do CVCEC chọn, dựa trên các nghiên cứu dưới đây. Trường chưa thẩm định riêng các con số này với người học của mình (xem mục "Việc còn mở").

| Nguyên tắc | Cách làm trên trang | Cơ sở |
|---|---|---|
| Mục tiêu rõ ràng, mô tả "làm được" | Câu "Mình làm được…" cho 4 kỹ năng ở mỗi bậc (`v1/ttv-lo-trinh.js` của mau-chung) | Bộ GD&ĐT (2015); Council of Europe (2020) |
| Tự đánh giá | Người học từ 15 tuổi tự chọn "Chưa / Đang tập / Làm được" cho từng câu. Kết quả chỉ lưu trên máy (khoá `cvcec-tu-danh-gia:<uid>`) | Zimmerman (2002); Andrade & Valtcheva (2009); Wiliam (2011) |
| Học thành thạo | Bài "Thành thạo" khi đã xong và lần chơi gần nhất của mọi trò đạt ≥ 80% (tính từ `lichSu`). Chưa đạt thì gắn nhãn "Ôn thêm" | Bloom (1968); Guskey (2007). Mô hình thường đặt ngưỡng 80–90%; Bloom và Guskey không cố định một con số |
| Ôn cách quãng, tự kiểm tra | "Ôn lại hôm nay": bài học lần cuối cách 1, 3, 7 hoặc 21 ngày, và bài có lần gần nhất dưới 80% | Cepeda và cộng sự (2006, 2008); Roediger & Karpicke (2006) |
| Phản hồi về bài làm | Góc học báo cụ thể chỗ sai (dấu thanh, trật tự từ…) qua `TTV.loaiLoi`; không so sánh với người khác | Black & Wiliam (1998); Hattie & Timperley (2007); Shute (2008); Kluger & DeNisi (1996) |
| Động cơ | Sao ghi nhận cố gắng; bảng xếp hạng chỉ bật khi người học chọn | Ryan & Deci (2000); Deci, Koestner & Ryan (1999); Hamari và cộng sự (2014) |
| Thanh điệu | Luyện thanh chạy trên máy, có nhiều lượt nghe – nói | Kirby (2011); Wang và cộng sự (1999) |

## Việc còn mở
- Thẩm định ngưỡng và nhãn bậc với dữ liệu thật (theo Bachman & Palmer, 2010). Chỉ làm khi có đồng ý nghiên cứu.
- Ôn theo từng câu (dựa trên `cau`, `loaiLoi`): cần cổng lưu `chiTiet` và cập nhật Firestore Rules (Chính sách bảo mật đã ghi từ bản 2026-11-29).
- Hát ca (tối thiểu 1 sao) và Ngữ pháp (`Math.max(dung, 1)`) đang nâng điểm. Cần sửa để điểm phản ánh đúng kết quả.

## Tài liệu tham khảo
- Andrade, H., & Valtcheva, A. (2009). Promoting learning and achievement through self-assessment. *Theory Into Practice, 48*(1), 12–19. https://doi.org/10.1080/00405840802577544
- Bachman, L. F., & Palmer, A. S. (2010). *Language assessment in practice*. Oxford University Press.
- Black, P., & Wiliam, D. (1998). Assessment and classroom learning. *Assessment in Education: Principles, Policy & Practice, 5*(1), 7–74. https://doi.org/10.1080/0969595980050102
- Bloom, B. S. (1968). Learning for mastery. *Evaluation Comment, 1*(2), 1–12. https://eric.ed.gov/?id=ED053419
- Bộ Giáo dục và Đào tạo. (2015). *Thông tư số 17/2015/TT-BGDĐT ngày 01/9/2015 ban hành Khung năng lực tiếng Việt dùng cho người nước ngoài*.
- Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. *Psychological Bulletin, 132*(3), 354–380. https://doi.org/10.1037/0033-2909.132.3.354
- Cepeda, N. J., Vul, E., Rohrer, D., Wixted, J. T., & Pashler, H. (2008). Spacing effects in learning: A temporal ridgeline of optimal retention. *Psychological Science, 19*(11), 1095–1102. https://doi.org/10.1111/j.1467-9280.2008.02209.x
- Council of Europe. (2020). *Common European Framework of Reference for Languages: Learning, teaching, assessment – Companion volume*. Council of Europe Publishing.
- Deci, E. L., Koestner, R., & Ryan, R. M. (1999). A meta-analytic review of experiments examining the effects of extrinsic rewards on intrinsic motivation. *Psychological Bulletin, 125*(6), 627–668. https://doi.org/10.1037/0033-2909.125.6.627
- Guskey, T. R. (2007). Closing achievement gaps: Revisiting Benjamin S. Bloom's "Learning for Mastery." *Journal of Advanced Academics, 19*(1), 8–31. https://doi.org/10.4219/jaa-2007-704
- Hamari, J., Koivisto, J., & Sarsa, H. (2014). Does gamification work? – A literature review of empirical studies on gamification. In *Proceedings of the 47th Hawaii International Conference on System Sciences* (pp. 3025–3034). IEEE. https://doi.org/10.1109/HICSS.2014.377
- Hattie, J., & Timperley, H. (2007). The power of feedback. *Review of Educational Research, 77*(1), 81–112. https://doi.org/10.3102/003465430298487
- Kirby, J. P. (2011). Vietnamese (Hanoi Vietnamese). *Journal of the International Phonetic Association, 41*(3), 381–392. https://doi.org/10.1017/S0025100311000181
- Kluger, A. N., & DeNisi, A. (1996). The effects of feedback interventions on performance: A historical review, a meta-analysis, and a preliminary feedback intervention theory. *Psychological Bulletin, 119*(2), 254–284. https://doi.org/10.1037/0033-2909.119.2.254
- Roediger, H. L., III, & Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. *Psychological Science, 17*(3), 249–255. https://doi.org/10.1111/j.1467-9280.2006.01693.x
- Ryan, R. M., & Deci, E. L. (2000). Self-determination theory and the facilitation of intrinsic motivation, social development, and well-being. *American Psychologist, 55*(1), 68–78. https://doi.org/10.1037/0003-066X.55.1.68
- Shute, V. J. (2008). Focus on formative feedback. *Review of Educational Research, 78*(1), 153–189. https://doi.org/10.3102/0034654307313795
- Wang, Y., Spence, M. M., Jongman, A., & Sereno, J. A. (1999). Training American listeners to perceive Mandarin tones. *The Journal of the Acoustical Society of America, 106*(6), 3649–3658. https://doi.org/10.1121/1.428217
- Wiliam, D. (2011). *Embedded formative assessment*. Solution Tree Press.
- Zimmerman, B. J. (2002). Becoming a self-regulated learner: An overview. *Theory Into Practice, 41*(2), 64–70. https://doi.org/10.1207/s15430421tip4102_2
