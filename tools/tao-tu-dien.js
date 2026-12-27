#!/usr/bin/env node
/* Sinh chung/tu-dien.js (Từ điển Việt – Anh, bản đầy đủ – CVCEC duyệt bản thử 11-12-2026), docs/tu-dien-bang-tu-mau.md
   (số liệu và bảng từ) và docs/tu-dien-can-soat.md (mục bỏ ra vì nghi ghép sai, cho CVCEC xem).
   Chỉ GOM từ ĐÃ CÓ trong bài của trường, kèm nghĩa tiếng Anh đã có trong bài. Không chép từ điển ngoài, không tự dịch:
   từ chưa có nghĩa tiếng Anh thì bỏ qua. Nguồn vẫn ở kho góc, KHÔNG chép tay vào cổng (như tools/tao-goi-y-goc.js).

   Nguồn (kho góc đặt cạnh kho cổng):
     - cổng       luyen-noi/noi-dung.txt          dòng "TỪ: từ | nghĩa", chủ đề theo "CHỦ ĐỀ:"; giọng: luyen-noi/giong-elio.js
     - vuihoc     chuong-trinh/<mã>/data.js       tuMoi [{chu, nhan:{vi,en}, en?}] và lượt chơi có en "từ = nghĩa"; giọng: <mã>/am-ai.js
                  (tuMoi có en riêng: en là nghĩa, nhan là nhãn miền Bắc/Nam; en dạng "từ = nghĩa · …" là bảng từ của bài)
     - venhaem    vao-bep/index.html (MON_AN)     words [[từ, nghĩa]] của từng món; giọng: vao-bep/am-ai.js
     - vietnam    js/stops.js (STOPS)             thẻ từ words [{w, ex, en}] của từng trạm; giọng: js/audio-manifest.js
     - hatca      data/bai-hat.js (HAT_CA)        tuKho [{tu, nghia, en}] – chỉ bài trangThai "san-sang"
     - cotich     truyen-*.js (TRUYEN)            words { từ: [nghĩa, en] }
     - cuocsong   data/lensau/khoNN.js, data/lentam/baiNN.js  tuKho [{tu, nghia, en}]
     - khobau     data.js (KHO.items)             words: nghĩa tiếng Anh từng tiếng trong câu (nghĩa theo câu, nghĩa đen)
   Không có cặp từ – nghĩa tiếng Anh (12-2026): truong-tieng-viet (Tiếng Việt cơ bản), nguphap (chỉ có giải thích tiếng Anh
   cho thẻ Khám phá và hướng dẫn trò chơi), trien-lam.

   Cách chạy (từ thư mục kho cổng):
     node tools/tao-tu-dien.js [--goc <thư mục chứa các kho góc>] [--ref origin/main] [--ipa <đường dẫn tools/ipa.js của venhaem>]
   --ref: đọc kho góc bằng "git show <ref>:<tệp>" (không cần checkout). Mặc định đọc tệp trên đĩa, thư mục ../<kho>.
   Ghi mọi từ gom được (bản thử 10-12-2026 chỉ ghi 100 từ).
   Soát ghép sai: xem soatNghiNgo() và bảng SOAT; mục nghi ngờ chưa có quyết định thì BỎ (thà thiếu còn hơn sai).
   IPA: tools/ipa.js của kho venhaem (IPA rút gọn từ 13-12-2026, cùng Bảng âm luyen-noi/bang-am.js; không ghi thanh, không ʔ),
   kèm mã thanh từng tiếng (trường q, ví dụ "10" = huyền · ngang) để trang hiện tên thanh VI/EN cạnh phiên âm.
   Hình minh hoạ (đợt 1, CVCEC 12-12-2026): đọc bảng khớp tools/tu-dien-hinh.tsv (tu, tep, nguon – sinh bằng
   node tools/tao-tu-dien-hinh.js), gắn trường hinh (tệp trong tu-dien/hinh/) cho từ có tệp thật. */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), cp = require("child_process");

const CONG = path.resolve(__dirname, "..");

