# Từ điển Việt – Anh: mục cần CVCEC soát

Sinh tự động bằng `node tools/tao-tu-dien.js` – không sửa tay. Các mục dưới đây **không có** trên trang /tu-dien/ (thà thiếu còn hơn sai).
Muốn đưa lại một mục: sửa từ, nghĩa ở kho góc (nếu nguồn sai) hoặc ghi quyết định “giu” trong `SOAT_NGHIA` / `SOAT_TU` của tools/tao-tu-dien.js, rồi chạy lại script.

## Cách soát (11-12-2026)

1. **Lỗi đọc nguồn đã sửa trong script** (không sửa tay dữ liệu): ở Tiếng Việt theo bậc (Chương trình CVCEC), thẻ từ mới của cv-b2-02 và cv-b2-07 có `nhan` là nhãn miền (“North”, “South”) và nghĩa nằm ở trường `en`. Bản thử đọc nhầm `nhan.en` nên ghép “cân = North”, “ký = South”, “bố, mẹ = North”, “ba, má = South”. Nay đọc đúng: cân, ký = “1 kilo”. Thẻ Bậc 4 có `en` là bảng từ “từ = nghĩa · …” của bài: nay gom thêm các cặp này.
2. **Kho báu**: đã so từng câu, thứ tự tiếng trong `words` khớp thứ tự chữ trong câu ở cả 40 câu (không lệch cột, lệch chỉ số). “nước = coat” là nghĩa của cụm “nước sơn” chứ không phải lỗi lệch.
3. **Máy tìm nghĩa nghi ngờ** rồi soát tay: nghĩa không có chữ nào chung với các nghĩa khác của cùng từ ở nguồn khác (“khác nguồn”), nghĩa trùng nghĩa của từ đứng cạnh trong cùng bài mà nơi khác từ đó có nghĩa khác (“lệch thứ tự”), nghĩa là mảnh từ. 95 cặp đã soát và giữ (nghĩa gần nhau hoặc từ nhiều nghĩa, ghi lý do trong `SOAT_TU`), 6 cặp bỏ (bảng 1).
4. **Mục không phải một từ** (dòng bảng chính tả, nhóm nhiều từ có dấu phẩy, dấu câu): bỏ (bảng 2).

## 1. Nghĩa nghi ghép sai – đã bỏ (6)

