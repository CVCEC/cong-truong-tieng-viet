#!/usr/bin/env node
/* Sinh chung/tu-dien.js (Từ điển Việt – Anh, BẢN THỬ – CVCEC duyệt hướng làm 10-12-2026) và docs/tu-dien-bang-tu-mau.md.
   Chỉ GOM từ ĐÃ CÓ trong bài của trường, kèm nghĩa tiếng Anh đã có trong bài. Không chép từ điển ngoài, không tự dịch:
   từ chưa có nghĩa tiếng Anh thì bỏ qua. Nguồn vẫn ở kho góc, KHÔNG chép tay vào cổng (như tools/tao-goi-y-goc.js).

   Nguồn (kho góc đặt cạnh kho cổng):
     - cổng       luyen-noi/noi-dung.txt          dòng "TỪ: từ | nghĩa", chủ đề theo "CHỦ ĐỀ:"; giọng: luyen-noi/giong-elio.js
     - vuihoc     chuong-trinh/<mã>/data.js       tuMoi [{chu, nhan:{vi,en}}] và lượt chơi có en "từ = nghĩa"; giọng: <mã>/am-ai.js
     - venhaem    vao-bep/index.html (MON_AN)     words [[từ, nghĩa]] của từng món; giọng: vao-bep/am-ai.js
     - vietnam    js/stops.js (STOPS)             thẻ từ words [{w, ex, en}] của từng trạm; giọng: js/audio-manifest.js
     - hatca      data/bai-hat.js (HAT_CA)        tuKho [{tu, nghia, en}] – chỉ bài trangThai "san-sang"
     - cotich     truyen-*.js (TRUYEN)            words { từ: [nghĩa, en] }
     - cuocsong   data/lensau/khoNN.js, data/lentam/baiNN.js  tuKho [{tu, nghia, en}]
     - khobau     data.js (KHO.items)             words: nghĩa tiếng Anh từng tiếng trong câu (nghĩa theo câu, nghĩa đen)
   Không có cặp từ – nghĩa tiếng Anh (12-2026): truong-tieng-viet (Tiếng Việt cơ bản), nguphap (chỉ có giải thích tiếng Anh
   cho thẻ Khám phá và hướng dẫn trò chơi), trien-lam.

   Cách chạy (từ thư mục kho cổng):
     node tools/tao-tu-dien.js [--goc <thư mục chứa các kho góc>] [--ref origin/main] [--mau 100]
   --ref: đọc kho góc bằng "git show <ref>:<tệp>" (không cần checkout). Mặc định đọc tệp trên đĩa, thư mục ../<kho>.
   --mau N: số từ của bản thử (mặc định 100); --mau 0 = ghi hết.
   IPA: tools/ipa.js của kho venhaem (giọng Hà Nội, cùng quy ước Bảng âm luyen-noi/bang-am.js, không ghi ʔ). */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), cp = require("child_process");

const CONG = path.resolve(__dirname, "..");

/* ---------- Đọc tham số ---------- */
function thamSo(argv) {
  const o = { goc: path.join(CONG, ".."), ref: null, mau: 100 };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--goc") o.goc = path.resolve(argv[++i]);
    else if (argv[i] === "--ref") o.ref = argv[++i];
    else if (argv[i] === "--mau") o.mau = parseInt(argv[++i], 10) || 0;
  }
  return o;
}

/* ---------- Đọc kho (tệp trên đĩa hoặc git show) ---------- */
const TEN_KHO = { vuihoc: "vuihoctiengviet", venhaem: "venhaem", vietnam: "khampha-vietnam", hatca: "hatca",
  cotich: "truyencotich", cuocsong: "baihoccuocsong", khobau: "khobautiengviet" };
function taoKho(thuMuc, ref) {
  return {
    thuMuc: thuMuc,
    co: function () { return fs.existsSync(thuMuc); },
    doc: function (tep) {
      if (!ref) return fs.readFileSync(path.join(thuMuc, tep), "utf8");
      return cp.execFileSync("git", ["-C", thuMuc, "show", ref + ":" + tep], { encoding: "utf8", maxBuffer: 64 << 20 });
    },
    ds: function (thu) { // danh sách tệp trong thư mục (đường dẫn tương đối)
      if (!ref) {
        const d = path.join(thuMuc, thu);
        return fs.existsSync(d) ? fs.readdirSync(d).map(t => path.posix.join(thu, t)) : [];
      }
      const ra = cp.execFileSync("git", ["-C", thuMuc, "ls-tree", "--name-only", ref + ":" + thu], { encoding: "utf8" });
      return ra.split("\n").filter(Boolean).map(t => path.posix.join(thu, t));
    }
  };
}
function chay(ma, ten, them) {
  const ctx = Object.assign({ window: {}, console: { log() {}, warn() {}, error() {} } }, them || {});
  ctx.self = ctx.window;
  vm.runInNewContext(ma, ctx, { filename: ten, timeout: 5000 });
  return ctx;
}

/* ---------- Chữ tiếng Việt ---------- */
const nfc = s => String(s == null ? "" : s).normalize("NFC");
const gon = s => nfc(s).replace(/\s+/g, " ").trim();
// Dấu kiểu mới (CLAUDE.md quy tắc 5): hòa → hoà, khỏe → khoẻ, thủy → thuỷ (chỉ khi oa/oe/uy đứng cuối tiếng).
const DAU_MOI = { "òa": "oà", "óa": "oá", "ỏa": "oả", "õa": "oã", "ọa": "oạ", "òe": "oè", "óe": "oé", "ỏe": "oẻ", "õe": "oẽ", "ọe": "oẹ",
  "ùy": "uỳ", "úy": "uý", "ủy": "uỷ", "ũy": "uỹ", "ụy": "uỵ" };