/* ---------- Đọc tham số ---------- */
function thamSo(argv) {
  const o = { goc: path.join(CONG, ".."), ref: null, ipa: null };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--goc") o.goc = path.resolve(argv[++i]);
    else if (argv[i] === "--ref") o.ref = argv[++i];
    else if (argv[i] === "--ipa") o.ipa = path.resolve(argv[++i]);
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
  vuihoc: { vi: "Tiếng Việt theo bậc", en: "Vietnamese by level", uuTien: 2 },   // đổi tên 13-12-2026 (trước: Vui học tiếng Việt)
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
      // Thẻ từ mới có hai dạng (12-2026):
      //  (1) { chu, nhan: { vi: giải nghĩa tiếng Việt, en: nghĩa } }                       → nghĩa = nhan.en
      //  (2) { chu, nhan: { vi: "miền Bắc", en: "North" }, en: "1 kilo" } (cv-b2-02, cv-b2-07) → nhan là NHÃN, nghĩa = en.
      //      Bản thử đọc nhan.en cho cả dạng này nên ghép sai "cân = North", "ký = South" (sửa 11-12-2026).
      //  (3) { chu, nhan: {vi, en: nghĩa}, en: "từ = nghĩa · từ = nghĩa …" } (Bậc 4)         → nghĩa = nhan.en, en là bảng từ của bài.
      const bang = typeof t.en === "string" && / = /.test(t.en);
      const nhanEn = t.nhan && typeof t.nhan === "object" ? gon(t.nhan.en) : "";
      const en = typeof t.en === "string" && !bang ? gon(t.en) : nhanEn;
      if (t.chu && en && !(en === gon(t.nhan && t.nhan.vi) && !t.en)) // Bậc 5: chỉ có tiếng Việt (en = vi) → bỏ qua
        ra.push(Object.assign({ tu: gon(t.chu), en: en, tep: tep(t.chu) }, chung));
      if (bang) t.en.split(/\s+·\s+/).forEach(cap => {
        const m = cap.match(/^\s*([^=]+?)\s*=\s*(.+?)\s*$/);
        if (m && khoa(m[1]) !== khoa(t.chu)) ra.push(Object.assign({ tu: gon(m[1]), en: gon(m[2]), tep: tep(m[1]) }, chung));
      });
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

/* ================= Soát: mục không phải từ, nghĩa nghi ghép sai =================
   Bản thử có "nước = coat", "cân = North". Cách soát (11-12-2026):
   1. Mục không phải một từ (dòng bảng chính tả, nhóm nhiều từ, dấu câu, âm đầu lẻ) → bỏ.
   2. Nghĩa nghi ngờ, máy tự tìm:
      - "khac-nguon": một nghĩa không có chữ nào chung với mọi nghĩa khác của cùng từ (ở nguồn khác hoặc câu khác);
      - "lech-thu-tu": trong cùng một bài, nghĩa của từ A trùng nghĩa của từ B đứng cạnh, mà ở nơi khác A lại có nghĩa khác
        (dấu hiệu đọc lệch cột, lệch chỉ số);
      - "manh-tu": nghĩa là một mảnh từ ("dragon-", "-fly").
      Mỗi mục nghi ngờ cần quyết định trong SOAT_TU (cả từ: đã soát, giữ mọi nghĩa) hoặc SOAT_NGHIA (một cặp từ|nghĩa:
      "giu" / "bo"). Chưa có quyết định thì BỎ và ghi vào docs/tu-dien-can-soat.md (thà thiếu còn hơn sai).
   Lỗi đọc nguồn thật sự (lệch trường) sửa ở hàm đọc nguồn, không vá ở đây: xem vuiHoc() (nhãn miền Bắc/Nam). */
const AM_DAU = new Set("b c ch d đ g gh gi h k kh l m n ng ngh nh p ph q qu r s t th tr v x".split(" "));
const ngoaiNgoac = s => String(s).replace(/\([^)]*\)/g, "");
function lyDoKhongPhaiTu(tu, en) {
  if (!/\p{L}/u.test(tu)) return "chỉ có dấu câu";
  if (/…|\.\.\./.test(tu)) return "dãy từ có dấu “…”, không phải một mục từ";
  if (/=/.test(tu)) return "dòng so sánh hai miền (“a = b”), không phải một mục từ";
  if (/[,;·]/.test(ngoaiNgoac(tu))) return "nhóm nhiều từ (có dấu phẩy hoặc dấu ·), không tách được thành từng cặp từ – nghĩa";
  if (AM_DAU.has(khoa(tu))) return "chữ cái, âm đầu trong bảng chính tả, không phải từ";
  // Dòng bảng thanh điệu (cv-b0-02: ma, mà, má, mả, mã, mạ): "nghĩa" là lời tả thanh, không phải nghĩa của từ
  // (bản thử ghép "má = sắc: the voice rises").
  if (en && /^\s*(level tone|ngang|huyền|sắc|hỏi|ngã|nặng)\s*:/i.test(en)) return "dòng bảng thanh điệu: “nghĩa” là lời tả thanh, không phải nghĩa của từ";
  return null;
}
// Nhóm "bố · mẹ" = "father · mother (South: ba · má)": tách thành từng cặp khi số phần của từ và của nghĩa bằng nhau
// (bỏ ghi chú trong ngoặc ở cuối nghĩa). Không bằng nhau thì không tách (lyDoKhongPhaiTu sẽ bỏ).
function tachNhom(x) {
  const tu = ngoaiNgoac(x.tu);
  const dau = /·/.test(tu) ? /\s*·\s*/ : /,/.test(tu) ? /\s*,\s*/ : null;
  if (!dau || /\(/.test(x.tu)) return null;
  const enGon = x.en.replace(/\s*\([^)]*\)\s*$/, "");
  if (/\(/.test(enGon)) return null;
  const a = x.tu.split(dau).map(gon).filter(Boolean), b = enGon.split(dau).map(gon).filter(Boolean);
  if (a.length < 2 || a.length !== b.length) return null;
  return a.map((t, i) => Object.assign({}, x, { tu: t, en: b[i], tep: null, tach: x.tu + " = " + x.en }));
}
// Đã soát tay, giữ mọi nghĩa: các nghĩa khác nhau nhưng đều đúng (nghĩa gần nhau, từ nhiều nghĩa, nghĩa ngữ pháp).
const SOAT_TU = {
  "không sao": "it's okay / no problem: cùng nghĩa",
  "lớp học": "classroom / class: từ hai nghĩa",
  "bánh mì": "bread, sandwich / baguette: cùng một món",
  "trời mưa": "rainy / it's raining: cùng nghĩa",
  "ô nhiễm": "pollution / polluted: cùng nghĩa, khác từ loại",
  "nghề nghiệp": "career / occupation: cùng nghĩa",
  "ngã tư": "intersection / crossroads: cùng nghĩa",
  "anh": "người đàn ông lớn tuổi hơn / ngôi “you” gọi người ấy: hai cách dùng của cùng từ",
  "chị": "như “anh”",
  "chào": "hello / greeting (lời chào): cùng nghĩa",
  "khoẻ": "well, healthy / strong: từ hai nghĩa",
  "không": "zero / no / not / without: từ nhiều nghĩa, đều có trong bài",
  "con": "loại từ chỉ con vật (hai cách ghi) / child (con cái): từ hai nghĩa, đều có trong bài",
  "chiếc": "loại từ: hai cách ghi của cùng nghĩa",
  "cái": "loại từ: hai cách ghi của cùng nghĩa",
  "đi": "go / tiểu từ cuối câu: từ hai nghĩa, đều có trong bài",
  "gia tài": "inheritance / all one's possessions: cùng nghĩa",
  "công": "công lao / effort: cùng nghĩa",
  "nghĩa": "love and duty (tình nghĩa) / the meaning or reason: từ hai nghĩa",
  "cô": "aunt, teacher / a young woman: từ nhiều nghĩa",
  "quê": "home town / hometown: cùng nghĩa",
  "rán": "to fry / fried: cùng nghĩa, khác từ loại",
  "bánh phở": "flat rice noodles / pho noodle sheet: cùng một thứ",
  "phố cổ": "old quarter / ancient town: cùng nghĩa",
  "mày": "you (informal): cùng nghĩa",
  "rình": "to lie in wait / to secretly watch: cùng nghĩa",
  "làm lụng": "to toil / to work hard: cùng nghĩa",
  "ơn": "a kindness / to be grateful for: hai cách dùng của cùng từ",
  "khôn": "wise / wisdom: cùng nghĩa, khác từ loại",
  "suy": "hai nghĩa đều ghi trong cùng bài thơ",
  "chân": "leg / foot: tiếng Việt dùng chung một từ",
  "cẳng": "legs: đúng; cùng câu với “chân”",
  "học": "learn / study: cùng nghĩa",
  "nắng": "sunshine / sunny: cùng nghĩa, khác từ loại",
  "nên": "becomes / succeed / success: đúng theo từng câu tục ngữ",
  "lành": "whole (lá lành) / good (điều lành): từ hai nghĩa",
  "điều": "thing / things: cùng nghĩa",
  "cô giáo": "teacher (female): đúng; trùng nghĩa với “giáo viên” vì là từ gần nghĩa",
  "học sinh": "student: đúng; gần nghĩa với “học viên”",
  "học viên": "student: đúng; gần nghĩa với “học sinh”",
  "rẻ": "cheap: đúng; cùng bài với “giá rẻ”",
  "giá rẻ": "cheap: đúng; cùng bài với “rẻ”",
  "khỏe": "như “khoẻ”",
  "bố": "father / Dad: cùng nghĩa", "mẹ": "mother / Mum: cùng nghĩa",
  "ba": "three (số) / Dad (miền Nam): hai từ đồng âm, đều đúng",
  "có": "have / trả lời “có” (yes): từ hai nghĩa, đều có trong bài"
};
// Quyết định cho từng cặp từ|nghĩa (chữ thường, NFC).
const SOAT_NGHIA = {
  "nước|coat": ["bo", "Kho báu, câu “Tốt gỗ hơn tốt nước sơn”: “coat” là nghĩa của cả cụm “nước sơn” (lớp sơn), không phải của “nước” đứng riêng (water). Nguồn ghi đúng thứ tự, không lệch cột; đứng riêng trong từ điển thì sai."],
  "chuồn|dragon-": ["bo", "Kho báu, câu “Chuồn chuồn bay thấp thì mưa…”: nghĩa ghi theo từng tiếng của “chuồn chuồn” (dragonfly), là mảnh từ, không phải nghĩa của “chuồn”."],
  "chuồn|-fly": ["bo", "Như trên: mảnh từ của “dragonfly”."],
  "này|near": ["bo", "Chương trình CVCEC cv-b1-02, nhóm “này · kia · đó” = “near · far · the one just mentioned”: là nhãn gần/xa của từ chỉ định; tách riêng thì “này = near” dễ hiểu thành “gần”. Nghĩa “this” (Kho báu) vẫn giữ."],
  "kia|far": ["bo", "Như trên: “kia = far” dễ hiểu thành “xa”."],
  "đó|the one just mentioned": ["bo", "Như trên: nhãn của từ chỉ định trong nhóm, chưa phải nghĩa đứng riêng; cần CVCEC soạn nghĩa ngắn."]
};

function toksEn(s) {
  const BO = new Set("a an the to of in on at for and or with your you one some be is it this that here".split(" "));
  return new Set(String(s).toLowerCase().replace(/\([^)]*\)/g, " ").replace(/[^a-z ]/g, " ").split(/\s+/)
    .filter(w => w && !BO.has(w)).map(w => w.replace(/(ies|es|s|ing|ed|er|ly)$/, "")));
}
function soatNghiNgo(ds) {
  const daBo = d => { const q = SOAT_NGHIA[khoa(d.tu) + "|" + khoaEn(d.en)]; return !!q && q[0] === "bo"; };
  const theoTu = new Map(), theoBai = new Map(), nghi = [];
  ds.forEach(d => {
    if (daBo(d)) return;
    const k = khoa(d.tu);
    if (!theoTu.has(k)) theoTu.set(k, []);
    theoTu.get(k).push(d);
    if (!theoBai.has(d.url)) theoBai.set(d.url, []);
    theoBai.get(d.url).push(d);
  });
  const keEn = s => khoaEn(s).replace(/\([^)]*\)/g, "").replace(/^(to|a|an|the) /, "").trim();
  const danhDau = (d, loai, ghiChu) => { if (!d.nghi) { d.nghi = { loai: loai, ghiChu: ghiChu }; nghi.push(d); } };
  // Cặp đã quyết định bỏ: bỏ trước, không đem ra so với các nghĩa khác.
  ds.forEach(d => { if (daBo(d)) danhDau(d, "da-soat", "đã soát"); });
  ds = ds.filter(d => !daBo(d));
  ds.forEach(d => {
    const k = khoa(d.tu), cung = theoTu.get(k);
    if (/^-|-$/.test(d.en.trim())) danhDau(d, "manh-tu", "nghĩa là một mảnh từ");
    // khác nguồn: không chung chữ nào với mọi nghĩa khác của cùng từ
    const khac = cung.filter(x => khoaEn(x.en) !== khoaEn(d.en));
    if (khac.length) {
      const t = toksEn(d.en);
      if (![...t].some(w => khac.some(x => toksEn(x.en).has(w))))
        danhDau(d, "khac-nguon", "khác mọi nghĩa khác: " + [...new Set(khac.map(x => x.en))].join("; "));
    }
    // lệch thứ tự: nghĩa trùng nghĩa của từ khác trong cùng bài, mà nơi khác từ này có nghĩa khác
    const noiKhac = cung.filter(x => x !== d).map(x => keEn(x.en));
    if (noiKhac.length && noiKhac.indexOf(keEn(d.en)) < 0) {
      const ben = theoBai.get(d.url).find(o => khoa(o.tu) !== k &&
        (theoTu.get(khoa(o.tu)) || []).some(x => keEn(x.en) === keEn(d.en)));
      if (ben) danhDau(d, "lech-thu-tu", "trùng nghĩa của “" + ben.tu + "” cùng bài");
    }
  });
  const bo = [], giu = [];
  nghi.forEach(d => {
    const kTu = khoa(d.tu), kNghia = kTu + "|" + khoaEn(d.en);
    const qd = SOAT_NGHIA[kNghia] || (SOAT_TU[kTu] ? ["giu", SOAT_TU[kTu]] : null);
    if (qd && qd[0] === "giu") { giu.push({ d: d, lyDo: qd[1] }); return; }
    d.bo = true;
    bo.push({ d: d, lyDo: qd ? qd[1] : "Chưa soát (máy tìm thấy, chưa có quyết định trong SOAT_TU / SOAT_NGHIA): " + d.nghi.ghiChu });
  });
  return { bo: bo, giu: giu };
}

