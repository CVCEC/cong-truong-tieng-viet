/*!
 * tai-nguyen.js – Trang Tài nguyên của cổng (vietclass.cvcec.org/tai-nguyen/, CVCEC duyệt 15-12-2026).
 * Tự viết cho Trường Tiếng Việt Của Em (CVCEC).
 *
 * - Chỉ gom phiếu bài tập in được của baihoc.cvcec.org. Dữ liệu: /chung/tai-nguyen.js (window.CONG_TAI_NGUYEN),
 *   sinh bằng node tools/tao-tai-nguyen.js từ kho baihoc; không sửa tay.
 * - Tìm theo số bài hoặc tên bài (VI/EN), không phân biệt dấu, chuẩn hoá NFC; lọc Tất cả · Phiếu âm · Phiếu đọc.
 *   Chạy hoàn toàn trên máy; không lưu gì (không localStorage, không sessionStorage).
 * - Song ngữ: chữ giao diện theo CONG (cong.js, sự kiện "ttv-ngon-ngu"); tên bài tiếng Việt giữ lang="vi".
 * - Link sang baihoc.cvcec.org mở cùng tab (quy tắc 2). Không dùng window.top.
 */
(function () {
  "use strict";

  var DL = window.CONG_TAI_NGUYEN || { phieu: [] };
  var GOC = "https://baihoc.cvcec.org/";
  var o = document.getElementById("tn-o"), nutXoa = document.getElementById("tn-xoa");
  var luoi = document.getElementById("tn-luoi"), dem = document.getElementById("tn-dem"), khong = document.getElementById("tn-khong");
  var chip = document.querySelectorAll(".tn-chip[data-loai]");
  if (!o || !luoi) return;
  var loai = "";

  function nn() { return (window.CONG && window.CONG.ngonNgu && window.CONG.ngonNgu() === "en") ? "en" : "vi"; }
  function T(k) {
    var c = (window.CONG && window.CONG.chu && window.CONG.chu()) || {};
    if (c[k] != null) return c[k];
    var g = window.CONG_CHU || {};
    return (g[nn()] && g[nn()][k]) || (g.vi && g.vi[k]) || k;
  }
  function tao(the, lop, chu) { var e = document.createElement(the); if (lop) e.className = lop; if (chu != null) e.textContent = chu; return e; }
  function nfc(s) { return String(s == null ? "" : s).normalize("NFC"); }
  function boDau(s) {
    return nfc(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").normalize("NFC");
  }
  function tachTu(s) { return boDau(s).replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean); }
  function nhanBai(p) { return T(p.on ? "tnOn" : "tnBai").replace("{n}", p.so); }

  // Chữ để tìm của mỗi phiếu: "bai 29 lesson 29 van em em im um rhymes …" (ôn tập: "on tap 2 review 2 …")
  DL.phieu.forEach(function (p) {
    var dau = p.on ? ["on", "tap", "review"] : ["bai", "lesson"];
    p._tu = dau.concat([String(p.so)], tachTu(p.ten), tachTu(p.tenEn || ""));
  });

  // Mỗi chữ gõ phải khớp: chữ số khớp đúng số (gõ "2" không ra Bài 29), chữ cái khớp đầu một từ.
  function khop(p, tu) {
    return tu.every(function (t) {
      if (/^\d+$/.test(t)) return p._tu.indexOf(t) >= 0;
      return p._tu.some(function (w) { return w.indexOf(t) === 0; });
    });
  }

  function veThe(p) {
    var li = tao("li", "tn-the tn-the-" + p.loai);
    var dau = tao("div", "tn-the-dau");
    dau.appendChild(tao("span", "tn-so", nhanBai(p)));
    dau.appendChild(tao("span", "tn-nhan-loai", T(p.loai === "doc" ? "tnNhanDoc" : "tnNhanAm")));
    li.appendChild(dau);
    var ten = tao("p", "tn-ten", nfc(p.ten)); ten.lang = "vi"; li.appendChild(ten);
    if (nn() === "en" && p.tenEn) li.appendChild(tao("p", "tn-ten-en", p.tenEn));
    li.appendChild(tao("span", "tn-mo-cach")); // đẩy nút xuống đáy thẻ
    var a = tao("a", "ttv-nut tn-mo", T("tnMo"));
    a.href = GOC + p.thuMuc + "/" + (p.tep || "phieu-bai-tap.html"); // cùng tab
    a.setAttribute("aria-label", T("tnMoNhan").replace("{bai}", nhanBai(p)).replace("{ten}", nfc(p.ten)));
    li.appendChild(a);
    return li;
  }

  function veDanhSach() {
    var tu = tachTu(o.value);
    nutXoa.hidden = !o.value;
    var ds = DL.phieu.filter(function (p) { return (!loai || p.loai === loai) && khop(p, tu); });
    luoi.textContent = "";
    var frag = document.createDocumentFragment();
    ds.forEach(function (p) { frag.appendChild(veThe(p)); });
    luoi.appendChild(frag);
    dem.textContent = T("tnCo").replace("{n}", ds.length);
    khong.hidden = ds.length > 0;
  }

  function veLai() {
    o.placeholder = T("tnOGoiY");
    for (var i = 0; i < chip.length; i++) chip[i].setAttribute("aria-pressed", chip[i].getAttribute("data-loai") === loai ? "true" : "false");
    veDanhSach();
  }

  for (var i = 0; i < chip.length; i++) {
    chip[i].addEventListener("click", function () { loai = this.getAttribute("data-loai"); veLai(); });
  }
  o.addEventListener("input", veDanhSach);
  nutXoa.addEventListener("click", function () { o.value = ""; veDanhSach(); o.focus(); });
  if (window.CONG && window.CONG.khiDoiChu) window.CONG.khiDoiChu(veLai);
  else document.addEventListener("ttv-ngon-ngu", veLai);

  veLai();
})();
