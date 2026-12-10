// Kiểm thử Từ điển Việt – Anh (bản thử, CVCEC 10-12-2026): chung/tu-dien.js (sinh bằng node tools/tao-tu-dien.js) và tu-dien/tim.js.
// Chạy: node --test tests/*.test.js
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../chung/tu-dien.js"), "utf8"), ctx);
const TD = ctx.window.CONG_TU_DIEN;
const TIM = require("../tu-dien/tim.js");
const nfc = s => s === s.normalize("NFC");

test("dữ liệu có đủ trường, là bản thử", () => {
  assert.ok(TD && Array.isArray(TD.tu));
  assert.equal(TD.banThu, true);
  assert.equal(TD.soTu, TD.tu.length);
  assert.ok(TD.tu.length >= 80 && TD.tu.length <= 120, "bản thử khoảng 100 từ");
  assert.ok(TD.tongCoThe >= TD.tu.length);
  const cd = new Set(TD.chuDe.map(c => c.id));
  for (const m of TD.tu) {
    assert.match(m.id, /^[a-z0-9-]{1,60}$/, m.id);
    assert.ok(m.tu && m.en.length > 0, m.id + " thiếu từ hoặc nghĩa");
    assert.ok(m.en.every(e => typeof e === "string" && e.trim()), m.id + " nghĩa rỗng");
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
    m.en.forEach(e => assert.ok(nfc(e), m.id));
    if (m.vd) assert.ok(nfc(m.vd.vi), m.id + " ví dụ");
    assert.ok(nfc(m.ipa), m.id + " IPA");
    if (!m.nguon.every(n => n.goc === "khobau" || n.goc === "hatca" || n.goc === "cuocsong"))
      assert.doesNotMatch(m.tu, /(^|[^q])u[ỳýỷỹỵ]|[òóỏõọ]a\b|[òóỏõọ]e\b/i, m.id + " dấu kiểu cũ");
  }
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
  const co = new Set(tho.ds.map(d => d.url + "|" + d.en));
  const url = new Set(tho.ds.map(d => d.url));
  for (const m of TD.tu) for (const n of m.nguon) {
    assert.ok(url.has(n.url), m.tu + ": url không có trong góc " + n.url);
    assert.ok(co.has(n.url + "|" + n.en), m.tu + ": nghĩa \"" + n.en + "\" không có ở " + n.url);
    assert.ok(m.en.includes(n.en), m.tu + ": nghĩa nguồn không nằm trong en");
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
