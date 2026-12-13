/*!
 * tu-dien.js – Trang Từ điển Việt – Anh của cổng (vietclass.cvcec.org/tu-dien/). Bản đầy đủ, CVCEC duyệt 11-12-2026.
 * Tự viết cho Trường Tiếng Việt Của Em (CVCEC).
 *
 * - Dữ liệu: /chung/tu-dien.js (window.CONG_TU_DIEN, dạng gọn), sinh bằng node tools/tao-tu-dien.js từ bài của các góc;
 *   TuDienTim.moRong đổi về dạng đầy đủ. Vẽ dần: 50 thẻ đầu, nút "Xem thêm" vẽ thêm 50.
 * - Nghĩa: thẻ hiện nghĩa ngắn; câu giải thích dài và nghĩa trong câu ca dao (Kho báu) nằm trong phần mở rộng của thẻ
 *   (từ chỉ có nghĩa trong câu ca dao thì thẻ hiện nghĩa đó kèm nhãn "nghĩa trong câu ca dao").
 * - Tìm: /tu-dien/tim.js (window.TuDienTim), chạy hoàn toàn trên máy; không lưu, không gửi chữ người học gõ.
 * - Không thêm khoá localStorage. Chỉ nhớ chủ đề đang lọc trong sessionStorage (khoá MỚI "tu-dien-chu-de"), hết phiên là mất.
 * - Âm thanh: TTV.phat({ tep, chu }) của bộ mẫu (có tệp giọng của trường thì phát tệp, chưa có thì giọng máy đọc chữ).
 * - Song ngữ: chữ giao diện theo CONG (cong.js, sự kiện "ttv-ngon-ngu"); từ và câu ví dụ tiếng Việt giữ lang="vi".
 * - Link sang bài ở *.cvcec.org mở cùng tab. Không dùng window.top (chạy được trong khung).
 * - Hình minh hoạ (đợt 1, CVCEC 12-12-2026): hình ĐÃ CÓ của trường (tu-dien/hinh/, bảng khớp tools/tu-dien-hinh.tsv).
 *   Thẻ có hình nhỏ bên trái, mở thẻ thì hình to hơn; loading="lazy"; alt là chính từ đó (lang="vi").
 *   Ảnh chỉ để xem (như venhaem): draggable="false", chặn menu chuột phải và kéo thả trên hình. Bộ lọc "Có hình" chỉ nhớ trong trang.
 */
