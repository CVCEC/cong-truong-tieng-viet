#!/usr/bin/env node
/* Gắn ảnh AI (đợt 2, chị Trang – CVCEC duyệt 12-12-2026) vào Từ điển Việt – Anh.
   Ảnh tạo trên Canva, thư mục "Từ điển – ảnh AI 12-12-2026"; danh sách ở tools/tu-dien-hinh-ai.tsv
   (cột tu, nghia_en, phong_cach, media_id, link, ten_tep_nen_dat). Chị Trang tải ảnh về một thư mục, rồi chạy:

     node tools/gan-tu-dien-hinh-ai.js --thu <thư mục ảnh tải về> [--thu-chay]
     node tools/tao-tu-dien.js --goc /home/user --ref origin/main      (gắn trường hinh vào chung/tu-dien.js)

   Nhận ra ảnh theo tên tệp (bỏ đuôi, bỏ " (1)", không phân biệt hoa thường, dấu):
     1. ten_tep_nen_dat (ví dụ con-ca.jpg, con-ca.png, con-ca.webp);
     2. media_id Canva nằm trong tên (MAHdjalVyXA.png, "Fish MAHdjalVyXA.jpg");
     3. chính từ tiếng Việt ("con cá.jpg", "con-ca.jpg").
   Tên tài sản Canva khác (câu prompt…) không nhận ra được: đổi tên tệp theo ten_tep_nen_dat rồi chạy lại.
   Mỗi ảnh: thu nhỏ vừa khung 320×320 (giữ tỉ lệ, không kéo méo, phần thừa nền trắng), webp ≤ 30 KB, ghi tu-dien/hinh/<mã>.webp;
   thêm hoặc cập nhật dòng trong tools/tu-dien-hinh.tsv (nguồn "ảnh AI Canva <media_id> …").
   Cần ImageMagick (convert hoặc magick) có webp. --thu-chay: chỉ in kết quả khớp, không ghi gì. */
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");

const CONG = path.resolve(__dirname, "..");
const BANG_AI = path.join(CONG, "tools/tu-dien-hinh-ai.tsv");
const TSV = path.join(CONG, "tools/tu-dien-hinh.tsv");
const THU_HINH = path.join(CONG, "tu-dien/hinh");
const KB_TOI_DA = 30, CO = 320;
const DUOI_ANH = /\.(jpe?g|png|webp|gif|heic|avif)$/i;
const NGUON_AI = "ảnh AI Canva";

