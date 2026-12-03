// Kiểm thử đồng ý của cha mẹ theo nơi ở (js/dong-y.js). Chạy: node --test tests/*.test.js
// Quy tắc 03-12-2026: dưới 13 mọi nơi; Canada dưới 14; EU/EEA/Anh dưới 16. Không thu ngày sinh.
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const nap = () => import(pathToFileURL(path.join(__dirname, "../js/dong-y.js")).href);

test("ngưỡng theo nước: CA 14, EU/EEA/Anh 16, nơi khác 13", async () => {
  const D = await nap();
  assert.equal(D.nguongDongY("CA"), 14);
  for (const n of ["FR", "DE", "IE", "GB", "NO", "IS", "LI", "RE"]) assert.equal(D.nguongDongY(n), 16, n);
  for (const n of ["US", "VN", "AU", "JP", "CH", ""]) assert.equal(D.nguongDongY(n), 13, n);
  assert.equal(new Set(D.NUOC_16).size, D.NUOC_16.length, "không trùng mã nước");
});

test("dưới 13 tuổi: luôn cần cha mẹ đồng ý, ở mọi nơi", async () => {
  const D = await nap();
  for (const nhomTuoi of D.DUOI_13) for (const nuoc of ["CA", "FR", "US", "VN"]) {
    assert.equal(D.canChaMeDongY({ nhomTuoi, nuoc }), true, nhomTuoi + nuoc);
    assert.equal(D.canHoiTuoi({ nhomTuoi, nuoc }), false);
  }
});

test("13–17 ở Canada / EU / Anh: hỏi có/không; chưa trả lời coi như cần cha mẹ", async () => {
  const D = await nap();
  for (const nuoc of ["CA", "FR", "GB"]) {
    assert.equal(D.canHoiTuoi({ nhomTuoi: "13-17", nuoc }), true);
    assert.equal(D.canChaMeDongY({ nhomTuoi: "13-17", nuoc }), true, "chưa trả lời");
    assert.equal(D.canChaMeDongY({ nhomTuoi: "13-17", nuoc, duoiNguong: true }), true);
    assert.equal(D.canChaMeDongY({ nhomTuoi: "13-17", nuoc, duoiNguong: false }), false);
    assert.equal(D.canHoiTuoiNguoiDangKy("13-17", nuoc), true);
  }
});

test("13–17 nơi khác và người lớn: không hỏi, không cần cha mẹ", async () => {
  const D = await nap();
  for (const nuoc of ["US", "VN"]) {
    assert.equal(D.canHoiTuoi({ nhomTuoi: "13-17", nuoc }), false);
    assert.equal(D.canChaMeDongY({ nhomTuoi: "13-17", nuoc }), false);
    assert.equal(D.canHoiTuoiNguoiDangKy("13-17", nuoc), false);
  }
  for (const nhomTuoi of ["18-34", "35-54", "55+"]) assert.equal(D.canChaMeDongY({ nhomTuoi, nuoc: "CA" }), false);
  assert.equal(D.canHoiTuoiNguoiDangKy("18+", "CA"), false);
});

test("hồ sơ thiếu hoặc chưa có nhóm tuổi: an toàn cho trẻ (cần cha mẹ)", async () => {
  const D = await nap();
  assert.equal(D.canChaMeDongY(null), true);
  assert.equal(D.canChaMeDongY({ nuoc: "US" }), true);
});

test("danh sách NUOC_16 khớp với nuoc16() trong docs/firestore.rules", async () => {
  const D = await nap();
  const rules = require("node:fs").readFileSync(path.join(__dirname, "../docs/firestore.rules"), "utf8");
  const m = /function nuoc16\(n\)\s*\{\s*return n in \[([^\]]+)\]/.exec(rules);
  assert.ok(m, "tìm thấy nuoc16 trong rules");
  const trongRules = m[1].match(/'([A-Z]{2})'/g).map((x) => x.slice(1, 3)).sort();
  assert.deepEqual(trongRules, [...D.NUOC_16].sort());
});
