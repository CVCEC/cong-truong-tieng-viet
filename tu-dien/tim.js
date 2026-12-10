/*!
 * tim.js – Tìm từ cho trang Từ điển Việt – Anh (vietclass.cvcec.org/tu-dien/, bản thử 10-12-2026).
 * Tự viết cho Trường Tiếng Việt Của Em (CVCEC). Dùng chung cho trình duyệt (window.TuDienTim) và Node (tests/tu-dien.test.js).
 *
 * - Chạy hoàn toàn trên máy: không lưu, không gửi chữ người học gõ đi đâu.
 * - So sánh sau khi chuẩn hoá NFC, không phân biệt hoa thường; dấu kiểu cũ/mới coi như nhau (hòa = hoà).
 * - Gõ KHÔNG dấu thì so với chữ đã bỏ dấu ("pho" → phở, phố); gõ CÓ dấu thì phải đúng dấu ("phở" → phở).
 * - Tìm hai chiều: chữ Việt của từ và nghĩa tiếng Anh ("mother" → mẹ).
 */
(function (goc, tao) {
  if (typeof module === "object" && module.exports) module.exports = tao();
  else goc.TuDienTim = tao();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var DAU_MOI = { "òa": "oà", "óa": "oá", "ỏa": "oả", "õa": "oã", "ọa": "oạ", "òe": "oè", "óe": "oé", "ỏe": "oẻ", "õe": "oẽ", "ọe": "oẹ",
    "ùy": "uỳ", "úy": "uý", "ủy": "uỷ", "ũy": "uỹ", "ụy": "uỵ" };

  function nfc(s) { return String(s == null ? "" : s).normalize("NFC"); }
  /** Chuẩn để so: NFC, chữ thường, gộp khoảng trắng, dấu kiểu mới. */
  function chuan(s) {
    return nfc(s).toLowerCase().replace(/\s+/g, " ").trim().replace(/[a-zà-ỹđ]+/g, function (t) {
      var k = t.slice(-2);
      return DAU_MOI[k] && t.charAt(0) !== "q" ? t.slice(0, -2) + DAU_MOI[k] : t;
    });
  }
  /** Bỏ dấu tiếng Việt (đ → d). */
  function boDau(s) {
    return chuan(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").normalize("NFC");
  }
  /** Chuỗi gõ có dấu tiếng Việt không? */
  function coDau(s) { return chuan(s) !== boDau(s); }
  function tachChu(s) { return s.split(/[^a-z0-9à-ỹđ']+/).filter(Boolean); }

  /** Điểm khớp (số nhỏ = khớp tốt hơn); -1 = không khớp. */
  function diem(muc, q) {
    var qc = chuan(q);
    if (!qc) return 0;
    var dau = coDau(qc), qk = boDau(qc);
    var tu = dau ? chuan(muc.tu) : boDau(muc.tu), qq = dau ? qc : qk;
    if (tu === qq) return 0;
    if (tu.indexOf(qq + " ") === 0) return 1;
    if ((" " + tu + " ").indexOf(" " + qq + " ") >= 0) return 2;
    if (!dau) {
      for (var i = 0; i < muc.en.length; i++) {
        var en = chuan(muc.en[i]);
        if (en === qc || en === "to " + qc || en.replace(/^(a|an|the) /, "") === qc) return 3;
        if (tachChu(en).indexOf(qc) >= 0) return 4;
      }
    }
    if (tu.indexOf(qq) === 0) return 5;
    if (tu.indexOf(qq) >= 0) return 6;
    if (!dau) for (var j = 0; j < muc.en.length; j++) if (chuan(muc.en[j]).indexOf(qc) >= 0) return 7;
    return -1;
  }

  /**
   * Tìm trong danh sách từ. tuyChon: { chuDe: "mon-an" | "" }.
   * Trả về các mục khớp, khớp tốt trước; cùng mức thì giữ thứ tự ABC của dữ liệu.
   */
  function tim(ds, q, tuyChon) {
    var cd = (tuyChon && tuyChon.chuDe) || "";
    var ra = [];
    for (var i = 0; i < ds.length; i++) {
      var m = ds[i];
      if (cd && m.chuDe !== cd) continue;
      var d = diem(m, q || "");
      if (d >= 0) ra.push({ m: m, d: d, i: i });
    }
    ra.sort(function (a, b) { return a.d - b.d || a.i - b.i; });
    return ra.map(function (x) { return x.m; });
  }

  return { chuan: chuan, boDau: boDau, coDau: coDau, diem: diem, tim: tim };
});
