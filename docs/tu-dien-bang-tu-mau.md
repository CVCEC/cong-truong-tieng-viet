# Từ điển Việt – Anh: bảng từ mẫu (bản thử) để CVCEC duyệt

Sinh tự động bằng `node tools/tao-tu-dien.js` – không sửa tay. Trang xem thử: https://vietclass.cvcec.org/tu-dien/ (chưa gắn link ở chân trang, Sổ tay).

- Chỉ gom từ **đã có trong bài** của trường, kèm nghĩa tiếng Anh **đã có trong bài**. Không chép từ điển ngoài, không tự dịch; từ chưa có nghĩa tiếng Anh thì bỏ qua.
- Chủ đề do máy gán theo nguồn (chủ đề của Luyện nói, chủ điểm của bài Vui học, góc học); vài nhóm từ rõ chủ đề (người trong nhà, số đếm) gán đè.
- IPA giọng Hà Nội sinh bằng tools/ipa.js của venhaem (cùng quy ước Bảng âm), chỉ hiện khi bấm mở thẻ từ.
- Chữ: chuẩn NFC, dấu kiểu mới; từ lấy từ văn bản trích (lời đồng dao, thơ Tản Đà, ca dao tục ngữ) giữ nguyên chữ.

## Số liệu

| | Số từ |
|---|---|
| Trong bản thử | 100 |
| **Có thể gom nếu chạy hết** (sau khi gộp trùng) | **1395** |
| Cặp từ – nghĩa đọc được từ các kho (trước khi gộp) | 1691 |
| Bỏ qua vì không chuyển được IPA (tên riêng, chữ cái lẻ…) | 24 |

Theo nguồn (một từ có thể có nhiều nguồn):