(function () {
  "use strict";

  var TIM = window.TuDienTim;
  if (!TIM) return;
  var DL = TIM.moRong(window.CONG_TU_DIEN) || { tu: [], chuDe: [], goc: {} };
  var KHOA_CHU_DE = "tu-dien-chu-de";
  var MOI_LAN = 50;

  var o = document.getElementById("td-o"), nutXoa = document.getElementById("td-xoa");
  var hopChuDe = document.getElementById("td-chu-de"), luoi = document.getElementById("td-luoi");
  var dem = document.getElementById("td-dem"), khong = document.getElementById("td-khong"), nutThem = document.getElementById("td-them");
  var nutCoHinh = document.getElementById("td-co-hinh");
  if (!o || !luoi) return;

  var chuDe = "", coHinh = false, soHien = MOI_LAN, dangMo = {};
  try { var cd = window.sessionStorage.getItem(KHOA_CHU_DE); if (cd && DL.chuDe.some(function (c) { return c.id === cd; })) chuDe = cd; } catch (e) {}

  function nn() { return (window.CONG && window.CONG.ngonNgu && window.CONG.ngonNgu() === "en") ? "en" : "vi"; }
  function T(k) {
    var c = (window.CONG && window.CONG.chu && window.CONG.chu()) || {};
    if (c[k] != null) return c[k];
    var g = window.CONG_CHU || {};
    return (g[nn()] && g[nn()][k]) || (g.vi && g.vi[k]) || k;
  }
  function chuNN(x) { return x ? (nn() === "en" ? (x.en || x.vi) : x.vi) : ""; }
  function tao(the, lop, chu) { var e = document.createElement(the); if (lop) e.className = lop; if (chu != null) e.textContent = chu; return e; }
  function bt(ten) { return (window.TTV && window.TTV.bieuTuong) ? window.TTV.bieuTuong(ten) : ""; }
  var TEN_CD = {};
  DL.chuDe.forEach(function (c) { TEN_CD[c.id] = c; });

  /* ---------- Chủ đề ---------- */
  function veChuDe() {
    hopChuDe.textContent = "";
    [{ id: "" }].concat(DL.chuDe).forEach(function (c) {
      var b = tao("button", "td-chip", c.id ? chuNN(c) : T("tdTatCa"));
      b.type = "button";
      b.setAttribute("data-cd", c.id);
      b.setAttribute("aria-pressed", c.id === chuDe ? "true" : "false");
      b.addEventListener("click", function () {
        chuDe = c.id; soHien = MOI_LAN;
        try { if (chuDe) window.sessionStorage.setItem(KHOA_CHU_DE, chuDe); else window.sessionStorage.removeItem(KHOA_CHU_DE); } catch (e) {}
        veChuDe(); veDanhSach();
      });
      hopChuDe.appendChild(b);
    });
  }

  /* ---------- Hình minh hoạ (chỉ để xem) ---------- */
  function taoHinh(m, lop, co) {
    var img = tao("img", "td-hinh " + lop);
    img.src = m.hinh; img.alt = m.tu; img.lang = "vi";
    img.loading = "lazy"; img.decoding = "async"; img.draggable = false;
    img.setAttribute("draggable", "false");
    if (co) { img.width = co; img.height = co; }
    return img;
  }
  ["contextmenu", "dragstart"].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (e.target && e.target.closest && e.target.closest(".td-hinh")) e.preventDefault(); });
  });

  /* ---------- Thẻ từ ---------- */
  function phat(m) {
    try { if (window.TTV && window.TTV.phat) window.TTV.phat(m.tep ? { tep: m.tep, chu: m.tu } : { chu: m.tu }); } catch (e) {}
  }
  function tenNguon(n) {
    var g = DL.goc[n.goc] || { vi: n.goc, en: n.goc };
    return chuNN(g) + " · " + chuNN(n.bai);
  }
  function linkBai(n) {
    var a = tao("a", "td-link", tenNguon(n));
    a.href = n.url; // *.cvcec.org: mở cùng tab
    return a;
  }
  function nhomNghia(hop, nhan, ds, lop) {
    if (!ds.length) return;
    var p = tao("div", "td-nhom-nghia " + (lop || ""));
    p.appendChild(tao("span", "td-nhan", nhan));
    var ul = tao("ul", "td-ds-nghia");
    ds.forEach(function (x) { var li = tao("li", null, x); li.lang = "en"; ul.appendChild(li); });
    p.appendChild(ul);
    hop.appendChild(p);
  }
  function veChiTiet(m, hop) {
    hop.textContent = "";
    if (m.hinh) { var hinh = tao("div", "td-hinh-khung"); hinh.appendChild(taoHinh(m, "td-hinh-to", 320)); hop.appendChild(hinh); }
    // Câu giải thích dài (giữ nguyên chữ của bài) và nghĩa trong câu ca dao
    if (m.giai.length) nhomNghia(hop, T("tdGiaiThich"), m.giai, "td-giai");
    if (m.cau.length && m.en.length + m.giai.length) nhomNghia(hop, T("tdNghiaCauNhan"), m.cau, "td-cau");
    var p1 = tao("p", "td-ipa");
    p1.appendChild(tao("span", "td-nhan", T("tdIpa")));
    var ipa = tao("span", "td-ipa-chu", m.ipa); ipa.lang = "vi-fonipa"; p1.appendChild(ipa);
    // IPA rút gọn không ghi thanh (CVCEC 13-12-2026): tên thanh VI/EN cạnh phiên âm, chữ nhỏ màu phụ
    var tenThanh = TIM.tenThanh ? TIM.tenThanh(m.thanh, nn()) : "";
    if (tenThanh) p1.appendChild(tao("span", "td-thanh", tenThanh));
    hop.appendChild(p1);
    if (m.vd) {
      var p2 = tao("div", "td-vd");
      p2.appendChild(tao("span", "td-nhan", T("tdViDu")));
      var vi = tao("p", "td-vd-vi", m.vd.vi); vi.lang = "vi"; p2.appendChild(vi);
      if (m.vd.en) { var en = tao("p", "td-vd-en", m.vd.en); en.lang = "en"; p2.appendChild(en); }
      var coNguon = m.nguon.some(function (n) { return n.url === m.vd.url; });
      if (m.vd.url && !coNguon) {
        var pn = tao("p", "td-vd-nguon", T("tdCauO") + ": ");
        pn.appendChild(linkBai(m.vd));
        p2.appendChild(pn);
      }
      hop.appendChild(p2);
    }
    hop.appendChild(tao("p", "td-nhan", T("tdHocO") + ":"));
    var ul = tao("ul", "td-nguon");
    m.nguon.forEach(function (n) {
      var li = tao("li");
      li.appendChild(linkBai(n));
      if (TIM.moiNghia(m).length > 1 || n.loai === 2) {
        var nghia = tao("span", "td-nguon-nghia", " – " + n.en + (n.loai === 2 ? " (" + T("tdNghiaCau") + ")" : ""));
        nghia.lang = "en";
        li.appendChild(nghia);
      }
      ul.appendChild(li);
    });
    hop.appendChild(ul);
  }
  function veThe(m) {
    var li = tao("li", "td-muc");
    var the = tao("article", "td-the" + (m.hinh ? " td-the-co-hinh" : "")); the.id = "tu-" + m.id;
    var dau = tao("div", "td-the-dau");
    var nho = m.hinh ? taoHinh(m, "td-hinh-nho", 88) : null;
    if (nho) dau.appendChild(nho);
    var mo = tao("button", "td-mo"); mo.type = "button";
    mo.setAttribute("aria-expanded", dangMo[m.id] ? "true" : "false");
    mo.setAttribute("aria-controls", "ct-" + m.id);
    var tu = tao("span", "td-tu", m.tu); tu.lang = "vi"; mo.appendChild(tu);
    // Mặt thẻ: nghĩa ngắn; không có thì nghĩa trong câu ca dao (kèm nhãn); chỉ có câu giải thích thì mời mở thẻ.
    var nghia;
    if (m.en.length) { nghia = tao("span", "td-nghia", m.en.join("; ")); nghia.lang = "en"; }
    else if (m.cau.length) {
      nghia = tao("span", "td-nghia");
      var nc = tao("span", null, m.cau.join("; ")); nc.lang = "en"; nghia.appendChild(nc);
      nghia.appendChild(tao("span", "td-nghia-nhan", " (" + T("tdNghiaCau") + ")"));
    } else nghia = tao("span", "td-nghia td-nghia-mo", T("tdXemGiaiThich"));
    mo.appendChild(nghia);
    var cd = TEN_CD[m.chuDe];
    if (cd) mo.appendChild(tao("span", "td-nhan-cd", chuNN(cd)));
    var mui = tao("span", "td-mui"); mui.setAttribute("aria-hidden", "true"); mui.innerHTML = bt("tiep"); mo.appendChild(mui);
    dau.appendChild(mo);
    var loa = tao("button", "ttv-nut-bieu-tuong td-loa"); loa.type = "button";
    loa.setAttribute("aria-label", T("tdNghe") + ": " + m.tu);
    loa.innerHTML = bt("loa");
    loa.addEventListener("click", function () { phat(m); });
    dau.appendChild(loa);
    the.appendChild(dau);
    var ct = tao("div", "td-chi-tiet"); ct.id = "ct-" + m.id; ct.hidden = !dangMo[m.id];
    if (dangMo[m.id]) veChiTiet(m, ct);
    function lat() {
      var moRa = mo.getAttribute("aria-expanded") !== "true";
      mo.setAttribute("aria-expanded", moRa ? "true" : "false");
      if (moRa) { dangMo[m.id] = 1; veChiTiet(m, ct); } else delete dangMo[m.id];
      ct.hidden = !moRa;
    }
    mo.addEventListener("click", lat);
    if (nho) nho.addEventListener("click", lat); // bấm hình nhỏ cũng mở thẻ (nút mở vẫn là chỗ chạm chính cho bàn phím, trình đọc màn hình)
    the.appendChild(ct);
    li.appendChild(the);
    return li;
  }

  /* ---------- Danh sách ---------- */
  function veDanhSach() {
    var q = o.value;
    nutXoa.hidden = !q;
    var ds = TIM.tim(DL.tu, q, { chuDe: chuDe, coHinh: coHinh });
    luoi.textContent = "";
    ds.slice(0, soHien).forEach(function (m) { luoi.appendChild(veThe(m)); });
    var loc = q.trim() || chuDe || coHinh;
    dem.textContent = (loc ? T("tdCoTrong") : T("tdCo")).replace("{n}", ds.length).replace("{t}", DL.tu.length);
    khong.hidden = ds.length > 0;
    nutThem.hidden = ds.length <= soHien;
  }

  function veLai() {
    o.placeholder = T("tdOGoiY");
    if (nutCoHinh) nutCoHinh.setAttribute("aria-pressed", coHinh ? "true" : "false");
    veChuDe(); veDanhSach();
  }
  if (nutCoHinh) {
    if (!DL.tu.some(function (m) { return m.hinh; })) nutCoHinh.hidden = true;
    nutCoHinh.addEventListener("click", function () {
      coHinh = !coHinh; soHien = MOI_LAN;
      nutCoHinh.setAttribute("aria-pressed", coHinh ? "true" : "false");
      veDanhSach();
    });
  }

  o.addEventListener("input", function () { soHien = MOI_LAN; veDanhSach(); });
  nutXoa.addEventListener("click", function () { o.value = ""; soHien = MOI_LAN; veDanhSach(); o.focus(); });
  nutThem.addEventListener("click", function () { soHien += MOI_LAN; veDanhSach(); });
  if (window.CONG && window.CONG.khiDoiChu) window.CONG.khiDoiChu(veLai);
  else document.addEventListener("ttv-ngon-ngu", veLai);

  // #tu-<id>: mở sẵn thẻ của từ đó (để sau này Sổ tay, bài học trỏ tới)
  function moTheoNeo() {
    var h = (location.hash || "").match(/^#tu-([a-z0-9-]+)$/);
    if (!h) return;
    var m = DL.tu.filter(function (x) { return x.id === h[1]; })[0];
    if (!m) return;
    chuDe = ""; coHinh = false; o.value = ""; dangMo[m.id] = 1;
    var vt = TIM.tim(DL.tu, "", {}).indexOf(m);
    if (vt >= soHien) soHien = vt + 1;
    veLai();
    var el = document.getElementById("tu-" + m.id);
    if (el && el.scrollIntoView) el.scrollIntoView({ block: "center" });
  }
  window.addEventListener("hashchange", moTheoNeo);

  veLai();
  moTheoNeo();
})();
