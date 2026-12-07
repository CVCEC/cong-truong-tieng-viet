// Kiểm thử chung/goi-y-goc.js (sinh bằng node tools/tao-goi-y-goc.js, 07-12-2026). Chạy: node --test tests/*.test.js
// Gợi ý cho cha mẹ & thầy cô theo từng bài của Ngữ pháp (37 bài) và Hát cùng Trâu Con (24 bài) trong Guide book.
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");

const tep = path.join(__dirname, "../chung/goi-y-goc.js");
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(tep, "utf8"), ctx);
const GY = ctx.window.CONG_GOI_Y;

test("có dữ liệu của nguphap và hatca, đủ số bài", () => {
  assert.ok(GY && GY.nguphap && GY.hatca);
  assert.equal(GY.nguphap.bai.length, 37);
  assert.equal(GY.hatca.bai.length, 24);
});

test("id mục hợp lệ cho nút \"?\" (a-z, 0-9, -; tối đa 40 ký tự), không trùng, bắt đầu bằng goc-<id>-bai-", () => {
  const thay = new Set();
  for (const [id, g] of Object.entries(GY)) {
    assert.ok(g.tieuDe && g.tieuDe.vi && g.tieuDe.en, id + " thiếu tiêu đề");
    for (const b of g.bai) {
      assert.match(b.id, /^[a-z0-9-]{1,40}$/, b.id);
      assert.ok(b.id.startsWith("goc-" + id + "-bai-"), b.id);
      assert.ok(!thay.has(b.id), "trùng " + b.id); thay.add(b.id);
      assert.ok(b.ten && b.ten.vi && b.ten.en, b.id + " thiếu tên");
      assert.ok(b.muc.length > 0, b.id + " không có gợi ý");
      for (const m of b.muc) {
        assert.ok(m.nhan && m.nhan.vi && m.nhan.en, b.id + " thiếu nhãn bước");
        assert.ok(Array.isArray(m.vi) && m.vi.length && m.vi.every(x => typeof x === "string" && x.trim()), b.id + " đoạn rỗng");
        if (m.en) assert.equal(m.en.length, m.vi.length, b.id + " số đoạn EN khác VI");
      }
    }
  }
});

test("hatca: mỗi bài đủ 5 bước, có bản tiếng Anh (data/bai-hat-en.js)", () => {
  for (const b of GY.hatca.bai) {
    assert.equal(b.muc.length, 5, b.id);
    for (const m of b.muc) assert.ok(m.en && m.en.length, b.id + " " + m.nhan.vi + " thiếu EN");
  }
});

test("Guide book nạp tệp dữ liệu", () => {
  const html = fs.readFileSync(path.join(__dirname, "../guide-book/index.html"), "utf8");
  assert.match(html, /<script src="\/chung\/goi-y-goc\.js\?v=\d+" defer><\/script>/);
  assert.match(html, /window\.CONG_GOI_Y/);
});
