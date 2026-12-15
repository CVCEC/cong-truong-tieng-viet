/*!
 * Phiếu khảo sát phụ huynh – vietclass.cvcec.org/khao-sat/phu-huynh/ (CVCEC duyệt 15-12-2026).
 * - Không đăng nhập; không ghi uid, không ghi thông tin trình duyệt; không tạo khoá localStorage.
 * - Ô đồng ý (từ 18 tuổi, cha mẹ/người giám hộ) bắt buộc: chưa đánh dấu thì câu hỏi ẩn và không gửi được.
 * - Lưu MÃ lựa chọn (khao-sat/phu-huynh/cau-hoi.js), không lưu chữ hiển thị; câu 14–15 tự do ≤ 1000 ký tự.
 * - Gửi một lần: addDoc vào khaoSat/{MA_PHIEU}/traLoi/{tự sinh} với luc = serverTimestamp() (docs/firestore.rules bản 7).
 * - Firebase chỉ được nạp lúc bấm Gửi (import động), nên trang vẫn hiện đủ câu hỏi khi không tải được gstatic.
 *   Luật chưa dán (permission-denied) → "Phiếu chưa mở"; lỗi mạng → nhắc gửi lại. Không hiện lỗi kỹ thuật.
 */
(function () {
  "use strict";
  var KS = window.KHAO_SAT_PH;
  var SDK = "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";
  var $ = function (id) { return document.getElementById(id); };
  var nn = function () { return window.CONG ? window.CONG.ngonNgu() : "vi"; };
  var chu = function (k) { var c = window.CONG ? window.CONG.chu() : {}; return c[k] != null ? c[k] : k; };
  var viEn = function (vi, en) { return nn() === "en" ? en : vi; };
  var daGui = false, dangGui = false;
  var capNhatChu = [];            // hàm đổi chữ của từng phần tử khi đổi VI/EN

  function tao(the, lop) { var e = document.createElement(the); if (lop) e.className = lop; return e; }
  function chuTheo(el, fn, html) { var f = function () { if (html) el.innerHTML = fn(); else el.textContent = fn(); }; capNhatChu.push(f); f(); return el; }

  /* ---------- Dựng câu hỏi ---------- */
  function dungCau(c) {
    var fs = tao("fieldset", "bm-o ks-cau");
    fs.id = "cau-" + c.ma;
    fs.setAttribute("data-ma", c.ma);
    var lg = tao("legend");
    lg.id = "tieu-de-" + c.ma;
    var so = tao("span", "ks-so"); so.textContent = c.so + ". ";
    var nd = tao("span"); nd.lang = "vi";
    chuTheo(nd, function () { nd.lang = nn(); return viEn(c.vi, c.en); }, true); // chuỗi cố định trong mã (có <strong>)
    lg.appendChild(so); lg.appendChild(nd);
    var cach = null;
    if (c.kieu === "nhieu") cach = c.toiDa ? "ksToiDa2" : "ksChonNhieu";
    else if (c.kieu === "chon" || c.kieu === "kyNang") cach = "ksChonMot";
    if (cach) { var sm = tao("span", "ks-cach"); chuTheo(sm, function () { return "(" + chu(cach) + ")"; }); lg.appendChild(sm); }
    fs.appendChild(lg);

    if (c.kieu === "chon" || c.kieu === "nhieu") fs.appendChild(dungChon(c.ma, c.chon, c.kieu === "nhieu" ? "checkbox" : "radio"));
    else if (c.kieu === "danhSach") {
      var sel = tao("select");
      sel.name = c.ma; sel.id = "o-" + c.ma;
      sel.setAttribute("aria-labelledby", lg.id);
      var o0 = tao("option"); o0.value = ""; chuTheo(o0, function () { return chu("ksChon"); }); sel.appendChild(o0);
      c.chon.forEach(function (ch) { var o = tao("option"); o.value = ch[0]; chuTheo(o, function () { return viEn(ch[1], ch[2]); }); sel.appendChild(o); });
      fs.appendChild(sel);
    } else if (c.kieu === "kyNang") {
      c.kyNang.forEach(function (k) {
        var dong = tao("fieldset", "ks-ky");
        var lk = tao("legend"); chuTheo(lk, function () { return viEn(k[1], k[2]); }); dong.appendChild(lk);
        dong.appendChild(dungChon(k[0], c.chon, "radio"));
        fs.appendChild(dong);
      });
    } else if (c.kieu === "tuDo") {
      var ta = tao("textarea");
      ta.name = c.ma; ta.id = "o-" + c.ma; ta.maxLength = KS.TU_DO_TOI_DA; ta.rows = 5;
      ta.setAttribute("aria-labelledby", lg.id);
      ta.setAttribute("aria-describedby", "nhac-" + c.ma + " dem-" + c.ma);
      var nhac = tao("p", "bm-goi-y"); nhac.id = "nhac-" + c.ma; chuTheo(nhac, function () { return chu("ksNhacTen"); });
      var dem = tao("p", "ks-dem"); dem.id = "dem-" + c.ma;
      var veDem = function () { dem.textContent = ta.value.length + " / " + KS.TU_DO_TOI_DA + " " + chu("ksKyTu"); };
      capNhatChu.push(veDem); veDem();
      ta.addEventListener("input", veDem);
      fs.appendChild(nhac); fs.appendChild(ta); fs.appendChild(dem);
    }
    var loi = tao("p", "bm-loi-o"); loi.hidden = true; loi.setAttribute("data-loi", c.ma); fs.appendChild(loi);
    if (c.hienKhi) fs.hidden = true;
    return fs;
  }

  function dungChon(ten, ds, loai) {
    var hop = tao("div", "bm-chon");
    ds.forEach(function (ch) {
      var lb = tao("label");
      var ip = tao("input"); ip.type = loai; ip.name = ten; ip.value = ch[0];
      var sp = tao("span"); chuTheo(sp, function () { return viEn(ch[1], ch[2]); });
      lb.appendChild(ip); lb.appendChild(sp);
      hop.appendChild(lb);
    });
    return hop;
  }

  function dungPhieu() {
    var goc = $("cau-hoi");
    KS.CAU.forEach(function (c) {
      if (c.nhom) {
        var h = tao("h2", "ks-nhom"); var nhom = KS.NHOM[c.nhom];
        chuTheo(h, function () { return viEn(nhom[0], nhom[1]); });
        goc.appendChild(h);
      }
      goc.appendChild(dungCau(c));
    });
  }

  /* ---------- Đọc câu trả lời (chỉ mã) ---------- */
  function giaTriCau(ma) {
    var c = KS.CAU.filter(function (x) { return x.ma === ma; })[0];
    if (c.kieu === "danhSach") { var v = $("o-" + ma).value; return v || null; }
    if (c.kieu === "tuDo") { var t = $("o-" + ma).value.normalize("NFC").trim(); return t ? t.slice(0, KS.TU_DO_TOI_DA) : null; }
    var o = document.querySelectorAll('#cau-hoi input[name="' + ma + '"]:checked');
    if (c.kieu === "chon") return o.length ? o[0].value : null;
    var ds = []; for (var i = 0; i < o.length; i++) ds.push(o[i].value);   // giữ thứ tự hiển thị
    return ds.length ? ds : null;
  }
  function cauDangHien(c) { return !c.hienKhi || giaTriCau(c.hienKhi.ma) === c.hienKhi.la; }

  function layTraLoi() {
    var kq = { phienBan: KS.PHIEN_BAN }, thieu = [];
    KS.CAU.forEach(function (c) {
      if (!cauDangHien(c)) return;
      if (c.kieu === "kyNang") {
        var du = true;
        c.kyNang.forEach(function (k) {
          var o = document.querySelector('#cau-hoi input[name="' + k[0] + '"]:checked');
          if (o) kq[k[0]] = o.value; else du = false;
        });
        if (!du && c.batBuoc) thieu.push(c);
        return;
      }
      var v = giaTriCau(c.ma);
      if (v != null) kq[c.ma] = v;
      else if (c.batBuoc) thieu.push(c);
    });
    return { kq: kq, thieu: thieu };
  }

  /* ---------- Tương tác ---------- */
  function capNhatHien() {
    KS.CAU.forEach(function (c) {
      if (!c.hienKhi) return;
      var fs = $("cau-" + c.ma), hien = cauDangHien(c);
      fs.hidden = !hien;
      if (!hien) {   // câu ẩn thì xoá lựa chọn cũ, không gửi đi
        var o = fs.querySelectorAll("input"); for (var i = 0; i < o.length; i++) o[i].checked = false;
        var s = fs.querySelector("select"); if (s) s.value = "";
      }
    });
  }

  function khiChon(e) {
    var ip = e.target;
    if (!ip || ip.tagName !== "INPUT" || ip.type !== "checkbox") return;
    var c = KS.CAU.filter(function (x) { return x.ma === ip.name; })[0];
    if (!c) return;
    var cung = document.querySelectorAll('#cau-hoi input[name="' + c.ma + '"]');
    var i;
    if (c.rieng && ip.checked) {     // "chưa học" không đi cùng lựa chọn khác
      for (i = 0; i < cung.length; i++) if ((ip.value === c.rieng) !== (cung[i].value === c.rieng)) cung[i].checked = false;
    }
    if (c.toiDa) {
      var dem = 0; for (i = 0; i < cung.length; i++) if (cung[i].checked) dem++;
      for (i = 0; i < cung.length; i++) cung[i].disabled = !cung[i].checked && dem >= c.toiDa;
    }
  }

  function moCauHoi() {
    var mo = $("dong-y").checked && !daGui;
    $("cau-hoi").hidden = !mo;
    $("nhom-gui").hidden = !mo;
    $("mo-cau").hidden = mo;
  }

  function bao(khoa) {
    var t = $("tin");
    if (!khoa) { t.hidden = true; t.textContent = ""; t.removeAttribute("data-khoa"); return; }
    t.setAttribute("data-khoa", khoa);
    veBao();
    t.hidden = false;
  }
  function veBao() {
    var t = $("tin"), k = t.getAttribute("data-khoa");
    if (!k) return;
    var thieu = t.getAttribute("data-thieu");
    t.textContent = chu(k) + (k === "ksThieu" && thieu ? thieu : "");
    t.className = "bm-tin " + (k === "ksCham" ? "thuong" : "sai");
  }

  function danhDauThieu(thieu) {
    var ds = document.querySelectorAll("#cau-hoi .ks-cau");
    for (var i = 0; i < ds.length; i++) ds[i].classList.remove("ks-thieu");
    thieu.forEach(function (c) { $("cau-" + c.ma).classList.add("ks-thieu"); });
  }

  // Email, số điện thoại, đường link trong câu tự do: nhắc bỏ trước khi gửi (phiếu ẩn danh)
  var LIEN_LAC = /[^\s@]+@[^\s@]+\.[^\s@]+|https?:\/\/|www\.|(\d[\s.()+-]*){7,}/i;

  function datNut(dang) {
    var n = $("nut-gui");
    n.disabled = dang;
    n.setAttribute("data-chu", dang ? "ksDangGui" : "ksGui");
    n.textContent = chu(dang ? "ksDangGui" : "ksGui");
  }

  function guiLen(kq) {
    return Promise.all([import("/js/firebase-cvcec.js"), import(SDK)]).then(function (m) {
      var db = m[0].db, fs = m[1];
      var du = {}; for (var k in kq) du[k] = kq[k];
      du.luc = fs.serverTimestamp();
      return fs.addDoc(fs.collection(db, "khaoSat", KS.MA_PHIEU, "traLoi"), du);
    });
  }

  function xong() {
    daGui = true;
    $("phieu").hidden = true;
    var c = $("cam-on");
    c.hidden = false;
    try { c.focus(); c.scrollIntoView({ block: "start" }); } catch (e) {}
  }

  function khiGui(e) {
    e.preventDefault();
    if (daGui || dangGui) return;
    if (!$("dong-y").checked) { bao("ksCanDongY"); return; }
    var r = layTraLoi();
    danhDauThieu(r.thieu);
    if (r.thieu.length) {
      $("tin").setAttribute("data-thieu", r.thieu.map(function (c) { return c.so; }).join(", "));
      bao("ksThieu");
      var dau = $("cau-" + r.thieu[0].ma);
      try { dau.scrollIntoView({ block: "center" }); var o = dau.querySelector("input, select, textarea"); if (o) o.focus({ preventScroll: true }); } catch (er) {}
      return;
    }
    if (KS.TRUONG_TU_DO.some(function (k) { return r.kq[k] && LIEN_LAC.test(r.kq[k]); })) { bao("ksCoLienLac"); return; }
    bao(null);
    dangGui = true; datNut(true);
    var hen = setTimeout(function () { if (dangGui) bao("ksCham"); }, 20000);
    guiLen(r.kq).then(function () {
      clearTimeout(hen); dangGui = false; bao(null); xong();
    }, function (loi) {
      clearTimeout(hen); dangGui = false; datNut(false);
      var ma = loi && loi.code ? String(loi.code) : "";
      bao(/permission-denied|permission_denied/.test(ma) ? "ksChuaMo" : "ksLoiMang");
      if (window.console) console.warn("Khảo sát: chưa gửi được", ma || (loi && loi.message));
    });
  }

  function khoi() {
    if (!KS || !$("cau-hoi")) return;
    dungPhieu();
    $("cau-hoi").addEventListener("change", function (e) { khiChon(e); capNhatHien(); });
    $("dong-y").addEventListener("change", function () { if ($("dong-y").checked && $("tin").getAttribute("data-khoa") === "ksCanDongY") bao(null); moCauHoi(); });
    $("phieu").addEventListener("submit", khiGui);
    moCauHoi();
    if (window.CONG && window.CONG.khiDoiChu) window.CONG.khiDoiChu(function () {
      capNhatChu.forEach(function (f) { f(); });
      veBao();
      if (dangGui) $("nut-gui").textContent = chu("ksDangGui");
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", khoi); else khoi();
})();
