#!/usr/bin/env node
/* Hình minh hoạ cho Từ điển Việt – Anh (đợt 1, chị Trang – CVCEC 12-12-2026).
   CHỈ dùng hình ĐÃ CÓ của trường trong các kho góc, không tạo hình mới. Ghi:
     - tu-dien/hinh/<mã từ>.webp      hình đã thu nhỏ (khung 320×320, ảnh món 320×240; giữ tỉ lệ, nền trắng, giữ dấu chìm CVCEC)
     - tools/tu-dien-hinh.tsv         bảng khớp: tu, tep, nguon (tools/tao-tu-dien.js đọc bảng này để gắn trường hinh)
     - docs/tu-dien-hinh-dot-2.md     từ chưa có hình, chia "cần ảnh AI" / "không cần hình" (cho đợt 2)

   Khớp CHẮC CHẮN theo dữ liệu của bài (thẻ từ ghi rõ từ X đi với hình Y), không đoán theo tên tệp. Thà thiếu còn hơn sai.
   Nguồn (thứ tự ưu tiên khi một từ có nhiều hình):
     1. venhaem  vao-bep/index.html (MON_AN): words[i] ↔ wimg[i] (thẻ từ ảnh 600×600 có dấu chìm CVCEC, vao-bep/img/words/)
     2. venhaem  MON_AN: tên món (vi) ↔ img (ảnh món 800×600, vao-bep/img/dish/) – chỉ khi từ trong Từ điển đúng là tên món
     3. truong-tieng-viet  chung/tranh.js (TRANH, tranh SVG tự vẽ): từ có tranh của từng bài, gom như tools/build.mjs (TU_BAI):
                AM.khoa, AM.tu (từ = khoá tranh) và DOC.khoi (tu → tranh); thêm khoá TRANH trùng đúng từ
     4. truong-tieng-viet  bai-01/bai.js, bai-02/bai.js: WORD_PIC (từ → tranh trong ICONS của bài)
   Không có tệp hình gắn với từ (12-2026): vuihoctiengviet chuong-trinh/ (chỉ biểu tượng emoji), khampha-vietnam (thẻ từ là emoji;
   ảnh bìa video có Trâu Con và chữ), cổng luyen-noi, truyencotich, hatca, baihoccuocsong, khobautiengviet.
   KHÔNG dùng: trang sách quét (sách Vui học Quyển 1–2 đã gỡ 13-12-2026); ảnh có người thật; tranh có người, trẻ em là hình chính; lá cờ; chữ, logo nơi khác;
   ảnh Trâu Con. Hình bỏ ra ghi lý do ở BO_HINH.

   Cách chạy (từ thư mục kho cổng; cần Playwright + Chromium để vẽ SVG và nén webp):
     node tools/tao-tu-dien-hinh.js --goc /home/user --ref origin/main
     rồi node tools/tao-tu-dien.js --goc /home/user --ref origin/main   (gắn trường hinh vào chung/tu-dien.js)
   --chi-bang: chỉ ghi bảng TSV và docs (không vẽ lại hình).
   Đợt 2 (ảnh AI Canva, tools/tu-dien-hinh-ai.tsv): gắn bằng node tools/gan-tu-dien-hinh-ai.js --thu <thư mục ảnh tải về>;
   chạy lại tệp này vẫn giữ các dòng và tệp ảnh AI đó (hình có sẵn của trường được ưu tiên nếu trùng từ). */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), cp = require("child_process");
const TD = require("./tao-tu-dien.js");

const CONG = path.resolve(__dirname, "..");
const THU_HINH = path.join(CONG, "tu-dien/hinh");
const TSV = path.join(CONG, "tools/tu-dien-hinh.tsv");
const KB_TOI_DA = 30;

