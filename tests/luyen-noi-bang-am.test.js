// Kiểm thử thẻ Bảng âm (luyen-noi/bang-am.js): phiên âm IPA, đánh vần, bảng vần, danh sách câu cần giọng.
// Chạy: node --test tests/*.test.js
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const B = require("../luyen-noi/bang-am.js");
const ChamCau = require("../luyen-noi/cham-cau.js");

const dv = (d, v, c, t) => B.danhVan(d, v, c, t).map(x => x.chu).join(" – ");

test("đánh vần theo cách của lớp tiếng Việt", () => {
  assert.equal(dv("b", "a", "", "huyen"), "bờ – a – ba – huyền – bà");
  assert.equal(dv("b", "a", "n", "huyen"), "bờ – an – ban – huyền – bàn");
  assert.equal(dv("h", "o", "c", "nang"), "hờ – oc – hoc – nặng – học");
  assert.equal(dv("c", "oa", "", "huyen"), "quờ – a – qua – huyền – quà");
  assert.equal(dv("ng", "ươ", "i", "huyen"), "ngờ – ươi – ngươi – huyền – người");
  assert.equal(dv("m", "a", "", "ngang"), "mờ – a – ma");
  assert.equal(dv("", "a", "n", "sac"), "an – sắc – án");
});

test("phiên âm IPA giọng Hà Nội và Sài Gòn", () => {
  assert.equal(B.ipaTieng("b", "a", "", "huyen", "hanoi"), "/ʔɓaː˨˩/");
  assert.equal(B.ipaTieng("b", "a", "", "huyen", "saigon"), "/ʔɓaː˨˩/");
  assert.equal(B.ipaTieng("t", "iê", "ng", "sac", "hanoi"), "/tiəŋ˧˦/");
  assert.equal(B.ipaTieng("h", "o", "c", "nang", "hanoi"), "/hawk͡p̚˧˨ʔ/");
  assert.equal(B.ipaTieng("tr", "e", "", "ngang", "saigon"), "/ʈɛ˧˧/");
  assert.equal(B.ipaTieng("m", "a", "y", "ngang", "hanoi"), "/maj˧˧/");
  assert.equal(B.ipaTieng("c", "oa", "", "huyen", "hanoi"), "/kwaː˨˩/");
  assert.equal(B.ipaTieng("m", "a", "", "nga", "saigon"), "/maː˨˩˦/");
});

// Quy ước Wiktionary (CVCEC 12-12-2026, chị Trang duyệt "cách 2"): IPA giọng Hà Nội chép từ các mục từ Wiktionary
// (dòng "Hà Nội", Module:vi-pron), đối chiếu ngày 12-12-2026. Quy ước: README, "Quy ước IPA".
const MAU_WIKT = {
  ma: "/maː˧˧/", "má": "/maː˧˦/", "mà": "/maː˨˩/", "mả": "/maː˧˩/", "mã": "/maː˦ˀ˥/", "mạ": "/maː˧˨ʔ/",
  "phở": "/fəː˧˩/", "nước": "/nɨək̚˧˦/", "gà": "/ɣaː˨˩/", "trường": "/t͡ɕɨəŋ˨˩/", "việt": "/viət̚˧˨ʔ/",
  "khoẻ": "/xwɛ˧˩/", "nhà": "/ɲaː˨˩/", "quả": "/kwaː˧˩/", "gì": "/zi˨˩/", "cách": "/kajk̟̚˧˦/", "bánh": "/ʔɓajŋ̟˧˦/",
  "ông": "/ʔəwŋ͡m˧˧/", "ăn": "/ʔan˧˧/", // ghi ʔ cho tiếng không có phụ âm đầu ở mọi nơi (từ 12-12-2026)
  "gi": "/zi˧˧/", "tiếng": "/tiəŋ˧˦/", "chị": "/t͡ɕi˧˨ʔ/", "đẹp": "/ʔɗɛp̚˧˨ʔ/", "xanh": "/sajŋ̟˧˧/", "uống": "/ʔuəŋ˧˦/",
  "thích": "/tʰïk̟̚˧˦/", "xinh": "/sïŋ˧˧/", "huỳnh": "/hwïŋ̟˨˩/", "khuếch": "/xwəjk̟̚˧˦/", "nhúng": "/ɲʊwŋ͡m˧˦/",
  "múc": "/mʊwk͡p̚˧˦/", "rượu": "/ziəw˧˨ʔ/", "cứu": "/kiw˧˦/", "học": "/hawk͡p̚˧˨ʔ/"
};
test("phiên âm IPA – bộ mẫu Wiktionary 12-12-2026 (Hà Nội)", () => {
  const ipa = w => { const t = B.tachTieng(w); assert.ok(t, w); return B.ipaTieng(t.dau, t.van, t.cuoi, t.thanh, "hanoi"); };
  for (const w in MAU_WIKT) assert.equal(ipa(w), MAU_WIKT[w], w);
});

