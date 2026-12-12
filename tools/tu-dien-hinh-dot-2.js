/* Đợt 2 hình minh hoạ Từ điển (chị Trang – CVCEC 12-12-2026): phân loại từ CHƯA có hình. Dùng trong tools/tao-tu-dien-hinh.js.
   - CU_THE: danh từ cụ thể vẽ được (đồ vật, con vật, món ăn, cây, nơi chốn…) – cần tạo ảnh AI. Soát tay từng từ 12-12-2026.
   - CO_NGUOI: danh từ chỉ người, nghề – hình phải có người: cần CVCEC quyết định cách vẽ (không dùng ảnh người thật, trẻ em).
   - VE_DON_GIAN: màu, số – không cần ảnh AI, vẽ ô màu, chấm đếm là đủ.
   - Còn lại: từ trừu tượng, hư từ, động từ, tính từ, lời chào, từ cổ trong thơ ca… – không cần hình.
   Ưu tiên 1 = từ của Bậc 0–1: Vui học Chương trình CVCEC cv-b0-*, cv-b1-*; Luyện nói chủ đề MỨC 1–2 (Làng) hoặc BẬC 0–1 (Lộ trình).
   Từ trong danh sách mà nay đã có hình (hoặc không còn trong Từ điển) thì tự rơi khỏi bảng. */
"use strict";
const fs = require("fs"), path = require("path");
const { GOC } = require("./tao-tu-dien.js");

const CU_THE = {
  "Con vật": "bìm bịp, bọ róm, cá biển, cá mè, cá trắm, cái đuôi, cái vòi, chim câu, chim hải âu, chuột, con ba ba, con bò, con cá, con chim, con chó, con cò, con cua, con đỉa, con gà, con kiến, con ngựa, con nhện, con rồng, con rùa, con tép, con thỏ, con trâu, đuôi, ếch, kiến, mèo, ngựa, ngựa ô, rùa, rùa biển, sóc, trâu, vẹt, vịt, voi, tổ, tổ ong, san hô",
  "Cây, hoa, quả, rau": "bí rợ, bông hoa, bông súng / hoa súng, cà, cánh hoa, cành mềm, cau, cây, cây bàng vuông, cây cau, cây đa, cây đào, cây dừa, cây lúa, cây mít, cây ngô, cỏ, cỏ gianh, củ tỏi, chuối, dưa gang, dưa hấu, đậu nành, hạt dẻ, hạt giống, hoa, hoa đào, hoa mận, hoa quả, lá dong, lúa con gái, lúa ngô, măng, nải chuối, quả dâu tây, quả dừa, quả nho, quả táo, quả xanh, rau ngổ, rau xanh, trái cây, trái dừa, trầu, vỏ trấu",
  "Món ăn, đồ uống": "bánh giầy, cà phê sữa đá, cỗ, cơm, cơm xôi, gạo nếp, gạo tấm, kem, kẹo, kẹo dừa, mắm, mâm cỗ, mật, niêu cơm, nước, nước chè, quả trứng, rau xào, sinh tố, sữa, sườn, trà, xôi",
  "Đồ vật trong nhà, đồ dùng": "áo chăn, áo dài, bếp than, bọc, bút màu, cái đanh, cái đĩa, cái ô, chum, đèn, điều hoà, gấu bông, búp bê, hành lý, khăn quàng, kim, lò nướng, mâm, mực, niêu, quả bóng, quyển sách, nhật ký, sàng, thẻ ngân hàng, thùng, thư, tiền, tiền mặt, tủ lạnh, túi ni lông, vé, viên gạch, vung, xếp hình, thực đơn",
  "Nơi chốn, nhà cửa": "bếp, bức tường, cái chợ, chợ, chợ nổi, chỗ để xe, cổng thành, cột mốc, đền thờ, đường cái, ga tàu, giếng, lớp học, mái ngói, ngõ, ngôi tháp, ngọn tháp, nhà dài, phòng khách, phòng ngủ, rạp chiếu phim, thành phố, thuỷ cung, cầu tre, cầu ván, cái cống",
  "Thiên nhiên": "bãi biển, bể, bình minh, cầu vồng, con sóng, đá, đá cuội, đá xanh, đại dương, đảo hoang, địa cầu, đồi cát, đồi chè, dòng sông, hạn hán, hang động, hồ nước, hòn đảo, hoàng hôn, kênh rạch, lụt, mạch nước, mặt trời lặn, mưa, ngọn lửa, ngọn núi, non, nhũ đá, núi đá, núi lửa, nước chảy, phiến đá, quần đảo, ruộng bậc thang, rừng đước, sương, thác nước, thung lũng, vịnh Hạ Long",
  "Xe cộ, đi lại": "cáp treo, chiếc ghe, chiếc xuồng, con đò, con thuyền, xuồng, tàu điện, toa, thuyền buồm, thuyền độc mộc, thuyền thúng, kiệu, dây cương, giường nằm",
  "Cơ thể": "cái bụng, cái đầu, cái miệng, cái mũi, chân, cẳng, đầu, đôi tai, tai",
  "Văn hoá, lễ Tết, đồ xưa": "áo cà sa, áo giáp, bia đá, cây đàn, đàn, chuôi gươm, gươm, cồng chiêng, cột đá, cột đình, đèn lồng, hoa đăng, lục lạc, nhạc, mảnh sành, nón bài thơ, pháo hoa, phật, thổ cẩm, trống cơm, cung trăng, rác thải, rác thải nhựa, ngọc trai, ván, cánh diều"
};
const CO_NGUOI = "anh trai, bà cụ, bác sĩ, bố mẹ, chị gái, chú bộ đội, cô giáo, doanh nhân, em bé, em gái, em trai, giáo viên, hàng xóm, học sinh, học viên, hoàng hậu, kỹ sư, lập trình viên, người bán hàng, nhà vua, nhân viên, nông dân, ông bà, ông ngoại, phú ông, sinh viên, thầy giáo, thầy thuốc, thợ, tiều phu, tráng sĩ, trạng nguyên, y tá, Bụt";
const VE_DON_GIAN = "đen, màu đen, màu đỏ, màu hồng, màu tím, màu trắng, một, hai, bốn, chín, mười, mười bảy, một trăm, số một, số hai, số ba, số bốn, số năm, số sáu, số bảy, số mười, a còng, chấm, gạch dưới";