/* ---------- Hình bỏ ra (đã xem bằng mắt 12-12-2026) ---------- */
const NGUOI = "tranh vẽ người (trẻ em, người lớn) là hình chính – không dùng làm hình minh hoạ từ";
const BO_HINH = {
  "venhaem|mời": "ảnh có người thật (vao-bep/img/words/chay-moi.jpg)",
  "ttv|trâu": "tranh Trâu Con – chỉ dùng ảnh Trâu Con chính thức như hiện nay",
  "ttv|em": NGUOI, "ttv|bà": NGUOI, "ttv|bố": NGUOI, "ttv|mẹ": NGUOI, "ttv|chị": NGUOI,
  "ttv|tò mò": NGUOI, "ttv|đi chợ": NGUOI, "ttv|bạn thân": NGUOI, "ttv|cảm ơn": NGUOI, "ttv|chăm chỉ": NGUOI,
  "ttv|gửi thư": NGUOI, "ttv|bác sĩ": NGUOI, "ttv|lắc đầu": NGUOI, "ttv|thức dậy": NGUOI, "ttv|tấp nập": NGUOI,
  "ttv|lớp học": NGUOI, "ttv|búp bê": NGUOI + " (búp bê vẽ như em bé)", "ttv|giúp mẹ": NGUOI, "ttv|gia đình": NGUOI,
  "ttv|học sinh": NGUOI, "ttv|đánh răng": NGUOI, "ttv|siêng năng": NGUOI, "ttv|con thuyền": NGUOI + " (người chèo thuyền)",
  "ttv|hoàng hậu": NGUOI, "ttv|âu yếm": NGUOI, "ttv|cô giáo": NGUOI, "ttv|bạn bè": NGUOI,
  "ttv|nhảy": "tranh là cảnh “cáo nhảy” của Bài 72, không phải hình của từ “nhảy”",
  "ttv|mắc áo": "nghĩa trong Từ điển là “to wear clothes”, tranh là cái mắc áo (đồ treo áo): không khớp nghĩa",
  "ttv|cân": "nghĩa trong Từ điển là “1 kilo”, tranh là cái cân: không khớp nghĩa"
};

/* ---------- Đọc kho (tệp trên đĩa hoặc git show) ---------- */
function taoKho(ten, o) {
  const thuMuc = path.join(o.goc, ten);
  return {
    ten: ten,
    doc(tep, nhiPhan) {
      if (!o.ref) return fs.readFileSync(path.join(thuMuc, tep), nhiPhan ? null : "utf8");
      return cp.execFileSync("git", ["-C", thuMuc, "show", o.ref + ":" + tep], { encoding: nhiPhan ? "buffer" : "utf8", maxBuffer: 256 << 20 });
    },
    ds(thu) {
      if (!o.ref) { const d = path.join(thuMuc, thu); return fs.existsSync(d) ? fs.readdirSync(d) : []; }
      return cp.execFileSync("git", ["-C", thuMuc, "ls-tree", "--name-only", o.ref + ":" + thu], { encoding: "utf8" }).split("\n").filter(Boolean);
    }
  };
}

/* ---------- 1–2. Ẩm thực Việt (venhaem) ---------- */
function venHaEm(o) {
  const kho = taoKho("venhaem", o);
  const html = kho.doc("vao-bep/index.html");
  const dau = html.indexOf("const MON_AN = ["), cuoi = html.indexOf("if (typeof module", dau);
  const ctx = {}; vm.runInNewContext(html.slice(dau, cuoi) + "\n;this.M = MON_AN;", ctx);
  const the = [], mon = [];
  ctx.M.forEach(m => {
    (m.words || []).forEach(([tu, en], i) => {
      const t = (m.wimg || [])[i];
      if (tu && t) the.push({ tu: tu, tep: "vao-bep/" + t.replace(/\?.*$/, ""), nguon: "venhaem · vao-bep/" + t.replace(/\?.*$/, "") + " (thẻ từ, MON_AN " + m.id + " words[" + i + "] “" + tu + " = " + en + "”)" });
    });
    if (m.img) mon.push({ tu: m.vi, tep: "vao-bep/" + m.img.replace(/\?.*$/, ""), nguon: "venhaem · vao-bep/" + m.img.replace(/\?.*$/, "") + " (ảnh món, MON_AN " + m.id + " “" + m.vi + " – " + m.en + "”)", mon: true });
  });
  return { kho: kho, the: the, mon: mon };
}

