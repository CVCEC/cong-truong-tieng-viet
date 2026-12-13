// Kiểm thử Từ điển Việt – Anh (bản đầy đủ, CVCEC duyệt 11-12-2026): chung/tu-dien.js (sinh bằng node tools/tao-tu-dien.js) và tu-dien/tim.js.
// Chạy: node --test tests/*.test.js
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../chung/tu-dien.js"), "utf8"), ctx);
const TIM = require("../tu-dien/tim.js");
const GON = ctx.window.CONG_TU_DIEN;
const TD = TIM.moRong(GON);
const moi = m => TIM.moiNghia(m);
const nfc = s => s === s.normalize("NFC");

test("dữ liệu đầy đủ (không còn bản thử), có đủ trường", () => {
  assert.ok(TD && Array.isArray(TD.tu));
  assert.equal(GON.banThu, undefined, "không còn cờ bản thử");
  assert.equal(TD.soTu, TD.tu.length);
  assert.ok(TD.tu.length >= 1300, "đủ mọi từ gom được (khoảng 1400), không dừng ở 100: " + TD.tu.length);
  const cd = new Set(TD.chuDe.map(c => c.id));
  for (const m of TD.tu) {
    assert.match(m.id, /^[a-z0-9-]{1,60}$/, m.id);
    assert.ok(m.tu && moi(m).length > 0, m.id + " thiếu từ hoặc nghĩa");
    assert.ok(moi(m).every(e => typeof e === "string" && e.trim()), m.id + " nghĩa rỗng");
    assert.ok(cd.has(m.chuDe), m.id + " chủ đề lạ " + m.chuDe);
    assert.match(m.ipa, /^\/.+\/$/, m.id + " IPA");
    assert.ok(m.nguon.length > 0, m.id + " thiếu nguồn");
    if (m.vd) assert.ok(m.vd.vi && m.vd.url, m.id + " ví dụ thiếu câu hoặc link");
    if (m.tep) assert.match(m.tep, /^(https:\/\/[a-z0-9-]+\.cvcec\.org)?\/[^\s]+\.mp3$/, m.id + " tệp giọng (của trường, trên cvcec.org)");
  }
  for (const c of TD.chuDe) assert.ok(c.vi && c.en, c.id);
});

test("mọi chữ là NFC, dấu kiểu mới ở từ (trừ văn bản trích)", () => {
  for (const m of TD.tu) {
    assert.ok(nfc(m.tu), m.id);
    moi(m).forEach(e => assert.ok(nfc(e), m.id));
    if (m.vd) assert.ok(nfc(m.vd.vi), m.id + " ví dụ");
    assert.ok(nfc(m.ipa), m.id + " IPA");
    if (!m.nguon.every(n => n.goc === "khobau" || n.goc === "hatca" || n.goc === "cuocsong"))
      assert.doesNotMatch(m.tu, /(^|[^q])[ùúủũụ]y(?![\p{L}])|[òóỏõọ]a(?![\p{L}])|[òóỏõọ]e(?![\p{L}])/iu, m.id + " dấu kiểu cũ");
  }
});

