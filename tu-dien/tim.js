/*!
 * tim.js – Tìm từ cho trang Từ điển Việt – Anh (vietclass.cvcec.org/tu-dien/; bản đầy đủ, CVCEC duyệt 11-12-2026).
 * Tự viết cho Trường Tiếng Việt Của Em (CVCEC). Dùng chung cho trình duyệt (window.TuDienTim) và Node (tests/tu-dien.test.js).
 *
 * - Chạy hoàn toàn trên máy: không lưu, không gửi chữ người học gõ đi đâu.
 * - So sánh sau khi chuẩn hoá NFC, không phân biệt hoa thường; dấu kiểu cũ/mới coi như nhau (hòa = hoà).
 * - Gõ KHÔNG dấu thì so với chữ đã bỏ dấu ("pho" → phở, phố); gõ CÓ dấu thì phải đúng dấu ("phở" → phở).
 * - Tìm hai chiều: chữ Việt của từ và nghĩa tiếng Anh ("mother" → mẹ), kể cả câu giải thích và nghĩa trong câu ca dao.
 * - moRong(DL): đổi dữ liệu dạng gọn của /chung/tu-dien.js về dạng đầy đủ (xem tools/tao-tu-dien.js, ghiDuLieu)
 *   và tính sẵn chữ đã chuẩn hoá để tìm nhanh trên điện thoại.
 */
