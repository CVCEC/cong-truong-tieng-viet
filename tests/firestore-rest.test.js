// Kiểm thử đọc Firestore REST có field mask cho Bảng theo dõi CVCEC (js/firestore-rest.js).
// Chạy: node --test tests/*.test.js
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const nap = () => import(pathToFileURL(path.join(__dirname, "../js/firestore-rest.js")).href);
const CAM = ["hoTen", "email", "tenGoi", "duoiNguong", "dongYGiamHoLuc", "maCongKhai"];

test("chỉ xin các trường cần; không bao giờ có họ tên, email, tên gọi", async () => {
  const R = await nap();
  for (const ds of [R.TRUONG_TAI_KHOAN, R.TRUONG_HO_SO, R.TRUONG_TONG_HOP]) for (const k of CAM) assert.ok(!ds.includes(k), k);
  const q = R.thanTruyVanUsers();
  assert.deepEqual(q.structuredQuery.select.fields.map((f) => f.fieldPath), R.TRUONG_TAI_KHOAN);
  const b = R.thanBatchGet(["users/a/hoSo/chinh"], R.TRUONG_HO_SO);
  assert.equal(b.documents[0], R.TEN_GOC + "/users/a/hoSo/chinh");
  assert.deepEqual(b.mask.fieldPaths, R.TRUONG_HO_SO);
});

test("đổi giá trị REST sang JS", async () => {
  const R = await nap();
  const o = R.truong({
    s: { stringValue: "x" }, i: { integerValue: "12" }, d: { doubleValue: 1.5 }, b: { booleanValue: true },
    t: { timestampValue: "2026-12-03T10:00:00Z" }, n: { nullValue: null },
    m: { mapValue: { fields: { vuihoc: { mapValue: { fields: { soHoatDong: { integerValue: "3" } } } } } } },
    a: { arrayValue: { values: [{ stringValue: "u" }] } }
  });
  assert.equal(o.s, "x"); assert.equal(o.i, 12); assert.equal(o.d, 1.5); assert.equal(o.b, true);
  assert.ok(o.t instanceof Date && o.t.toISOString() === "2026-12-03T10:00:00.000Z");
  assert.equal(o.n, null); assert.equal(o.m.vuihoc.soHoatDong, 3); assert.deepEqual(o.a, ["u"]);
  assert.equal(R.uidTuTen(R.TEN_GOC + "/users/abc123/hoSo/chinh"), "abc123");
});

test("gửi token, gom lô 100, bỏ tài liệu thiếu; lỗi quyền trả mã permission-denied", async () => {
  const R = await nap();
  const goi = [];
  const fetchGia = async (url, opt) => {
    const than = JSON.parse(opt.body); goi.push({ url, than, auth: opt.headers.Authorization });
    if (url.endsWith(":runQuery")) return { ok: true, json: async () => [{ document: { name: R.TEN_GOC + "/users/u1", fields: { vaiTro: { stringValue: "nguoi-hoc" } } } }, { readTime: "x" }] };
    return { ok: true, json: async () => than.documents.map((n, i) => (i % 2 ? { missing: n } : { found: { name: n, fields: { bietDanh: { stringValue: "Trâu" } } } })) };
  };
  const tk = await R.docTaiKhoanRutGon("TOKEN", fetchGia);
  assert.deepEqual(tk, [{ uid: "u1", vaiTro: "nguoi-hoc" }]);
  const ds = Array.from({ length: 150 }, (_, i) => `users/u${i}/hoSo/chinh`);
  const m = await R.docNhieu("TOKEN", ds, R.TRUONG_HO_SO, fetchGia);
  assert.equal(goi.filter((g) => g.url.endsWith(":batchGet")).length, 2);
  assert.equal(m.size, 75); assert.equal(m.get("users/u0/hoSo/chinh").bietDanh, "Trâu"); assert.ok(!m.has("users/u1/hoSo/chinh"));
  assert.ok(goi.every((g) => g.auth === "Bearer TOKEN"));
  const loi = async () => ({ ok: false, status: 403, json: async () => ({ error: { status: "PERMISSION_DENIED" } }) });
  await assert.rejects(R.docTaiKhoanRutGon("T", loi), (e) => e.code === "permission-denied");
});

test("phiếu khảo sát: chỉ tải mã, không tải câu tự do; đếm câu tự do trên máy chủ", async () => {
  const R = await nap();
  assert.ok(!R.TRUONG_KHAO_SAT.includes("c14") && !R.TRUONG_KHAO_SAT.includes("c15"));
  assert.deepEqual(R.thanTruyVanKhaoSat().structuredQuery.select.fields.map((f) => f.fieldPath), R.TRUONG_KHAO_SAT);
  const goiDa = [];
  const gia = async (url, o) => { goiDa.push([url, JSON.parse(o.body)]); return { ok: true, json: async () => url.endsWith(":runQuery")
    ? [{ document: { name: "x", fields: { c1: { stringValue: "ON" }, c3: { arrayValue: { values: [{ stringValue: "l-k3" }] } } } } }, { readTime: "t" }]
    : [{ result: { aggregateFields: { n: { integerValue: "4" } } }, readTime: "t" }] }; };
  const ds = await R.docKhaoSat("tk", "phuHuynh-2026", gia);
  assert.deepEqual(ds, [{ c1: "ON", c3: ["l-k3"] }]);
  assert.equal(await R.demCoTruong("tk", "phuHuynh-2026", "c14", gia), 4);
  assert.ok(goiDa[0][0].endsWith("/documents/khaoSat/phuHuynh-2026:runQuery"));
  assert.equal(goiDa[1][1].structuredAggregationQuery.structuredQuery.where.unaryFilter.field.fieldPath, "c14");
});