// Mã ASCII như idCua của tools/tao-tu-dien.js: bỏ dấu, đ → d, chữ thường, ký tự khác → "-".
function maAscii(s) {
  return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function docBangAi(txt) {
  const ra = [];
  String(txt).split(/\r?\n/).forEach(dong => {
    if (!dong.trim() || /^#/.test(dong) || /^tu\t/.test(dong)) return;
    const c = dong.split("\t");
    if (c.length < 6 || !c[0] || !c[5]) return;
    ra.push({ tu: c[0].normalize("NFC"), nghiaEn: c[1], phongCach: c[2], mediaId: c[3], link: c[4], tenTep: c[5], ma: c[5].replace(/\.[a-z0-9]+$/i, "") });
  });
  return ra;
}

// Tên tệp tải về → dòng của bảng (hoặc null). Không đoán: chỉ nhận khi đúng một dòng khớp.
function khopTep(tenTep, dong) {
  const goc = path.basename(String(tenTep)).normalize("NFC");
  if (!DUOI_ANH.test(goc)) return null;
  const than = goc.replace(DUOI_ANH, "").replace(/\s*\(\d+\)$/, "").replace(/\s+copy$/i, "").trim(); // "con-ca (1).jpg", "con-ca copy.jpg"
  const ma = maAscii(than);
  const chon = ds => (ds.length === 1 ? ds[0] : null);
  let r = chon(dong.filter(d => d.ma === ma));
  if (r) return r;
  r = chon(dong.filter(d => d.mediaId && goc.indexOf(d.mediaId) >= 0));
  if (r) return r;
  return chon(dong.filter(d => maAscii(d.tu) === ma));
}

function timImageMagick() {
  for (const lenh of ["magick", "convert"]) {
    try { if (/webp/i.test(cp.execFileSync(lenh, ["-list", "format"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }))) return lenh; } catch (e) {}
  }
  throw new Error("Cần ImageMagick có webp (lệnh magick hoặc convert)");
}

function thuNho(lenh, vao, ra) {
  let q = 82;
  for (;;) {
    cp.execFileSync(lenh, [vao + "[0]", "-auto-orient", "-strip", "-resize", CO + "x" + CO, "-background", "white", "-gravity", "center",
      "-extent", CO + "x" + CO, "-quality", String(q), "-define", "webp:method=6", ra]);
    if (fs.statSync(ra).size <= KB_TOI_DA * 1024 || q <= 40) return { q: q, kb: Math.round(fs.statSync(ra).size / 102.4) / 10 };
    q -= 8;
  }
}

// Thêm hoặc thay dòng của từ trong tools/tu-dien-hinh.tsv (giữ nguyên các dòng khác).
function capNhatTsv(txt, them) {
  const dong = String(txt).replace(/\n$/, "").split("\n");
  them.forEach(t => {
    const moi = [t.tu, t.ma + ".webp", NGUON_AI + " " + t.mediaId + " (đợt 2, CVCEC duyệt 12-12-2026; tools/tu-dien-hinh-ai.tsv)"].join("\t");
    const i = dong.findIndex(d => d.split("\t")[0].normalize("NFC") === t.tu);
    if (i >= 0) dong[i] = moi; else dong.push(moi);
  });
  return dong.join("\n") + "\n";
}

if (require.main === module) {
  const argv = process.argv.slice(2);
  const iThu = argv.indexOf("--thu");
  if (iThu < 0 || !argv[iThu + 1]) { console.error("Dùng: node tools/gan-tu-dien-hinh-ai.js --thu <thư mục ảnh tải về> [--thu-chay]"); process.exit(2); }
  const thu = path.resolve(argv[iThu + 1]), thuChay = argv.indexOf("--thu-chay") >= 0;
  const bang = docBangAi(fs.readFileSync(BANG_AI, "utf8"));
  const daKhop = new Map(), khongKhop = [];
  fs.readdirSync(thu).filter(f => DUOI_ANH.test(f)).sort().forEach(f => {
    const d = khopTep(f, bang);
    if (!d) khongKhop.push(f);
    else if (!daKhop.has(d.ma)) daKhop.set(d.ma, Object.assign({ tep: path.join(thu, f) }, d));
  });
  const ds = [...daKhop.values()];
  if (!thuChay && ds.length) {
    const lenh = timImageMagick();
    fs.mkdirSync(THU_HINH, { recursive: true });
    ds.forEach(d => { const k = thuNho(lenh, d.tep, path.join(THU_HINH, d.ma + ".webp")); d.kb = k.kb; });
    fs.writeFileSync(TSV, capNhatTsv(fs.readFileSync(TSV, "utf8"), ds));
  }
  ds.forEach(d => console.log((thuChay ? "khớp  " : "ghi   ") + path.basename(d.tep) + " → tu-dien/hinh/" + d.ma + ".webp (" + d.tu + (d.kb ? ", " + d.kb + " KB" : "") + ")"));
  khongKhop.forEach(f => console.log("bỏ qua " + f + " (không khớp dòng nào trong tools/tu-dien-hinh-ai.tsv – đổi tên theo cột ten_tep_nen_dat)"));
  const chua = bang.filter(d => !daKhop.has(d.ma)).map(d => d.tenTep);
  console.log((thuChay ? "Khớp " : "Đã gắn ") + ds.length + " / " + bang.length + " ảnh." + (chua.length ? " Chưa có tệp: " + chua.length + "." : "") +
    (thuChay ? "" : " Tiếp theo: node tools/tao-tu-dien.js --goc /home/user --ref origin/main"));
}

module.exports = { maAscii, docBangAi, khopTep, capNhatTsv, NGUON_AI };