| Từ | Nghĩa trong nguồn | Bài nguồn | Lý do |
|---|---|---|---|
| này | near | [Tiếng Việt theo bậc · Bậc 1 cho người lớn · Bài 2: Gia đình tôi](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b1-02/) | Chương trình CVCEC cv-b1-02, nhóm “này · kia · đó” = “near · far · the one just mentioned”: là nhãn gần/xa của từ chỉ định; tách riêng thì “này = near” dễ hiểu thành “gần”. Nghĩa “this” (Kho báu) vẫn giữ. |
| kia | far | [Tiếng Việt theo bậc · Bậc 1 cho người lớn · Bài 2: Gia đình tôi](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b1-02/) | Như trên: “kia = far” dễ hiểu thành “xa”. |
| đó | the one just mentioned | [Tiếng Việt theo bậc · Bậc 1 cho người lớn · Bài 2: Gia đình tôi](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b1-02/) | Như trên: nhãn của từ chỉ định trong nhóm, chưa phải nghĩa đứng riêng; cần CVCEC soạn nghĩa ngắn. |
| nước | coat | [Kho báu ca dao, tục ngữ · Tốt gỗ hơn tốt nước sơn](https://khobau.cvcec.org/#cau-tg11) | Kho báu, câu “Tốt gỗ hơn tốt nước sơn”: “coat” là nghĩa của cả cụm “nước sơn” (lớp sơn), không phải của “nước” đứng riêng (water). Nguồn ghi đúng thứ tự, không lệch cột; đứng riêng trong từ điển thì sai. |
| chuồn | dragon- | [Kho báu ca dao, tục ngữ · Chuồn chuồn bay thấp thì mưa, bay cao thì nắng, bay vừa thì râm](https://khobau.cvcec.org/#cau-tg18) | Kho báu, câu “Chuồn chuồn bay thấp thì mưa…”: nghĩa ghi theo từng tiếng của “chuồn chuồn” (dragonfly), là mảnh từ, không phải nghĩa của “chuồn”. |
| chuồn | -fly | [Kho báu ca dao, tục ngữ · Chuồn chuồn bay thấp thì mưa, bay cao thì nắng, bay vừa thì râm](https://khobau.cvcec.org/#cau-tg18) | Như trên: mảnh từ của “dragonfly”. |

## 2. Không phải một mục từ – đã bỏ (34)

| Mục | Nghĩa trong nguồn | Bài nguồn | Lý do |
|---|---|---|---|
| ma | level tone: the voice stays flat | [Tiếng Việt theo bậc · Bậc 0 cho người lớn · Bài 2: Sáu thanh và bảng chữ cái](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-02/) | dòng bảng thanh điệu: “nghĩa” là lời tả thanh, không phải nghĩa của từ |
| mà | huyền: the voice falls low | [Tiếng Việt theo bậc · Bậc 0 cho người lớn · Bài 2: Sáu thanh và bảng chữ cái](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-02/) | dòng bảng thanh điệu: “nghĩa” là lời tả thanh, không phải nghĩa của từ |
| má | sắc: the voice rises | [Tiếng Việt theo bậc · Bậc 0 cho người lớn · Bài 2: Sáu thanh và bảng chữ cái](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-02/) | dòng bảng thanh điệu: “nghĩa” là lời tả thanh, không phải nghĩa của từ |
| mả | hỏi: the voice dips, then rises | [Tiếng Việt theo bậc · Bậc 0 cho người lớn · Bài 2: Sáu thanh và bảng chữ cái](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-02/) | dòng bảng thanh điệu: “nghĩa” là lời tả thanh, không phải nghĩa của từ |
| mã | ngã: the voice rises with a break in the middle | [Tiếng Việt theo bậc · Bậc 0 cho người lớn · Bài 2: Sáu thanh và bảng chữ cái](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-02/) | dòng bảng thanh điệu: “nghĩa” là lời tả thanh, không phải nghĩa của từ |
| mạ | nặng: short, low and heavy | [Tiếng Việt theo bậc · Bậc 0 cho người lớn · Bài 2: Sáu thanh và bảng chữ cái](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b0-02/) | dòng bảng thanh điệu: “nghĩa” là lời tả thanh, không phải nghĩa của từ |
| ly · cốc | glass / cup (South: ly; North: cốc) | [Tiếng Việt theo bậc · Bậc 1 cho người lớn · Bài 5: Ở quán cà phê](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b1-05/) | nhóm nhiều từ (có dấu phẩy hoặc dấu ·), không tách được thành từng cặp từ – nghĩa |
| thứ Hai … thứ Bảy | Monday … Saturday | [Tiếng Việt theo bậc · Bậc 1 cho người lớn · Bài 9: Ngày, tháng, lịch hẹn](https://vuihoctiengviet.cvcec.org/chuong-trinh/cv-b1-09/) | dãy từ có dấu “…”, không phải một mục từ |
| k | before i, e, ê: kim, kem, kể | [Tiếng Việt theo bậc · Đọc – viết cho người đã nói được · Bài 1: Từ tiếng nói đến chữ viết](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-01/) | chữ cái, âm đầu trong bảng chính tả, không phải từ |
| qu | q always comes with u: quà, quê | [Tiếng Việt theo bậc · Đọc – viết cho người đã nói được · Bài 1: Từ tiếng nói đến chữ viết](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-01/) | chữ cái, âm đầu trong bảng chính tả, không phải từ |
| c | before all other vowels: cá, cô, cũ | [Tiếng Việt theo bậc · Đọc – viết cho người đã nói được · Bài 1: Từ tiếng nói đến chữ viết](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-01/) | chữ cái, âm đầu trong bảng chính tả, không phải từ |
| gh | before i, e, ê: ghi, ghế, ghé | [Tiếng Việt theo bậc · Đọc – viết cho người đã nói được · Bài 2: Tên người trong nhà](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-02/) | chữ cái, âm đầu trong bảng chính tả, không phải từ |
| ngh | before i, e, ê: nghe, nghỉ, nghĩa | [Tiếng Việt theo bậc · Đọc – viết cho người đã nói được · Bài 2: Tên người trong nhà](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-02/) | chữ cái, âm đầu trong bảng chính tả, không phải từ |
| g · ng | before all other vowels: gái, gọi, ngoại, ngủ | [Tiếng Việt theo bậc · Đọc – viết cho người đã nói được · Bài 2: Tên người trong nhà](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-02/) | nhóm nhiều từ (có dấu phẩy hoặc dấu ·), không tách được thành từng cặp từ – nghĩa |
| hoà, khoẻ, thuỷ | new style: the mark sits on the second vowel | [Tiếng Việt theo bậc · Đọc – viết cho người đã nói được · Bài 3: Sáu thanh trên chữ](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-03/) | nhóm nhiều từ (có dấu phẩy hoặc dấu ·), không tách được thành từng cặp từ – nghĩa |
| hòa, khỏe, thủy | old style: still common, not wrong | [Tiếng Việt theo bậc · Đọc – viết cho người đã nói được · Bài 3: Sáu thanh trên chữ](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-03/) | nhóm nhiều từ (có dấu phẩy hoặc dấu ·), không tách được thành từng cặp từ – nghĩa |
| người, muốn | ươ, uô: the mark sits on ơ, ô | [Tiếng Việt theo bậc · Đọc – viết cho người đã nói được · Bài 3: Sáu thanh trên chữ](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-03/) | nhóm nhiều từ (có dấu phẩy hoặc dấu ·), không tách được thành từng cặp từ – nghĩa |
| tr · ch | trứng (egg), trà (tea), tráng miệng (dessert) · chả, cháo (porridge), chè (sweet soup), chuối (banana) | [Tiếng Việt theo bậc · Đọc – viết cho người đã nói được · Bài 4: Món ăn ở nhà](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-04/) | nhóm nhiều từ (có dấu phẩy hoặc dấu ·), không tách được thành từng cặp từ – nghĩa |
| s · x | sữa (milk), sườn (ribs) · xôi (sticky rice), xoài (mango), xào (stir-fry) | [Tiếng Việt theo bậc · Đọc – viết cho người đã nói được · Bài 4: Món ăn ở nhà](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-04/) | nhóm nhiều từ (có dấu phẩy hoặc dấu ·), không tách được thành từng cặp từ – nghĩa |
| rán = chiên | North says “rán”, South says “chiên” (to fry) | [Tiếng Việt theo bậc · Đọc – viết cho người đã nói được · Bài 4: Món ăn ở nhà](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-04/) | dòng so sánh hai miền (“a = b”), không phải một mục từ |
| dạ · vâng | answering an older person: Dạ, con nghe ạ. (Yes, I’m listening.) | [Tiếng Việt theo bậc · Đọc – viết cho người đã nói được · Bài 5: Tin nhắn cho ông bà](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-05/) | nhóm nhiều từ (có dấu phẩy hoặc dấu ·), không tách được thành từng cặp từ – nghĩa |
| , . ? ! | comma after a name call · full stop: statement · question mark: question · exclamation: wish | [Tiếng Việt theo bậc · Đọc – viết cho người đã nói được · Bài 5: Tin nhắn cho ông bà](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-05/) | chỉ có dấu câu |
| d | dậy (get up), dọn (tidy), dạo (stroll), dưa (melon) | [Tiếng Việt theo bậc · Đọc – viết cho người đã nói được · Bài 7: Kể chuyện cuối tuần](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-07/) | chữ cái, âm đầu trong bảng chính tả, không phải từ |
| gi | giặt (wash clothes), giờ (hour), gia đình (family), gió (wind) | [Tiếng Việt theo bậc · Đọc – viết cho người đã nói được · Bài 7: Kể chuyện cuối tuần](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-07/) | chữ cái, âm đầu trong bảng chính tả, không phải từ |
| r | rửa (wash), rau (vegetables), rạp (cinema), rồi (already) | [Tiếng Việt theo bậc · Đọc – viết cho người đã nói được · Bài 7: Kể chuyện cuối tuần](https://vuihoctiengviet.cvcec.org/chuong-trinh/dv-07/) | chữ cái, âm đầu trong bảng chính tả, không phải từ |
| cột, kèo | the posts and rafters of a house | [Hát cùng Trâu Con · Bài 17: Bắc kim thang](https://hatca.cvcec.org/bai.html#bac-kim-thang) | nhóm nhiều từ (có dấu phẩy hoặc dấu ·), không tách được thành từng cặp từ – nghĩa |
| tình bằng, tang tình, ố mấy | filler sounds in the song | [Hát cùng Trâu Con · Bài 19: Trống cơm](https://hatca.cvcec.org/bai.html#trong-com) | nhóm nhiều từ (có dấu phẩy hoặc dấu ·), không tách được thành từng cặp từ – nghĩa |
| sinh thành, dưỡng dục | giving birth to and raising a child | [Bài học cuộc sống · Lên Sáu · Bài 3: Công ơn sinh thành và dưỡng dục của cha mẹ](https://cuocsong.cvcec.org/kho.html#lensau-3) | nhóm nhiều từ (có dấu phẩy hoặc dấu ·), không tách được thành từng cặp từ – nghĩa |
| bác, chú, cô | your father's brothers and sisters | [Bài học cuộc sống · Lên Sáu · Bài 8: Phép tắc ứng xử với họ hàng bề trên](https://cuocsong.cvcec.org/kho.html#lensau-8) | nhóm nhiều từ (có dấu phẩy hoặc dấu ·), không tách được thành từng cặp từ – nghĩa |
| bác, cậu, dì | your mother's brothers and sisters | [Bài học cuộc sống · Lên Sáu · Bài 8: Phép tắc ứng xử với họ hàng bề trên](https://cuocsong.cvcec.org/kho.html#lensau-8) | nhóm nhiều từ (có dấu phẩy hoặc dấu ·), không tách được thành từng cặp từ – nghĩa |
| cậu, dì | your mother's brother (cậu) and sister (dì) | [Bài học cuộc sống · Lên Sáu · Bài 9: Bản đồ gia đình thu nhỏ nội – ngoại](https://cuocsong.cvcec.org/kho.html#lensau-9) | nhóm nhiều từ (có dấu phẩy hoặc dấu ·), không tách được thành từng cặp từ – nghĩa |
| ích mình, lợi nước | good for yourself and for your country | [Bài học cuộc sống · Lên Sáu · Bài 18: Lý tưởng học tập “ích mình, lợi nước”](https://cuocsong.cvcec.org/kho.html#lensau-18) | nhóm nhiều từ (có dấu phẩy hoặc dấu ·), không tách được thành từng cặp từ – nghĩa |
| lan, cúc | orchid and chrysanthemum – two treasured flowers | [Bài học cuộc sống · Lên Tám · Bài 23: Hình ảnh khóm lan cúc và tình đoàn kết gia đình](https://cuocsong.cvcec.org/kho.html#lentam-23) | nhóm nhiều từ (có dấu phẩy hoặc dấu ·), không tách được thành từng cặp từ – nghĩa |
| chú, thím, cô, cậu, dì | uncles and aunts on the father's and mother's sides | [Bài học cuộc sống · Lên Tám · Bài 25: Cội nguồn họ hàng và tình nghĩa nội ngoại](https://cuocsong.cvcec.org/kho.html#lentam-25) | nhóm nhiều từ (có dấu phẩy hoặc dấu ·), không tách được thành từng cặp từ – nghĩa |

## 3. Không chuyển được IPA – đã bỏ (0)

.

## 4. Đã soát, giữ (81 cặp)

| Từ | Nghĩa | Góc | Máy báo | Lý do giữ |
|---|---|---|---|---|
| không sao | it's okay | Luyện nói – Luyện thanh | khac-nguon | it's okay / no problem: cùng nghĩa |
| lớp học | classroom | Luyện nói – Luyện thanh | khac-nguon | classroom / class: từ hai nghĩa |
| bánh mì | bread, sandwich | Luyện nói – Luyện thanh | khac-nguon | bread, sandwich / baguette: cùng một món |
| trời mưa | rainy | Luyện nói – Luyện thanh | khac-nguon | rainy / it's raining: cùng nghĩa |
| ô nhiễm | pollution | Luyện nói – Luyện thanh | khac-nguon | pollution / polluted: cùng nghĩa, khác từ loại |
| nghề nghiệp | career | Luyện nói – Luyện thanh | khac-nguon | career / occupation: cùng nghĩa |
| lớp học | class | Luyện nói – Luyện thanh | khac-nguon | classroom / class: từ hai nghĩa |
| ngã tư | intersection | Luyện nói – Luyện thanh | khac-nguon | intersection / crossroads: cùng nghĩa |
| anh | a man a little older than you | Tiếng Việt theo bậc | khac-nguon | người đàn ông lớn tuổi hơn / ngôi “you” gọi người ấy: hai cách dùng của cùng từ |
| chị | a woman a little older than you | Tiếng Việt theo bậc | khac-nguon | như “anh” |
| chào | hello | Tiếng Việt theo bậc | khac-nguon | hello / greeting (lời chào): cùng nghĩa |
| anh | you (to a man a little older) | Tiếng Việt theo bậc | khac-nguon | người đàn ông lớn tuổi hơn / ngôi “you” gọi người ấy: hai cách dùng của cùng từ |
| chị | you (to a woman a little older) | Tiếng Việt theo bậc | khac-nguon | như “anh” |
| khoẻ | well, healthy | Tiếng Việt theo bậc | khac-nguon | well, healthy / strong: từ hai nghĩa |
| bố | father | Tiếng Việt theo bậc | khac-nguon | father / Dad: cùng nghĩa |
| mẹ | mother | Tiếng Việt theo bậc | khac-nguon | mother / Mum: cùng nghĩa |
| không | zero | Tiếng Việt theo bậc | khac-nguon | zero / no / not / without: từ nhiều nghĩa, đều có trong bài |
| không sao | no problem (reply to sorry) | Tiếng Việt theo bậc | khac-nguon | it's okay / no problem: cùng nghĩa |
| con | animals: con mèo, con cá | Tiếng Việt theo bậc | khac-nguon | loại từ chỉ con vật (hai cách ghi) / child (con cái): từ hai nghĩa, đều có trong bài |
| chiếc | vehicles, clothes: chiếc xe | Tiếng Việt theo bậc | khac-nguon | loại từ: hai cách ghi của cùng nghĩa |
| con | child | Tiếng Việt theo bậc | khac-nguon | loại từ chỉ con vật (hai cách ghi) / child (con cái): từ hai nghĩa, đều có trong bài |
| có | answer “yes” | Tiếng Việt theo bậc | khac-nguon | have / trả lời “có” (yes): từ hai nghĩa, đều có trong bài |
| ngã tư | crossroads | Tiếng Việt theo bậc | khac-nguon | intersection / crossroads: cùng nghĩa |
| chiếc | for single items: bed, chair | Tiếng Việt theo bậc | khac-nguon | loại từ: hai cách ghi của cùng nghĩa |
| nghề nghiệp | occupation | Tiếng Việt theo bậc | khac-nguon | career / occupation: cùng nghĩa |
| đi | end of sentence: urging (with friends) | Tiếng Việt theo bậc | khac-nguon | go / tiểu từ cuối câu: từ hai nghĩa, đều có trong bài |
| bố | Dad | Tiếng Việt theo bậc | khac-nguon | father / Dad: cùng nghĩa |
| mẹ | Mum | Tiếng Việt theo bậc | khac-nguon | mother / Mum: cùng nghĩa |
| ba | Dad | Tiếng Việt theo bậc | khac-nguon | three (số) / Dad (miền Nam): hai từ đồng âm, đều đúng |
| gia tài | inheritance | Tiếng Việt theo bậc | khac-nguon | inheritance / all one's possessions: cùng nghĩa |
| công | devotion, hard work of raising a child | Tiếng Việt theo bậc | khac-nguon | công lao / effort: cùng nghĩa |
| nghĩa | love and duty | Tiếng Việt theo bậc | khac-nguon | love and duty (tình nghĩa) / the meaning or reason: từ hai nghĩa |
| ô nhiễm | polluted | Tiếng Việt theo bậc | khac-nguon | pollution / polluted: cùng nghĩa, khác từ loại |
| cô | aunt; (female) teacher | Tiếng Việt theo bậc | khac-nguon | aunt, teacher / a young woman: từ nhiều nghĩa |
| quê | home town, countryside | Tiếng Việt theo bậc | khac-nguon | home town / hometown: cùng nghĩa |
| trời mưa | it’s raining | Tiếng Việt theo bậc | khac-nguon | rainy / it's raining: cùng nghĩa |
| rán | to fry | Ẩm thực Việt | khac-nguon | to fry / fried: cùng nghĩa, khác từ loại |
| bánh phở | flat rice noodles | Ẩm thực Việt | khac-nguon | flat rice noodles / pho noodle sheet: cùng một thứ |
| bánh phở | fresh pho noodle sheet | Ẩm thực Việt | khac-nguon | flat rice noodles / pho noodle sheet: cùng một thứ |
| bánh mì | baguette | Ẩm thực Việt | khac-nguon | bread, sandwich / baguette: cùng một món |
| phố cổ | old quarter | Khám phá Việt Nam | khac-nguon | old quarter / ancient town: cùng nghĩa |
| phố cổ | ancient town | Khám phá Việt Nam | khac-nguon | old quarter / ancient town: cùng nghĩa |
| quê | hometown, the place your family comes from | Hát cùng Trâu Con | khac-nguon | home town / hometown: cùng nghĩa |
| khoẻ | strong | Hát cùng Trâu Con | khac-nguon | well, healthy / strong: từ hai nghĩa |
| cô | a young woman, here seventeen years old | Hát cùng Trâu Con | khac-nguon | aunt, teacher / a young woman: từ nhiều nghĩa |
| mày | an informal “you”; here the singer is talking to “sleep” | Hát cùng Trâu Con | khac-nguon | you (informal): cùng nghĩa |
| gia tài | all one's possessions | Truyện cổ tích | khac-nguon | inheritance / all one's possessions: cùng nghĩa |
| rình | to lie in wait | Truyện cổ tích | khac-nguon | to lie in wait / to secretly watch: cùng nghĩa |
| rình | to secretly watch | Truyện cổ tích | khac-nguon | to lie in wait / to secretly watch: cùng nghĩa |
| làm lụng | to toil, labour | Truyện cổ tích | khac-nguon | to toil / to work hard: cùng nghĩa |
| ơn | a kindness someone has done for you | Bài học cuộc sống | khac-nguon | a kindness / to be grateful for: hai cách dùng của cùng từ |
| làm lụng | to work hard | Bài học cuộc sống | khac-nguon | to toil / to work hard: cùng nghĩa |
| nghĩa | the meaning or reason | Bài học cuộc sống | khac-nguon | love and duty (tình nghĩa) / the meaning or reason: từ hai nghĩa |
| khôn | wise, clever | Bài học cuộc sống | khac-nguon | wise / wisdom: cùng nghĩa, khác từ loại |
| ơn | to be grateful for | Bài học cuộc sống | khac-nguon | a kindness / to be grateful for: hai cách dùng của cùng từ |
| suy | to think, to put yourself in someone's place | Bài học cuộc sống | khac-nguon | hai nghĩa đều ghi trong cùng bài thơ |
| suy | (here) to extend that same feeling | Bài học cuộc sống | khac-nguon | hai nghĩa đều ghi trong cùng bài thơ |
| rán | fried | Kho báu ca dao, tục ngữ | khac-nguon | to fry / fried: cùng nghĩa, khác từ loại |
| khỏe | strong | Kho báu ca dao, tục ngữ | khac-nguon | well, healthy / strong: từ hai nghĩa |
| chân | feet | Kho báu ca dao, tục ngữ | khac-nguon | leg / foot: tiếng Việt dùng chung một từ |
| ba | three | Kho báu ca dao, tục ngữ | khac-nguon | three (số) / Dad (miền Nam): hai từ đồng âm, đều đúng |
| chân | legs | Kho báu ca dao, tục ngữ | khac-nguon | leg / foot: tiếng Việt dùng chung một từ |
| học | learn | Kho báu ca dao, tục ngữ | khac-nguon | learn / study: cùng nghĩa |
| nắng | sunshine | Kho báu ca dao, tục ngữ | khac-nguon | sunshine / sunny: cùng nghĩa, khác từ loại |
| có | have | Kho báu ca dao, tục ngữ | khac-nguon | have / trả lời “có” (yes): từ hai nghĩa, đều có trong bài |
| công | effort | Kho báu ca dao, tục ngữ | khac-nguon | công lao / effort: cùng nghĩa |
| nên | becomes | Kho báu ca dao, tục ngữ | khac-nguon | becomes / succeed / success: đúng theo từng câu tục ngữ |
| lành | whole | Kho báu ca dao, tục ngữ | khac-nguon | whole (lá lành) / good (điều lành): từ hai nghĩa |
| nên | succeed | Kho báu ca dao, tục ngữ | khac-nguon | becomes / succeed / success: đúng theo từng câu tục ngữ |
| đi | go | Kho báu ca dao, tục ngữ | khac-nguon | go / tiểu từ cuối câu: từ hai nghĩa, đều có trong bài |
| khôn | wisdom | Kho báu ca dao, tục ngữ | khac-nguon | wise / wisdom: cùng nghĩa, khác từ loại |
| không | without | Kho báu ca dao, tục ngữ | khac-nguon | zero / no / not / without: từ nhiều nghĩa, đều có trong bài |
| mày | you | Kho báu ca dao, tục ngữ | khac-nguon | you (informal): cùng nghĩa |
| nên | success | Kho báu ca dao, tục ngữ | khac-nguon | becomes / succeed / success: đúng theo từng câu tục ngữ |
| chào | greeting | Kho báu ca dao, tục ngữ | khac-nguon | hello / greeting (lời chào): cùng nghĩa |
| con | (animal) | Kho báu ca dao, tục ngữ | khac-nguon | loại từ chỉ con vật (hai cách ghi) / child (con cái): từ hai nghĩa, đều có trong bài |
| học | study | Kho báu ca dao, tục ngữ | khac-nguon | learn / study: cùng nghĩa |
| nắng | sunny | Kho báu ca dao, tục ngữ | khac-nguon | sunshine / sunny: cùng nghĩa, khác từ loại |
| điều | thing | Kho báu ca dao, tục ngữ | khac-nguon | thing / things: cùng nghĩa |
| điều | things | Kho báu ca dao, tục ngữ | khac-nguon | thing / things: cùng nghĩa |
| lành | good | Kho báu ca dao, tục ngữ | khac-nguon | whole (lá lành) / good (điều lành): từ hai nghĩa |