(function (goc, tao) {
  if (typeof module === "object" && module.exports) module.exports = tao();
  else goc.TuDienTim = tao();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var DAU_MOI = { "òa": "oà", "óa": "oá", "ỏa": "oả", "õa": "oã", "ọa": "oạ", "òe": "oè", "óe": "oé", "ỏe": "oẻ", "õe": "oẽ", "ọe": "oẹ",
    "ùy": "uỳ", "úy": "uý", "ủy": "uỷ", "ũy": "uỹ", "ụy": "uỵ" };

  // Tên thanh hiện cạnh phiên âm IPA rút gọn (CVCEC 13-12-2026; giống TEN_THANH của venhaem tools/ipa.js và THANH của
  // luyen-noi/bang-am.js). Mã số theo trường q của dữ liệu: 0 ngang, 1 huyền, 2 sắc, 3 hỏi, 4 ngã, 5 nặng.
  var THANH = ["ngang", "huyen", "sac", "hoi", "nga", "nang"];
  var TEN_THANH = {
    vi: { ngang: "ngang", huyen: "huyền", sac: "sắc", hoi: "hỏi", nga: "ngã", nang: "nặng" },
    en: { ngang: "level", huyen: "falling", sac: "rising", hoi: "dipping", nga: "broken rising", nang: "heavy (low, cut off)" },
    enNgan: { nang: "heavy" }
  };
  /** Tên thanh của một mục: ["huyen", "ngang"] → "huyền · ngang" / "falling · level" (một tiếng: tên đầy đủ). */
  function tenThanh(ds, nn) {
    var en = nn === "en";
    return (ds || []).map(function (t) {
      if (en && ds.length > 1 && TEN_THANH.enNgan[t]) return TEN_THANH.enNgan[t];
      return TEN_THANH[en ? "en" : "vi"][t] || "";
    }).join(" · ");
  }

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

  /**
   * Dạng gọn → dạng đầy đủ. Mỗi từ: { id, tu, en: [nghĩa ngắn], giai: [câu giải thích], cau: [nghĩa trong câu ca dao],
   *   chuDe, ipa, thanh: ["huyen", "ngang"], tep?, hinh?: "/tu-dien/hinh/<tệp>", vd?: {vi, en, goc, bai:{vi,en}, url}, nguon: [{goc, bai:{vi,en}, url, en, loai}] }.
   * loai: 0 nghĩa ngắn, 1 câu giải thích, 2 nghĩa trong câu ca dao. Dữ liệu đã ở dạng đầy đủ thì giữ nguyên.
   */
  function moRong(DL) {
    if (!DL || !DL.tu || !DL.bai) return DL;
    var bai = DL.bai.map(function (b) { return { goc: b[0], bai: { vi: b[1], en: b[2] || b[1] }, url: b[3] }; });
    var tu = DL.tu.map(function (o) {
      var l = o.l || "", en = [], giai = [], cau = [];
      o.n.forEach(function (x, i) { var k = l.charAt(i); (k === "1" ? giai : k === "2" ? cau : en).push(x); });
      var m = { id: o.i, tu: o.t, en: en, giai: giai, cau: cau, chuDe: o.c, ipa: o.p,
        thanh: String(o.q || "").split("").map(function (k) { return THANH[+k]; }).filter(Boolean),
        nguon: o.s.map(function (s) { var b = bai[s[0]]; return { goc: b.goc, bai: b.bai, url: b.url, en: o.n[s[1]], loai: +(l.charAt(s[1]) || 0) }; }) };
      if (o.v) { var bv = bai[o.v[2]]; m.vd = { vi: o.v[0], en: o.v[1] || "", goc: bv.goc, bai: bv.bai, url: bv.url }; }
      if (o.a) m.tep = o.a;
      if (o.h) m.hinh = "/tu-dien/hinh/" + o.h;
      return m;
    });
    return { soTu: DL.soTu, chuDe: DL.chuDe, goc: DL.goc, tu: tu };
  }

  /** Mọi nghĩa của một mục (nghĩa ngắn, câu giải thích, nghĩa trong câu ca dao). */
  function moiNghia(muc) { return (muc.en || []).concat(muc.giai || [], muc.cau || []); }
  /** Chữ đã chuẩn hoá của một mục (tính một lần, giữ trong thuộc tính ẩn _c). */
  function chuMuc(muc) {
    if (!muc._c) {
      var c = { tu: chuan(muc.tu), en: moiNghia(muc).map(chuan) };
      c.tuKd = boDau(c.tu);
      try { Object.defineProperty(muc, "_c", { value: c, enumerable: false }); } catch (e) { return c; }
    }
    return muc._c;
  }

  /** Chuẩn bị chữ gõ một lần cho cả lượt tìm. */
  function chuanBiQ(q) {
    if (q && typeof q === "object") return q;
    var qc = chuan(q), dau = coDau(qc);
    return { qc: qc, dau: dau, qq: dau ? qc : boDau(qc) };
  }
  /** Điểm khớp (số nhỏ = khớp tốt hơn); -1 = không khớp. */
  function diem(muc, q) {
    var Q = chuanBiQ(q), qc = Q.qc, dau = Q.dau, qq = Q.qq;
    if (!qc) return 0;
    var c = chuMuc(muc), tu = dau ? c.tu : c.tuKd;
    if (tu === qq) return 0;
    if (tu.indexOf(qq + " ") === 0) return 1;
    if ((" " + tu + " ").indexOf(" " + qq + " ") >= 0) return 2;
    if (!dau) {
      for (var i = 0; i < c.en.length; i++) {
        var en = c.en[i];
        if (en === qc || en === "to " + qc || en.replace(/^(a|an|the) /, "") === qc) return 3;
        if (tachChu(en).indexOf(qc) >= 0) return 4;
      }
    }
    if (tu.indexOf(qq) === 0) return 5;
    if (tu.indexOf(qq) >= 0) return 6;
    if (!dau) for (var j = 0; j < c.en.length; j++) if (c.en[j].indexOf(qc) >= 0) return 7;
    return -1;
  }

  /**
   * Tìm trong danh sách từ. tuyChon: { chuDe: "mon-an" | "", coHinh: true (chỉ từ có hình minh hoạ) }.
   * Trả về các mục khớp, khớp tốt trước; cùng mức thì giữ thứ tự ABC của dữ liệu.
   */
  function tim(ds, q, tuyChon) {
    var cd = (tuyChon && tuyChon.chuDe) || "", coHinh = !!(tuyChon && tuyChon.coHinh);
    var ra = [], Q = chuanBiQ(q || "");
    for (var i = 0; i < ds.length; i++) {
      var m = ds[i];
      if (cd && m.chuDe !== cd) continue;
      if (coHinh && !m.hinh) continue;
      var d = diem(m, Q);
      if (d >= 0) ra.push({ m: m, d: d, i: i });
    }
    ra.sort(function (a, b) { return a.d - b.d || a.i - b.i; });
    return ra.map(function (x) { return x.m; });
  }

  return { chuan: chuan, boDau: boDau, coDau: coDau, diem: diem, tim: tim, moRong: moRong, moiNghia: moiNghia,
    tenThanh: tenThanh, TEN_THANH: TEN_THANH, THANH: THANH };
});