test("ký hiệu IPA của Bảng âm là đúng ký tự Unicode trong bảng IPA", () => {
  const hop = /^[acefhijklmnopstuvwxzïɓɗɛɔəɨʊɣŋɲɕʰːʔ\u031A\u031F\u0361]+$/u;
  [B.AM_DAU, B.NGUYEN_AM, B.NGUYEN_AM_DOI, B.AM_DEM, B.AM_CUOI].forEach(ds => ds.forEach(a => assert.match(a.ipa, hop, a.ma + " " + a.ipa)));
  for (const t of ["ngang", "huyen", "sac", "hoi", "nga", "nang"]) {
    const p = B.ipaTieng("m", "a", "", t, "hanoi");
    assert.match(p, /^\/maː[\u02E5-\u02E9\u02C0ʔ]+\/$/u, t + " " + p);
    assert.equal(/\u02C0/.test(p), t === "nga", t + ": ˀ chỉ ở ngã");
    assert.equal(/ʔ\/$/.test(p), t === "nang", t + ": ʔ cuối chỉ ở nặng");
  }
  for (const g in B.THANH_IPA) for (const t in B.THANH_IPA[g]) assert.match(B.THANH_IPA[g][t], /^[\u02E5-\u02E9\u02C0ʔ]+$/u, g + " " + t);
});

test("chữ IPA thanh điệu tách khỏi đường mẫu: đường cao độ vẫn theo số Kirby (2011)", () => {
  const C = require("../luyen-noi/cao-do.js");
  assert.deepEqual(["ngang", "huyen", "sac", "hoi", "nga", "nang"].map(t => C.MAU.hanoi[t].chao), ["33", "32", "24", "312", "3ˀ5", "21ˀ"]);
  assert.deepEqual(B.THANH_IPA.hanoi, { ngang: "˧˧", huyen: "˨˩", sac: "˧˦", hoi: "˧˩", nga: "˦ˀ˥", nang: "˧˨ʔ" });
});

test("bảng vần có đủ ba nhóm, có cả vần tắc, không trùng", () => {
  const bv = B.bangVan();
  const tat = bv.mo.concat(bv.cuoi, bv.dem).map(x => x.chu);
  assert.equal(new Set(tat).size, tat.length);
  for (const v of ["a", "ia", "ưa", "an", "anh", "ach", "oc", "iêng", "ươu", "oa", "oang", "uyên", "uya", "uynh"]) assert.ok(tat.includes(v), v);
  assert.ok(!tat.includes("ing") && !tat.includes("êng"), "không có vần ing, êng");
});

test("tách tiếng ví dụ ra âm đầu, vần, âm cuối, thanh", () => {
  assert.deepEqual(B.tachTieng("quà"), { dau: "c", van: "oa", cuoi: "", thanh: "huyen" });
  assert.deepEqual(B.tachTieng("sách"), { dau: "s", van: "a", cuoi: "ch", thanh: "sac" });
  const tat = [].concat(...[B.AM_DAU, B.NGUYEN_AM, B.NGUYEN_AM_DOI, B.AM_DEM, B.AM_CUOI].map(ds => ds.flatMap(a => a.vd || [])));
  for (const w of tat) assert.ok(B.tachTieng(w), "tách được " + w);
});

test("danh sách câu cần giọng mẫu: có âm đọc theo âm, mã khớp cách tính của trang", () => {
  const ds = B.tatCaAm();
  const chu = ds.map(x => x.chu);
  for (const w of ["bờ", "cờ", "dờ", "di", "a", "á", "ớ", "huyền", "thanh ngang", "bà", "an", "oc"]) assert.ok(chu.includes(w), w);
  for (const x of ds) assert.equal(x.ma, ChamCau.maCau(x.chu));
  assert.equal(new Set(ds.map(x => x.ma)).size, ds.length);
});
