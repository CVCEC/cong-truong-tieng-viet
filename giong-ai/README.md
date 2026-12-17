# Giọng đọc VieNeu – Luyện nói

Từ 13-12-2026 (CVCEC duyệt), giọng mẫu của trang Luyện nói là **VieNeu-TTS v3 Turbo** (gói `vieneu` 3.8.7, Apache-2.0), thay giọng AI Kore (Google Gemini) cũ. Giọng tạm, dùng tới khi có giọng người thu.

- **Phân giọng:** lời Trâu Con (dòng `TRÂU CON:` trong hội thoại của `luyen-noi/noi-dung.txt`) → giọng nam **Hải Đăng**; từ, câu, lượt `BẠN:`, Bảng âm, Nghe phân biệt, lời video Hoạt động → giọng nữ **Ngọc Huyền**. Bảng phân giọng: `giong.tsv` (do `tools/phan-giong.js` ghi; cột `ly_do` = `nghi-ngo…` là câu vừa của Trâu Con vừa của bạn, đọc bằng Ngọc Huyền).
- **Robot:** `.github/workflows/giong-ai.yml` → `tools/giong_vieneu.py`, chạy trên GitHub Actions (CPU, không cần khoá API). Chạy khi sửa `chay.txt`, `can-doc.tsv`, `giong.tsv` hoặc `bo.txt` (nhánh `main`), hoặc bấm tay ở Actions → "Giọng đọc VieNeu" → Run workflow.
- **Danh sách câu:** `can-doc.tsv` (tạo lại bằng `node tools/tao-can-doc.js` sau khi sửa `noi-dung.txt`). Tệp nằm ở `luyen-noi/audio/kore/<mã>.mp3` – thư mục giữ tên cũ để không đổi đường dẫn; `tools/gan_giong.py` ghi `luyen-noi/giong-elio.js` cho trang.
- **Sổ tệp đã tạo:** `vieneu.tsv` (giọng, mã chữ, độ dài, độ to). Câu sửa chữ hoặc đổi giọng thì robot tạo lại. Tệp có sẵn mà sổ chưa ghi (ví dụ bản thu người thật thêm sau) thì giữ nguyên.
- **Nghe kỹ:** `vieneu-kiem-tra.tsv` liệt kê tệp quá ngắn/dài so với số tiếng hoặc nhỏ tiếng. Chữ cái, vần đứng riêng luôn nên có người nghe (vần tắc như "ap", "ach" đọc theo thanh sắc: "áp", "ách").
- **Đọc lại một câu:** xoá dòng của tệp đó trong `vieneu.tsv` (hoặc xoá tệp), rồi chạy robot.
- **Không tạo một câu (để người thu tay):** ghi đường dẫn tệp vào `bo.txt`, mỗi dòng một tệp.
- **Video hoạt hình trang Hoạt động:** câu nhóm `hoat-dong-video` (tệp `hoat-dong/am-thanh/<slug>-<số>.mp3`). Khi đã có tệp, chạy `node tools/dung-video-hoat-dong.js` để chèn giọng vào video (chưa dựng lại trong lượt 13-12-2026).
- **Tiến độ:** `trang-thai.md`; nhật ký: `nhat-ky.txt`.

## Đọc đúng âm tiếng Việt (CVCEC duyệt 17-12-2026)
Theo góp ý của giáo viên: bộ đổi chữ → âm của VieNeu đọc nhầm chữ, vần, tiếng đứng riêng sang tiếng Anh ("e" thành /i/, "u" thành /iu/, "im" thành "am"), tách đôi uô/ươ, và có khi sai thanh (bố thành bồ).
- `tools/am_tieng_viet.py` dựng lại chuỗi âm tiếng Việt cho câu ngắn (tối đa 4 tiếng) bị đọc sai, đưa thẳng vào VieNeu; vần tắc (ăp, ât, ach…) đọc thanh sắc.
- Câu chỉ có một tiếng: đọc tối đa 4 lần, đo đường cao độ (librosa) để chọn lần đúng thanh. Không lần nào chắc chắn thì ghi `vieneu-kiem-tra.tsv` "thanh chưa chắc – cần người nghe".
- Tên âm "gi" đọc là "giờ" (trước là "di").
- Luyện thanh: robot đọc sẵn mọi tiếng mở (không âm cuối) đủ các thanh (nhóm `luyen-thanh` trong `can-doc.tsv`, khoảng 2.000 tiếng), để không phải dùng giọng máy của thiết bị.
- Tiếng đứng riêng (chữ, vần, tiếng) luôn đọc theo âm tiếng Việt và được kéo chậm khoảng 1,7 lần, tắt dần, nghỉ 0,25 giây cho rõ âm (CVCEC chọn mẫu "chậm hẳn" 17-12-2026). Câu dài nhắc vần (ví dụ "vần ac, ăc, âc") cũng được dựng âm tiếng Việt; câu nào vẫn còn âm tiếng Anh được ghi `vieneu-kiem-tra.tsv` "còn âm tiếng Anh – cần người nghe".
- Giọng người thu vẫn luôn được ưu tiên: tệp trong `bo.txt` không bị ghi đè.