/* ---------- 3–4. Tiếng Việt cơ bản (truong-tieng-viet) ---------- */
// Như tools/build.mjs của truong-tieng-viet (PHIEU_STUB, TU_BAI): chạy chung/tranh.js + bai.js trong vm, không cần bộ máy trò chơi.
const PHIEU_STUB = `const SV = (inner, vb = '0 0 100 100') => '<svg viewBox="' + vb + '" fill="none" stroke="#3A3B3C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
const SKIN = '#F6D2B8', HAND = '#F2C2A2', HAIR = '#3A3B3C';
const TONES = ['ngang', 'sac', 'huyen', 'hoi', 'nga', 'nang'];
const PHRASES = {}; const amSetup = () => {}; const docSetup = () => {};`;
function tiengVietCoBan(o) {
  const kho = taoKho("truong-tieng-viet", o);
  const base = PHIEU_STUB + "\n" + kho.doc("chung/chu-viet.js").replace(/^'use strict';\n/, "") + "\n" + kho.doc("chung/tranh.js");
  const baiDs = kho.ds("").filter(d => /^bai-\d+$/.test(d)).sort((a, b) => +a.slice(4) - +b.slice(4));
  const ra = [];
  let TRANH = null;
  baiDs.forEach(d => {
    let meta;
    try { meta = JSON.parse(kho.doc(d + "/bai.json")); } catch (e) { return; }
    if (!meta.mau) return;
    try {
      const ctx = {}; vm.createContext(ctx);
      vm.runInContext(base + "\n" + kho.doc(d + "/bai.js") + `\n;this.T = TRANH; this.R = (() => { const T = TRANH, ds = [];
        if (typeof AM !== 'undefined') { AM.khoa.forEach(k => ds.push([k.tu, k.tu])); Object.values(AM.tu).flat().forEach(w => ds.push([w, w])); }
        if (typeof DOC !== 'undefined' && DOC.khoi) DOC.khoi.forEach(k => ds.push([k.tu, k.tranh || k.tu]));
        return ds.filter(([w, k]) => T[k]); })();`, ctx, { timeout: 5000 });
      TRANH = ctx.T;
      ctx.R.forEach(([tu, k]) => ra.push({ tu: tu, svg: ctx.T[k], nguon: "truong-tieng-viet · chung/tranh.js TRANH['" + k + "'] (Bài " + meta.so + (k !== tu ? ", từ “" + tu + "”" : "") + ")" }));
    } catch (e) { /* bài không chạy được trong vm: bỏ qua như build.mjs */ }
  });
  if (TRANH) Object.keys(TRANH).forEach(k => ra.push({ tu: k, svg: TRANH[k], nguon: "truong-tieng-viet · chung/tranh.js TRANH['" + k + "']" }));
  // bai-01, bai-02: WORD_PIC → ICONS (tranh riêng của bài, cần bộ máy chung để chạy; lấy trong trình duyệt khi vẽ)
  const icons = [];
  ["bai-01", "bai-02"].forEach(d => {
    let src;
    try { src = kho.doc(d + "/bai.js"); } catch (e) { return; }
    const m = src.match(/const WORD_PIC = (\{[^}]*\});/);
    if (!m) return;
    const wp = vm.runInNewContext("(" + m[1] + ")");
    Object.keys(wp).forEach(tu => icons.push({ tu: tu, bai: d, icon: wp[tu], nguon: "truong-tieng-viet · " + d + "/bai.js ICONS." + wp[tu] + " (WORD_PIC “" + tu + "”)" }));
  });
  return { kho: kho, tranh: ra, icons: icons };
}
function boMayBai(kho) { // phần chung ghép vào bài như tools/build.mjs (JS_CHUNG)
  const doc = f => kho.doc(f);
  return "const LESSON = {}; const ASSET = '../chung/'; const TU_CU = []; const THO_LN = null;\n" +
    doc("chung/chu-viet.js").replace(/^'use strict';\n/, "") + "\n" + doc("chung/dong-co.js") + "\n" + doc("chung/vong-hoc.js") + "\n" +
    doc("chung/nghe-noi.js") + "\n" + doc("chung/doc-ca-doan.js") + "\n" + doc("chung/tho-le-nghia.js");
}

