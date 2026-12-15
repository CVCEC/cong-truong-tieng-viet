// Kiểm thử trang Tài nguyên (/tai-nguyen/, CVCEC duyệt 15-12-2026) và chung/tai-nguyen.js (sinh bằng node tools/tao-tai-nguyen.js).
// Chạy: node --test tests/tai-nguyen.test.js
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");

const goc = p => path.join(__dirname, "..", p);
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(goc("chung/tai-nguyen.js"), "utf8"), ctx);
const TN = ctx.window.CONG_TAI_NGUYEN;
const link = p => "https://baihoc.cvcec.org/" + p.thuMuc + "/" + (p.tep || "phieu-bai-tap.html");

test("có danh sách phiếu, ngày cập nhật", () => {
  assert.ok(TN && Array.isArray(TN.phieu));
  assert.ok(TN.phieu.length >= 100, "số phiếu: " + TN.phieu.length);
  assert.match(TN.capNhat, /^\d{4}-\d{2}-\d{2}$/);
});

test("mỗi phiếu: thư mục hợp lệ (không có số 0 đứng đầu), loại am/doc, có tên, không trùng", () => {
  const thay = new Set();
  for (const p of TN.phieu) {
    assert.match(p.thuMuc, /^(bai|on-tap)-[1-9]\d{0,2}$/, p.thuMuc);
    assert.equal(p.thuMuc, (p.on ? "on-tap-" : "bai-") + p.so, p.thuMuc + " khớp số");
    assert.ok(p.loai === "am" || p.loai === "doc", p.thuMuc + " loai " + p.loai);
    assert.equal(typeof p.ten, "string"); assert.ok(p.ten.trim(), p.thuMuc + " thiếu tên");
    assert.equal(p.ten, p.ten.normalize("NFC"), p.thuMuc + " tên chưa NFC");
    assert.ok(!thay.has(p.thuMuc), "trùng " + p.thuMuc);
    thay.add(p.thuMuc);
  }
});

test("link phiếu là https://baihoc.cvcec.org/<thư mục>/phieu-bai-tap.html", () => {
  for (const p of TN.phieu) assert.match(link(p), /^https:\/\/baihoc\.cvcec\.org\/(bai|on-tap)-\d+\/phieu-bai-tap\.html$/, link(p));
});

test("sắp theo thứ tự bài (ôn tập đứng sau bài cuối được ôn)", () => {
  // Ôn tập không mang số bài; chỉ kiểm bài thường tăng dần
  const so = TN.phieu.filter(p => !p.on).map(p => p.so);
  for (let i = 1; i < so.length; i++) assert.ok(so[i] > so[i - 1], "thứ tự " + so[i - 1] + " → " + so[i]);
});

test("trang tai-nguyen/index.html: không target=\"_blank\", nạp dữ liệu, cùng khuôn cổng", () => {
  const html = fs.readFileSync(goc("tai-nguyen/index.html"), "utf8");
  assert.doesNotMatch(html, /target=/);
  assert.match(html, /data-trang="tai-nguyen"/);
  assert.match(html, /src="\/chung\/tai-nguyen\.js\?v=\d+"/);
  assert.match(html, /src="\/chung\/cong\.js\?v=\d+"/);
  assert.doesNotMatch(html, /fonts\.googleapis/);
  const js = fs.readFileSync(goc("tai-nguyen/tai-nguyen.js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, ""); // bỏ chú thích
  assert.doesNotMatch(js, /localStorage|sessionStorage|window\.top|_blank|window\.open/);
});

test("menu trên có Tài nguyên ngay sau Hoạt động, song ngữ", () => {
  const cong = fs.readFileSync(goc("chung/cong.js"), "utf8");
  const tren = cong.slice(cong.indexOf("var TRANG = ["), cong.indexOf("var TRANG_CHAN"));
  const ids = [...tren.matchAll(/id: "([a-z-]+)"/g)].map(m => m[1]);
  assert.equal(ids.indexOf("tai-nguyen"), ids.indexOf("hoat-dong") + 1);
  assert.match(tren, /href: "\/tai-nguyen\/"/);
  assert.match(cong, /navTaiNguyen: "Tài nguyên"/);
  assert.match(cong, /navTaiNguyen: "Resources"/);
});