| Góc | Kho, tệp | Số từ |
|---|---|---|
| Luyện nói – Luyện thanh | cong-truong-tieng-viet · luyen-noi/noi-dung.txt (TỪ:) | 230 |
| Vui học tiếng Việt | vuihoctiengviet · chuong-trinh/*/data.js (tuMoi, lượt chơi "từ = nghĩa") | 283 |
| Ẩm thực Việt | venhaem · vao-bep/index.html (MON_AN.words) | 144 |
| Khám phá Việt Nam | khampha-vietnam · js/stops.js (words) | 124 |
| Hát cùng Trâu Con | hatca · data/bai-hat.js (tuKho, bài đã mở) | 174 |
| Truyện cổ tích | truyencotich · truyen-*.js (words) | 221 |
| Bài học cuộc sống | baihoccuocsong · data/lensau, data/lentam (tuKho) | 272 |
| Kho báu ca dao, tục ngữ | khobautiengviet · data.js (words: nghĩa từng tiếng) | 189 |

Không có cặp từ – nghĩa tiếng Anh: Tiếng Việt cơ bản (truong-tieng-viet), Ngữ pháp tiếng Việt (nguphap: chỉ có giải thích tiếng Anh cho thẻ Khám phá), Vui học Quyển 1–2 (chỉ dịch lời hướng dẫn), Chương trình CVCEC Bậc 5 (tuMoi chỉ có tiếng Việt).

## Điểm cần CVCEC quyết

1. **Từ có nghĩa tiếng Anh khác nhau giữa các góc** (cả bộ: 85 từ). Trang hiện tất cả các nghĩa, nghĩa của nguồn ưu tiên trước (Luyện nói → Vui học → Ẩm thực Việt → Khám phá Việt Nam → Hát cùng Trâu Con → Truyện cổ tích → Bài học cuộc sống → Kho báu). Ví dụ:

| Từ | Các nghĩa (nguồn) |
|---|---|
| không | zero (Vui học tiếng Việt); no, that’s not right (Vui học tiếng Việt); not (Kho báu ca dao, tục ngữ); without (Kho báu ca dao, tục ngữ) |
| mời | to invite, to offer (Vui học tiếng Việt); to invite, to offer first (Vui học tiếng Việt); to invite (Ẩm thực Việt) |
| nên | becomes (Kho báu ca dao, tục ngữ); succeed (Kho báu ca dao, tục ngữ); success (Kho báu ca dao, tục ngữ) |
| ạ | a polite word at the end of a sentence (Vui học tiếng Việt); at the end of a sentence, when talking to older people (Vui học tiếng Việt) |
| anh | a man a little older than you (Vui học tiếng Việt); you (to a man a little older) (Vui học tiếng Việt) |
| anh em ruột | brothers and sisters with the same parents (Bài học cuộc sống); siblings with the same parents (Bài học cuộc sống) |
| bãi cát | sandbank / beach (Khám phá Việt Nam); beach (Khám phá Việt Nam) |
| bánh chưng | square sticky rice cake (Luyện nói – Luyện thanh); square sticky rice cake (Vui học tiếng Việt); square sticky rice cake (Khám phá Việt Nam); square sticky rice cake wrapped in leaves, eaten at Tết (Hát cùng Trâu Con) |
| bánh mì | bread, sandwich (Luyện nói – Luyện thanh); baguette (Ẩm thực Việt) |
| bánh phở | flat rice noodles (Ẩm thực Việt); fresh pho noodle sheet (Ẩm thực Việt) |
| bé dại | young and not yet wise (Bài học cuộc sống); little and not yet wise (Bài học cuộc sống) |
| cái | things: cái ô, cái cốc (Vui học tiếng Việt); for most things: table, wardrobe, window (Vui học tiếng Việt) |
| chân | feet (Kho báu ca dao, tục ngữ); legs (Kho báu ca dao, tục ngữ) |
| chào | hello (Vui học tiếng Việt); greeting (Kho báu ca dao, tục ngữ) |
| chị | a woman a little older than you (Vui học tiếng Việt); you (to a woman a little older) (Vui học tiếng Việt) |
| chiếc | vehicles, clothes: chiếc xe (Vui học tiếng Việt); for single items: bed, chair (Vui học tiếng Việt) |
| chuồn | dragon- (Kho báu ca dao, tục ngữ); -fly (Kho báu ca dao, tục ngữ) |
| cô | aunt; (female) teacher (Vui học tiếng Việt); a young woman, here seventeen years old (Hát cùng Trâu Con) |
| con | animals: con mèo, con cá (Vui học tiếng Việt); (animal) (Kho báu ca dao, tục ngữ) |
| con gà | chicken (Luyện nói – Luyện thanh); rooster / chicken (Khám phá Việt Nam) |
| công | devotion, hard work of raising a child (Vui học tiếng Việt); effort (Kho báu ca dao, tục ngữ) |
| công phu | great effort and hard work (Bài học cuộc sống); a lot of hard work (Bài học cuộc sống) |
| cột mốc | border marker (Khám phá Việt Nam); marker (Khám phá Việt Nam) |
| dạ thưa | polite words used when speaking to adults (Bài học cuộc sống); to answer politely (Bài học cuộc sống) |
| đạo làm con | how a child should treat their parents (Bài học cuộc sống); a child's duty to their parents (Bài học cuộc sống) |

2. **Kho báu ca dao, tục ngữ** ghi nghĩa tiếng Anh từng tiếng theo câu (ví dụ "ngồi: sits", "đáy: bottom"), là nghĩa đen trong câu, không phải mục từ điển. 125 từ chỉ có nguồn này. Đề xuất: giữ (ghi rõ "nghĩa trong câu") hay bỏ khỏi từ điển?
3. **Nghĩa dạng giải thích** (ví dụ anh: "a man a little older than you"; từ khó của truyện, đồng dao) chứ không phải từ tương đương. Giữ nguyên chữ của bài hay CVCEC soạn lại nghĩa ngắn cho từ điển?
4. **Chủ đề**: bảng chủ đề máy gán (18 chủ đề) cần CVCEC xem lại; từ của Khám phá Việt Nam đang xếp chung "Đất nước, quê hương", từ của đồng dao, truyện, thơ, ca dao xếp "Văn hoá dân gian".
5. **Từ loại**: các nguồn hiện chưa ghi từ loại, nên bản thử chưa có từ loại.
6. **Tên riêng, chữ cái lẻ** (24 mục, ví dụ: bố · mẹ, anh trai · chị gái, em trai · em gái, vợ · chồng · con, này · kia · đó, ly · cốc, rẽ trái · rẽ phải, gần · xa) bị bỏ qua vì không chuyển được IPA.
7. **Tệp giọng**: 91/100 từ của bản thử có tệp giọng của trường; từ còn lại tạm đọc bằng giọng máy qua bộ mẫu (TTV.phat). Cần thêm câu vào kịch bản thu âm khi làm hết.

## Bảng từ của bản thử (100 từ)

### Chào hỏi, giới thiệu (9)

| Từ | Nghĩa | Ví dụ | Nguồn |
|---|---|---|---|
| ạ | a polite word at the end of a sentence; at the end of a sentence, when talking to older people | Chào chị ạ. – *Hello (to a woman a little older than you) – polite.* | [Vui học tiếng Việt · Bậc 0 cho người lớn · Bài 1: Xin chào, tôi là…](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-01/)<br>[Vui học tiếng Việt · Đọc – viết cho người đã nói được · Bài 5: Tin nhắn cho ông bà](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-05/) |
| cảm ơn 🔊 | thank you | Em cảm ơn cô ạ. – *Thank you, teacher.* | [Luyện nói – Luyện thanh · Luyện từ · Chào hỏi](https://vietclass.cvcec.org/luyen-noi/) |
| chào | hello; greeting | Chào chị ạ. – *Hello (to a woman a little older than you) – polite.* | [Vui học tiếng Việt · Bậc 0 cho người lớn · Bài 1: Xin chào, tôi là…](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-01/)<br>[Kho báu ca dao, tục ngữ · Lời chào cao hơn mâm cỗ](https://khobau.cvcec.org/#cau-tg13) |
| cô giáo 🔊 | teacher (female) | Cô giáo dạy em đọc. – *The teacher teaches me to read.* | [Luyện nói – Luyện thanh · Luyện từ · Chào hỏi](https://vietclass.cvcec.org/luyen-noi/) |
| công ty 🔊 | company | Tôi làm việc ở một công ty du lịch. – *I work at a travel company.* | [Luyện nói – Luyện thanh · Luyện từ · Tự giới thiệu](https://vietclass.cvcec.org/luyen-noi/)<br>[Vui học tiếng Việt · Bậc 1 cho người lớn · Bài 7: Công việc của tôi](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b1-07/) |
| khoẻ 🔊 | well, healthy; strong | Bà có khoẻ không ạ? – *Grandma, are you well?* | [Vui học tiếng Việt · Bậc 0 cho người lớn · Bài 1: Xin chào, tôi là…](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-01/)<br>[Vui học tiếng Việt · Đọc – viết cho người đã nói được · Bài 3: Sáu thanh trên chữ](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-03/)<br>[Hát cùng Trâu Con · Bài 3: Kéo cưa lừa xẻ](https://hatca.cvcec.org/bai.html#keo-cua-lua-xe)<br>[Kho báu ca dao, tục ngữ · Khỏe như voi](https://khobau.cvcec.org/#cau-tn10) |
| không sao 🔊 | it's okay; no problem (reply to sorry) | Không sao đâu. – *No problem. / It’s all right.* | [Luyện nói – Luyện thanh · Luyện từ · Chào hỏi](https://vietclass.cvcec.org/luyen-noi/)<br>[Vui học tiếng Việt · Bậc 0 cho người lớn · Bài 6: Cảm ơn, xin lỗi, không sao](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-06/) |
| nhân viên 🔊 | employee; employee, office worker | Tôi là nhân viên ngân hàng. – *I work at a bank.* | [Luyện nói – Luyện thanh · Luyện từ · Tự giới thiệu](https://vietclass.cvcec.org/luyen-noi/)<br>[Vui học tiếng Việt · Bậc 0 cho người lớn · Bài 4: Tôi không phải là bác sĩ](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-04/) |
| xin chào 🔊 | hello | Xin chào. – *Hello.* | [Luyện nói – Luyện thanh · Luyện từ · Chào hỏi](https://vietclass.cvcec.org/luyen-noi/) |

### Gia đình (8)

| Từ | Nghĩa | Ví dụ | Nguồn |
|---|---|---|---|
| anh 🔊 | a man a little older than you; you (to a man a little older) | Rất vui được gặp anh. – *Nice to meet you (to a man).* | [Vui học tiếng Việt · Bậc 0 cho người lớn · Bài 1: Xin chào, tôi là…](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-01/)<br>[Vui học tiếng Việt · Bậc 0 cho người lớn · Bài 1: Xin chào, tôi là…](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-01/) |
| anh trai 🔊 | older brother | Người kia là anh trai tôi. – *That person is my older brother. (with family, “của” can be left out)* | [Luyện nói – Luyện thanh · Luyện từ · Gia đình](https://vietclass.cvcec.org/luyen-noi/) |
| bà 🔊 | grandmother | Bà có khoẻ không ạ? – *Grandma, are you well?* | [Vui học tiếng Việt · Đọc – viết cho người đã nói được · Bài 3: Sáu thanh trên chữ](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-03/) |
| bố | father | Em yêu bố mẹ. – *I love my parents.* | [Vui học tiếng Việt · Bậc 0 cho người lớn · Bài 2: Sáu thanh và bảng chữ cái](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-02/) |
| bố mẹ 🔊 | parents | Em yêu bố mẹ. – *I love my parents.* | [Luyện nói – Luyện thanh · Luyện từ · Gia đình](https://vietclass.cvcec.org/luyen-noi/) |
| chị 🔊 | a woman a little older than you; you (to a woman a little older) | Chào chị ạ. – *Hello (to a woman a little older than you) – polite.* | [Vui học tiếng Việt · Bậc 0 cho người lớn · Bài 1: Xin chào, tôi là…](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-01/)<br>[Vui học tiếng Việt · Bậc 0 cho người lớn · Bài 1: Xin chào, tôi là…](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-01/) |
| gia đình 🔊 | family | Đây là gia đình của em. – *This is my family.* | [Luyện nói – Luyện thanh · Luyện từ · Gia đình](https://vietclass.cvcec.org/luyen-noi/)<br>[Vui học tiếng Việt · Đọc – viết cho người đã nói được · Bài 7: Kể chuyện cuối tuần](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-07/) |
| mẹ 🔊 | mother | Em yêu bố mẹ. – *I love my parents.* | [Vui học tiếng Việt · Bậc 0 cho người lớn · Bài 2: Sáu thanh và bảng chữ cái](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-02/)<br>[Vui học tiếng Việt · Đọc – viết cho người đã nói được · Bài 3: Sáu thanh trên chữ](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-03/) |

### Số đếm (7)

| Từ | Nghĩa | Ví dụ | Nguồn |
|---|---|---|---|
| không | zero; no, that’s not right; not; without | Không, tôi không phải là người Canada. Tôi là người Mỹ. – *No, I’m not Canadian. I’m American.* | [Vui học tiếng Việt · Bậc 0 cho người lớn · Bài 5: Số 0–100, số điện thoại](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-05/)<br>[Vui học tiếng Việt · Bậc 0 cho người lớn · Bài 7: Anh là người Canada à?](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-07/)<br>[Kho báu ca dao, tục ngữ · Có một không hai](https://khobau.cvcec.org/#cau-tn20)<br>[Kho báu ca dao, tục ngữ · Không thầy đố mày làm nên](https://khobau.cvcec.org/#cau-tg10) |
| một trăm 🔊 | one hundred | Tiền Việt Nam là đồng. Giá thường nói bằng nghìn: hai mươi nghìn, một trăm nghìn. – *Vietnam’s money is the đồng. Prices are usually said in thousands: twenty thousand, a hundred thousand.* | [Vui học tiếng Việt · Bậc 0 cho người lớn · Bài 5: Số 0–100, số điện thoại](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-05/) |
| số ba 🔊 | three |  | [Luyện nói – Luyện thanh · Luyện từ · Đếm số](https://vietclass.cvcec.org/luyen-noi/) |
| số bảy 🔊 | seven |  | [Luyện nói – Luyện thanh · Luyện từ · Đếm số](https://vietclass.cvcec.org/luyen-noi/) |
| số bốn 🔊 | four |  | [Luyện nói – Luyện thanh · Luyện từ · Đếm số](https://vietclass.cvcec.org/luyen-noi/) |
| số hai 🔊 | two |  | [Luyện nói – Luyện thanh · Luyện từ · Đếm số](https://vietclass.cvcec.org/luyen-noi/) |
| số năm 🔊 | five | Được, các bạn đi xe buýt số năm. – *Yes, take bus number five.* | [Luyện nói – Luyện thanh · Luyện từ · Đếm số](https://vietclass.cvcec.org/luyen-noi/) |

### Màu sắc (7)

| Từ | Nghĩa | Ví dụ | Nguồn |
|---|---|---|---|
| cầu vồng 🔊 | rainbow | Cầu vồng đẹp quá! – *The rainbow is so pretty!* | [Luyện nói – Luyện thanh · Luyện từ · Màu sắc](https://vietclass.cvcec.org/luyen-noi/)<br>[Hát cùng Trâu Con · Bài 8: Lộn cầu vồng](https://hatca.cvcec.org/bai.html#lon-cau-vong) |
| màu đen 🔊 | black | Con mèo màu đen. – *The cat is black.* | [Luyện nói – Luyện thanh · Luyện từ · Màu sắc](https://vietclass.cvcec.org/luyen-noi/) |
| màu đỏ 🔊 | red | Quả táo màu đỏ. – *The apple is red.* | [Luyện nói – Luyện thanh · Luyện từ · Màu sắc](https://vietclass.cvcec.org/luyen-noi/) |
| màu hồng 🔊 | pink | Em thích màu hồng. – *I like pink.* | [Luyện nói – Luyện thanh · Luyện từ · Màu sắc](https://vietclass.cvcec.org/luyen-noi/) |
| màu tím 🔊 | purple |  | [Luyện nói – Luyện thanh · Luyện từ · Màu sắc](https://vietclass.cvcec.org/luyen-noi/) |
| màu vàng 🔊 | yellow | Mình thích màu vàng. – *I like yellow.* | [Luyện nói – Luyện thanh · Luyện từ · Màu sắc](https://vietclass.cvcec.org/luyen-noi/)<br>[Khám phá Việt Nam · Trạm Quần đảo Hoàng Sa](https://vietnam.cvcec.org/#tram-hoang-sa) |
| màu xanh 🔊 | blue, green | Bầu trời màu xanh. – *The sky is blue.* | [Luyện nói – Luyện thanh · Luyện từ · Màu sắc](https://vietclass.cvcec.org/luyen-noi/) |

### Món ăn, đồ uống (9)

| Từ | Nghĩa | Ví dụ | Nguồn |
|---|---|---|---|
| bánh mì 🔊 | bread, sandwich; baguette | Bữa sáng em ăn bánh mì. – *I eat bread for breakfast.* | [Luyện nói – Luyện thanh · Luyện từ · Đồ ăn](https://vietclass.cvcec.org/luyen-noi/)<br>[Ẩm thực Việt · Vào Bếp · Bánh mì](https://venhaem.cvcec.org/vao-bep/#banh-mi) |
| bánh phở 🔊 | flat rice noodles; fresh pho noodle sheet | Trần bánh phở qua nước sôi. – *Dip the noodles briefly in boiling water.* | [Ẩm thực Việt · Vào Bếp · Phở gà](https://venhaem.cvcec.org/vao-bep/#pho-ga)<br>[Ẩm thực Việt · Vào Bếp · Phở cuốn](https://venhaem.cvcec.org/vao-bep/#pho-cuon)<br>[Ẩm thực Việt · Vào Bếp · Phở bò](https://venhaem.cvcec.org/vao-bep/#pho-bo) |
| bún 🔊 | rice vermicelli | Ăn kèm bún và rau sống. – *Eat it with rice noodles and fresh herbs.* | [Ẩm thực Việt · Vào Bếp · Bún mọc](https://venhaem.cvcec.org/vao-bep/#bun-moc)<br>[Ẩm thực Việt · Vào Bếp · Bò lá lốt](https://venhaem.cvcec.org/vao-bep/#bo-la-lot)<br>[Ẩm thực Việt · Vào Bếp · Bún chả](https://venhaem.cvcec.org/vao-bep/#bun-cha)<br>[Ẩm thực Việt · Vào Bếp · Bún bò Huế](https://venhaem.cvcec.org/vao-bep/#bun-bo-hue)<br>[Ẩm thực Việt · Vào Bếp · Gỏi cuốn](https://venhaem.cvcec.org/vao-bep/#goi-cuon) |
| chanh 🔊 | lime | Pha nước chấm chua ngọt với chanh và đường. – *Mix a sweet-and-sour dipping sauce with lime and sugar.* | [Ẩm thực Việt · Vào Bếp · Phở gà](https://venhaem.cvcec.org/vao-bep/#pho-ga)<br>[Ẩm thực Việt · Vào Bếp · Phở cuốn](https://venhaem.cvcec.org/vao-bep/#pho-cuon)<br>[Ẩm thực Việt · Vào Bếp · Bún bò Huế](https://venhaem.cvcec.org/vao-bep/#bun-bo-hue) |
| dưa chuột 🔊 | cucumber (dưa leo in the South); cucumber | Kẹp chả lụa và dưa chuột vào bánh. – *Fill it with pork roll and cucumber.* | [Ẩm thực Việt · Vào Bếp · Bánh mì](https://venhaem.cvcec.org/vao-bep/#banh-mi)<br>[Ẩm thực Việt · Vào Bếp · Cơm tấm](https://venhaem.cvcec.org/vao-bep/#com-tam)<br>[Hát cùng Trâu Con · Bài 15: Lúa ngô là cô đậu nành](https://hatca.cvcec.org/bai.html#ve-trai-cay) |
| dưa hấu 🔊 | watermelon | Dưa hấu ngọt quá! – *The watermelon is so sweet!* | [Luyện nói – Luyện thanh · Luyện từ · Quả ngon](https://vietclass.cvcec.org/luyen-noi/)<br>[Vui học tiếng Việt · Đọc – viết cho người đã nói được · Bài 7: Kể chuyện cuối tuần](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-07/)<br>[Hát cùng Trâu Con · Bài 15: Lúa ngô là cô đậu nành](https://hatca.cvcec.org/bai.html#ve-trai-cay) |
| đường 🔊 | sugar | Thêm đường và dừa nạo, trộn đều. – *Add sugar and grated coconut and mix well.* | [Ẩm thực Việt · Vào Bếp · Phở cuốn](https://venhaem.cvcec.org/vao-bep/#pho-cuon)<br>[Ẩm thực Việt · Vào Bếp · Xôi gấc](https://venhaem.cvcec.org/vao-bep/#xoi-gac)<br>[Ẩm thực Việt · Vào Bếp · Chè bắp](https://venhaem.cvcec.org/vao-bep/#che-bap) |
| nước 🔊 | water; coat | Em uống một cốc nước. – *I drink a glass of water.* | [Luyện nói – Luyện thanh · Luyện từ · Đồ ăn](https://vietclass.cvcec.org/luyen-noi/)<br>[Vui học tiếng Việt · Đọc – viết cho người đã nói được · Bài 3: Sáu thanh trên chữ](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-03/)<br>[Kho báu ca dao, tục ngữ · Nước đổ đầu vịt](https://khobau.cvcec.org/#cau-tn03)<br>[Kho báu ca dao, tục ngữ · Như cá gặp nước](https://khobau.cvcec.org/#cau-tn07)<br>[Kho báu ca dao, tục ngữ · Nước đến chân mới nhảy](https://khobau.cvcec.org/#cau-tn12)<br>[Kho báu ca dao, tục ngữ · Uống nước nhớ nguồn](https://khobau.cvcec.org/#cau-tg01)<br>[Kho báu ca dao, tục ngữ · Nước chảy đá mòn](https://khobau.cvcec.org/#cau-tg05)<br>[Kho báu ca dao, tục ngữ · Tốt gỗ hơn tốt nước sơn](https://khobau.cvcec.org/#cau-tg11) |
| nước mắm 🔊 | fish sauce | Theo em, nước mắm là linh hồn của món ăn Việt. – *In my opinion, fish sauce is the soul of Vietnamese food.* | [Luyện nói – Luyện thanh · Luyện từ · Ẩm thực Việt](https://vietclass.cvcec.org/luyen-noi/)<br>[Ẩm thực Việt · Vào Bếp · Bún mọc](https://venhaem.cvcec.org/vao-bep/#bun-moc)<br>[Ẩm thực Việt · Vào Bếp · Cơm tấm](https://venhaem.cvcec.org/vao-bep/#com-tam) |

### Lễ Tết (8)

| Từ | Nghĩa | Ví dụ | Nguồn |
|---|---|---|---|
| âm lịch | lunar calendar | Trước hết, Trung thu là ngày rằm tháng Tám âm lịch. – *First point: Mid-Autumn falls on the 15th day of the 8th lunar month.* | [Vui học tiếng Việt · Chương trình CVCEC · Bậc 3 · Bài 2: Trung thu và Rằm tháng Giêng](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b3-02/) |
| an khang | peace and good health | Chúc cả nhà an khang thịnh vượng. – *Wishing the whole family peace and prosperity.* | [Vui học tiếng Việt · Đọc – viết cho người đã nói được · Bài 6: Đọc thiệp Tết](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-06/) |
| áo dài 🔊 | áo dài | Em mặc áo dài đi chúc Tết thầy cô. – *I wear an áo dài to give New Year wishes to my teachers.* | [Luyện nói – Luyện thanh · Luyện từ · Tết Nguyên Đán](https://vietclass.cvcec.org/luyen-noi/) |
| bánh chưng 🔊 | square sticky rice cake; square sticky rice cake wrapped in leaves, eaten at Tết | Người Việt gói bánh chưng bằng lá dong. – *Vietnamese people wrap bánh chưng in dong leaves.* | [Luyện nói – Luyện thanh · Luyện từ · Tết Nguyên Đán](https://vietclass.cvcec.org/luyen-noi/)<br>[Vui học tiếng Việt · Đọc – viết cho người đã nói được · Bài 6: Đọc thiệp Tết](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-06/)<br>[Khám phá Việt Nam · Trạm Đền Hùng](https://vietnam.cvcec.org/#tram-den-hung)<br>[Hát cùng Trâu Con · Bài 12: Ông giẳng ông giăng](https://hatca.cvcec.org/bai.html#ong-giang-ong-giang) |
| chúc Tết 🔊 | New Year wishes | Em mặc áo dài đi chúc Tết thầy cô. – *I wear an áo dài to give New Year wishes to my teachers.* | [Luyện nói – Luyện thanh · Luyện từ · Tết Nguyên Đán](https://vietclass.cvcec.org/luyen-noi/) |
| lì xì 🔊 | lucky money; lucky money (in a red envelope) | Ngày Tết, người lớn mừng tuổi (lì xì) cho trẻ em một phong bao đỏ, kèm lời chúc. – *At Tết, adults give children lucky money in a red envelope, together with a wish.* | [Luyện nói – Luyện thanh · Luyện từ · Tết Nguyên Đán](https://vietclass.cvcec.org/luyen-noi/)<br>[Vui học tiếng Việt · Đọc – viết cho người đã nói được · Bài 6: Đọc thiệp Tết](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-06/) |
| năm mới 🔊 | new year | Em chúc thầy cô năm mới mạnh khỏe, vui vẻ ạ. – *I wish you good health and happiness in the new year.* | [Luyện nói – Luyện thanh · Luyện từ · Tết Nguyên Đán](https://vietclass.cvcec.org/luyen-noi/) |
| sống lâu trăm tuổi 🔊 | live to a hundred | Con chúc ông bà sống lâu trăm tuổi. – *I wish you both a long life – a hundred years.* | [Vui học tiếng Việt · Đọc – viết cho người đã nói được · Bài 6: Đọc thiệp Tết](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-06/) |

### Trường học (8)

| Từ | Nghĩa | Ví dụ | Nguồn |
|---|---|---|---|
| bài tập 🔊 | exercise | Buổi chiều, em làm bài tập rồi mới đi chơi. – *In the afternoon, I do my homework before I play.* | [Luyện nói – Luyện thanh · Luyện từ · Trong lớp học](https://vietclass.cvcec.org/luyen-noi/) |
| cá 🔊 | fish | Thả cá vào nấu đến khi chín. – *Add the fish and cook until done.* | [Vui học tiếng Việt · Đọc – viết cho người đã nói được · Bài 1: Từ tiếng nói đến chữ viết](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-01/)<br>[Ẩm thực Việt · Vào Bếp · Canh chua cá](https://venhaem.cvcec.org/vao-bep/#canh-chua)<br>[Kho báu ca dao, tục ngữ · Mèo mù vớ cá rán](https://khobau.cvcec.org/#cau-tn05)<br>[Kho báu ca dao, tục ngữ · Như cá gặp nước](https://khobau.cvcec.org/#cau-tn07) |
| lớp học 🔊 | classroom; class | Câu này thường được viết trên tường lớp học ở Việt Nam. – *These words are often written on classroom walls in Vietnam.* | [Luyện nói – Luyện thanh · Luyện từ · Ở trường](https://vietclass.cvcec.org/luyen-noi/)<br>[Luyện nói – Luyện thanh · Luyện từ · Trong lớp học](https://vietclass.cvcec.org/luyen-noi/) |
| nhắc lại 🔊 | to repeat; repeat, say it again | Xin nhắc lại một lần nữa. – *Please say it once more.* | [Luyện nói – Luyện thanh · Luyện từ · Trong lớp học](https://vietclass.cvcec.org/luyen-noi/)<br>[Vui học tiếng Việt · Bậc 0 cho người lớn · Bài 9: Câu dùng trong lớp học](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-09/) |
| phở 🔊 | phở, rice noodle soup | Em thích ăn phở. – *I like eating phở.* | [Vui học tiếng Việt · Bậc 0 cho người lớn · Bài 2: Sáu thanh và bảng chữ cái](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-02/) |
| sữa 🔊 | milk | Em uống sữa mỗi sáng. | [Vui học tiếng Việt · Bậc 0 cho người lớn · Bài 2: Sáu thanh và bảng chữ cái](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-02/)<br>[Vui học tiếng Việt · Đọc – viết cho người đã nói được · Bài 3: Sáu thanh trên chữ](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-03/)<br>[Vui học tiếng Việt · Đọc – viết cho người đã nói được · Bài 4: Món ăn ở nhà](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-04/)<br>[Khám phá Việt Nam · Trạm Cao nguyên Mộc Châu](https://vietnam.cvcec.org/#tram-moc-chau) |
| tiếng Việt 🔊 | Vietnamese language; Vietnamese | Tôi học tiếng Việt. – *I study Vietnamese.* | [Luyện nói – Luyện thanh · Luyện từ · Ở trường](https://vietclass.cvcec.org/luyen-noi/)<br>[Luyện nói – Luyện thanh · Luyện từ · Trong lớp học](https://vietclass.cvcec.org/luyen-noi/) |
| trường học 🔊 | school | Tôi cho rằng mỗi trường học nên có vườn rau. | [Luyện nói – Luyện thanh · Luyện từ · Ở trường](https://vietclass.cvcec.org/luyen-noi/)<br>[Vui học tiếng Việt · Đọc – viết cho người đã nói được · Bài 9: Viết thư cho bạn ở Việt Nam](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-09/)<br>[Khám phá Việt Nam · Trạm Văn Miếu – Quốc Tử Giám](https://vietnam.cvcec.org/#tram-van-mieu) |

### Thiên nhiên, thời tiết (8)

| Từ | Nghĩa | Ví dụ | Nguồn |
|---|---|---|---|
| cái ô 🔊 | umbrella | Chị ấy cần mua một cái ô. – *She needs to buy an umbrella.* | [Luyện nói – Luyện thanh · Luyện từ · Thời tiết](https://vietclass.cvcec.org/luyen-noi/) |
| gió thổi 🔊 | the wind blows | Gió thổi mát quá. – *The breeze is so cool.* | [Luyện nói – Luyện thanh · Luyện từ · Thời tiết](https://vietclass.cvcec.org/luyen-noi/) |
| mùa đông 🔊 | winter | Mùa đông ở Canada có tuyết. – *Winter in Canada has snow.* | [Luyện nói – Luyện thanh · Luyện từ · Thời tiết](https://vietclass.cvcec.org/luyen-noi/) |
| ô nhiễm 🔊 | pollution; polluted | Càng nhiều xe máy, không khí càng ô nhiễm. – *The more motorbikes there are, the more polluted the air is.* | [Luyện nói – Luyện thanh · Luyện từ · Bảo vệ môi trường](https://vietclass.cvcec.org/luyen-noi/)<br>[Vui học tiếng Việt · Chương trình CVCEC · Bậc 4 · Bài 1: Môi trường quanh ta](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b4-01/) |
| rác thải 🔊 | waste | Thành phố càng đông, rác thải càng nhiều. – *The more crowded the city, the more waste there is.* | [Luyện nói – Luyện thanh · Luyện từ · Bảo vệ môi trường](https://vietclass.cvcec.org/luyen-noi/) |
| tái chế 🔊 | recycle | Ở nhà, mình phân loại rác để tái chế. – *At home, I sort the trash for recycling.* | [Luyện nói – Luyện thanh · Luyện từ · Bảo vệ môi trường](https://vietclass.cvcec.org/luyen-noi/)<br>[Vui học tiếng Việt · Chương trình CVCEC · Bậc 4 · Bài 1: Môi trường quanh ta](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b4-01/) |
| thùng rác 🔊 | trash bin | Em bỏ rác vào đúng thùng rác. – *I put trash in the right bin.* | [Luyện nói – Luyện thanh · Luyện từ · Bảo vệ môi trường](https://vietclass.cvcec.org/luyen-noi/) |
| trời mưa 🔊 | rainy; it’s raining | Trời mưa, em mang ô. – *It's raining, so I bring an umbrella.* | [Luyện nói – Luyện thanh · Luyện từ · Thời tiết](https://vietclass.cvcec.org/luyen-noi/)<br>[Vui học tiếng Việt · Đọc – viết cho người đã nói được · Bài 10: Ôn tập: nhật ký một ngày](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-10/) |

### Con vật (6)

| Từ | Nghĩa | Ví dụ | Nguồn |
|---|---|---|---|
| con cá 🔊 | fish | Con cá bơi dưới nước. | [Luyện nói – Luyện thanh · Luyện từ · Con vật](https://vietclass.cvcec.org/luyen-noi/)<br>[Khám phá Việt Nam · Trạm Vịnh Hạ Long](https://vietnam.cvcec.org/#tram-ha-long) |
| con chim 🔊 | bird | Con chim hót trên cây. – *The bird sings in the tree.* | [Luyện nói – Luyện thanh · Luyện từ · Con vật](https://vietclass.cvcec.org/luyen-noi/) |
| con chó 🔊 | dog | Con chó chạy rất nhanh. – *The dog runs very fast.* | [Luyện nói – Luyện thanh · Luyện từ · Con vật](https://vietclass.cvcec.org/luyen-noi/) |
| con gà 🔊 | chicken; rooster / chicken | Con gà gáy ò ó o. | [Luyện nói – Luyện thanh · Luyện từ · Con vật](https://vietclass.cvcec.org/luyen-noi/)<br>[Khám phá Việt Nam · Trạm A Pa Chải](https://vietnam.cvcec.org/#tram-a-pa-chai) |
| con mèo 🔊 | cat | Con mèo đang ngủ. – *The cat is sleeping.* | [Luyện nói – Luyện thanh · Luyện từ · Con vật](https://vietclass.cvcec.org/luyen-noi/) |
| con voi 🔊 | elephant | Con voi có cái vòi dài. | [Luyện nói – Luyện thanh · Luyện từ · Con vật](https://vietclass.cvcec.org/luyen-noi/)<br>[Khám phá Việt Nam · Trạm Buôn Ma Thuột](https://vietnam.cvcec.org/#tram-buon-ma-thuot)<br>[Hát cùng Trâu Con · Bài 10: Con vỏi con voi](https://hatca.cvcec.org/bai.html#con-voi-con-voi) |

### Cơ thể, sức khoẻ (5)

| Từ | Nghĩa | Ví dụ | Nguồn |
|---|---|---|---|
| bàn chân 🔊 | foot |  | [Luyện nói – Luyện thanh · Luyện từ · Cơ thể em](https://vietclass.cvcec.org/luyen-noi/) |
| bàn tay 🔊 | hand |  | [Luyện nói – Luyện thanh · Luyện từ · Cơ thể em](https://vietclass.cvcec.org/luyen-noi/) |
| cái bụng 🔊 | tummy |  | [Luyện nói – Luyện thanh · Luyện từ · Cơ thể em](https://vietclass.cvcec.org/luyen-noi/) |
| cái đầu 🔊 | head |  | [Luyện nói – Luyện thanh · Luyện từ · Cơ thể em](https://vietclass.cvcec.org/luyen-noi/) |
| cái miệng 🔊 | mouth |  | [Luyện nói – Luyện thanh · Luyện từ · Cơ thể em](https://vietclass.cvcec.org/luyen-noi/) |

### Cảm xúc (4)

| Từ | Nghĩa | Ví dụ | Nguồn |
|---|---|---|---|
| buồn bã 🔊 | sad |  | [Luyện nói – Luyện thanh · Luyện từ · Cảm xúc](https://vietclass.cvcec.org/luyen-noi/) |
| buồn ngủ 🔊 | sleepy | Em buồn ngủ rồi. – *I'm sleepy now.* | [Luyện nói – Luyện thanh · Luyện từ · Cảm xúc](https://vietclass.cvcec.org/luyen-noi/) |
| cười tươi 🔊 | big smile |  | [Luyện nói – Luyện thanh · Luyện từ · Cảm xúc](https://vietclass.cvcec.org/luyen-noi/) |
| vui vẻ 🔊 | happy | Ở chợ Việt Nam, người mua hay hỏi “Bớt cho em một chút nhé?” và cười vui vẻ. – *At Vietnamese markets, buyers often ask “Bớt cho em một chút nhé?” (a little discount?) with a smile.* | [Luyện nói – Luyện thanh · Luyện từ · Cảm xúc](https://vietclass.cvcec.org/luyen-noi/) |

### Sinh hoạt hằng ngày (5)

| Từ | Nghĩa | Ví dụ | Nguồn |
|---|---|---|---|
| ăn sáng 🔊 | eat breakfast | Sau khi đánh răng, em ăn sáng cùng gia đình. – *After brushing my teeth, I have breakfast with my family.* | [Luyện nói – Luyện thanh · Luyện từ · Một ngày của em](https://vietclass.cvcec.org/luyen-noi/) |
| bãi biển 🔊 | beach | Ở bãi biển, em xây lâu đài cát. – *At the beach, I build sandcastles.* | [Luyện nói – Luyện thanh · Luyện từ · Kỳ nghỉ hè](https://vietclass.cvcec.org/luyen-noi/)<br>[Khám phá Việt Nam · Trạm Đà Nẵng – Cầu Rồng](https://vietnam.cvcec.org/#tram-da-nang) |
| đi thẳng 🔊 | go straight; go straight on | Anh đi thẳng rồi rẽ trái ở ngã tư. – *Go straight, then turn left at the intersection.* | [Luyện nói – Luyện thanh · Luyện từ · Đi lại và công việc hằng ngày](https://vietclass.cvcec.org/luyen-noi/)<br>[Vui học tiếng Việt · Bậc 1 cho người lớn · Bài 6: Hỏi đường đơn giản](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b1-06/) |
| mời 🔊 | to invite, to offer; to invite, to offer first; to invite | Mời anh chị ăn cơm ạ. – *Please, have some food. (polite invitation to eat)* | [Vui học tiếng Việt · Bậc 1 cho người lớn · Bài 11: Rủ đi chơi, mời, đề nghị](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b1-11/)<br>[Vui học tiếng Việt · Chương trình CVCEC · Bậc 3 · Bài 6: Đến chơi nhà người Việt](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b3-06/)<br>[Ẩm thực Việt · Vào Bếp · Mâm cơm chay](https://venhaem.cvcec.org/vao-bep/#com-chay) |
| nghỉ ngơi 🔊 | to rest | Chữ nào chưa chắc, hãy nghĩ đến nghĩa của từ hoặc một từ quen đi cùng: trời mưa, giúp đỡ, nghỉ ngơi. – *If unsure of a spelling, think of the meaning or a familiar word that goes with it: trời mưa, giúp đỡ, nghỉ ngơi.* | [Vui học tiếng Việt · Đọc – viết cho người đã nói được · Bài 10: Ôn tập: nhật ký một ngày](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-10/) |

### Thời gian (2)

| Từ | Nghĩa | Ví dụ | Nguồn |
|---|---|---|---|
| đổi lịch | to reschedule |  | [Vui học tiếng Việt · Bậc 1 cho người lớn · Bài 9: Ngày, tháng, lịch hẹn](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b1-09/) |
| lịch hẹn | appointment |  | [Vui học tiếng Việt · Bậc 1 cho người lớn · Bài 9: Ngày, tháng, lịch hẹn](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b1-09/) |

### Mua bán (3)

| Từ | Nghĩa | Ví dụ | Nguồn |
|---|---|---|---|
| cái | things: cái ô, cái cốc; for most things: table, wardrobe, window | Tôi cần ba cái cốc. – *I need three cups.* | [Vui học tiếng Việt · Bậc 1 cho người lớn · Bài 1: Tôi muốn mua…](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b1-01/)<br>[Vui học tiếng Việt · Bậc 1 cho người lớn · Bài 8: Nhà tôi](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b1-08/) |
| đắt quá 🔊 | too expensive | Đắt quá, chị bớt cho tôi một chút nhé. – *That's too expensive. Could you lower the price a little?* | [Luyện nói – Luyện thanh · Luyện từ · Đi chợ](https://vietclass.cvcec.org/luyen-noi/) |
| đi chợ 🔊 | go to the market | Cuối tuần, em cùng mẹ đi chợ mua rau. – *On weekends, I go to the market with Mom to buy vegetables.* | [Luyện nói – Luyện thanh · Luyện từ · Đi chợ](https://vietclass.cvcec.org/luyen-noi/) |

### Công việc, nghề nghiệp (3)

| Từ | Nghĩa | Ví dụ | Nguồn |
|---|---|---|---|
| giáo viên 🔊 | teacher | Em muốn trở thành giáo viên dạy tiếng Việt cho trẻ em. – *I want to become a teacher of Vietnamese for children.* | [Luyện nói – Luyện thanh · Luyện từ · Ước mơ và nghề nghiệp](https://vietclass.cvcec.org/luyen-noi/)<br>[Vui học tiếng Việt · Bậc 0 cho người lớn · Bài 4: Tôi không phải là bác sĩ](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-04/) |
| kỹ sư 🔊 | engineer | Tôi là kỹ sư. – *I am an engineer.* | [Luyện nói – Luyện thanh · Luyện từ · Ước mơ và nghề nghiệp](https://vietclass.cvcec.org/luyen-noi/)<br>[Vui học tiếng Việt · Bậc 0 cho người lớn · Bài 4: Tôi không phải là bác sĩ](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-04/) |
| nghỉ 🔊 | to have a day off, to rest; to rest, to take a break | Anh có làm việc vào thứ Bảy không? – Không, tôi nghỉ. – *Do you work on Saturdays? – No, I have the day off.* | [Vui học tiếng Việt · Bậc 1 cho người lớn · Bài 7: Công việc của tôi](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b1-07/)<br>[Vui học tiếng Việt · Đọc – viết cho người đã nói được · Bài 2: Tên người trong nhà](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-02/) |

### Đất nước, quê hương (4)

| Từ | Nghĩa | Ví dụ | Nguồn |
|---|---|---|---|
| dòng sông 🔊 | river | Dòng sông trong xanh. | [Khám phá Việt Nam · Trạm Thác Bản Giốc](https://vietnam.cvcec.org/#tram-ban-gioc)<br>[Khám phá Việt Nam · Trạm Tràng An](https://vietnam.cvcec.org/#tram-trang-an)<br>[Khám phá Việt Nam · Trạm Cố đô Huế](https://vietnam.cvcec.org/#tram-hue) |
| hòn đảo 🔊 | island | Lý Sơn là hòn đảo đẹp. | [Khám phá Việt Nam · Trạm Hồ Ba Bể](https://vietnam.cvcec.org/#tram-ba-be)<br>[Khám phá Việt Nam · Trạm Vịnh Hạ Long](https://vietnam.cvcec.org/#tram-ha-long)<br>[Khám phá Việt Nam · Trạm Đảo Lý Sơn](https://vietnam.cvcec.org/#tram-ly-son)<br>[Khám phá Việt Nam · Trạm Đảo Phú Quốc](https://vietnam.cvcec.org/#tram-phu-quoc)<br>[Truyện cổ tích · Ngày 3: Cây khế](https://truyencotich.cvcec.org/#t03) |
| miền Bắc 🔊 | the North | Miền Bắc nói “nghìn”, miền Nam nói “ngàn”. – *The North says “nghìn”, the South says “ngàn”.* | [Luyện nói – Luyện thanh · Luyện từ · Đất nước Việt Nam](https://vietclass.cvcec.org/luyen-noi/) |
| miền Nam 🔊 | the South | Miền Bắc nói “nghìn”, miền Nam nói “ngàn”. – *The North says “nghìn”, the South says “ngàn”.* | [Luyện nói – Luyện thanh · Luyện từ · Đất nước Việt Nam](https://vietclass.cvcec.org/luyen-noi/) |

### Văn hoá dân gian (4)

| Từ | Nghĩa | Ví dụ | Nguồn |
|---|---|---|---|
| cộng đồng 🔊 | community | Cộng đồng người Việt ở Toronto thường tổ chức hội chợ Tết. – *The Vietnamese community in Toronto often holds a Tết fair.* | [Luyện nói – Luyện thanh · Luyện từ · Học hỏi văn hoá](https://vietclass.cvcec.org/luyen-noi/) |
| học hỏi 🔊 | to learn from others | Mình thấy thú vị, vì mình được học hỏi nhiều điều mới. – *I find it interesting, because I learn lots of new things.* | [Luyện nói – Luyện thanh · Luyện từ · Học hỏi văn hoá](https://vietclass.cvcec.org/luyen-noi/)<br>[Truyện cổ tích · Ngày 14: Ếch ngồi đáy giếng](https://truyencotich.cvcec.org/#t14) |
| nước cốt dừa 🔊 | coconut milk | Đun nước cốt dừa với một chút muối. – *Warm the coconut milk with a pinch of salt.* | [Vui học tiếng Việt · Đọc – viết cho người đã nói được · Bài 8: Đọc truyện ngắn](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-08/)<br>[Ẩm thực Việt · Vào Bếp · Bánh xèo chay](https://venhaem.cvcec.org/vao-bep/#banh-xeo-chay)<br>[Ẩm thực Việt · Vào Bếp · Chè bắp](https://venhaem.cvcec.org/vao-bep/#che-bap) |
| phong tục 🔊 | custom | Mình thích phong tục chúc Tết và lì xì cho các em nhỏ. – *I like giving New Year wishes and lucky money to younger children.* | [Luyện nói – Luyện thanh · Luyện từ · Học hỏi văn hoá](https://vietclass.cvcec.org/luyen-noi/)<br>[Vui học tiếng Việt · Chương trình CVCEC · Bậc 4 · Bài 3: Sống giữa hai nền văn hoá](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b4-03/) |

🔊 = đã có tệp giọng của trường.