function dauMoi(s) {
  return nfc(s).replace(/(\p{L}+)/gu, function (tieng) {
    const thuong = tieng.toLowerCase();
    const k = thuong.slice(-2);
    if (!DAU_MOI[k] || /^q/.test(thuong)) return tieng;
    const thay = DAU_MOI[k];
    const goc = tieng.slice(-2);
    const hoa = goc[0] !== goc[0].toLowerCase();
    return tieng.slice(0, -2) + (hoa ? thay[0].toUpperCase() + thay[1] : thay);
  });
}
const boDau = s => nfc(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
const khoa = s => dauMoi(gon(s)).toLowerCase();
const khoaEn = s => gon(s).toLowerCase().replace(/[.;]+$/, "");
function coTu(cau, tu) {
  const a = khoa(cau), b = khoa(tu).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp("(^|[^\\p{L}])" + b + "($|[^\\p{L}])", "u").test(a);
}
function idCua(tu) {
  return boDau(dauMoi(tu)).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "tu";
}
// Mã câu FNV-1a như luyen-noi/cham-cau.js (maCau) và khampha-vietnam js/phrases.js (speechKey)
function fnv(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}

/* ---------- Chủ đề (máy gán theo nguồn; CVCEC duyệt) ---------- */
const CHU_DE = [
  ["chao-hoi", "Chào hỏi, giới thiệu", "Greetings & introductions"],
  ["gia-dinh", "Gia đình", "Family"],
  ["con-so", "Số đếm", "Numbers"],
  ["mau-sac", "Màu sắc", "Colours"],
  ["mon-an", "Món ăn, đồ uống", "Food & drink"],
  ["le-tet", "Lễ Tết", "Festivals"],
  ["truong-hoc", "Trường học", "School"],
  ["thien-nhien", "Thiên nhiên, thời tiết", "Nature & weather"],
  ["con-vat", "Con vật", "Animals"],
  ["co-the", "Cơ thể, sức khoẻ", "Body & health"],
  ["cam-xuc", "Cảm xúc", "Feelings"],
  ["sinh-hoat", "Sinh hoạt hằng ngày", "Daily life"],
  ["thoi-gian", "Thời gian", "Time"],
  ["mua-ban", "Mua bán", "Shopping"],
  ["cong-viec", "Công việc, nghề nghiệp", "Work & jobs"],
  ["dat-nuoc", "Đất nước, quê hương", "Country & places"],
  ["van-hoa", "Văn hoá dân gian", "Folk culture"],
  ["xa-hoi", "Xã hội, công nghệ", "Society & technology"]
].map(x => ({ id: x[0], vi: x[1], en: x[2] }));
const CHU_DE_LUYEN_NOI = {
  "Cơ thể em": "co-the", "Màu sắc": "mau-sac", "Đếm số": "con-so", "Đồ chơi": "sinh-hoat", "Quả ngon": "mon-an",
  "Cảm xúc": "cam-xuc", "Chào hỏi": "chao-hoi", "Gia đình": "gia-dinh", "Ở trường": "truong-hoc", "Đồ ăn": "mon-an",
  "Con vật": "con-vat", "Thời tiết": "thien-nhien", "Sở thích": "sinh-hoat", "Một ngày của em": "sinh-hoat",
  "Đi chợ": "mua-ban", "Tết Nguyên Đán": "le-tet", "Bảo vệ môi trường": "thien-nhien", "Kỳ nghỉ hè": "sinh-hoat",
  "Giới thiệu bản thân": "chao-hoi", "Đất nước Việt Nam": "dat-nuoc", "Ẩm thực Việt": "mon-an",
  "Học hỏi văn hoá": "van-hoa", "Công nghệ và mạng xã hội": "xa-hoi", "Ước mơ và nghề nghiệp": "cong-viec",
  "Chào hỏi lịch sự": "chao-hoi", "Trong lớp học": "truong-hoc", "Tự giới thiệu": "chao-hoi",
  "Gia đình và bạn bè": "gia-dinh", "Ở quán ăn và cửa hàng": "mua-ban", "Đi lại và công việc hằng ngày": "sinh-hoat"
};
const CHU_DE_VUIHOC = {
  "an-uong": "mon-an", "mon-an": "mon-an", "ca-dao-tuc-ngu": "van-hoa", "tho-ca": "van-hoa", "truyen-ke": "van-hoa",
  "van-hoc": "van-hoa", "dao-duc": "van-hoa", "chao-hoi": "chao-hoi", "le-phep": "chao-hoi", "quoc-tich": "chao-hoi",
  "chu-cai": "truong-hoc", "chu-viet": "truong-hoc", "lop-hoc": "truong-hoc", "on-tap": "truong-hoc",
  "con-so": "con-so", "cong-viec": "cong-viec", "nghe-nghiep": "cong-viec", "gia-dinh": "gia-dinh",
  "di-lai": "sinh-hoat", "nha-o": "sinh-hoat", "nhat-ky": "sinh-hoat", "ru-moi": "sinh-hoat", "sinh-hoat": "sinh-hoat",
  "so-thich": "sinh-hoat", "thoi-gian": "thoi-gian", "thoi-tiet": "thien-nhien", "suc-khoe": "co-the",
  "le-tet": "le-tet", "lich-su": "dat-nuoc", "que-huong": "dat-nuoc", "mua-ban": "mua-ban",
  "giay-to": "xa-hoi", "hoi-duong": "xa-hoi", "lap-luan": "xa-hoi", "thong-tin": "xa-hoi", "viet-thu": "xa-hoi", "xa-hoi": "xa-hoi"
};
// Vài nhóm từ rõ chủ đề (gán đè chủ đề của nguồn): người trong nhà, số, màu
const CHU_DE_TU = {};
[["gia-dinh", "bố mẹ ông bà anh chị em cậu mợ cô chú dì bác cháu con cha má thím dượng"],
 ["con-so", "một hai ba bốn năm sáu bảy tám chín mười trăm nghìn"]].forEach(([cd, ds]) => ds.split(" ").forEach(t => { CHU_DE_TU[t] = cd; }));

/* ---------- Các góc (id theo TTV_DANH_SACH của bộ mẫu) ---------- */
const GOC = {
  luyennoi: { vi: "Luyện nói – Luyện thanh", en: "Speaking & Tones", uuTien: 1 },
  vuihoc: { vi: "Vui học tiếng Việt", en: "Fun with Vietnamese", uuTien: 2 },
  venhaem: { vi: "Ẩm thực Việt", en: "Vietnamese Food", uuTien: 3 },
  vietnam: { vi: "Khám phá Việt Nam", en: "Explore Vietnam", uuTien: 4 },
  hatca: { vi: "Hát cùng Trâu Con", en: "Sing with Trâu Con", uuTien: 5 },
  cotich: { vi: "Truyện cổ tích", en: "Fairy Tales", uuTien: 6 },
  cuocsong: { vi: "Bài học cuộc sống", en: "Life Lessons", uuTien: 7 },
  khobau: { vi: "Kho báu ca dao, tục ngữ", en: "Folk Sayings Treasure", uuTien: 8 }
};

/* ================= Gom từ từng nguồn =================
   Mỗi mục thô: { tu, en, goc, bai: {vi, en?}, url, chuDe, cau: [{vi, en?}] (câu trong bài để chọn ví dụ),
                  vd?: {vi, en?} (ví dụ nguồn ghi sẵn), tep?, trich? (văn bản trích: giữ nguyên chữ) } */

function luyenNoi(cong) {
  const txt = fs.readFileSync(path.join(cong, "luyen-noi/noi-dung.txt"), "utf8");
  let G = {};
  try { G = chay(fs.readFileSync(path.join(cong, "luyen-noi/giong-elio.js"), "utf8"), "giong-elio.js").window.LUYEN_NOI_GIONG || {}; } catch (e) {}
  const tep = chu => {
    const f = G.files && G.files[fnv(gon(chu))];
    if (!f || f[1] !== 0 || !G.sprites || !G.sprites[f[0]]) return null;
    return "/luyen-noi/" + G.sprites[f[0]];
  };
  const chuDe = [], ra = [];
  let cd = null;
  txt.split(/\r?\n/).forEach(dong => {
    if (/^\s*#/.test(dong) || !dong.trim()) return;
    const m = dong.match(/^\s*([^:]+):\s*(.*)$/);
    if (!m) return;
    const loai = boDau(m[1]).toUpperCase().trim(), phan = m[2].split("|").map(gon);
    if (loai === "CHU DE") { cd = { vi: phan[0], en: phan[1] || "", tu: [], cau: [] }; chuDe.push(cd); }
    else if (!cd) return;
    else if (loai === "TU" && phan[0]) cd.tu.push(phan);
    else if ((loai === "CAU" || loai === "BAN" || loai === "EM" || loai === "TRAU CON") && phan[0]) cd.cau.push({ vi: phan[0], en: phan[1] || "", uu: loai === "CAU" ? 0 : loai === "TRAU CON" ? 2 : 1 });
  });
  chuDe.forEach(c => c.tu.forEach(([tu, en]) => {
    if (!en) return;
    ra.push({ tu: tu, en: en, goc: "luyennoi", bai: { vi: "Luyện từ · " + c.vi, en: "Word practice · " + c.en },
      url: "https://vietclass.cvcec.org/luyen-noi/", chuDe: CHU_DE_LUYEN_NOI[c.vi] || "sinh-hoat", cau: c.cau, tep: tep(tu) });
  }));
  return ra;
}

// Mọi câu {chu, en} trong dữ liệu bài vuihoc (đi qua cây đối tượng)
function cauTrong(o, ra) {
  ra = ra || [];
  if (Array.isArray(o)) o.forEach(x => cauTrong(x, ra));
  else if (o && typeof o === "object") {
    if (typeof o.chu === "string" && /[.!?]$/.test(o.chu.trim()) && o.chu.trim().split(/\s+/).length >= 3)
      ra.push({ vi: gon(o.chu), en: typeof o.en === "string" ? gon(o.en) : (o.en && o.en.en) || "" });
    Object.keys(o).forEach(k => { if (k !== "chu") cauTrong(o[k], ra); });
  }
  return ra;
}
function vuiHoc(kho) {
  const ra = [];
  kho.ds("chuong-trinh").filter(d => /\/(cv-b\d-\d\d|dv-\d\d)$/.test(d)).sort().forEach(d => {
    let B, AM = {};
    try { B = chay(kho.doc(d + "/data.js") + "\n;this.__B = BAI_HOC;", d).__B; } catch (e) { return; }
    try { AM = chay(kho.doc(d + "/am-ai.js"), d + "/am-ai.js").AM_AI || {}; } catch (e) {}
    const ma = B.ma || path.basename(d);
    const tep = chu => { const t = AM["Kore|" + gon(chu)]; return t ? "https://vuihoctiengviet.cvcec.org/" + t.replace(/^(\.\.\/)+/, "") : null; };
    const bai = { vi: ((B.nhan && B.nhan.vi) || ma) + ": " + B.ten, en: ((B.nhan && B.nhan.en) || ma) + ": " + (B.tenEn || B.ten) };
    const chung = { goc: "vuihoc", bai: bai, url: "https://vuihoctiengviet.cvcec.org/chuong-trinh/" + ma + "/",
      chuDe: CHU_DE_VUIHOC[B.chuDiem] || "sinh-hoat", cau: cauTrong(B) };
    ((B.mau && B.mau.tuMoi) || []).forEach(t => {
      const en = t.nhan && typeof t.nhan === "object" ? gon(t.nhan.en) : "";
      if (!t.chu || !en || en === gon(t.nhan.vi)) return; // Bậc 5: chỉ có tiếng Việt (en = vi) → bỏ qua
      ra.push(Object.assign({ tu: gon(t.chu), en: en, tep: tep(t.chu) }, chung));
    });
    // lượt chơi ghi nghĩa ngắn: { tu: 'chào', en: 'chào = hello' }
    (function di(o) {
      if (Array.isArray(o)) return o.forEach(di);
      if (!o || typeof o !== "object") return;
      if (typeof o.tu === "string" && typeof o.en === "string") {
        const m = o.en.match(/^\s*([^=]+?)\s*=\s*(.+)$/);
        if (m && khoa(m[1]) === khoa(o.tu)) ra.push(Object.assign({ tu: gon(o.tu), en: gon(m[2]), tep: tep(o.tu) }, chung));
      }
      Object.keys(o).forEach(k => di(o[k]));
    })(B.troChoi || []);
  });
  return ra;
}

function venHaEm(kho) {
  const html = kho.doc("vao-bep/index.html");
  const dau = html.indexOf("const MON_AN = ["), cuoi = html.indexOf("if (typeof module", dau);
  if (dau < 0 || cuoi < 0) return [];
  const MON = chay(html.slice(dau, cuoi) + "\n;this.__M = MON_AN;", "vao-bep/MON_AN").__M;
  let AM = {};
  try { AM = chay(kho.doc("vao-bep/am-ai.js"), "vao-bep/am-ai.js").window.AM_AI || {}; } catch (e) {}
  const ra = [];
  MON.forEach(m => (m.words || []).forEach(([tu, en]) => {
    if (!tu || !en) return;
    const ma = AM[gon(tu)];
    ra.push({ tu: gon(tu), en: gon(en), goc: "venhaem", bai: { vi: "Vào Bếp · " + m.vi, en: "Into the Kitchen · " + m.vi + " (" + m.en + ")" },
      url: "https://venhaem.cvcec.org/vao-bep/#" + m.id, chuDe: "mon-an",
      cau: (m.steps || []).map(s => ({ vi: gon(s[0]), en: gon(s[1] || "") })),
      tep: ma ? "https://venhaem.cvcec.org/vao-bep/am-ai/" + ma + ".mp3" : null });
  }));
  return ra;
}

function khamPha(kho) {
  const W = chay(kho.doc("js/stops.js"), "js/stops.js").window;
  let AF = {};
  try { AF = chay(kho.doc("js/audio-manifest.js"), "js/audio-manifest.js").window.AUDIO_FILES || {}; } catch (e) {}
  const tep = chu => {
    const k = "v" + fnv("vi|" + nfc(chu).toLowerCase().replace(/\s+/g, " ").trim());
    return typeof AF[k] === "string" ? "https://vietnam.cvcec.org/" + AF[k] : null;
  };
  const ra = [];
  (W.STOPS || []).forEach(s => (s.words || []).forEach(x => {
    if (!x.w || !x.en) return;
    ra.push({ tu: gon(x.w), en: gon(x.en), goc: "vietnam", bai: { vi: "Trạm " + s.name, en: "Stop: " + s.name },
      url: "https://vietnam.cvcec.org/#tram-" + s.id, chuDe: "dat-nuoc", vd: x.ex ? { vi: gon(x.ex) } : null, cau: [], tep: tep(x.w) });
  }));
  return ra;
}

function hatCa(kho) {
  const H = chay(kho.doc("data/bai-hat.js"), "data/bai-hat.js").window.HAT_CA;
  const ra = [];
  H.bai.filter(b => b.trangThai === "san-sang").forEach(b => (b.tuKho || []).forEach(t => {
    if (!t.tu || !t.en) return;
    ra.push({ tu: gon(t.tu), en: gon(t.en), goc: "hatca", bai: { vi: "Bài " + b.so + ": " + b.ten, en: "Lesson " + b.so + ": " + b.ten + (b.en ? " (" + b.en + ")" : "") },
      url: "https://hatca.cvcec.org/bai.html#" + b.ma, chuDe: "van-hoa", cau: (b.loi || []).map(l => ({ vi: gon(l) })), trich: true });
  }));
  return ra;
}

function coTich(kho) {
  const tep = kho.ds("").filter(t => /^truyen-[\d-]+\.js$/.test(t)).sort();
  const ctx = { window: {} };
  tep.forEach(t => { const c = chay(kho.doc(t), t, { window: ctx.window }); ctx.window = c.window; });
  const ra = [];
  const tron = s => String(s).replace(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g, "$1");
  (ctx.window.TRUYEN || []).forEach(tr => {
    const cau = [];
    (tr.pages || []).forEach(p => tron(p[2] || "").split(/(?<=[.!?…”])\s+/).forEach(c => { if (c.trim()) cau.push({ vi: gon(c) }); }));
    Object.keys(tr.words || {}).forEach(tu => {
      const n = tr.words[tu];
      if (!n || !n[1]) return;
      ra.push({ tu: gon(tu), en: gon(n[1]), goc: "cotich", bai: { vi: "Ngày " + tr.id + ": " + tr.title, en: "Day " + tr.id + ": " + tr.title },
        url: "https://truyencotich.cvcec.org/#t" + String(tr.id).padStart(2, "0"), chuDe: "van-hoa", cau: cau });
    });
  });
  return ra;
}

function cuocSong(kho) {
  const ra = [];
  [["lensau", "Lên Sáu"], ["lentam", "Lên Tám"]].forEach(([th, ten]) => {
    kho.ds("data/" + th).filter(t => /\/(kho|bai)\d+\.js$/.test(t)).sort().forEach(t => {
      let B;
      try { B = chay(kho.doc(t), t).window.BAI_HOC; } catch (e) { return; }
      if (!B || !B.tuKho) return;
      const cau = [];
      (B.tho || []).forEach(kh => (kh || []).forEach(d => { if (Array.isArray(d) && typeof d[0] === "string") cau.push({ vi: gon(d[0]) }); }));
      B.tuKho.forEach(x => {
        if (!x.tu || !x.en) return;
        ra.push({ tu: gon(x.tu), en: gon(x.en), goc: "cuocsong", bai: { vi: ten + " · Bài " + B.kho + ": " + B.tieuDe, en: ten + " · Lesson " + B.kho + ": " + B.tieuDe },
          url: "https://cuocsong.cvcec.org/kho.html#" + th + "-" + B.kho, chuDe: "van-hoa", cau: cau, trich: true });
      });
    });
  });
  return ra;
}

function khoBau(kho) {
  const K = chay(kho.doc("data.js"), "data.js").window.KHO;
  const ra = [];
  (K.items || []).forEach(it => {
    if (!it.words) return;
    const cau = it.text || (it.lines || []).join(" / ");
    it.words.forEach(([tu, en]) => {
      tu = gon(tu).replace(/[,.;:!?]+$/, "");
      if (!tu || !en) return;
      ra.push({ tu: tu.toLowerCase(), en: gon(en), goc: "khobau", bai: { vi: cau, en: (it.enEq || it.en || "") },
        url: "https://khobau.cvcec.org/#cau-" + it.id, chuDe: "van-hoa", vd: { vi: cau, en: it.enEq || "" }, cau: [], trich: true, nghiaTheoCau: true });
    });
  });
  return ra;
}

/* ================= Gộp ================= */
function napIpa(o) {
  const kho = taoKho(path.join(o.goc, "venhaem"), o.ref);
  const ma = kho.doc("tools/ipa.js");
  const m = { exports: {} };
  vm.runInNewContext(ma, { module: m, exports: m.exports, self: undefined }, { filename: "venhaem/tools/ipa.js" });
  return m.exports;
}

function gomTho(o) {
  const thieu = [], ds = [];
  ds.push(...luyenNoi(CONG));
  const HAM = { vuihoc: vuiHoc, venhaem: venHaEm, vietnam: khamPha, hatca: hatCa, cotich: coTich, cuocsong: cuocSong, khobau: khoBau };
  Object.keys(HAM).forEach(id => {
    const kho = taoKho(path.join(o.goc, TEN_KHO[id]), o.ref);
    if (!kho.co()) { thieu.push(TEN_KHO[id]); return; }
    ds.push(...HAM[id](kho));
  });
  return { ds: ds, thieu: thieu };
}

// Câu ví dụ: ưu tiên câu trong chính bài nguồn (có bản tiếng Anh, ngắn, nguồn ưu tiên cao);
// không có thì lấy câu của bài khác (Luyện nói, Vui học, Ẩm thực Việt) – ví dụ ghi kèm bài của câu đó.
const BO_CAU = /^(hôm nay (tôi|mình) học|mình làm được|đúng rồi|thử lại)/i;
function diemCau(c, tu) {
  if (!c.vi || BO_CAU.test(c.vi) || khoa(c.vi) === khoa(tu) || !coTu(c.vi, tu)) return null;
  return (c.en ? 1000 : 0) + (c.vd ? 300 : 0) - (c.trich ? 1500 : 0) - (c.uu || 0) * 120 - GOC[c.goc].uuTien * 40 - Math.min(c.vi.length, 200);
}
function chonViDu(tu, nguon, kho) {
  let tot = null, diemTot = -Infinity;
  const xet = c => { const d = diemCau(c, tu); if (d !== null && d > diemTot) { diemTot = d; tot = c; } };
  nguon.forEach(n => (n.cau || []).forEach(xet));
  if (!tot) kho.forEach(xet);
  return tot;
}

function gop(o) {
  const IPA = napIpa(o);
  const { ds, thieu } = gomTho(o);
  const bang = new Map(), boQua = { khongIpa: [] };
  ds.forEach(x => {
    x.uuTien = GOC[x.goc].uuTien;
    const k = khoa(x.tu);
    if (!bang.has(k)) bang.set(k, []);
    bang.get(k).push(x);
  });
  // Kho câu chung (câu hiện đại do CVCEC soạn; không lấy văn bản trích)
  const khoCau = [], daCau = new Set();
  ds.forEach(x => {
    x.cau = (x.cau || []).map(c => Object.assign({ goc: x.goc, url: x.url, bai: x.bai, trich: !!x.trich }, c));
    if (x.vd && x.vd.vi) x.cau.unshift(Object.assign({ goc: x.goc, url: x.url, bai: x.bai, vd: true, trich: !!x.trich }, x.vd));
    if (x.trich || !/^(luyennoi|vuihoc|venhaem)$/.test(x.goc)) return;
    x.cau.forEach(c => { const kc = khoa(c.vi); if (!daCau.has(kc)) { daCau.add(kc); khoCau.push(c); } });
  });
  const tu = [];
  for (const [k, nguon] of bang) {
    if (/…|\.\.\./.test(nguon[0].tu)) { boQua.khongIpa.push(nguon[0].tu); continue; }
    nguon.sort((a, b) => a.uuTien - b.uuTien);
    const chinh = nguon.find(n => !n.trich) || nguon[0];
    const hien = chinh.trich ? nfc(chinh.tu) : dauMoi(chinh.tu);
    if (IPA.khongDoc(hien).length) { boQua.khongIpa.push(hien); continue; }
    // nghĩa: giữ các nghĩa khác nhau, theo thứ tự ưu tiên của nguồn
    const en = [], daCo = new Set();
    nguon.forEach(n => { const ke = khoaEn(n.en); if (!daCo.has(ke)) { daCo.add(ke); en.push(n.en); } });
    // nguồn: mỗi bài – mỗi nghĩa một lần
    const nn = [], daBai = new Set();
    nguon.forEach(n => {
      const kb = n.url + "|" + khoaEn(n.en);
      if (daBai.has(kb)) return;
      daBai.add(kb);
      const m = { goc: n.goc, bai: n.bai, url: n.url, en: n.en };
      if (n.nghiaTheoCau) m.nghiaTheoCau = true;
      nn.push(m);
    });
    const vd = chonViDu(hien, nguon, khoCau);
    const tep = (nguon.find(n => n.tep) || {}).tep || null;
    const tieng = khoa(hien).split(" ");
    const chuDe = (tieng.length === 1 && CHU_DE_TU[tieng[0]]) || chinh.chuDe;
    const m = { id: idCua(hien), tu: hien, en: en, chuDe: chuDe, ipa: IPA.ipa(hien), nguon: nn };
    if (vd) { m.vd = { vi: vd.vi }; if (vd.en) m.vd.en = vd.en; m.vd.goc = vd.goc; m.vd.bai = vd.bai; m.vd.url = vd.url; }
    if (tep) m.tep = tep;
    tu.push(m);
  }
  // id không trùng
  const daId = new Map();
  tu.forEach(m => { const n = daId.get(m.id) || 0; daId.set(m.id, n + 1); if (n) m.id += "-" + (n + 1); });
  tu.sort((a, b) => boDau(a.tu).localeCompare(boDau(b.tu)) || a.tu.localeCompare(b.tu));
  return { tu: tu, tho: ds, thieu: thieu, boQua: boQua };
}

/* ---------- Bản thử: chọn đều các chủ đề ---------- */
// Từ trọng tâm nên có trong bản thử (để CVCEC xem đủ kiểu nguồn); chỉ lấy khi đã có trong bài.
const UU_TIEN = ["xin chào", "cảm ơn", "phở", "bánh mì", "mẹ", "bố", "bà", "ông", "màu đỏ", "bánh chưng", "lì xì", "cô giáo", "quyển vở"];
const HAN_MUC = { "chao-hoi": 8, "gia-dinh": 8, "con-so": 7, "mau-sac": 7, "mon-an": 9, "le-tet": 8, "truong-hoc": 8, "thien-nhien": 8,
  "con-vat": 6, "co-the": 5, "cam-xuc": 4, "sinh-hoat": 5, "thoi-gian": 3, "mua-ban": 3, "cong-viec": 3, "dat-nuoc": 4, "van-hoa": 4, "xa-hoi": 0 };
function diem(m) {
  let d = 0;
  if (m.tep) d += 3;
  if (m.vd) d += 2 + (m.vd.en ? 1 : 0);
  d += Math.min(m.nguon.length, 3);
  if (m.tu.split(" ").length <= 2) d += 2;
  if (m.nguon.some(n => n.goc === "luyennoi")) d += 1;
  if (m.nguon.every(n => n.nghiaTheoCau)) d -= 3;
  if (UU_TIEN.indexOf(m.tu) >= 0) d += 20;
  return d;
}
function chonMau(tu, so) {
  if (!so || so >= tu.length) return tu.slice();
  const chon = new Set(), xep = tu.slice().sort((a, b) => diem(b) - diem(a) || boDau(a.tu).localeCompare(boDau(b.tu)));
  const goc = new Map();
  // Lượt 1: mỗi góc tối đa khoảng 60% hạn mức của chủ đề (để mỗi chủ đề có nhiều nguồn); lượt 2: bù cho đủ hạn mức.
  [true, false].forEach(gioiHan => Object.keys(HAN_MUC).forEach(cd => {
    let n = tu.filter(m => chon.has(m) && m.chuDe === cd).length;
    for (const m of xep) {
      if (n >= HAN_MUC[cd]) break;
      if (m.chuDe !== cd || chon.has(m)) continue;
      const kg = cd + "|" + m.nguon[0].goc, sg = goc.get(kg) || 0;
      if (gioiHan && sg >= Math.ceil(HAN_MUC[cd] * 0.6)) continue;
      goc.set(kg, sg + 1); chon.add(m); n++;
    }
  }));
  // Còn thiếu thì lấy lần lượt từng chủ đề (không dồn vào một chủ đề)
  while (chon.size < so) {
    let them = false;
    for (const cd of Object.keys(HAN_MUC)) {
      if (chon.size >= so) break;
      const m = xep.find(x => x.chuDe === cd && !chon.has(x));
      if (m) { chon.add(m); them = true; }
    }
    if (!them) break;
  }
  return tu.filter(m => chon.has(m)).slice(0, Math.max(so, 0));
}

/* ---------- Ghi tệp ---------- */
function ghiDuLieu(kq, mau, o) {
  const cdCo = new Set(mau.map(m => m.chuDe));
  const theoGoc = {};
  kq.tu.forEach(m => m.nguon.forEach(n => { theoGoc[n.goc] = (theoGoc[n.goc] || 0) + 1; }));
  const DL = {
    banThu: true,
    soTu: mau.length,
    tongCoThe: kq.tu.length,
    chuDe: CHU_DE.filter(c => cdCo.has(c.id)),
    goc: Object.fromEntries(Object.keys(GOC).map(k => [k, { vi: GOC[k].vi, en: GOC[k].en }])),
    tu: mau
  };
  const dau = "/*! Sinh tự động bằng node tools/tao-tu-dien.js – KHÔNG sửa tay. Sửa từ, nghĩa ở kho góc rồi chạy lại.\n" +
    " * Từ điển Việt – Anh (BẢN THỬ, CVCEC 10-12-2026): chỉ gom từ đã có trong bài của trường, kèm nghĩa tiếng Anh đã có.\n" +
    " * Mỗi từ: { id, tu (NFC, dấu kiểu mới; văn bản trích giữ nguyên), en: [nghĩa], chuDe, ipa (giọng Hà Nội),\n" +
    " *   vd?: {vi, en?} (câu trong bài), tep? (tệp giọng của trường), nguon: [{goc, bai:{vi,en}, url, en, nghiaTheoCau?}] }. */\n";
  const json = JSON.stringify(DL).replace(/,\{"id":/g, ",\n{\"id\":").replace(/"tu":\[\{"id":/, "\"tu\":[\n{\"id\":");
  fs.writeFileSync(path.join(CONG, "chung/tu-dien.js"), dau + "window.CONG_TU_DIEN = " + json + ";\n");
  return { theoGoc: theoGoc };
}

function ghiBang(kq, mau, tk) {
  const esc = s => String(s || "").replace(/\|/g, "\\|").replace(/\n/g, " ");
  const tenCd = Object.fromEntries(CHU_DE.map(c => [c.id, c.vi]));
  const L = [];
  L.push("# Từ điển Việt – Anh: bảng từ mẫu (bản thử) để CVCEC duyệt", "");
  L.push("Sinh tự động bằng `node tools/tao-tu-dien.js` – không sửa tay. Trang xem thử: https://vietclass.cvcec.org/tu-dien/ (chưa gắn link ở chân trang, Sổ tay).", "");
  L.push("- Chỉ gom từ **đã có trong bài** của trường, kèm nghĩa tiếng Anh **đã có trong bài**. Không chép từ điển ngoài, không tự dịch; từ chưa có nghĩa tiếng Anh thì bỏ qua.");
  L.push("- Chủ đề do máy gán theo nguồn (chủ đề của Luyện nói, chủ điểm của bài Vui học, góc học); vài nhóm từ rõ chủ đề (người trong nhà, số đếm) gán đè.");
  L.push("- IPA giọng Hà Nội sinh bằng tools/ipa.js của venhaem (cùng quy ước Bảng âm), chỉ hiện khi bấm mở thẻ từ.");
  L.push("- Chữ: chuẩn NFC, dấu kiểu mới; từ lấy từ văn bản trích (lời đồng dao, thơ Tản Đà, ca dao tục ngữ) giữ nguyên chữ.", "");
  L.push("## Số liệu", "");
  L.push("| | Số từ |", "|---|---|");
  L.push("| Trong bản thử | " + mau.length + " |");
  L.push("| **Có thể gom nếu chạy hết** (sau khi gộp trùng) | **" + kq.tu.length + "** |");
  L.push("| Cặp từ – nghĩa đọc được từ các kho (trước khi gộp) | " + kq.tho.length + " |");
  L.push("| Bỏ qua vì không chuyển được IPA (tên riêng, chữ cái lẻ…) | " + kq.boQua.khongIpa.length + " |", "");
  L.push("Theo nguồn (một từ có thể có nhiều nguồn):", "", "| Góc | Kho, tệp | Số từ |", "|---|---|---|");
  const TEP = { luyennoi: "cong-truong-tieng-viet · luyen-noi/noi-dung.txt (TỪ:)", vuihoc: "vuihoctiengviet · chuong-trinh/*/data.js (tuMoi, lượt chơi \"từ = nghĩa\")",
    venhaem: "venhaem · vao-bep/index.html (MON_AN.words)", vietnam: "khampha-vietnam · js/stops.js (words)", hatca: "hatca · data/bai-hat.js (tuKho, bài đã mở)",
    cotich: "truyencotich · truyen-*.js (words)", cuocsong: "baihoccuocsong · data/lensau, data/lentam (tuKho)", khobau: "khobautiengviet · data.js (words: nghĩa từng tiếng)" };
  Object.keys(GOC).forEach(g => L.push("| " + GOC[g].vi + " | " + TEP[g] + " | " + (tk.theoGoc[g] || 0) + " |"));
  L.push("", "Không có cặp từ – nghĩa tiếng Anh: Tiếng Việt cơ bản (truong-tieng-viet), Ngữ pháp tiếng Việt (nguphap: chỉ có giải thích tiếng Anh cho thẻ Khám phá), Vui học Quyển 1–2 (chỉ dịch lời hướng dẫn), Chương trình CVCEC Bậc 5 (tuMoi chỉ có tiếng Việt).");
  if (kq.thieu.length) L.push("", "Không đọc được kho: " + kq.thieu.join(", ") + ".");
  // Cần CVCEC quyết
  const khac = kq.tu.filter(m => m.en.length > 1);
  L.push("", "## Điểm cần CVCEC quyết", "");
  L.push("1. **Từ có nghĩa tiếng Anh khác nhau giữa các góc** (cả bộ: " + khac.length + " từ). Trang hiện tất cả các nghĩa, nghĩa của nguồn ưu tiên trước (Luyện nói → Vui học → Ẩm thực Việt → Khám phá Việt Nam → Hát cùng Trâu Con → Truyện cổ tích → Bài học cuộc sống → Kho báu). Ví dụ:", "");
  L.push("| Từ | Các nghĩa (nguồn) |", "|---|---|");
  khac.slice().sort((a, b) => b.en.length - a.en.length || boDau(a.tu).localeCompare(boDau(b.tu))).slice(0, 25).forEach(m => {
    L.push("| " + esc(m.tu) + " | " + m.nguon.map(n => esc(n.en) + " (" + GOC[n.goc].vi + ")").filter((x, i, a) => a.indexOf(x) === i).join("; ") + " |");
  });
  const kb = kq.tu.filter(m => m.nguon.every(n => n.nghiaTheoCau)).length;
  L.push("", "2. **Kho báu ca dao, tục ngữ** ghi nghĩa tiếng Anh từng tiếng theo câu (ví dụ \"ngồi: sits\", \"đáy: bottom\"), là nghĩa đen trong câu, không phải mục từ điển. " + kb + " từ chỉ có nguồn này. Đề xuất: giữ (ghi rõ \"nghĩa trong câu\") hay bỏ khỏi từ điển?");
  L.push("3. **Nghĩa dạng giải thích** (ví dụ anh: \"a man a little older than you\"; từ khó của truyện, đồng dao) chứ không phải từ tương đương. Giữ nguyên chữ của bài hay CVCEC soạn lại nghĩa ngắn cho từ điển?");
  L.push("4. **Chủ đề**: bảng chủ đề máy gán (" + CHU_DE.length + " chủ đề) cần CVCEC xem lại; từ của Khám phá Việt Nam đang xếp chung \"Đất nước, quê hương\", từ của đồng dao, truyện, thơ, ca dao xếp \"Văn hoá dân gian\".");
  L.push("5. **Từ loại**: các nguồn hiện chưa ghi từ loại, nên bản thử chưa có từ loại.");
  L.push("6. **Tên riêng, chữ cái lẻ** (" + kq.boQua.khongIpa.length + " mục, ví dụ: " + kq.boQua.khongIpa.slice(0, 8).join(", ") + ") bị bỏ qua vì không chuyển được IPA.");
  L.push("7. **Tệp giọng**: " + mau.filter(m => m.tep).length + "/" + mau.length + " từ của bản thử có tệp giọng của trường; từ còn lại tạm đọc bằng giọng máy qua bộ mẫu (TTV.phat). Cần thêm câu vào kịch bản thu âm khi làm hết.", "");
  L.push("## Bảng từ của bản thử (" + mau.length + " từ)", "");
  CHU_DE.forEach(c => {
    const ds = mau.filter(m => m.chuDe === c.id);
    if (!ds.length) return;
    L.push("### " + c.vi + " (" + ds.length + ")", "", "| Từ | Nghĩa | Ví dụ | Nguồn |", "|---|---|---|---|");
    ds.forEach(m => {
      const vd = m.vd ? esc(m.vd.vi) + (m.vd.en ? " – *" + esc(m.vd.en) + "*" : "") : "";
      const ng = m.nguon.map(n => "[" + GOC[n.goc].vi + " · " + esc(n.bai.vi) + "](" + n.url + ")").join("<br>");
      L.push("| " + esc(m.tu) + (m.tep ? " 🔊" : "") + " | " + esc(m.en.join("; ")) + " | " + vd + " | " + ng + " |");
    });
    L.push("");
  });
  L.push("🔊 = đã có tệp giọng của trường.", "");
  fs.writeFileSync(path.join(CONG, "docs/tu-dien-bang-tu-mau.md"), L.join("\n"));
  void tenCd;
}

if (require.main === module) {
  const o = thamSo(process.argv.slice(2));
  const kq = gop(o);
  const mau = chonMau(kq.tu, o.mau);
  const tk = ghiDuLieu(kq, mau, o);
  ghiBang(kq, mau, tk);
  console.log("Đã ghi chung/tu-dien.js (" + mau.length + " từ) và docs/tu-dien-bang-tu-mau.md. Có thể gom: " + kq.tu.length +
    " từ (" + kq.tho.length + " cặp trước khi gộp). Bỏ qua (không có IPA): " + kq.boQua.khongIpa.length + "." +
    (kq.thieu.length ? " Thiếu kho: " + kq.thieu.join(", ") : ""));
}

module.exports = { gop, gomTho, thamSo, chonMau, dauMoi, boDau, khoa, idCua, CHU_DE, GOC };