// IPA rút gọn (CVCEC 13-12-2026, thay kiểu Wiktionary 12-12-2026): IPA của Từ điển sinh bằng tools/ipa.js của venhaem;
// chỉ dùng ký tự IPA cơ bản (không ʔ, không dấu phụ ̚ ̟ ͡ ˀ, không chữ chỉ thanh) và giống Bảng âm (luyen-noi/bang-am.js)
// ở mọi tiếng Bảng âm ghép được. Thanh ghi bằng tên (trường q → m.thanh). Quy ước: README, "Quy ước IPA".
const CAM = /[ʔ\u031A\u031F\u0361ˀ˥˦˧˨˩]/u;
test("IPA: chỉ ký tự IPA cơ bản, không còn ʔ ̚ ̟ ͡ ˀ ˥˦˧˨˩", () => {
  const am = /^[acefhijklmnoprstuvwxzɓɗɛɔəɨɣŋɲʈʂʰː]+$/u;
  for (const m of TD.tu) {
    assert.doesNotMatch(m.ipa, CAM, m.id + " " + m.ipa);
    assert.doesNotMatch(m.ipa, /[g:'0-9ε\u0261]/u, m.id + " " + m.ipa);
    m.ipa.slice(1, -1).split(" ").forEach(a => assert.match(a, am, m.id + " " + m.ipa));
  }
});

test("mỗi tiếng có một thanh (trường q), tên thanh VI/EN", () => {
  for (const m of TD.tu) {
    assert.equal(m.thanh.length, m.ipa.slice(1, -1).split(" ").length, m.id + " số thanh = số tiếng");
    assert.ok(TIM.tenThanh(m.thanh, "vi") && TIM.tenThanh(m.thanh, "en"), m.id);
  }
  assert.equal(TIM.tenThanh(["huyen", "ngang"], "vi"), "huyền · ngang");
  assert.equal(TIM.tenThanh(["huyen", "ngang"], "en"), "falling · level");
  assert.equal(TIM.tenThanh(["nang"], "en"), "heavy (low, cut off)");
  const B = require("../luyen-noi/bang-am.js");
  B.THANH.forEach(t => { assert.equal(TIM.TEN_THANH.vi[t.ma], t.ten); assert.equal(TIM.TEN_THANH.en[t.ma], t.tenEn); });
});

test("IPA của Từ điển giống Bảng âm ở mọi tiếng Bảng âm ghép được", () => {
  const B = require("../luyen-noi/bang-am.js");
  const khac = [];
  let so = 0;
  for (const m of TD.tu) {
    const chu = m.tu.normalize("NFC").toLowerCase().split(/[\s,.;:!?()“”"…\-]+/).filter(Boolean);
    const ipa = m.ipa.slice(1, -1).split(" ");
    if (chu.length !== ipa.length) continue;
    chu.forEach((w, i) => {
      const t = B.tachTieng(w); if (!t) return;
      so++;
      const ref = B.ipaTieng(t.dau, t.van, t.cuoi, t.thanh, "hanoi").replace(/^\/|\/$/g, "");
      if (ipa[i] !== ref) khac.push(w + " " + ipa[i] + " ≠ " + ref);
      if (m.thanh[i] !== t.thanh) khac.push(w + " thanh " + m.thanh[i] + " ≠ " + t.thanh);
    });
  }
  assert.deepEqual(khac, []);
  assert.ok(so > 1500, "chỉ đối chiếu " + so);
});

test("IPA bộ mẫu CVCEC 13-12-2026 (từ có trong Từ điển)", () => {
  const MAU = { "bàn tay": ["/ɓaːn taj/", "huyền · ngang"], "học": ["/hɔk/", "nặng"], "trường": ["/ʈɨəŋ/", "huyền"],
    "nước": ["/nɨək/", "sắc"], "phở": ["/fəː/", "hỏi"], "khoẻ": ["/xwɛ/", "hỏi"], "nhà": ["/ɲaː/", "huyền"],
    "xanh": ["/saɲ/", "ngang"], "cách": ["/kac/", "sắc"], "ông": ["/oŋ/", "ngang"], "việt nam": ["/viət naːm/", "nặng · ngang"],
    "rượu": ["/rɨəw/", "nặng"], "gì": ["/zi/", "huyền"], "quả": ["/kwaː/", "hỏi"], "thích": ["/tʰic/", "sắc"],
    "ăn": ["/an/", "ngang"], "đẹp": ["/ɗɛp/", "nặng"], "chị": ["/ci/", "nặng"], "uống": ["/uəŋ/", "sắc"],
    "bánh mì": ["/ɓaɲ mi/", "sắc · huyền"], "ma": ["/maː/", "ngang"], "mã": ["/maː/", "ngã"] };
  let co = 0;
  for (const w in MAU) {
    const m = TD.tu.find(x => TIM.chuan(x.tu) === TIM.chuan(w));
    if (!m) continue;
    co++;
    assert.equal(m.ipa, MAU[w][0], w);
    assert.equal(TIM.tenThanh(m.thanh, "vi"), MAU[w][1], w);
  }
  assert.ok(co >= 10, "chỉ thấy " + co + " từ mẫu trong Từ điển");
});

test("không trùng id, không trùng từ", () => {
  const id = new Set(), tu = new Set();
  for (const m of TD.tu) {
    assert.ok(!id.has(m.id), "trùng id " + m.id); id.add(m.id);
    const k = TIM.chuan(m.tu);
    assert.ok(!tu.has(k), "trùng từ " + m.tu); tu.add(k);
  }
});

test("link nguồn ở *.cvcec.org, không có IPA dưới từ (chỉ trong trường ipa)", () => {
  for (const m of TD.tu) for (const n of m.nguon) {
    assert.match(n.url, /^https:\/\/[a-z0-9-]+\.cvcec\.org\//, m.id + " " + n.url);
    assert.ok(TD.goc[n.goc], m.id + " góc lạ " + n.goc);
    assert.ok(n.bai && n.bai.vi && n.bai.en, m.id + " thiếu tên bài");
  }
});

test("link nguồn và nghĩa có thật trong dữ liệu góc học (cần các kho bên cạnh)", (t) => {
  const tao = require("../tools/tao-tu-dien.js");
  const goc = [path.resolve(__dirname, "../.."), "/home/user"].find(g => fs.existsSync(path.join(g, "vuihoctiengviet")));
  if (!goc) return t.skip("không có các kho góc học bên cạnh");
  let tho;
  try { tho = tao.gomTho({ goc: goc, ref: "origin/main" }); } catch (e) { tho = tao.gomTho({ goc: goc, ref: null }); }
  const ds = [];
  tho.ds.forEach(d => ds.push(...(tao.tachNhom(d) || [d]))); // nhóm "bố · mẹ" = "father · mother" được tách từng cặp
  const co = new Set(ds.map(d => d.url + "|" + d.en));
  const url = new Set(ds.map(d => d.url));
  for (const m of TD.tu) for (const n of m.nguon) {
    assert.ok(url.has(n.url), m.tu + ": url không có trong góc " + n.url);
    assert.ok(co.has(n.url + "|" + n.en), m.tu + ": nghĩa \"" + n.en + "\" không có ở " + n.url);
    assert.ok(moi(m).includes(n.en), m.tu + ": nghĩa nguồn không nằm trong các nghĩa của từ");
  }
});

test("tìm không dấu: \"pho\" ra phở", () => {
  const r = TIM.tim(TD.tu, "pho");
  assert.ok(r.some(m => m.tu === "phở"), "pho → phở");
  assert.equal(TIM.tim(TD.tu, "PHO")[0].tu, r[0].tu, "không phân biệt hoa thường");
});

test("tìm có dấu phải đúng dấu: \"phở\" ra phở trước tiên", () => {
  const r = TIM.tim(TD.tu, "phở");
  assert.equal(r[0].tu, "phở");
  assert.ok(r.every(m => TIM.chuan(m.tu).includes("phở")));
  // Chữ dạng NFD vẫn khớp
  assert.equal(TIM.tim(TD.tu, "phở".normalize("NFD"))[0].tu, "phở");
});

test("tìm tiếng Anh: \"mother\" ra mẹ đầu tiên", () => {
  const r = TIM.tim(TD.tu, "mother");
  assert.equal(r[0].tu, "mẹ");
});

test("lọc theo chủ đề và ô trống trả cả danh sách", () => {
  assert.equal(TIM.tim(TD.tu, "").length, TD.tu.length);
  const mon = TIM.tim(TD.tu, "", { chuDe: "mon-an" });
  assert.ok(mon.length > 0 && mon.every(m => m.chuDe === "mon-an"));
  assert.ok(TIM.tim(TD.tu, "mother", { chuDe: "mon-an" }).every(m => m.chuDe === "mon-an"));
});

test("dấu kiểu cũ và mới coi như nhau", () => {
  assert.equal(TIM.chuan("hòa"), TIM.chuan("hoà"));
  assert.equal(TIM.chuan("thủy"), TIM.chuan("thuỷ"));
  assert.equal(TIM.boDau("Đường"), "duong");
});

test("tệp dữ liệu nhỏ (dưới 600 KB, mỗi tệp dưới 25 MB)", () => {
  const kb = fs.statSync(path.join(__dirname, "../chung/tu-dien.js")).size / 1024;
  assert.ok(kb < 600, "chung/tu-dien.js " + Math.round(kb) + " KB");
});

// Cặp ghép sai đã biết (soát 11-12-2026, xem docs/tu-dien-can-soat.md): không được còn trong từ điển.
const CAP_SAI = [
  ["nước", "coat"],          // nghĩa của cụm "nước sơn" (Kho báu tg11), không phải "nước"
  ["chuồn", "dragon-"], ["chuồn", "-fly"], // mảnh từ của "chuồn chuồn"
  ["cân", "North"], ["ký", "South"],       // bản thử đọc nhầm nhãn miền (nhan.en) của Chương trình CVCEC cv-b2-02
  ["bố", "North"], ["ba", "South"], ["mẹ", "North"], ["má", "South"],
  ["ma", "level tone: the voice stays flat"], ["má", "sắc: the voice rises"], ["mà", "huyền: the voice falls low"],
  ["này", "near"], ["kia", "far"]
];
test("không còn cặp ghép sai đã biết (nước/coat, cân/North, má/sắc…)", () => {
  for (const [tu, en] of CAP_SAI) {
    const m = TD.tu.find(x => TIM.chuan(x.tu) === TIM.chuan(tu));
    if (!m) continue;
    assert.ok(!moi(m).some(e => e.toLowerCase() === en.toLowerCase()), tu + " còn nghĩa \"" + en + "\"");
    assert.ok(!m.nguon.some(n => n.en.toLowerCase() === en.toLowerCase()), tu + " còn nguồn nghĩa \"" + en + "\"");
  }
  // không còn nghĩa là nhãn miền hay mảnh từ, không còn mục là dòng bảng chính tả, nhóm nhiều từ
  for (const m of TD.tu) {
    assert.ok(!moi(m).some(e => /^(North|South)$/.test(e) || /^-|-$/.test(e.trim())), m.tu + ": " + moi(m).join("; "));
    assert.doesNotMatch(m.tu.replace(/\([^)]*\)/g, ""), /[,;·=]|…/, m.tu + ": không phải một mục từ");
  }
  const nuoc = TD.tu.find(x => x.tu === "nước");
  assert.ok(nuoc && nuoc.en[0] === "water", "nước = water");
  const can = TD.tu.find(x => x.tu === "cân");
  assert.ok(can && moi(can).includes("1 kilo"), "cân = 1 kilo (đọc đúng trường en của Chương trình CVCEC)");
});

test("nghĩa trong câu ca dao: ghi rõ, đứng sau nghĩa thông thường", () => {
  let coCau = 0;
  for (const m of TD.tu) {
    for (const n of m.nguon) {
      if (n.loai === 2) { coCau++; assert.equal(n.goc, "khobau", m.tu); assert.ok(m.cau.includes(n.en), m.tu); }
      if (n.goc === "khobau" && !m.en.includes(n.en) && !m.giai.includes(n.en)) assert.equal(n.loai, 2, m.tu + " " + n.en);
    }
  }
  assert.ok(coCau > 50, "có nghĩa trong câu ca dao");
  // chào: nghĩa thông thường "hello" (Chương trình CVCEC) đứng trước "greeting" (Kho báu)
  const chao = TD.tu.find(x => x.tu === "chào");
  assert.equal(moi(chao)[0], "hello");
  assert.ok(chao.cau.includes("greeting"));
  // ếch: chỉ có nghĩa trong câu ca dao
  const ech = TD.tu.find(x => x.tu === "ếch");
  assert.ok(ech && ech.en.length === 0 && ech.cau.includes("frog"));
});

test("nghĩa dài dạng câu giải thích nằm ở phần mở rộng, thẻ hiện nghĩa ngắn nếu nguồn có", () => {
  const anh = TD.tu.find(x => x.tu === "anh");
  assert.ok(anh.en.length >= 1 && anh.en.every(e => e.length <= 40), "anh: có nghĩa ngắn " + anh.en.join("; "));
  assert.ok(anh.giai.includes("a man a little older than you"));
  const a = TD.tu.find(x => x.tu === "ạ");
  assert.equal(a.en.length, 0, "ạ: nguồn chỉ có câu giải thích");
  assert.ok(a.giai.length >= 1);
  for (const m of TD.tu) m.en.forEach(e => assert.ok(e.length <= 40 && !/:/.test(e), m.tu + " nghĩa ngắn quá dài: " + e));
});

test("từ nhiều nghĩa giữ mọi nghĩa, mỗi nghĩa có bài nguồn", () => {
  const khong = TD.tu.find(x => x.tu === "không");
  ["zero", "not", "without"].forEach(e => assert.ok(moi(khong).includes(e), "không: " + e));
  for (const m of TD.tu) for (const e of moi(m)) assert.ok(m.nguon.some(n => n.en === e), m.tu + ": nghĩa \"" + e + "\" thiếu bài nguồn");
});

test("tìm \"nuoc\" ra nước đầu tiên", () => {
  assert.equal(TIM.tim(TD.tu, "nuoc")[0].tu, "nước");
});

test("menu trên, chân trang và Sổ tay có link cùng tab tới /tu-dien/ (menu trên từ 12-12-2026)", () => {
  const cong = fs.readFileSync(path.join(__dirname, "../chung/cong.js"), "utf8");
  const chan = cong.slice(cong.indexOf("var TRANG_CHAN"), cong.indexOf("var THANH_DUOI"));
  assert.match(chan, /href: "\/tu-dien\/"/);
  const tren = cong.slice(cong.indexOf("var TRANG = ["), cong.indexOf("var TRANG_CHAN"));
  assert.match(tren, /href: "\/tu-dien\/"/);
  const st = fs.readFileSync(path.join(__dirname, "../guide-book/index.html"), "utf8");
  assert.match(st, /<a href="\/tu-dien\/"[^>]*>/);
  assert.doesNotMatch(st.match(/<a href="\/tu-dien\/"[^>]*>/)[0], /target=/);
  const trang = fs.readFileSync(path.join(__dirname, "../tu-dien/index.html"), "utf8");
  assert.doesNotMatch(trang, /Bản thử|noindex/);
});

// Hình minh hoạ (đợt 1, CVCEC 12-12-2026): hình có sẵn của trường, bảng tools/tu-dien-hinh.tsv.
test("hình minh hoạ: mọi hinh trỏ tới tệp có thật, nhỏ, không trùng, khớp bảng", () => {
  const thuMuc = path.join(__dirname, "../tu-dien/hinh");
  const coHinh = TD.tu.filter(m => m.hinh);
  assert.ok(coHinh.length >= 100, "có hình: " + coHinh.length);
  const daDung = new Map();
  let tong = 0;
  for (const m of coHinh) {
    assert.match(m.hinh, /^\/tu-dien\/hinh\/[a-z0-9-]+\.(webp|jpg)$/, m.id + " " + m.hinh);
    const ten = m.hinh.split("/").pop();
    const p = path.join(thuMuc, ten);
    assert.ok(fs.existsSync(p), m.id + " thiếu tệp " + ten);
    const kt = fs.statSync(p).size;
    assert.ok(kt < 25 * 1024 * 1024, ten + " phải dưới 25 MB");
    assert.ok(kt <= 40 * 1024, ten + " nên nhỏ (≤ 40 KB): " + Math.round(kt / 1024) + " KB");
    tong += kt;
    assert.ok(!daDung.has(ten), ten + " dùng cho cả " + daDung.get(ten) + " và " + m.tu);
    daDung.set(ten, m.tu);
  }
  assert.ok(tong < 30 * 1024 * 1024, "tổng hình dưới 30 MB");
  // Bảng TSV: mỗi dòng có đủ nguồn; từ trong bảng đều đã có hình trong dữ liệu.
  const dong = fs.readFileSync(path.join(__dirname, "../tools/tu-dien-hinh.tsv"), "utf8").split("\n")
    .filter(d => d.trim() && !d.startsWith("#") && !d.startsWith("tu\t"));
  assert.equal(dong.length, coHinh.length, "số dòng bảng khớp số từ có hình");
  for (const d of dong) {
    const [tu, tep, nguon] = d.split("\t");
    assert.ok(tu && tep && nguon && nguon.trim(), "dòng thiếu cột: " + d);
    assert.ok(nfc(tu), tu + " chưa NFC");
    assert.ok(daDung.has(tep), tep + " trong bảng nhưng không gắn vào từ nào");
  }
  // Không có tệp thừa trong tu-dien/hinh.
  for (const f of fs.readdirSync(thuMuc)) assert.ok(daDung.has(f), "tệp thừa " + f);
});

test("lọc \"Có hình\" chỉ trả từ có hình", () => {
  const ds = TIM.tim(TD.tu, "", { coHinh: true });
  assert.equal(ds.length, TD.tu.filter(m => m.hinh).length);
  assert.ok(ds.every(m => m.hinh));
  assert.ok(TIM.tim(TD.tu, "", { coHinh: true, chuDe: "mon-an" }).every(m => m.hinh && m.chuDe === "mon-an"));
});
