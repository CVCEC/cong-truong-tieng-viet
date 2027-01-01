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
  assert.equal(dv("h", "o", "c", "nang"), "hờ – óc – nặng – học");
  assert.equal(dv("th", "a", "ch", "sac"), "thờ – ách – sắc – thách");
  assert.equal(dv("s", "a", "ch", "sac"), "sờ – ách – sắc – sách");
  assert.equal(dv("c", "oa", "", "huyen"), "quờ – a – qua – huyền – quà");
  assert.equal(dv("ng", "ươ", "i", "huyen"), "ngờ – ươi – ngươi – huyền – người");
  assert.equal(dv("m", "a", "", "ngang"), "mờ – a – ma");
  assert.equal(dv("", "a", "n", "sac"), "an – sắc – án");
});

test("phiên âm IPA rút gọn giọng Hà Nội và Sài Gòn (không ghi thanh)", () => {
  assert.equal(B.ipaTieng("b", "a", "", "huyen", "hanoi"), "/ɓaː/");
  assert.equal(B.ipaTieng("b", "a", "", "huyen", "saigon"), "/ɓaː/");
  assert.equal(B.ipaTieng("t", "iê", "ng", "sac", "hanoi"), "/tiəŋ/");
  assert.equal(B.ipaTieng("h", "o", "c", "nang", "hanoi"), "/hɔk/");
  assert.equal(B.ipaTieng("tr", "e", "", "ngang", "saigon"), "/ʈɛ/");
  assert.equal(B.ipaTieng("m", "a", "y", "ngang", "hanoi"), "/maj/");
  assert.equal(B.ipaTieng("c", "oa", "", "huyen", "hanoi"), "/kwaː/");
  assert.equal(B.ipaTieng("m", "a", "", "nga", "saigon"), "/maː/");
  assert.equal(B.ipaTieng("x", "a", "nh", "ngang", "saigon"), "/san/");
});

// Quy ước IPA rút gọn (CVCEC 13-12-2026): bám chính tả, tham chiếu Wikipedia "Vietnamese phonology"; thanh ghi bằng tên.
// Quy ước: README, "Quy ước IPA". Bộ mẫu bắt buộc khớp (IPA, tên thanh VI, tên thanh EN).
const MAU_CVCEC = {
  "học": ["/hɔk/", "nặng", "heavy (low, cut off)"], "trường": ["/ʈɨəŋ/", "huyền", "falling"], "nước": ["/nɨək/", "sắc", "rising"],
  "phở": ["/fəː/", "hỏi", "dipping"], "khoẻ": ["/xwɛ/", "hỏi", "dipping"], "nhà": ["/ɲaː/", "huyền", "falling"],
  "xanh": ["/saɲ/", "ngang", "level"], "cách": ["/kac/", "sắc", "rising"], "ông": ["/oŋ/", "ngang", "level"],
  "việt": ["/viət/", "nặng", "heavy (low, cut off)"], "rượu": ["/rɨəw/", "nặng", "heavy (low, cut off)"], "gì": ["/zi/", "huyền", "falling"],
  "quả": ["/kwaː/", "hỏi", "dipping"], "thích": ["/tʰic/", "sắc", "rising"], "ăn": ["/an/", "ngang", "level"],
  "đẹp": ["/ɗɛp/", "nặng", "heavy (low, cut off)"], "chị": ["/ci/", "nặng", "heavy (low, cut off)"], "uống": ["/uəŋ/", "sắc", "rising"],
  "bàn": ["/ɓaːn/", "huyền", "falling"], "tay": ["/taj/", "ngang", "level"], "mã": ["/maː/", "ngã", "broken rising"],
  "cứu": ["/kɨw/", "sắc", "rising"], "huỳnh": ["/hwiɲ/", "huyền", "falling"], "khuếch": ["/xwec/", "sắc", "rising"],
  "nhúng": ["/ɲuŋ/", "sắc", "rising"], "xinh": ["/siɲ/", "ngang", "level"], "bệnh": ["/ɓeɲ/", "nặng", "heavy (low, cut off)"]
};
test("phiên âm IPA rút gọn – bộ mẫu CVCEC 13-12-2026 và tên thanh VI/EN", () => {
  for (const w in MAU_CVCEC) {
    const t = B.tachTieng(w); assert.ok(t, w);
    assert.equal(B.ipaTieng(t.dau, t.van, t.cuoi, t.thanh, "hanoi"), MAU_CVCEC[w][0], w);
    assert.equal(B.tenThanh(t.thanh, "vi"), MAU_CVCEC[w][1], w);
    assert.equal(B.tenThanh(t.thanh, "en"), MAU_CVCEC[w][2], w);
  }
});

const CAM = /[ʔ\u031A\u031F\u0361ˀ˥˦˧˨˩]/u;
test("ký hiệu IPA của Bảng âm chỉ dùng ký tự IPA cơ bản (không ʔ ̚ ̟ ͡ ˀ ˥˦˧˨˩)", () => {
  const hop = /^[acefhijklmnoprstuvwxzɓɗɛɔəɨɣŋɲʈʂʰː]+$/u;
  [B.AM_DAU, B.NGUYEN_AM, B.NGUYEN_AM_DOI, B.AM_DEM, B.AM_CUOI].forEach(ds => ds.forEach(a => assert.match(a.ipa, hop, a.ma + " " + a.ipa)));
  // mọi tiếng Bảng âm ghép được, mọi thanh
  const G = require("../luyen-noi/ghep-tieng.js");
  let so = 0;
  G.AM_DAU.forEach(d => G.VAN.forEach(v => G.AM_CUOI.forEach(c => {
    if (!G.hopLe(d.ma, v.ma, c.ma)) return;
    G.thanhDung(c.ma).forEach(t => {
      const p = B.ipaTieng(d.ma, v.ma, c.ma, t, "hanoi");
      assert.doesNotMatch(p, CAM, p); assert.match(p.slice(1, -1), hop, p); so++;
    });
  })));
  assert.ok(so > 1000, "chỉ thử " + so);
  assert.equal(B.THANH_IPA, undefined, "bỏ bảng ký hiệu thanh");
});

test("6 thanh có tên VI/EN và mô tả ngắn; đường cao độ vẫn theo số Kirby (2011)", () => {
  assert.deepEqual(B.THANH.map(t => t.tenEn), ["level", "falling", "rising", "dipping", "broken rising", "heavy (low, cut off)"]);
  B.THANH.forEach(t => { assert.ok(t.moTa && t.moTa.vi && t.moTa.en, t.ma); assert.doesNotMatch(t.moTa.vi + t.moTa.en, CAM); });
  const C = require("../luyen-noi/cao-do.js");
  assert.deepEqual(["ngang", "huyen", "sac", "hoi", "nga", "nang"].map(t => C.MAU.hanoi[t].chao), ["33", "32", "24", "312", "3ˀ5", "21ˀ"]);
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
  for (const w of ["bờ", "cờ", "dờ", "giờ", "a", "á", "ớ", "huyền", "thanh ngang", "bà", "an", "oc"]) assert.ok(chu.includes(w), w);
  for (const x of ds) assert.equal(x.ma, ChamCau.maCau(x.chu));
  assert.equal(new Set(ds.map(x => x.ma)).size, ds.length);
});