/* ---------- Gom và chọn ---------- */
function gomHinh(o, kq) {
  const theoKhoa = new Map(kq.tu.map(m => [TD.khoa(m.tu), m]));
  const chon = new Map(), boRa = [];
  const them = (loai, x) => {
    const m = theoKhoa.get(TD.khoa(x.tu));
    if (!m || chon.has(m.id)) return;
    const lyDo = BO_HINH[loai + "|" + TD.khoa(x.tu)];
    if (lyDo) { if (!boRa.some(b => b.tu === m.tu)) boRa.push({ tu: m.tu, nguon: x.nguon, lyDo: lyDo }); return; }
    chon.set(m.id, Object.assign({ id: m.id, tuDien: m.tu, loai: loai }, x));
  };
  const V = venHaEm(o), T = tiengVietCoBan(o);
  V.the.forEach(x => them("venhaem", x));
  V.mon.forEach(x => them("venhaem", x));
  T.tranh.forEach(x => them("ttv", x));
  T.icons.forEach(x => them("ttv", x));
  return { chon: [...chon.values()].sort((a, b) => TD.boDau(a.tuDien).localeCompare(TD.boDau(b.tuDien)) || a.tuDien.localeCompare(b.tuDien)), boRa: boRa, V: V, T: T };
}

/* ---------- Vẽ, thu nhỏ, nén webp (canvas của Chromium) ---------- */
function napPlaywright() {
  try { return require("playwright"); } catch (e) {}
  const thu = ["/opt/node22/lib/node_modules/playwright", path.join(cp.execSync("npm root -g").toString().trim(), "playwright")];
  for (const t of thu) try { return require(t); } catch (e) {}
  throw new Error("Chưa có Playwright (npm i -g playwright && npx playwright install chromium)");
}
async function veHinh(g) {
  const { chromium } = napPlaywright();
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.setContent("<!doctype html><html><body></body></html>");
  // ICONS của bai-01, bai-02
  const iconCan = g.chon.filter(x => x.icon);
  for (const bai of [...new Set(iconCan.map(x => x.bai))]) {
    const trang = await b.newPage();
    await trang.setContent("<!doctype html><html><body><main id=app></main></body></html>");
    await trang.addScriptTag({ content: boMayBai(g.T.kho) + "\n" + g.T.kho.doc(bai + "/bai.js") + "\nwindow.__I = ICONS;" });
    const I = await trang.evaluate(() => window.__I);
    iconCan.filter(x => x.bai === bai).forEach(x => { x.svg = I[x.icon]; });
    await trang.close();
  }
  fs.mkdirSync(THU_HINH, { recursive: true });
  const daGhi = new Set();
  for (const x of g.chon) {
    let src, rong = 320, cao = 320, le = 1;
    if (x.svg) {
      src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(x.svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" '));
      le = 0.9;
    } else {
      src = "data:image/jpeg;base64," + g.V.kho.doc(x.tep, true).toString("base64");
      if (x.mon) cao = 240; // ảnh món 4:3
    }
    let q = 0.82, du;
    for (;;) {
      du = await p.evaluate(async ([src, rong, cao, le, q]) => {
        const img = new Image(); img.src = src; await img.decode();
        const c = document.createElement("canvas"); c.width = rong; c.height = cao;
        const ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, rong, cao);
        ctx.imageSmoothingQuality = "high";
        const s = Math.min(rong / img.naturalWidth, cao / img.naturalHeight) * le; // giữ tỉ lệ, không kéo méo
        const w = img.naturalWidth * s, h = img.naturalHeight * s;
        ctx.drawImage(img, (rong - w) / 2, (cao - h) / 2, w, h);
        return c.toDataURL("image/webp", q);
      }, [src, rong, cao, le, q]);
      if (du.length * 0.75 <= KB_TOI_DA * 1024 || q < 0.5) break;
      q -= 0.08;
    }
    if (!/^data:image\/webp;base64,/.test(du)) throw new Error("Trình duyệt không nén được webp: " + x.tuDien);
    x.file = x.id + ".webp";
    fs.writeFileSync(path.join(THU_HINH, x.file), Buffer.from(du.split(",")[1], "base64"));
    daGhi.add(x.file);
  }
  await b.close();
  // Xoá hình cũ không còn trong bảng (giữ ảnh AI đợt 2 do tools/gan-tu-dien-hinh-ai.js ghi)
  dongAi().forEach(d => daGhi.add(d.split("\t")[1]));
  fs.readdirSync(THU_HINH).filter(f => /\.(webp|jpg)$/.test(f) && !daGhi.has(f)).forEach(f => fs.unlinkSync(path.join(THU_HINH, f)));
}

