/*!
 * Biểu đồ "Hành trình phát triển" / "Our growth" (trang /gioi-thieu/, Đợt 5, CVCEC 04-12-2026).
 * SVG tự vẽ, không thư viện. Số liệu: window.CONG_SO_LIEU_PHAT_TRIEN (/chung/so-lieu-phat-trien.js).
 * Chỉ vẽ số liệu có trong tệp dữ liệu; chuỗi chưa có số hiện "Số liệu đang cập nhật". Không bao giờ tự sinh số.
 * Có bảng số liệu dạng chữ (cho trình đọc màn hình và người không xem được biểu đồ), VI/EN theo CONG.ngonNgu().
 * Nơi đặt: <div data-bieu-do-phat-trien></div>. Nạp sau /chung/cong.js.
 */
(function () {
  "use strict";

  var CHU = {
    vi: {
      dangCapNhat: "Số liệu đang cập nhật",
      dangCapNhatMoTa: "CVCEC đang tổng hợp số liệu đã công bố. Biểu đồ sẽ hiện khi có số liệu.",
      bangTieuDe: "Bảng số liệu",
      nam: "Năm", chuoi: "Chương trình",
      nguon: "Nguồn", ngayLay: "lấy ngày", capNhat: "Cập nhật",
      moc: "Mốc đã công bố",
      tabMoi: "(mở tab mới)",
      bieuDoNhan: "Biểu đồ cột: số liệu theo năm của các chương trình CVCEC",
      chuaCo: "chưa có"
    },
    en: {
      dangCapNhat: "Data being updated",
      dangCapNhatMoTa: "CVCEC is compiling its published figures. The chart will appear once data is available.",
      bangTieuDe: "Data table",
      nam: "Year", chuoi: "Program",
      nguon: "Source", ngayLay: "retrieved", capNhat: "Updated",
      moc: "Published milestones",
      tabMoi: "(opens in a new tab)",
      bieuDoNhan: "Bar chart: yearly figures of CVCEC programs",
      chuaCo: "not yet available"
    }
  };
  // Màu theo thứ tự cố định của chuỗi (không xoay vòng): xanh mực, đỏ son – lấy từ biến của bộ mẫu.
  var MAU = ["var(--ttv-chu)", "var(--ttv-chinh)"];
  var NS = "http://www.w3.org/2000/svg";

  function nn() { return (window.CONG && window.CONG.ngonNgu) ? window.CONG.ngonNgu() : "vi"; }
  function el(the, lop, chu) { var e = document.createElement(the); if (lop) e.className = lop; if (chu != null) e.textContent = chu; return e; }
  function sv(the, thuocTinh) { var e = document.createElementNS(NS, the); for (var k in thuocTinh) e.setAttribute(k, thuocTinh[k]); return e; }
  function laSo(v) { return typeof v === "number" && isFinite(v); }
  function soDep(v, ma) { try { return v.toLocaleString(ma === "en" ? "en-CA" : "vi-VN"); } catch (e) { return String(v); } }
  function ten(c, ma) { return (ma === "en" ? c.ten_en : c.ten_vi) || c.ten_vi || c.id; }
  function donVi(c, ma) { return (ma === "en" ? c.donVi_en : c.donVi_vi) || ""; }
  function linkNgoai(url, chu, ma) {
    var a = el("a", "", chu);
    a.href = url; a.target = "_blank"; a.rel = "noopener";
    var s = el("span", "bdpt-an", " " + CHU[ma].tabMoi); a.appendChild(s);
    return a;
  }
  function diemHopLe(c) {
    return (Array.isArray(c.diem) ? c.diem : []).filter(function (d) { return d && laSo(d.nam) && laSo(d.giaTri) && d.giaTri >= 0; });
  }
  function tranTron(m) { // giá trị trục trên "tròn" ≥ m
    if (m <= 0) return 1;
    var mu = Math.pow(10, Math.floor(Math.log10(m))), b = [1, 2, 2.5, 5, 10];
    for (var i = 0; i < b.length; i++) if (b[i] * mu >= m) return b[i] * mu;
    return 10 * mu;
  }

  function veBieuDo(dl, chuoiCoSo, nam, ma) {
    var W = 640, H = 300, L = 56, R = 16, T = 28, B = 40;
    var svg = sv("svg", { viewBox: "0 0 " + W + " " + H, class: "bdpt-svg", role: "img", "aria-label": CHU[ma].bieuDoNhan });
    var max = 0;
    chuoiCoSo.forEach(function (o) { o.diem.forEach(function (d) { if (d.giaTri > max) max = d.giaTri; }); });
    var tren = tranTron(max), cao = H - T - B, rong = W - L - R;
    // lưới ngang mờ + nhãn trục
    for (var i = 0; i <= 4; i++) {
      var gt = tren * i / 4, y = T + cao - cao * i / 4;
      svg.appendChild(sv("line", { x1: L, x2: W - R, y1: y, y2: y, class: i === 0 ? "bdpt-day" : "bdpt-luoi" }));
      var t = sv("text", { x: L - 8, y: y + 4, class: "bdpt-truc", "text-anchor": "end" }); t.textContent = soDep(Math.round(gt * 100) / 100, ma); svg.appendChild(t);
    }
    var nhom = rong / nam.length, soCot = chuoiCoSo.length;
    var cot = Math.min(44, (nhom * 0.7 - (soCot - 1) * 2) / soCot);
    nam.forEach(function (n, j) {
      var giua = L + nhom * (j + 0.5), batDau = giua - (soCot * cot + (soCot - 1) * 2) / 2;
      var tn = sv("text", { x: giua, y: H - B + 22, class: "bdpt-truc", "text-anchor": "middle" }); tn.textContent = String(n); svg.appendChild(tn);
      chuoiCoSo.forEach(function (o, k) {
        var d = o.diem.filter(function (x) { return x.nam === n; })[0];
        if (!d) return;
        var h = Math.max(1, cao * d.giaTri / tren), x = batDau + k * (cot + 2), y = T + cao - h;
        var r = Math.min(4, cot / 2, h);
        // cột bo 4px ở đầu, đáy vuông tựa vào đường gốc
        var p = sv("path", { d: "M" + x + "," + (y + h) + "V" + (y + r) + "Q" + x + "," + y + " " + (x + r) + "," + y + "H" + (x + cot - r) + "Q" + (x + cot) + "," + y + " " + (x + cot) + "," + (y + r) + "V" + (y + h) + "Z", fill: MAU[o.thuTu % MAU.length], class: "bdpt-cot" });
        var tt = sv("title", {}); tt.textContent = ten(o.c, ma) + " · " + n + ": " + soDep(d.giaTri, ma) + (donVi(o.c, ma) ? " " + donVi(o.c, ma) : "");
        p.appendChild(tt); svg.appendChild(p);
        var nh = sv("text", { x: x + cot / 2, y: y - 6, class: "bdpt-gia-tri", "text-anchor": "middle" }); nh.textContent = soDep(d.giaTri, ma); svg.appendChild(nh);
      });
    });
    return svg;
  }

  function veTrong(ma) {
    var khung = el("div", "bdpt-trong");
    var svg = sv("svg", { viewBox: "0 0 640 200", class: "bdpt-svg", "aria-hidden": "true", focusable: "false" });
    [40, 80, 120, 160].forEach(function (y) { svg.appendChild(sv("line", { x1: 40, x2: 624, y1: y, y2: y, class: y === 160 ? "bdpt-day" : "bdpt-luoi" })); });
    khung.appendChild(svg);
    var chu = el("div", "bdpt-trong-chu");
    chu.appendChild(el("p", "bdpt-trong-tieu-de", CHU[ma].dangCapNhat));
    chu.appendChild(el("p", "bdpt-trong-mo-ta", CHU[ma].dangCapNhatMoTa));
    khung.appendChild(chu);
    return khung;
  }

  function ve(noi) {
    var dl = window.CONG_SO_LIEU_PHAT_TRIEN || { chuoi: [], moc: [] };
    var ma = nn(), cc = CHU[ma];
    noi.textContent = "";
    var tatCa = (dl.chuoi || []).map(function (c, i) { return { c: c, thuTu: i, diem: diemHopLe(c) }; });
    var coSo = tatCa.filter(function (o) { return o.diem.length; });
    var nam = [];
    coSo.forEach(function (o) { o.diem.forEach(function (d) { if (nam.indexOf(d.nam) < 0) nam.push(d.nam); }); });
    nam.sort(function (a, b) { return a - b; });

    // Chú giải: mọi chuỗi (kể cả chuỗi chưa có số), không dựa vào màu riêng
    var chuGiai = el("ul", "bdpt-chu-giai");
    tatCa.forEach(function (o) {
      var li = el("li");
      var o2 = el("span", "bdpt-o-mau"); o2.style.background = MAU[o.thuTu % MAU.length]; o2.setAttribute("aria-hidden", "true");
      li.appendChild(o2);
      var t = el("span", "", ten(o.c, ma)); t.lang = "en"; li.appendChild(t);
      if (donVi(o.c, ma)) li.appendChild(el("span", "bdpt-don-vi", " (" + donVi(o.c, ma) + ")"));
      if (!o.diem.length) li.appendChild(el("span", "bdpt-nhan-trong", cc.dangCapNhat));
      chuGiai.appendChild(li);
    });
    noi.appendChild(chuGiai);

    var hinh = el("div", "bdpt-hinh");
    hinh.appendChild(coSo.length ? veBieuDo(dl, coSo, nam, ma) : veTrong(ma));
    noi.appendChild(hinh);

    // Bảng số liệu dạng chữ
    var bang = el("table", "bdpt-bang");
    var cap = el("caption", "", cc.bangTieuDe + (dl.capNhat ? " · " + cc.capNhat + " " + dl.capNhat : ""));
    bang.appendChild(cap);
    var thead = el("thead"), tr = el("tr");
    var th0 = el("th", "", cc.chuoi); th0.scope = "col"; tr.appendChild(th0);
    if (nam.length) nam.forEach(function (n) { var th = el("th", "", String(n)); th.scope = "col"; tr.appendChild(th); });
    else { var thn = el("th", "", cc.nam); thn.scope = "col"; tr.appendChild(thn); }
    thead.appendChild(tr); bang.appendChild(thead);
    var tbody = el("tbody");
    tatCa.forEach(function (o) {
      var r = el("tr");
      var th = el("th", "", ten(o.c, ma)); th.scope = "row"; th.lang = "en"; r.appendChild(th);
      if (!nam.length || !o.diem.length) {
        var td = el("td", "bdpt-o-trong", cc.dangCapNhat);
        if (nam.length > 1) td.colSpan = nam.length;
        r.appendChild(td);
      } else {
        nam.forEach(function (n) {
          var d = o.diem.filter(function (x) { return x.nam === n; })[0];
          r.appendChild(el("td", d ? "" : "bdpt-o-trong", d ? soDep(d.giaTri, ma) + (donVi(o.c, ma) ? " " + donVi(o.c, ma) : "") : cc.chuaCo));
        });
      }
      tbody.appendChild(r);
    });
    bang.appendChild(tbody);
    var cuon = el("div", "bdpt-bang-cuon"); cuon.appendChild(bang);
    noi.appendChild(cuon);

    // Mốc đã công bố
    var moc = (dl.moc || []).filter(function (m) { return m && m.ngay && (m.vi || m.en); });
    if (moc.length) {
      noi.appendChild(el("h3", "bdpt-phu", cc.moc));
      var ul = el("ul", "bdpt-moc");
      moc.forEach(function (m) {
        var li = el("li");
        li.appendChild(el("b", "", m.ngay));
        li.appendChild(document.createTextNode(" · " + (ma === "en" ? (m.en || m.vi) : (m.vi || m.en)) + " "));
        if (m.nguon && /^https:\/\//.test(m.nguon.url)) {
          li.appendChild(document.createTextNode("(" + cc.nguon + ": "));
          li.appendChild(linkNgoai(m.nguon.url, m.nguon.ten || m.nguon.url, ma));
          li.appendChild(document.createTextNode(")"));
        }
        ul.appendChild(li);
      });
      noi.appendChild(ul);
    }

    // Nguồn số liệu
    var nguon = el("p", "bdpt-nguon");
    nguon.appendChild(el("b", "", cc.nguon + ": "));
    var dsN = tatCa.filter(function (o) { return o.c.nguon && /^https:\/\//.test(o.c.nguon.url); });
    dsN.forEach(function (o, i) {
      if (i) nguon.appendChild(document.createTextNode(" · "));
      nguon.appendChild(linkNgoai(o.c.nguon.url, o.c.nguon.ten || o.c.nguon.url, ma));
      if (o.c.nguon.ngayLay) nguon.appendChild(document.createTextNode(" (" + cc.ngayLay + " " + o.c.nguon.ngayLay + ")"));
    });
    noi.appendChild(nguon);
  }

  function khoi() {
    var ds = document.querySelectorAll("[data-bieu-do-phat-trien]");
    for (var i = 0; i < ds.length; i++) ve(ds[i]);
  }
  function batDau() {
    khoi();
    if (window.CONG && window.CONG.khiDoiChu) window.CONG.khiDoiChu(khoi);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", batDau);
  else batDau();
})();
