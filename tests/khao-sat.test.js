// Kiểm thử phiếu khảo sát phụ huynh: mã trong khao-sat/phu-huynh/cau-hoi.js khớp với docs/firestore.rules (bản 7),
// khớp với js/firestore-rest.js (bảng theo dõi) và khao-sat/phieu.json (xoá sau 24 tháng). Chạy: node --test tests/*.test.js
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { pathToFileURL } = require("node:url");

const goc = (p) => path.join(__dirname, "..", p);
function napCauHoi() {
  const hop = { window: {} };
  vm.runInNewContext(fs.readFileSync(goc("khao-sat/phu-huynh/cau-hoi.js"), "utf8"), hop);
  return JSON.parse(JSON.stringify(hop.window.KHAO_SAT_PH));   // đưa về mảng/đối tượng của Node (vm khác realm)
}
const RULES = fs.readFileSync(goc("docs/firestore.rules"), "utf8");
const KHOI = RULES.slice(RULES.indexOf("function hopLeTraLoiPhuHuynh"), RULES.indexOf("match /khaoSat/"));
const dsChuoi = (s) => (s.match(/'[^']*'/g) || []).map((x) => x.slice(1, -1));

test("mỗi mã lựa chọn của phiếu đều có trong rules, và ngược lại", () => {
  const KS = napCauHoi();
  assert.ok(KHOI.length > 100, "không tìm thấy hopLeTraLoiPhuHuynh trong rules");
  const maRules = new Set(dsChuoi(KHOI));
  const maPhieu = new Set();
  KS.CAU.forEach((c) => (c.chon || []).forEach((ch) => { maPhieu.add(ch[0]); assert.ok(maRules.has(ch[0]), `câu ${c.so}: mã ${ch[0]} chưa có trong rules`); }));
  KS.TRUONG.forEach((k) => assert.ok(maRules.has(k), `trường ${k} chưa có trong rules`));
  // Mã nào trong rules cũng phải là mã lựa chọn, tên trường hoặc phiên bản phiếu
  for (const m of maRules) assert.ok(maPhieu.has(m) || KS.TRUONG.includes(m) || m === KS.PHIEN_BAN, `rules có mã lạ: ${m}`);
});

test("danh sách trường, phiên bản, mã phiếu và giới hạn chữ khớp rules", () => {
  const KS = napCauHoi();
  const hasOnly = dsChuoi(/keys\(\)\.hasOnly\(\[([^\]]*)\]\)/.exec(KHOI)[1]);
  assert.deepEqual(hasOnly, KS.TRUONG);
  const hasAll = dsChuoi(/keys\(\)\.hasAll\(\[([^\]]*)\]\)/.exec(KHOI)[1]);
  const batBuoc = ["phienBan", "luc"];
  KS.CAU.forEach((c) => { if (c.batBuoc && !c.hienKhi) { if (c.kyNang) c.kyNang.forEach((k) => batBuoc.push(k[0])); else batBuoc.push(c.ma); } });
  assert.deepEqual(hasAll.slice().sort(), batBuoc.slice().sort());
  assert.ok(KHOI.includes(`d.phienBan in ['${KS.PHIEN_BAN}']`));
  assert.match(RULES, new RegExp(`function phieuDangMo\\(\\) \\{\\s*return \\[[^\\]]*'${KS.MA_PHIEU}'`));
  KS.TRUONG_TU_DO.forEach((k) => assert.ok(KHOI.includes(`chuoi(d.${k}, ${KS.TU_DO_TOI_DA})`), k));
  const c13 = KS.CAU.find((c) => c.ma === "c13");
  assert.ok(KHOI.includes(`'ban'], ${c13.toiDa})`));
});

test("bảng theo dõi chỉ tải câu chọn, không tải câu tự do", async () => {
  const KS = napCauHoi();
  const R = await import(pathToFileURL(goc("js/firestore-rest.js")).href);
  assert.deepEqual(R.TRUONG_KHAO_SAT, KS.TRUONG.filter((k) => !["phienBan", "luc"].includes(k) && !KS.TRUONG_TU_DO.includes(k)));
});

test("khao-sat/phieu.json có phiếu đang mở, ngày đóng hợp lệ", () => {
  const KS = napCauHoi();
  const cauHinh = JSON.parse(fs.readFileSync(goc("khao-sat/phieu.json"), "utf8"));
  const p = cauHinh.phieu.find((x) => x.ma === KS.MA_PHIEU);
  assert.ok(p, "thiếu phiếu trong phieu.json");
  cauHinh.phieu.forEach((x) => assert.ok(x.dongNgay === null || /^\d{4}-\d{2}-\d{2}$/.test(x.dongNgay), x.ma));
});

test("xoá câu trả lời khảo sát: chỉ phiếu đã đóng quá 24 tháng", () => {
  const T = require(goc("tools/xoa-tai-khoan-cu.js"));
  const ch = { thangLuu: 24, phieu: [{ ma: "a", dongNgay: null }, { ma: "b", dongNgay: "2027-06-30" }, { ma: "c", dongNgay: "2024-01-15" }] };
  assert.equal(T.hanXoaPhieu(ch.phieu[0], 24), null);
  assert.equal(new Date(T.hanXoaPhieu(ch.phieu[1], 24)).toISOString().slice(0, 10), "2029-06-30");
  assert.deepEqual(T.phieuQuaHan(ch, new Date("2026-12-16T00:00:00Z")).map((p) => p.ma), ["c"]);
  assert.deepEqual(T.phieuQuaHan(ch, new Date("2029-06-30T00:00:00Z")).map((p) => p.ma), ["b", "c"]);
  assert.deepEqual(T.phieuQuaHan(T.docCauHinhPhieu(), new Date("2100-01-01")).map((p) => p.ma), []);   // phiếu đang mở: không xoá
  assert.ok(T.docCo(["--khong-khao-sat"]).khaoSat === false && T.docCo([]).khaoSat === true);
});