// Dòng ảnh AI đợt 2 (tools/gan-tu-dien-hinh-ai.js) trong bảng hiện có: giữ lại khi ghi lại bảng.
function dongAi() {
  if (!fs.existsSync(TSV)) return [];
  const { NGUON_AI } = require("./gan-tu-dien-hinh-ai.js");
  return fs.readFileSync(TSV, "utf8").split(/\r?\n/).filter(d => (d.split("\t")[2] || "").indexOf(NGUON_AI) === 0);
}
function ghiTsv(g) {
  const ai = dongAi();
  const L = ["# Bảng khớp hình minh hoạ cho Từ điển Việt – Anh. Sinh bằng node tools/tao-tu-dien-hinh.js – không sửa tay.",
    "# Cột: tu (từ trong Từ điển) · tep (tu-dien/hinh/<tep>) · nguon (kho, tệp gốc, chỗ trong bài ghi từ đi với hình).",
    "tu\ttep\tnguon"];
  g.chon.forEach(x => L.push([x.tuDien, x.id + ".webp", x.nguon].join("\t")));
  const coHinh = new Set(g.chon.map(x => x.tuDien));
  ai.forEach(d => { if (!coHinh.has(d.split("\t")[0])) L.push(d); }); // hình có sẵn của trường được ưu tiên
  fs.writeFileSync(TSV, L.join("\n") + "\n");
}

/* ---------- Đợt 2: từ chưa có hình ---------- */
const PL = require("./tu-dien-hinh-dot-2.js");

if (require.main === module) {
  (async () => {
    const argv = process.argv.slice(2);
    const o = TD.thamSo(argv);
    const kq = TD.gop(o);
    const g = gomHinh(o, kq);
    if (argv.indexOf("--chi-bang") < 0) await veHinh(g);
    ghiTsv(g);
    const theoNguon = {};
    g.chon.forEach(x => { const k = x.svg || x.icon ? "Tiếng Việt cơ bản (tranh vẽ)" : x.mon ? "Ẩm thực Việt (ảnh món)" : "Ẩm thực Việt (thẻ từ)"; theoNguon[k] = (theoNguon[k] || 0) + 1; });
    const coHinh = new Set(g.chon.map(x => x.id));
    const pl = PL.ghiDot2(kq, coHinh, g.boRa, path.join(CONG, "docs/tu-dien-hinh-dot-2.md"));
    let kb = 0;
    if (fs.existsSync(THU_HINH)) fs.readdirSync(THU_HINH).forEach(f => { kb += fs.statSync(path.join(THU_HINH, f)).size; });
    console.log("Có hình: " + g.chon.length + " từ (" + Object.entries(theoNguon).map(e => e[0] + ": " + e[1]).join(", ") + "). Bỏ ra: " + g.boRa.length +
      ". Dung lượng tu-dien/hinh/: " + Math.round(kb / 1024) + " KB. Đợt 2: " + pl.cuThe + " từ cụ thể cần ảnh AI (ưu tiên Bậc 0–1: " + pl.uuTien1 + "), " + pl.nguoi +
      " từ chỉ người, " + pl.donGian + " màu/số, " + pl.khong + " từ không cần hình.");
  })().catch(e => { console.error(e); process.exit(1); });
}

module.exports = { gomHinh, BO_HINH };