/* ---------- Loại nghĩa (CVCEC 11-12-2026) ----------
   0 = nghĩa ngắn (hiện trên thẻ); 1 = câu giải thích dài (để trong phần mở rộng của thẻ, giữ nguyên chữ của bài);
   2 = nghĩa trong câu ca dao (Kho báu: nghĩa dịch sát từng tiếng; ghi "nghĩa trong câu ca dao" / "as used in this folk verse"). */
// Câu giải thích: phần chính (bỏ ngoặc, bỏ to/a/an/the ở đầu) quá 4 chữ, hoặc có dấu ":" / nhiều câu, hoặc dài quá 40 ký tự.
// Ví dụ "a man a little older than you" (anh) là câu giải thích; "you (to a man a little older)" là nghĩa ngắn.
function laGiaiThich(en) {
  const chinh = ngoaiNgoac(en).replace(/^\s*(to|a|an|the)\s+/i, "").trim();
  return chinh.split(/\s+/).length > 4 || en.length > 40 || /:/.test(en) || /[.!?]\s/.test(en);
}
function loaiNghia(n) { return n.nghiaTheoCau ? 2 : laGiaiThich(n.en) ? 1 : 0; }

/* ================= Hình minh hoạ ================= */
// tools/tu-dien-hinh.tsv: dòng "tu<TAB>tep<TAB>nguon" (bỏ dòng # và dòng tiêu đề). Chỉ gắn khi tệp có thật trong tu-dien/hinh/.
function docHinh() {
  const tep = path.join(CONG, "tools/tu-dien-hinh.tsv"), ra = new Map(), thieu = [];
  if (!fs.existsSync(tep)) return { ra: ra, thieu: thieu };
  fs.readFileSync(tep, "utf8").split(/\r?\n/).forEach(dong => {
    if (!dong.trim() || /^#/.test(dong) || /^tu\t/.test(dong)) return;
    const [tu, ten] = dong.split("\t");
    if (!tu || !ten || !/^[a-z0-9-]+\.(webp|jpg)$/.test(ten)) return;
    if (!fs.existsSync(path.join(CONG, "tu-dien/hinh", ten))) { thieu.push(ten); return; }
    ra.set(khoa(tu), ten);
  });
  return { ra: ra, thieu: thieu };
}

/* ================= Gộp ================= */
function napIpa(o) {
  // --ipa <tệp>: dùng bản tools/ipa.js khác (ví dụ nhánh venhaem chưa gộp), mặc định lấy từ kho venhaem theo --ref
  const ma = o.ipa ? fs.readFileSync(o.ipa, "utf8") : taoKho(path.join(o.goc, "venhaem"), o.ref).doc("tools/ipa.js");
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
// không có thì lấy câu của bài khác (Luyện nói, Tiếng Việt theo bậc, Ẩm thực Việt) – ví dụ ghi kèm bài của câu đó.
const BO_CAU = /^(hôm nay (tôi|mình) học|mình làm được|đúng rồi|thử lại)/i;
// Câu có chữ ấy nhưng dùng nghĩa khác, hoặc không hợp với trẻ em: không lấy làm ví dụ cho từ này (CVCEC duyệt 27-12-2026).
const KHONG_LAY_CAU = {
  "cà": /cà (phê|chua|rốt|kheo|ri|vạt|ra)/iu,
  "năm": /thứ năm|^năm |(ngón|năm) (tay|con|người|cái|bạn)/iu,
  "thư": /thư (viện|ký|giãn|pháp)/iu,
  "vần": /đánh vần/iu,
  "chớ": /bắt đàn bà/iu
};
function diemCau(c, tu) {
  const kl = KHONG_LAY_CAU[khoa(tu)];
  if (kl && c.vi && kl.test(c.vi)) return null;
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
  const HINH = docHinh();
  const tho = gomTho(o), thieu = tho.thieu;
  const boQua = { khongIpa: [], khongPhaiTu: [] };
  // 1. mục không phải từ (nhóm tách được thì tách; "Không." → "không")
  let ds = [];
  tho.ds.forEach(x => {
    if (/[.!?]$/.test(x.tu) && /\p{L}/u.test(x.tu)) {
      const t = x.tu.replace(/[.!?]+$/, "");
      x = Object.assign({}, x, { tu: t === t.charAt(0) + t.slice(1).toLowerCase() ? t.toLowerCase() : t });
    }
    const tach = tachNhom(x);
    if (tach) ds.push(...tach); else ds.push(x);
  });
  ds = ds.filter(x => {
    const ly = lyDoKhongPhaiTu(x.tu, x.en);
    if (ly) { boQua.khongPhaiTu.push({ d: x, lyDo: ly }); return false; }
    return true;
  });
  // 2. nghĩa nghi ghép sai
  const soat = soatNghiNgo(ds);
  ds = ds.filter(x => !x.bo);
  const bang = new Map();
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
    nguon.sort((a, b) => a.uuTien - b.uuTien);
    const chinh = nguon.find(n => !n.trich) || nguon[0];
    const hien = chinh.trich ? nfc(chinh.tu) : dauMoi(chinh.tu);
    if (IPA.khongDoc(hien).length) { boQua.khongIpa.push(hien); continue; }
    // Nghĩa: giữ mọi nghĩa khác nhau. Thứ tự: nghĩa ngắn → câu giải thích → nghĩa trong câu ca dao;
    // cùng loại thì theo thứ tự ưu tiên của nguồn. Nghĩa trùng chữ với nghĩa thông thường thì coi là nghĩa thông thường.
    const nghia = [], viTri = new Map();
    nguon.forEach(n => {
      const ke = khoaEn(n.en), l = loaiNghia(n);
      if (!viTri.has(ke)) { viTri.set(ke, nghia.length); nghia.push({ en: n.en, l: l }); }
      else { const c = nghia[viTri.get(ke)]; if (l < c.l) c.l = l; }
    });
    nghia.sort((a, b) => a.l - b.l); // sort ổn định: giữ thứ tự nguồn trong cùng loại
    nghia.forEach((x, i) => viTri.set(khoaEn(x.en), i));
    // Nguồn: mỗi bài – mỗi nghĩa một lần
    const nn = [], daBai = new Set();
    nguon.forEach(n => {
      const kb = n.url + "|" + khoaEn(n.en);
      if (daBai.has(kb)) return;
      daBai.add(kb);
      nn.push({ goc: n.goc, bai: n.bai, url: n.url, n: viTri.get(khoaEn(n.en)), cau: !!n.nghiaTheoCau });
    });
    const vd = chonViDu(hien, nguon, khoCau);
    const tep = (nguon.find(n => n.tep) || {}).tep || null;
    const tieng = khoa(hien).split(" ");
    const chuDe = (tieng.length === 1 && CHU_DE_TU[tieng[0]]) || chinh.chuDe;
    const m = { id: idCua(hien), tu: hien, nghia: nghia, chuDe: chuDe, ipa: IPA.ipa(hien), thanh: IPA.thanh(hien).map(t => IPA.THU_TU_THANH.indexOf(t)).join(""), nguon: nn };
    if (vd) m.vd = { vi: vd.vi, en: vd.en || "", goc: vd.goc, bai: vd.bai, url: vd.url };
    if (tep) m.tep = tep;
    if (HINH.ra.has(k)) m.hinh = HINH.ra.get(k);
    tu.push(m);
  }
  // id không trùng
  const daId = new Map();
  tu.forEach(m => { const n = daId.get(m.id) || 0; daId.set(m.id, n + 1); if (n) m.id += "-" + (n + 1); });
  tu.sort((a, b) => boDau(a.tu).localeCompare(boDau(b.tu)) || a.tu.localeCompare(b.tu));
  return { tu: tu, tho: tho.ds, thieu: thieu, boQua: boQua, soat: soat, hinhThieu: HINH.thieu };
}

/* ---------- Ghi tệp ----------
   Dạng gọn (giữ chung/tu-dien.js nhỏ): bảng bài dùng chung, mỗi từ trỏ tới bài bằng số thứ tự.
   window.CONG_TU_DIEN = { soTu, chuDe:[{id,vi,en}], goc:{id:{vi,en}}, bai:[[goc, vi, en, url]],
     tu:[{ i: id, t: từ, n: [nghĩa], l?: "loại từng nghĩa" (0/1/2, bỏ khi toàn 0), c: chủ đề, p: IPA rút gọn,
           q: mã thanh từng tiếng (0 ngang, 1 huyền, 2 sắc, 3 hỏi, 4 ngã, 5 nặng),
           s: [[số bài, số nghĩa]] (nguồn), v?: [câu Việt, câu Anh, số bài] (ví dụ), a?: tệp giọng, h?: tệp hình trong tu-dien/hinh/ }] }
   tu-dien/tim.js (TuDienTim.moRong) đổi về dạng đầy đủ khi trang mở. */
function ghiDuLieu(kq) {
  const bai = [], soBai = new Map();
  const layBai = (goc, b, url) => {
    const k = goc + "|" + url + "|" + b.vi;
    if (!soBai.has(k)) { soBai.set(k, bai.length); bai.push([goc, b.vi, b.en && b.en !== b.vi ? b.en : "", url]); }
    return soBai.get(k);
  };
  const cdCo = new Set(kq.tu.map(m => m.chuDe));
  const theoGoc = {};
  const tu = kq.tu.map(m => {
    m.nguon.forEach(n => { theoGoc[n.goc] = (theoGoc[n.goc] || 0) + 1; });
    const o = { i: m.id, t: m.tu, n: m.nghia.map(x => x.en) };
    const l = m.nghia.map(x => x.l).join("");
    if (/[12]/.test(l)) o.l = l;
    o.c = m.chuDe; o.p = m.ipa; o.q = m.thanh;
    o.s = m.nguon.map(n => [layBai(n.goc, n.bai, n.url), n.n]);
    if (m.vd) o.v = [m.vd.vi, m.vd.en, layBai(m.vd.goc, m.vd.bai, m.vd.url)];
    if (m.tep) o.a = m.tep;
    if (m.hinh) o.h = m.hinh;
    return o;
  });
  const DL = {
    soTu: tu.length,
    chuDe: CHU_DE.filter(c => cdCo.has(c.id)),
    goc: Object.fromEntries(Object.keys(GOC).map(k => [k, { vi: GOC[k].vi, en: GOC[k].en }])),
    bai: bai,
    tu: tu
  };
  const dau = "/*! Sinh tự động bằng node tools/tao-tu-dien.js – KHÔNG sửa tay. Sửa từ, nghĩa ở kho góc rồi chạy lại.\n" +
    " * Từ điển Việt – Anh (bản đầy đủ, CVCEC duyệt 11-12-2026): chỉ gom từ đã có trong bài của trường, kèm nghĩa tiếng Anh đã có.\n" +
    " * Dạng gọn: xem ghiDuLieu() trong tools/tao-tu-dien.js; tu-dien/tim.js (TuDienTim.moRong) đổi về dạng đầy đủ. */\n";
  const json = JSON.stringify(DL).replace(/,\{"i":/g, ",\n{\"i\":").replace(/"tu":\[\{"i":/, "\"tu\":[\n{\"i\":")
    .replace(/\],\[/g, function (x, vt, s) { return s.lastIndexOf('"bai":[', vt) > s.lastIndexOf('"tu":[', vt) ? "],\n[" : x; });
  fs.writeFileSync(path.join(CONG, "chung/tu-dien.js"), dau + "window.CONG_TU_DIEN = " + json + ";\n");
  return { theoGoc: theoGoc };
}

const esc = s => String(s || "").replace(/\|/g, "\\|").replace(/\n/g, " ");
const TEP_NGUON = { luyennoi: "cong-truong-tieng-viet · luyen-noi/noi-dung.txt (TỪ:)", vuihoc: "vuihoctiengviet · chuong-trinh/*/data.js (tuMoi, lượt chơi \"từ = nghĩa\")",
  venhaem: "venhaem · vao-bep/index.html (MON_AN.words)", vietnam: "khampha-vietnam · js/stops.js (words)", hatca: "hatca · data/bai-hat.js (tuKho, bài đã mở)",
  cotich: "truyencotich · truyen-*.js (words)", cuocsong: "baihoccuocsong · data/lensau, data/lentam (tuKho)", khobau: "khobautiengviet · data.js (words: nghĩa từng tiếng)" };

function ghiBang(kq, tk) {
  const tenCd = Object.fromEntries(CHU_DE.map(c => [c.id, c.vi]));
  const L = [];
  L.push("# Từ điển Việt – Anh: số liệu và bảng từ", "");
  L.push("Sinh tự động bằng `node tools/tao-tu-dien.js` – không sửa tay. Trang: https://vietclass.cvcec.org/tu-dien/ (link ở chân trang cổng và chương “Bắt đầu” của Sổ tay).", "");
  L.push("- CVCEC duyệt bản thử 100 từ ngày 11-12-2026 và cho đưa bản đầy đủ lên trang thật.");
  L.push("- Chỉ gom từ **đã có trong bài** của trường, kèm nghĩa tiếng Anh **đã có trong bài**. Không chép từ điển ngoài, không tự dịch, không viết lại nghĩa.");
  L.push("- Từ có nhiều nghĩa: giữ mọi nghĩa, mỗi nghĩa ghi bài nguồn. Thứ tự: nghĩa ngắn → câu giải thích (để trong phần mở rộng của thẻ) → nghĩa trong câu ca dao (Kho báu, ghi rõ “nghĩa trong câu ca dao” / “as used in this folk verse”).");
  L.push("- Mục nghi ghép sai đã bỏ ra: docs/tu-dien-can-soat.md.");
  L.push("- Chủ đề do máy gán theo nguồn; IPA rút gọn (không ghi thanh; tên thanh hiện cạnh) sinh bằng tools/ipa.js của venhaem; chữ NFC, dấu kiểu mới (văn bản trích giữ nguyên chữ).", "");
  L.push("## Số liệu", "");
  L.push("| | Số |", "|---|---|");
  L.push("| **Từ trong từ điển** (sau khi gộp trùng) | **" + kq.tu.length + "** |");
  L.push("| Cặp từ – nghĩa đọc được từ các kho (trước khi gộp) | " + kq.tho.length + " |");
  L.push("| Bỏ: không phải một mục từ (dòng bảng chính tả, nhóm nhiều từ…) | " + kq.boQua.khongPhaiTu.length + " |");
  L.push("| Bỏ: nghĩa nghi ghép sai (docs/tu-dien-can-soat.md) | " + kq.soat.bo.length + " |");
  L.push("| Bỏ: không chuyển được IPA (tên riêng, chữ cái lẻ…) | " + kq.boQua.khongIpa.length + " |");
  L.push("| Từ có câu giải thích dài thay cho nghĩa ngắn (chỉ hiện khi mở thẻ) | " + kq.tu.filter(m => !m.nghia.some(x => x.l === 0) && m.nghia.some(x => x.l === 1)).length + " |");
  L.push("| Từ chỉ có nghĩa trong câu ca dao | " + kq.tu.filter(m => m.nghia.every(x => x.l === 2)).length + " |");
  L.push("| Từ có tệp giọng của trường | " + kq.tu.filter(m => m.tep).length + " |");
  L.push("| Từ có hình minh hoạ (tools/tu-dien-hinh.tsv; đợt 2: docs/tu-dien-hinh-dot-2.md) | " + kq.tu.filter(m => m.hinh).length + " |", "");
  L.push("Theo nguồn (một từ có thể có nhiều nguồn):", "", "| Góc | Kho, tệp | Số từ |", "|---|---|---|");
  Object.keys(GOC).forEach(g => L.push("| " + GOC[g].vi + " | " + TEP_NGUON[g] + " | " + (tk.theoGoc[g] || 0) + " |"));
  L.push("", "Không có cặp từ – nghĩa tiếng Anh: Tiếng Việt cơ bản (truong-tieng-viet), Ngữ pháp tiếng Việt (nguphap: chỉ có giải thích tiếng Anh cho thẻ Khám phá), Chương trình CVCEC Bậc 5 (tuMoi chỉ có tiếng Việt).");
  if (kq.thieu.length) L.push("", "Không đọc được kho: " + kq.thieu.join(", ") + ".");
  L.push("", "## Bảng từ (" + kq.tu.length + " từ)", "");
  L.push("Nghĩa *nghiêng* = câu giải thích; (ca dao) = nghĩa trong câu ca dao. 🔊 = có tệp giọng của trường.", "");
  CHU_DE.forEach(c => {
    const ds = kq.tu.filter(m => m.chuDe === c.id);
    if (!ds.length) return;
    L.push("### " + tenCd[c.id] + " (" + ds.length + ")", "", "| Từ | Nghĩa | Góc |", "|---|---|---|");
    ds.forEach(m => {
      const ng = m.nghia.map(x => x.l === 1 ? "*" + esc(x.en) + "*" : x.l === 2 ? esc(x.en) + " (ca dao)" : esc(x.en)).join("; ");
      const goc = [...new Set(m.nguon.map(n => GOC[n.goc].vi))].join(", ");
      L.push("| " + esc(m.tu) + (m.tep ? " 🔊" : "") + " | " + ng + " | " + goc + " |");
    });
    L.push("");
  });
  fs.writeFileSync(path.join(CONG, "docs/tu-dien-bang-tu-mau.md"), L.join("\n"));
}

function ghiCanSoat(kq) {
  const L = [];
  const dong = (d, lyDo) => "| " + esc(d.tu) + " | " + esc(d.en) + " | [" + GOC[d.goc].vi + " · " + esc(d.bai.vi) + "](" + d.url + ") | " + esc(lyDo) + " |";
  L.push("# Từ điển Việt – Anh: mục cần CVCEC soát", "");
  L.push("Sinh tự động bằng `node tools/tao-tu-dien.js` – không sửa tay. Các mục dưới đây **không có** trên trang /tu-dien/ (thà thiếu còn hơn sai).");
  L.push("Muốn đưa lại một mục: sửa từ, nghĩa ở kho góc (nếu nguồn sai) hoặc ghi quyết định “giu” trong `SOAT_NGHIA` / `SOAT_TU` của tools/tao-tu-dien.js, rồi chạy lại script.", "");
  L.push("## Cách soát (11-12-2026)", "");
  L.push("1. **Lỗi đọc nguồn đã sửa trong script** (không sửa tay dữ liệu): ở Tiếng Việt theo bậc (Chương trình CVCEC), thẻ từ mới của cv-b2-02 và cv-b2-07 có `nhan` là nhãn miền (“North”, “South”) và nghĩa nằm ở trường `en`. Bản thử đọc nhầm `nhan.en` nên ghép “cân = North”, “ký = South”, “bố, mẹ = North”, “ba, má = South”. Nay đọc đúng: cân, ký = “1 kilo”. Thẻ Bậc 4 có `en` là bảng từ “từ = nghĩa · …” của bài: nay gom thêm các cặp này.");
  L.push("2. **Kho báu**: đã so từng câu, thứ tự tiếng trong `words` khớp thứ tự chữ trong câu ở cả 40 câu (không lệch cột, lệch chỉ số). “nước = coat” là nghĩa của cụm “nước sơn” chứ không phải lỗi lệch.");
  L.push("3. **Máy tìm nghĩa nghi ngờ** rồi soát tay: nghĩa không có chữ nào chung với các nghĩa khác của cùng từ ở nguồn khác (“khác nguồn”), nghĩa trùng nghĩa của từ đứng cạnh trong cùng bài mà nơi khác từ đó có nghĩa khác (“lệch thứ tự”), nghĩa là mảnh từ. " +
    kq.soat.giu.length + " cặp đã soát và giữ (nghĩa gần nhau hoặc từ nhiều nghĩa, ghi lý do trong `SOAT_TU`), " + kq.soat.bo.length + " cặp bỏ (bảng 1).");
  L.push("4. **Mục không phải một từ** (dòng bảng chính tả, nhóm nhiều từ có dấu phẩy, dấu câu): bỏ (bảng 2).", "");
  L.push("## 1. Nghĩa nghi ghép sai – đã bỏ (" + kq.soat.bo.length + ")", "", "| Từ | Nghĩa trong nguồn | Bài nguồn | Lý do |", "|---|---|---|---|");
  kq.soat.bo.forEach(x => L.push(dong(x.d, x.lyDo)));
  L.push("", "## 2. Không phải một mục từ – đã bỏ (" + kq.boQua.khongPhaiTu.length + ")", "", "| Mục | Nghĩa trong nguồn | Bài nguồn | Lý do |", "|---|---|---|---|");
  kq.boQua.khongPhaiTu.forEach(x => L.push(dong(x.d, x.lyDo)));
  L.push("", "## 3. Không chuyển được IPA – đã bỏ (" + kq.boQua.khongIpa.length + ")", "", kq.boQua.khongIpa.join(", ") + ".", "");
  L.push("## 4. Đã soát, giữ (" + new Set(kq.soat.giu.map(x => x.d.tu + "|" + x.d.en + "|" + x.d.goc)).size + " cặp)", "", "| Từ | Nghĩa | Góc | Máy báo | Lý do giữ |", "|---|---|---|---|---|");
  const daGiu = new Set();
  kq.soat.giu.forEach(x => { const k = x.d.tu + "|" + x.d.en + "|" + x.d.goc; if (daGiu.has(k)) return; daGiu.add(k); L.push("| " + esc(x.d.tu) + " | " + esc(x.d.en) + " | " + GOC[x.d.goc].vi + " | " + esc(x.d.nghi.loai) + " | " + esc(x.lyDo) + " |"); });
  L.push("");
  fs.writeFileSync(path.join(CONG, "docs/tu-dien-can-soat.md"), L.join("\n"));
}

if (require.main === module) {
  const o = thamSo(process.argv.slice(2));
  const kq = gop(o);
  const tk = ghiDuLieu(kq);
  ghiBang(kq, tk);
  ghiCanSoat(kq);
  const kb = fs.statSync(path.join(CONG, "chung/tu-dien.js")).size;
  console.log("Đã ghi chung/tu-dien.js (" + kq.tu.length + " từ, " + Math.round(kb / 1024) + " KB), docs/tu-dien-bang-tu-mau.md, docs/tu-dien-can-soat.md. " +
    kq.tho.length + " cặp trước khi gộp. Bỏ: " + kq.soat.bo.length + " nghi ghép sai, " + kq.boQua.khongPhaiTu.length + " không phải từ, " +
    kq.boQua.khongIpa.length + " không có IPA. Có hình: " + kq.tu.filter(m => m.hinh).length + " từ." +
    (kq.hinhThieu.length ? " Bảng hình trỏ tới tệp chưa có (bỏ qua): " + kq.hinhThieu.join(", ") + "." : "") + (kq.thieu.length ? " Thiếu kho: " + kq.thieu.join(", ") : ""));
}

module.exports = { gop, gomTho, thamSo, soatNghiNgo, lyDoKhongPhaiTu, tachNhom, laGiaiThich, SOAT_NGHIA, dauMoi, boDau, khoa, idCua, CHU_DE, GOC };
