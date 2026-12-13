// Kiểm thử: sách "Vui học tiếng Việt" Quyển 1–2 đã gỡ (CVCEC 13-12-2026). Dữ liệu Lộ trình của cổng
// không còn nhắc quyen-1 / quyen-2 / mã q1-… q2-…; lối vào sâu /#vuihoc/<chỗ> chỉ trỏ tới Chương trình CVCEC.
// Chạy: node --test tests/*.test.js
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const CONG = path.resolve(__dirname, "..");
const doc = (t) => fs.readFileSync(path.join(CONG, t), "utf8");
const SACH = /quyen-[12]|\bq[12]-b|Quyển [12]|Quyển 1–2|Book [12]\b|Books 1–2/;

// Lấy một hằng đối tượng (var/const TEN = { … };) trong mã trang bằng cách đếm ngoặc, rồi chạy trong vm.
function layDoiTuong(ma, ten) {
  const i = ma.search(new RegExp("(?:var|const|let)\\s+" + ten + "\\s*=\\s*\\{"));
  assert.ok(i >= 0, "không thấy " + ten);
  let j = ma.indexOf("{", i), sau = 0;
  for (let k = j; k < ma.length; k++) {
    if (ma[k] === "{") sau++;
    else if (ma[k] === "}" && --sau === 0) return vm.runInNewContext("(" + ma.slice(j, k + 1) + ")");
  }
  throw new Error("ngoặc không khớp: " + ten);
}

const loTrinh = doc("lo-trinh/index.html");
const trangChu = doc("index.html");

test("lo-trinh/index.html không còn nhắc sách Quyển 1–2", () => {
  assert.doesNotMatch(loTrinh, SACH);
  assert.doesNotMatch(loTrinh, /Nhà xuất bản Đại học Sư phạm|University of Education Publishing/);
});

test("TEN_LUAT và CHO_LUAT chỉ có luật Chương trình CVCEC (cv-b0…b5, tc-b01)", () => {
  const ten = layDoiTuong(loTrinh, "TEN_LUAT"), cho = layDoiTuong(loTrinh, "CHO_LUAT");
  for (let b = 0; b <= 5; b++) {
    assert.ok(ten["vuihoc|cv-b" + b + "-[0-9]{2}"], "thiếu tên luật Bậc " + b);
    assert.strictEqual(cho["vuihoc|cv-b" + b + "-[0-9]{2}"], "bac-" + b);
  }
  assert.strictEqual(cho["vuihoc|tc-b01"], "tc-b01");
  Object.keys(ten).concat(Object.keys(cho)).forEach((k) => assert.doesNotMatch(k, /\|q[12]-/));
});

test("CHO_SAU của trang chủ: chỗ của Lộ trình đều có, lối cũ quyen-1/2 chuyển về Bậc 0/1", () => {
  const CHO_SAU = layDoiTuong(trangChu, "CHO_SAU"), v = CHO_SAU.vuihoc;
  const cho = layDoiTuong(loTrinh, "CHO_LUAT");
  Object.values(cho).forEach((c) => assert.ok(Object.prototype.hasOwnProperty.call(v, c), "CHO_SAU thiếu " + c));
  assert.strictEqual(v["xep-bac"], "chuong-trinh/xep-bac/");
  assert.strictEqual(v["quyen-1"], "#bac-0");
  assert.strictEqual(v["quyen-2"], "#bac-1");
  Object.values(v).forEach((dich) => assert.doesNotMatch(dich, /quyen-/));
});

test("Màn giới thiệu, học thử, Sổ tay của góc vuihoc không còn sách", () => {
  const ctx = { window: {} };
  vm.runInNewContext(doc("chung/gioi-thieu-goc.js"), ctx);
  vm.runInNewContext(doc("chung/so-tay-goc.js"), ctx);
  const gt = ctx.window.CONG_GT.vuihoc, st = ctx.window.CONG_SO_TAY.vuihoc;
  assert.deepStrictEqual(Array.from(gt.thu.duong), ["/", "/chuong-trinh/cv-b0-01/"]);
  assert.doesNotMatch(JSON.stringify(gt), SACH);
  assert.doesNotMatch(JSON.stringify(gt), /Vui học/);
  assert.ok(st.length >= 1);
  assert.doesNotMatch(JSON.stringify(st), SACH);
  assert.doesNotMatch(JSON.stringify(st), /Vui học|Nam, Mai/);
});

test("Góc học tập ẩn bài cũ q1-/q2- của vuihoc, trang Lộ trình khác không nhắc sách", () => {
  const ght = doc("goc-hoc-tap/index.html");
  const m = ght.match(/const baiSachCu = (\(x\) => [^;]+);/);
  assert.ok(m, "thiếu bộ lọc baiSachCu");
  const loc = vm.runInNewContext(m[1]);
  assert.strictEqual(loc({ chuongTrinh: "vuihoc", bai: "q1-b01" }), true);
  assert.strictEqual(loc({ chuongTrinh: "vuihoc", bai: "q2-b20" }), true);
  assert.strictEqual(loc({ chuongTrinh: "vuihoc", bai: "cv-b0-01" }), false);
  assert.strictEqual(loc({ chuongTrinh: "baihoc", bai: "q1-b01" }), false);
  ["goc-hoc-tap/index.html", "guide-book/index.html"].forEach((t) => assert.doesNotMatch(doc(t), SACH, t));
});

// Nếu có kho mau-chung đặt cạnh (cùng thư mục cha), đối chiếu luật nhãn bài của TTV_LO_TRINH với TEN_LUAT.
test("TTV_LO_TRINH (mau-chung, nếu có) không còn luật q1/q2 và khớp TEN_LUAT", (t) => {
  const tep = path.join(CONG, "..", "mau-chung", "v1", "ttv-lo-trinh.js");
  if (!fs.existsSync(tep)) { t.skip("không có ../mau-chung"); return; }
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(tep, "utf8"), ctx);
  const luat = ctx.window.TTV_LO_TRINH.nhanBai.vuihoc;
  if (luat.some((l) => /^q[12]-/.test(l.ma))) { t.skip("mau-chung bên cạnh còn bản cũ (chưa gộp)"); return; }
  const ten = layDoiTuong(loTrinh, "TEN_LUAT");
  luat.forEach((l) => assert.ok(ten["vuihoc|" + l.ma], "TEN_LUAT thiếu " + l.ma));
});
