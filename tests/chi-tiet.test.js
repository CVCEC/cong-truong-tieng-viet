// Kiểm thử kết quả từng câu (js/luot-choi.js, Chính sách bảo mật 2026-12-07). Chạy: node --test tests/*.test.js
// Chỉ lưu mã câu, đúng/sai, loại lỗi; không lưu chữ người học gõ; tối đa 40 câu, ≤ 2200 ký tự; khớp regex của rules bản 6.
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const nap = () => import(path.join(__dirname, "..", "js", "luot-choi.js"));
// Biểu thức trong docs/firestore.rules (bản 6)
const luat = fs.readFileSync(path.join(__dirname, "..", "docs", "firestore.rules"), "utf8");
const mau = luat.match(/cau\.matches\('([^']+)'\)/);

test("rules bản 6 có biểu thức kiểm chuỗi câu", () => { assert.ok(mau, "không thấy cau.matches trong firestore.rules"); });

test("chỉ giữ mã câu, đúng/sai, loại lỗi; bỏ chữ người học gõ", async () => {
  const { lamSachChiTiet, docChiTiet } = await nap();
  const s = lamSachChiTiet([
    { ma: "c1", dung: true, tu: "con mèo" },
    { ma: "c2", dung: false, loi: "dau-thanh", tu: "Tên bé là An", mang: "doc" },
    { ma: "c3", dung: false, loi: "khong-co" },
  ]);
  assert.equal(s, "c1:1;c2:0:dau-thanh;c3:0");
  assert.ok(!/mèo|An/.test(s));
  assert.deepEqual(docChiTiet(s).map((c) => c.ma), ["c1", "c2", "c3"]);
  assert.ok(new RegExp(mau[1]).test(s));
});

test("bỏ mã sai dạng, trùng; tối đa 40 câu và 2200 ký tự", async () => {
  const { lamSachChiTiet, TOI_DA_CAU, TOI_DA_CHI_TIET } = await nap();
  assert.equal(lamSachChiTiet([{ ma: "Có Dấu", dung: true }, { ma: "a b", dung: true }]), null);
  assert.equal(lamSachChiTiet([{ ma: "x", dung: true }, { ma: "x", dung: false }]), "x:1");
  const nhieu = Array.from({ length: 60 }, (_, i) => ({ ma: "cau-rat-dai-de-thu-gioi-han-" + String(i).padStart(3, "0"), dung: false, loi: "chinh-ta" }));
  const s = lamSachChiTiet(nhieu);
  assert.ok(s.split(";").length <= TOI_DA_CAU);
  assert.ok(s.length <= TOI_DA_CHI_TIET);
  assert.ok(new RegExp(mau[1]).test(s));
  assert.equal(lamSachChiTiet([]), null);
  assert.equal(lamSachChiTiet("khong-phai-mang"), null);
});
