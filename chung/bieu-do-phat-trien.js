/*!
 * Mục "Hành trình phát triển" / "Our growth" (trang /gioi-thieu/, Đợt 5, CVCEC 04-12-2026).
 * Số liệu: window.CONG_SO_LIEU_PHAT_TRIEN (/chung/so-lieu-phat-trien.js). Không thư viện; cột tự vẽ bằng HTML/CSS.
 * - Thẻ số liệu theo chương trình (số liệu nguồn không theo năm). Nhóm chưa có số: "Số liệu đang cập nhật".
 * - Biểu đồ cột ngang theo hạng mục + bảng số liệu dạng chữ (cho trình đọc màn hình).
 * - Không có thẻ và biểu đồ nào: ẩn phần số liệu, chỉ giữ mốc thời gian.
 * Chỉ vẽ số có trong tệp dữ liệu; không bao giờ tự sinh số. VI/EN theo CONG.ngonNgu().
 * Nơi đặt: <div data-bieu-do-phat-trien></div>. Nạp sau /chung/cong.js.
 */
(function () {
  "use strict";

  var CHU = {
    vi: {
      dangCapNhat: "Số liệu đang cập nhật",
      bangTieuDe: "Bảng số liệu",
      hangMuc: "Hạng mục", giaTri: "Số người",
      nguon: "Nguồn", ngayLay: "lấy ngày", capNhat: "Số liệu cập nhật ngày",
      moc: "Các mốc đã công bố",
      tabMoi: "(mở tab mới)"
    },
    en: {
      dangCapNhat: "Data being updated",
      bangTieuDe: "Data table",
      hangMuc: "Category", giaTri: "People",
      nguon: "Source", ngayLay: "retrieved", capNhat: "Figures as of",
      moc: "Published milestones",
      tabMoi: "(opens in a new tab)"
    }
  };

  function nn() { return (window.CONG && window.CONG.ngonNgu) ? window.CONG.ngonNgu() : "vi"; }
  function el(the, lop, chu) { var e = document.createElement(the); if (lop) e.className = lop; if (chu != null) e.textContent = chu; return e; }
  function laSo(v) { return typeof v === "number" && isFinite(v) && v >= 0; }
  function theoNN(o, khoa, ma) { return (ma === "en" ? o[khoa + "_en"] : o[khoa + "_vi"]) || o[khoa + "_vi"] || o[khoa] || ""; }
  function chuNN(o, ma) { return (ma === "en" ? o.en : o.vi) || o.vi || o.en || ""; }
  function linkNgoai(nguon, ma) {
    var a = el("a", "", nguon.ten || nguon.url);
    a.href = nguon.url;
    // Quy tắc 2: trang *.cvcec.org mở cùng tab; chỉ link ra ngoài mới mở tab mới.
    var noiBo = /^https?:\/\/([a-z0-9-]+\.)*cvcec\.org(\/|$)/i.test(nguon.url);
    if (!noiBo) {
      a.target = "_blank"; a.rel = "noopener";
      a.appendChild(el("span", "bdpt-an", " " + CHU[ma].tabMoi));
    }
    return a;
  }
  function hopLe(nguon) { return nguon && /^https:\/\//.test(nguon.url || ""); }
  function dongNguon(nguon, ma) {
    var p = el("p", "bdpt-nguon");
    if (!hopLe(nguon)) return p;
    p.appendChild(el("b", "", CHU[ma].nguon + ": "));
    p.appendChild(linkNgoai(nguon, ma));
    if (nguon.ngayLay) p.appendChild(document.createTextNode(" (" + CHU[ma].ngayLay + " " + nguon.ngayLay + ")"));
    return p;
  }
  function tranTron(m) {
    if (m <= 0) return 1;
    var mu = Math.pow(10, Math.floor(Math.log10(m))), b = [1, 2, 2.5, 5, 10];
    for (var i = 0; i < b.length; i++) if (b[i] * mu >= m) return b[i] * mu;
    return 10 * mu;
  }

  function veNhom(n, ma) {
    var khoi = el("div", "bdpt-nhom");
    var h = el("h3", "bdpt-nhom-ten", n.ten || n.id); h.lang = "en"; khoi.appendChild(h);
    var the = (n.the || []).filter(function (t) { return t && t.so != null && String(t.so).trim(); });
    if (!the.length) { khoi.appendChild(el("p", "bdpt-nhan-trong", CHU[ma].dangCapNhat)); return khoi; }
    var ul = el("ul", "bdpt-the-luoi");
    the.forEach(function (t) {
      var li = el("li", "bdpt-so-the");
      li.appendChild(el("b", "bdpt-so", String(t.so)));
      li.appendChild(el("span", "bdpt-so-chu", chuNN(t, ma)));
      if (t.nguon && hopLe(t.nguon) && (!n.nguon || t.nguon.url !== n.nguon.url)) {
        var nh = el("span", "bdpt-so-nguon", CHU[ma].nguon + ": "); nh.appendChild(linkNgoai(t.nguon, ma)); li.appendChild(nh);
      }
      ul.appendChild(li);
    });
    khoi.appendChild(ul);
    khoi.appendChild(dongNguon(n.nguon, ma));
    return khoi;
  }

  // Cột ngang: nhãn hạng mục ở trên mỗi cột (đủ chỗ cho chữ dài ở 390px), giá trị ở cuối cột.
  function veBieuDo(bd, ma) {
    var hm = (bd.hangMuc || []).filter(function (x) { return x && laSo(x.giaTri); });
    var khoi = el("figure", "bdpt-bd");
    var tieuDe = theoNN(bd, "tieuDe", ma);
    var cap = el("figcaption");
    cap.appendChild(el("h3", "bdpt-nhom-ten", tieuDe));
    var gc = theoNN(bd, "ghiChu", ma); if (gc) cap.appendChild(el("p", "bdpt-ghi-chu", gc));
    khoi.appendChild(cap);
    if (!hm.length) { khoi.appendChild(el("p", "bdpt-nhan-trong", CHU[ma].dangCapNhat)); return khoi; }
    // Cột vẽ bằng HTML để chữ giữ cỡ chuẩn ở mọi màn hình; bảng bên dưới là bản chữ cho trình đọc màn hình.
    var max = tranTron(Math.max.apply(null, hm.map(function (x) { return x.giaTri; })));
    var ds = el("ul", "bdpt-cot-ds"); ds.setAttribute("aria-hidden", "true");
    hm.forEach(function (x) {
      var li = el("li");
      li.appendChild(el("span", "bdpt-cot-nhan", chuNN(x, ma)));
      var hang = el("span", "bdpt-cot-hang");
      var ray = el("span", "bdpt-ray"), cot = el("span", "bdpt-cot");
      cot.style.width = Math.max(2, 100 * x.giaTri / max) + "%";
      ray.appendChild(cot); hang.appendChild(ray);
      hang.appendChild(el("b", "bdpt-gia-tri", String(x.giaTri)));
      li.appendChild(hang); ds.appendChild(li);
    });
    khoi.appendChild(ds);
    // Bảng số liệu dạng chữ
    var bang = el("table", "bdpt-bang");
    bang.appendChild(el("caption", "bdpt-an", CHU[ma].bangTieuDe + ": " + tieuDe));
    var thead = el("thead"), tr = el("tr");
    [CHU[ma].hangMuc, CHU[ma].giaTri].forEach(function (c) { var th = el("th", "", c); th.scope = "col"; tr.appendChild(th); });
    thead.appendChild(tr); bang.appendChild(thead);
    var tb = el("tbody");
    hm.forEach(function (x) { var r = el("tr"); var th = el("th", "", chuNN(x, ma)); th.scope = "row"; r.appendChild(th); r.appendChild(el("td", "", String(x.giaTri))); tb.appendChild(r); });
    bang.appendChild(tb);
    var cuon = el("div", "bdpt-bang-cuon"); cuon.appendChild(bang); khoi.appendChild(cuon);
    khoi.appendChild(dongNguon(bd.nguon, ma));
    return khoi;
  }

  function ve(noi) {
    var dl = window.CONG_SO_LIEU_PHAT_TRIEN || {};
    var ma = nn(), cc = CHU[ma];
    noi.textContent = "";
    var nhom = dl.nhom || [], bieuDo = dl.bieuDo || [];
    var coThe = nhom.some(function (n) { return (n.the || []).length; });
    var coBd = bieuDo.some(function (b) { return (b.hangMuc || []).some(function (x) { return x && laSo(x.giaTri); }); });
    if (coThe || coBd) {
      var the = el("div", "bdpt-the");
      nhom.forEach(function (n) { the.appendChild(veNhom(n, ma)); });
      bieuDo.forEach(function (b) { the.appendChild(veBieuDo(b, ma)); });
      if (dl.capNhat) the.appendChild(el("p", "bdpt-cap-nhat", cc.capNhat + " " + dl.capNhat));
      noi.appendChild(the);
    }
    var moc = (dl.moc || []).filter(function (m) { return m && m.ngay && (m.vi || m.en); });
    if (moc.length) {
      var khoi = el("div", "bdpt-the bdpt-moc-khoi");
      khoi.appendChild(el("h3", "bdpt-nhom-ten", cc.moc));
      var ol = el("ol", "bdpt-moc");
      moc.forEach(function (m) {
        var li = el("li");
        li.appendChild(el("b", "bdpt-moc-ngay", (ma === "en" && m.ngay_en) ? m.ngay_en : m.ngay));
        var nd = el("span", "", chuNN(m, ma) + " ");
        if (hopLe(m.nguon)) { nd.appendChild(document.createTextNode("(" + cc.nguon + ": ")); nd.appendChild(linkNgoai(m.nguon, ma)); nd.appendChild(document.createTextNode(")")); }
        li.appendChild(nd);
        ol.appendChild(li);
      });
      khoi.appendChild(ol);
      noi.appendChild(khoi);
    }
  }

  function khoi() { var ds = document.querySelectorAll("[data-bieu-do-phat-trien]"); for (var i = 0; i < ds.length; i++) ve(ds[i]); }
  function batDau() { khoi(); if (window.CONG && window.CONG.khiDoiChu) window.CONG.khiDoiChu(khoi); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", batDau);
  else batDau();
})();