const tach = s => s.split(/\s*,\s*/).map(x => x.normalize("NFC").trim()).filter(Boolean);

function bacThap(m, mucLuyenNoi) {
  return m.nguon.some(n => /\/chuong-trinh\/cv-b[01]-/.test(n.url) ||
    (n.goc === "luyennoi" && mucLuyenNoi[String(n.bai.vi).replace(/^Luyện từ · /, "")]));
}
function docMucLuyenNoi() { // chủ đề Luyện nói MỨC 1–2 hoặc BẬC 0–1
  const txt = fs.readFileSync(path.join(__dirname, "../luyen-noi/noi-dung.txt"), "utf8");
  const ra = {}; let cd = null;
  txt.split(/\r?\n/).forEach(d => {
    let m = d.match(/^\s*CHỦ ĐỀ:\s*([^|]+)/);
    if (m) { cd = m[1].trim(); return; }
    m = d.match(/^\s*(MỨC|BẬC):\s*(\d)/);
    if (m && cd) ra[cd] = m[1] === "MỨC" ? +m[2] <= 2 : +m[2] <= 1;
  });
  return ra;
}

function ghiDot2(kq, coHinh, boRa, tep) {
  const theoTu = new Map(kq.tu.map(m => [m.tu, m]));
  const chua = kq.tu.filter(m => !coHinh.has(m.id));
  const chuaTu = new Set(chua.map(m => m.tu));
  const muc = docMucLuyenNoi();
  const daXep = new Set(), la = [];
  const lay = ds => tach(ds).filter(t => {
    if (!theoTu.has(t)) { la.push(t); return false; }
    if (!chuaTu.has(t)) return false; // đã có hình
    daXep.add(t); return true;
  });
  const nhom = Object.keys(CU_THE).map(ten => ({ ten: ten, ds: lay(CU_THE[ten]) }));
  const nguoi = lay(CO_NGUOI), donGian = lay(VE_DON_GIAN);
  const khong = chua.filter(m => !daXep.has(m.tu)).map(m => m.tu);
  if (la.length) console.warn("tu-dien-hinh-dot-2.js: từ không có trong Từ điển (bỏ qua): " + la.join(", "));
  const nghia = t => (theoTu.get(t).nghia[0] || {}).en || "";
  const goc = t => [...new Set(theoTu.get(t).nguon.map(n => (GOC[n.goc] || { vi: n.goc }).vi))].join(", ");
  const esc = s => String(s).replace(/\|/g, "\\|");
  const soCuThe = nhom.reduce((a, n) => a + n.ds.length, 0);
  const uu1 = nhom.reduce((a, n) => a + n.ds.filter(t => bacThap(theoTu.get(t), muc)).length, 0);

  const L = [];
  L.push("# Từ điển Việt – Anh: hình minh hoạ đợt 2", "");
  L.push("Sinh tự động bằng `node tools/tao-tu-dien-hinh.js` – không sửa tay (danh sách soát tay nằm trong tools/tu-dien-hinh-dot-2.js).", "");
  L.push("Đợt 1 (chị Trang – CVCEC 12-12-2026) chỉ dùng hình **đã có** của trường: " + coHinh.size + " / " + kq.tu.length + " từ có hình (bảng khớp: tools/tu-dien-hinh.tsv).");
  L.push("Tệp này phân loại " + chua.length + " từ **chưa có hình** để chuẩn bị đợt 2:", "");
  L.push("| Nhóm | Số từ |", "|---|---|");
  L.push("| **Danh từ cụ thể vẽ được – cần tạo ảnh AI** | **" + soCuThe + "** (ưu tiên Bậc 0–1: " + uu1 + ") |");
  L.push("| Danh từ chỉ người, nghề – hình phải có người, cần CVCEC quyết định | " + nguoi.length + " |");
  L.push("| Màu, số, ký hiệu – không cần ảnh AI (ô màu, chấm đếm) | " + donGian.length + " |");
  L.push("| Từ trừu tượng, hư từ, động từ, tính từ, lời chào, từ cổ trong thơ ca – không cần hình | " + khong.length + " |", "");
  L.push("Ưu tiên 1 (★) = từ của Bậc 0–1: Vui học, Chương trình CVCEC cv-b0-*, cv-b1-*; Luyện nói chủ đề Mức 1–2 (Làng) hoặc Bậc 0–1 (Lộ trình).");
  L.push("Khi tạo ảnh: theo quy tắc của trường (không người thật, trẻ em; không cờ, chữ, logo nơi khác; không dùng Trâu Con làm hình minh hoạ từ). Ảnh AI giống thật như thẻ từ Vào Bếp (600×600, dấu chìm CVCEC), rồi thêm dòng vào tools/tao-tu-dien-hinh.js.", "");
  L.push("## 1. Danh từ cụ thể cần ảnh AI (" + soCuThe + ")", "");
  nhom.forEach(n => {
    if (!n.ds.length) return;
    const ds = n.ds.slice().sort((a, b) => (bacThap(theoTu.get(b), muc) - bacThap(theoTu.get(a), muc)) || a.localeCompare(b, "vi"));
    L.push("### " + n.ten + " (" + ds.length + ")", "", "| | Từ | Nghĩa | Góc |", "|---|---|---|---|");
    ds.forEach(t => L.push("| " + (bacThap(theoTu.get(t), muc) ? "★" : "") + " | " + esc(t) + " | " + esc(nghia(t)) + " | " + esc(goc(t)) + " |"));
    L.push("");
  });
  L.push("## 2. Danh từ chỉ người, nghề – cần CVCEC quyết định (" + nguoi.length + ")", "");
  L.push("Hình các từ này phải có người. Không dùng ảnh người thật, trẻ em; nếu làm thì vẽ tranh phẳng kiểu Làng Trâu Con.", "");
  L.push(nguoi.map(t => (bacThap(theoTu.get(t), muc) ? "★ " : "") + t).join(", ") + ".", "");
  L.push("## 3. Màu, số, ký hiệu – không cần ảnh AI (" + donGian.length + ")", "");
  L.push(donGian.join(", ") + ".", "");
  L.push("## 4. Không cần hình (" + khong.length + ")", "");
  L.push("Từ trừu tượng, hư từ (ạ, không, muốn, vì…), động từ, tính từ, lời chào, từ cổ và ý nghĩa bóng trong thơ, ca dao.", "");
  L.push(khong.join(", ") + ".", "");
  if (boRa.length) {
    L.push("## 5. Hình có sẵn nhưng không dùng ở đợt 1 (" + boRa.length + ")", "", "| Từ | Hình | Lý do |", "|---|---|---|");
    boRa.forEach(b => L.push("| " + esc(b.tu) + " | " + esc(b.nguon) + " | " + esc(b.lyDo) + " |"));
    L.push("");
  }
  fs.writeFileSync(tep, L.join("\n"));
  return { cuThe: soCuThe, uuTien1: uu1, nguoi: nguoi.length, donGian: donGian.length, khong: khong.length };
}

module.exports = { ghiDot2, CU_THE, CO_NGUOI, VE_DON_GIAN };
