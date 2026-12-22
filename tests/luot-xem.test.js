// Kiểm thử bộ đếm lượt xem ẩn danh (js/luot-xem.js, CVCEC duyệt 22-12-2026).
// Chạy: node --test tests/*.test.js
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const goc = (p) => path.join(__dirname, "..", p);
const nap = () => import(pathToFileURL(goc("js/luot-xem.js")).href);

function khoGia() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m };
}

test("chỉ gửi một phép cộng 1, không kèm uid, IP, trình duyệt hay token", async () => {
  const L = await nap();
  const than = L.thanGhi("2026-12-22", "baihoc");
  assert.equal(than.writes.length, 1);
  const w = than.writes[0];
  assert.deepEqual(Object.keys(w), ["transform"]);
  assert.match(w.transform.document, /\/documents\/luotXem\/2026-12-22$/);
  assert.deepEqual(w.transform.fieldTransforms, [{ fieldPath: "baihoc", increment: { integerValue: "1" } }]);
  assert.equal(L.thanGhi("2026-12-22", "van-hoa").writes[0].transform.fieldTransforms[0].fieldPath, "`van-hoa`");
  // gửi: không có Authorization, không cookie
  let goi = null;
  const ok = await L.gui("cong", async (url, o) => { goi = { url, o }; return { ok: true }; }, "2026-12-22");
  assert.equal(ok, true);
  assert.match(goi.url, /documents:commit$/);
  assert.ok(!("Authorization" in goi.o.headers));
  assert.equal(goi.o.credentials, "omit");
  const s = goi.o.body;
  for (const cam of ["uid", "userAgent", "ip", "token", "email"]) assert.ok(!s.includes(cam), cam);
  // lỗi mạng: không ném lỗi
  assert.equal(await L.gui("cong", async () => { throw new Error("mạng"); }), false);
  assert.equal(await L.gui("Cong", async () => ({ ok: true })), false); // mã sai: không gửi
});

test("mỗi phiên tối đa 1 lượt cho mỗi góc mỗi ngày; sang ngày mới thì đếm lại", async () => {
  const L = await nap();
  const k = khoGia();
  assert.equal(L.canDem("cong", k, "2026-12-22"), true);
  assert.equal(L.canDem("cong", k, "2026-12-22"), false);
  assert.equal(L.canDem("baihoc", k, "2026-12-22"), true);
  assert.equal(L.canDem("baihoc", k, "2026-12-22"), false);
  assert.equal(L.canDem("cong", k, "2026-12-23"), true);
  assert.equal(L.canDem("baihoc", k, "2026-12-23"), true);
  assert.deepEqual(JSON.parse(k.m.get(L.KHOA_PHIEN)), { n: "2026-12-23", g: ["cong", "baihoc"] });
  assert.equal(L.KHOA_PHIEN, "cvcec-luot-xem");
  // không có kho (chặn sessionStorage) hoặc mã sai: không đếm
  assert.equal(L.canDem("cong", null), false);
  assert.equal(L.canDem("../x", khoGia()), false);
  assert.equal(L.canDem("cong", { getItem() { throw new Error("x"); }, setItem() { throw new Error("x"); } }), false);
  // giá trị hỏng trong kho: bỏ qua, đếm bình thường
  const h = khoGia(); h.setItem(L.KHOA_PHIEN, "{hỏng");
  assert.equal(L.canDem("cong", h, "2026-12-22"), true);
});

test("ngày theo UTC", async () => {
  const L = await nap();
  assert.equal(L.ngayUTC(new Date("2026-12-22T23:30:00-05:00")), "2026-12-23");
  assert.equal(L.ngayUTC(new Date("2026-12-22T00:10:00Z")), "2026-12-22");
});

test("bảng quản trị: gộp 30 ngày, 7 ngày, theo góc", async () => {
  const L = await nap();
  const kq = L.tongHopLuotXem([
    { ngay: "2026-12-22", dem: { cong: 5, baihoc: 2 } },
    { ngay: "2026-12-16", dem: { cong: 1, venhaem: 3 } },   // đúng ngày thứ 7 tính lùi
    { ngay: "2026-12-15", dem: { cong: 4 } },               // ngoài 7 ngày, trong 30 ngày
    { ngay: "2026-11-01", dem: { cong: 100 } },             // ngoài 30 ngày
    { ngay: "2026-12-20", dem: { "Hỏng": 9, x: "abc" } }    // trường sai bị bỏ
  ], "2026-12-22");
  assert.equal(kq.ngay.length, 30);
  assert.equal(kq.ngay[29].ngay, "2026-12-22");
  assert.equal(kq.ngay[0].ngay, "2026-11-23");
  assert.equal(kq.ngay[29].tong, 7);
  assert.deepEqual(kq.goc.get("cong"), { n7: 6, n30: 10 });
  assert.deepEqual(kq.goc.get("venhaem"), { n7: 3, n30: 3 });
  assert.ok(!kq.goc.has("x") && !kq.goc.has("Hỏng"));
});

test("cổng đếm mọi trang (trừ quản trị) và góc mở trong khung; luật Firestore có luotXem", () => {
  const cong = fs.readFileSync(goc("chung/cong.js"), "utf8");
  assert.match(cong, /\/js\/luot-xem\.js\?v=1/);
  assert.match(cong, /demLuotXem: demLuotXem/);
  assert.match(cong, /KHONG_DEM_LUOT_XEM = \/\^\\\/\(quan-tri\|thu-dang-nhap\)\\\/\//);
  const chu = fs.readFileSync(goc("index.html"), "utf8");
  assert.match(chu, /window\.CONG\.demLuotXem\(muc\.id\)/);
  const r = fs.readFileSync(goc("docs/firestore.rules"), "utf8");
  const k = r.slice(r.indexOf("match /luotXem/{ngay}"), r.indexOf("// ================= Quản trị viên"));
  assert.match(k, /allow read: if laQuanTri\(\);/);
  assert.match(k, /allow delete: if false;/);
  // mọi trang HTML dùng cùng một phiên bản cong.js (module không nạp hai bản)
  const bans = new Set();
  const duyet = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
    if (e.name === "node_modules" || e.name.startsWith(".")) return;
    const p = path.join(d, e.name);
    if (e.isDirectory()) duyet(p);
    else if (e.name.endsWith(".html")) (fs.readFileSync(p, "utf8").match(/\/chung\/cong\.js\?v=\d+/g) || []).forEach((v) => bans.add(v));
  });
  duyet(goc("."));
  assert.equal(bans.size, 1, [...bans].join(" "));
});
