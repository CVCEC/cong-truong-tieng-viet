// Kiểm thử trò Nghe phân biệt (luyen-noi/nghe-phan-biet.js). Chạy: node --test tests/*.test.js
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const N = require("../luyen-noi/nghe-phan-biet.js");
const C = require("../luyen-noi/cham-cau.js");

test("ba kiểu nghe, mỗi bộ có ít nhất 2 tiếng khác nhau, chữ chuẩn NFC", () => {
  assert.deepEqual(N.KIEU.map(k => k.id), ["thanh", "am-dau", "van"]);
  N.KIEU.forEach(k => {
    assert.ok(k.bo.length >= 5, k.id);
    k.bo.forEach(b => {
      assert.ok(b.ds.length >= 2);
      assert.equal(new Set(b.ds).size, b.ds.length, b.ds.join(","));
      b.ds.forEach(c => assert.equal(c, c.normalize("NFC")));
      if (k.id !== "thanh") assert.equal(b.phan.length, b.ds.length, b.ds.join(","));
    });
  });
});

test("bộ dấu thanh: cùng phần chữ, khác thanh", () => {
  N.timKieu("thanh").bo.forEach(b => {
    const goc = new Set(b.ds.map(c => C.tachThanh(c).goc)), thanh = new Set(b.ds.map(c => C.tachThanh(c).thanh));
    assert.equal(goc.size, 1, b.ds.join(","));
    assert.equal(thanh.size, b.ds.length, b.ds.join(","));
  });
});

test("không dùng cặp giọng Hà Nội đọc giống nhau (tr/ch, s/x, d/gi/r)", () => {
  const nhom = [["tr", "ch"], ["s", "x"], ["d", "gi"], ["d", "r"], ["gi", "r"]];
  N.timKieu("am-dau").bo.forEach(b => nhom.forEach(([a, c]) =>
    assert.ok(!(b.phan.includes(a) && b.phan.includes(c)), b.ds.join(","))));
});

test("chọn câu: chỉ chọn tiếng đã có tệp giọng; kiểu chưa có tệp thì chọn tự do", () => {
  const co = new Set(["bà", "nhà"]);
  for (let i = 0; i < 50; i++) {
    const c = N.chonCau("am-dau", ch => co.has(ch), Math.random);
    assert.ok(co.has(c.dich));
    assert.ok(c.ds.includes(c.dich));
    assert.equal(c.coTep, true);
  }
  const t = N.chonCau("van", () => false, () => 0);
  assert.equal(t.coTep, false);
  assert.ok(t.ds.includes(t.dich));
  // tránh hỏi lại ngay tiếng vừa hỏi
  const c2 = N.chonCau("am-dau", ch => co.has(ch), () => 0, "bà");
  assert.equal(c2.dich, "nhà");
});

test("gợi ý theo loại lỗi, VI và EN", () => {
  const cau = { bo: { ds: ["thu", "thư"], phan: ["u", "ư"] }, dich: "thư", ds: ["thu", "thư"] };
  assert.match(N.goiY("van", cau, "thu", "vi"), /vần: u – ư/);
  assert.match(N.goiY("van", cau, "thu", "en"), /rhyme: u – ư/);
  assert.match(N.goiY("thanh", { dich: "mà" }, "má", "vi"), /thanh sắc/);
  assert.match(N.goiY("thanh", { dich: "mà" }, "mạ", "en"), /nặng/);
  const ad = { bo: { ds: ["bà", "mà"], phan: ["b", "m"] }, dich: "bà", ds: ["bà", "mà"] };
  assert.match(N.goiY("am-dau", ad, "mà", "vi"), /âm đầu: m – b/);
});

test("sao theo tỉ lệ đúng ngay lần đầu (không có tối thiểu 1 sao)", () => {
  assert.equal(N.saoTheoTiLe(5, 5), 3);
  assert.equal(N.saoTheoTiLe(4, 5), 2);
  assert.equal(N.saoTheoTiLe(3, 5), 2);
  assert.equal(N.saoTheoTiLe(1, 5), 1);
  assert.equal(N.saoTheoTiLe(0, 5), 0);
  assert.equal(N.SO_LUOT, 5);
});

test("tatCaTieng không trùng và có đủ tiếng của mọi bộ", () => {
  const ds = N.tatCaTieng();
  assert.equal(new Set(ds).size, ds.length);
  ["mạ", "ngà", "thư", "hạc"].forEach(c => assert.ok(ds.includes(c), c));
});
