// Kiểm thử công cụ gắn ảnh AI cho Từ điển (đợt 2, CVCEC duyệt 12-12-2026): tools/gan-tu-dien-hinh-ai.js – đọc tên tệp tải về.
// Chạy: node --test tests/*.test.js
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const G = require("../tools/gan-tu-dien-hinh-ai.js");

const BANG = G.docBangAi([
  "# chú thích",
  "tu\tnghia_en\tphong_cach\tmedia_id\tlink\tten_tep_nen_dat",
  "con cá\tfish\tanh-that\tMAHdjalVyXA\thttps://www.canva.com/M/MAHdjalVyXA\tcon-ca.jpg",
  "con gà\tchicken\tanh-that\tMAHzzzzzzz1\thttps://www.canva.com/M/MAHzzzzzzz1\tcon-ga.jpg",
  "đèn lồng\tlantern\tanh-that\tMAHzzzzzzz2\thttps://www.canva.com/M/MAHzzzzzzz2\tden-long.jpg",
  "bác sĩ\tdoctor\ttranh-phang\tMAHzzzzzzz3\thttps://www.canva.com/M/MAHzzzzzzz3\tbac-si.jpg"
].join("\n"));
const ma = t => { const d = G.khopTep(t, BANG); return d && d.ma; };

test("đọc bảng: bỏ chú thích, tiêu đề; mã lấy từ ten_tep_nen_dat", () => {
  assert.equal(BANG.length, 4);
  assert.deepEqual(BANG.map(d => d.ma), ["con-ca", "con-ga", "den-long", "bac-si"]);
  assert.equal(BANG[3].phongCach, "tranh-phang");
});

test("khớp theo ten_tep_nen_dat, mọi đuôi ảnh, bỏ (1) và copy", () => {
  assert.equal(ma("con-ca.jpg"), "con-ca");
  assert.equal(ma("con-ca.PNG"), "con-ca");
  assert.equal(ma("con-ga.webp"), "con-ga");
  assert.equal(ma("con-ga (1).jpg"), "con-ga");
  assert.equal(ma("den-long copy.jpeg"), "den-long");
  assert.equal(ma("/tai-ve/anh/bac-si.jpg"), "bac-si");
});

test("khớp theo media_id Canva trong tên tệp", () => {
  assert.equal(ma("MAHdjalVyXA.png"), "con-ca");
  assert.equal(ma("Photorealistic fish MAHzzzzzzz2.jpg"), "den-long");
});

test("khớp theo chính từ tiếng Việt (có dấu, NFC hay NFD)", () => {
  assert.equal(ma("con cá.jpg"), "con-ca");
  assert.equal(ma("Đèn lồng.png"), "den-long");
  assert.equal(ma("bác sĩ.jpg".normalize("NFD")), "bac-si");
});

test("không đoán: tệp lạ, không phải ảnh, hay gần giống thì bỏ qua", () => {
  assert.equal(ma("Photorealistic photo of a single whole fresh fish.png"), null);
  assert.equal(ma("con-ca.txt"), null);
  assert.equal(ma("con.jpg"), null);
  assert.equal(ma("con-ca-2.jpg"), null);
  assert.equal(ma("README"), null);
});

test("maAscii giống idCua của tools/tao-tu-dien.js", () => {
  assert.equal(G.maAscii("vịnh Hạ Long"), "vinh-ha-long");
  assert.equal(G.maAscii("bông súng / hoa súng"), "bong-sung-hoa-sung");
  assert.equal(G.maAscii("đồi chè"), "doi-che");
});

test("capNhatTsv thêm dòng mới, thay dòng cùng từ, giữ dòng khác", () => {
  const cu = "# đầu\ntu\ttep\tnguon\nba ba\tba-ba.webp\ttruong-tieng-viet\ncon cá\tcon-ca.webp\tcũ\n";
  const moi = G.capNhatTsv(cu, [BANG[0], BANG[1]]).split("\n");
  assert.equal(moi[2], "ba ba\tba-ba.webp\ttruong-tieng-viet");
  assert.ok(moi[3].startsWith("con cá\tcon-ca.webp\t" + G.NGUON_AI + " MAHdjalVyXA"));
  assert.ok(moi[4].startsWith("con gà\tcon-ga.webp\t" + G.NGUON_AI));
  assert.equal(moi.filter(d => d.startsWith("con cá\t")).length, 1);
});

test("bảng thật tools/tu-dien-hinh-ai.tsv: mã ASCII, không trùng, từ có trong Từ điển", () => {
  const that = G.docBangAi(fs.readFileSync(path.join(__dirname, "../tools/tu-dien-hinh-ai.tsv"), "utf8"));
  const vm = require("node:vm"), ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../chung/tu-dien.js"), "utf8"), ctx);
  const tuDien = new Set(ctx.window.CONG_TU_DIEN.tu.map(t => t.t.normalize("NFC")));
  const daCo = new Set();
  that.forEach(d => {
    assert.match(d.tenTep, /^[a-z0-9-]+\.jpg$/, d.tu);
    assert.ok(!daCo.has(d.ma), "trùng " + d.ma); daCo.add(d.ma);
    assert.ok(tuDien.has(d.tu), "không có trong Từ điển: " + d.tu);
    assert.match(d.phongCach, /^(anh-that|tranh-phang)$/);
    assert.match(d.mediaId, /^M[A-Za-z0-9_-]+$/);
    assert.equal(G.khopTep(d.tenTep, that), d);
  });
});
