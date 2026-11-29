/*!
 * Cảnh địa danh Việt Nam cho banner các trang của cổng vietclass.cvcec.org.
 * Vẽ phẳng kiểu sách tranh; màu chỉ lấy từ biến --ttv-* của bộ mẫu (qua lớp CSS trong cong.css).
 * Dùng: <section class="trang-dau co-canh" data-canh="hoi-an">…</section> (cong.js tự chèn cảnh và nhãn).
 */
(function () {
  "use strict";

  function may(x, y, k) {
    k = k || 1;
    return '<g class="may" transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><rect x="0" y="0" width="130" height="34" rx="17"/><circle cx="42" cy="2" r="26"/><circle cx="82" cy="8" r="19"/></g>';
  }
  function denLong(x, y, mau) {
    var khac = mau === "mai" ? "vang" : "mai";
    return '<g transform="translate(' + x + ' ' + y + ')"><path class="net-day" d="M0 -6 v8"/><ellipse class="' + mau + '" cx="0" cy="13" rx="10" ry="13"/><rect class="' + khac + '" x="-5" y="-1" width="10" height="4"/><rect class="' + khac + '" x="-5" y="24" width="10" height="4"/><path class="net-day" d="M0 28 v9"/></g>';
  }
  var TROI = '<rect class="troi" x="0" y="0" width="1200" height="300"/>';
  var MAT_TROI = '<circle class="mat-troi" cx="1060" cy="70" r="44"/>';

  // Nhà phố Hội An: tường vàng, mái ngói nâu, đèn lồng trước hiên
  function nhaHoiAn(x, w, cao) {
    var y = 248 - cao;
    var s = '<rect class="vang" x="' + x + '" y="' + y + '" width="' + w + '" height="' + cao + '"/>';
    s += '<path class="go" d="M' + (x - 8) + ' ' + (y + 2) + ' L' + (x + 12) + ' ' + (y - 20) + ' H' + (x + w - 12) + ' L' + (x + w + 8) + ' ' + (y + 2) + ' Z"/>';
    s += '<rect class="go" x="' + (x + w / 2 - 14) + '" y="' + (248 - 46) + '" width="28" height="46"/>';
    s += '<rect class="go" x="' + (x + 12) + '" y="' + (y + 16) + '" width="18" height="16"/><rect class="go" x="' + (x + w - 30) + '" y="' + (y + 16) + '" width="18" height="16"/>';
    s += '<circle class="mai" cx="' + (x + 22) + '" cy="' + (248 - 52) + '" r="7"/><circle class="vang-dam" cx="' + (x + w - 22) + '" cy="' + (248 - 52) + '" r="7"/>';
    return s;
  }

  // Cây dừa: thân cong, tàu lá xoè
  function cayDua(x, y, cao, nghieng) {
    var n = nghieng || 1;
    var dinhX = x + 24 * n, dinhY = y - cao;
    var s = '<path class="go" d="M' + (x - 5) + ' ' + y + ' Q' + (x + 4 * n) + ' ' + (y - cao / 2) + ' ' + (dinhX - 3) + ' ' + dinhY + ' L' + (dinhX + 3) + ' ' + dinhY + ' Q' + (x + 12 * n) + ' ' + (y - cao / 2) + ' ' + (x + 5) + ' ' + y + ' Z"/>';
    s += '<g class="tre-la">';
    [[-46, 14], [-30, -10], [0, -18], [30, -10], [46, 14], [-20, 22], [22, 22]].forEach(function (p) {
      s += '<path d="M' + dinhX + ' ' + dinhY + ' Q' + (dinhX + p[0] * .6) + ' ' + (dinhY + p[1] - 14) + ' ' + (dinhX + p[0]) + ' ' + (dinhY + p[1]) + ' Q' + (dinhX + p[0] * .5) + ' ' + (dinhY + p[1] * .5 - 4) + ' ' + dinhX + ' ' + dinhY + ' Z"/>';
    });
    s += '</g><circle class="go" cx="' + (dinhX - 4) + '" cy="' + (dinhY + 6) + '" r="4"/><circle class="go" cx="' + (dinhX + 5) + '" cy="' + (dinhY + 7) + '" r="4"/>';
    return s;
  }
  // Ghe chợ nổi: thân gỗ, mui cong, cây bẹo treo hàng
  function ghe(x, y, dai, bheo) {
    var s = '<path class="go" d="M' + (x - dai / 2) + ' ' + (y - 12) + ' Q' + x + ' ' + (y + 16) + ' ' + (x + dai / 2) + ' ' + (y - 12) + ' Z"/>';
    s += '<path class="mai" d="M' + (x - dai / 2 + 6) + ' ' + (y - 10) + ' Q' + x + ' ' + (y + 6) + ' ' + (x + dai / 2 - 6) + ' ' + (y - 10)+ '" fill="none" stroke-width="3" style="fill:none;stroke:var(--ttv-chinh)"/>';
    s += '<path class="non" d="M' + (x - dai / 5) + ' ' + (y - 12) + ' Q' + (x - dai / 5) + ' ' + (y - 36) + ' ' + x + ' ' + (y - 36) + ' Q' + (x + dai / 5) + ' ' + (y - 36) + ' ' + (x + dai / 5) + ' ' + (y - 12) + ' Z"/>';
    if (bheo) {
      var px = x - dai / 2 + 18;
      s += '<path class="net-day" d="M' + px + ' ' + (y - 10) + ' V' + (y - 90) + '"/>';
      s += '<circle class="vang" cx="' + (px + 8) + '" cy="' + (y - 80) + '" r="7"/><circle class="mai" cx="' + (px - 8) + '" cy="' + (y - 70) + '" r="6"/><circle class="lua" cx="' + (px + 7) + '" cy="' + (y - 62) + '" r="7"/>';
    }
    return s;
  }
  function nguoiNon(x, y) {
    return '<path class="nguoi" d="M' + (x - 4) + ' ' + y + ' v-18 h8 v18 Z"/><path class="non" d="M' + (x - 14) + ' ' + (y - 16) + ' L' + x + ' ' + (y - 30) + ' L' + (x + 14) + ' ' + (y - 16) + ' Z"/>';
  }
  function trauVang(x, y) { // giỏ trái cây trên ghe
    return '<circle class="vang" cx="' + x + '" cy="' + y + '" r="8"/><circle class="mai" cx="' + (x + 12) + '" cy="' + (y + 2) + '" r="7"/><circle class="lua" cx="' + (x - 12) + '" cy="' + (y + 2) + '" r="7"/><circle class="vang-dam" cx="' + (x + 4) + '" cy="' + (y - 8) + '" r="6"/>';
  }
  function co(x, y, k) { // cò trắng bay
    k = k || 1;
    return '<path class="may co" transform="translate(' + x + ' ' + y + ') scale(' + k + ')" d="M0 0 Q-14 -12 -30 -6 Q-14 -4 -4 4 L4 4 Q14 -4 30 -6 Q14 -12 0 0 Z"/>';
  }
  function nhaTranh(x, y, w) {
    var h = w * .45;
    var s = '<rect class="gach" x="' + x + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '"/>';
    s += '<rect class="go" x="' + (x + w / 2 - 9) + '" y="' + (y - h * .7) + '" width="18" height="' + (h * .7) + '"/>';
    s += '<path class="rom" d="M' + (x - 14) + ' ' + (y - h + 4) + ' Q' + (x + w / 2) + ' ' + (y - h - w * .55) + ' ' + (x + w + 14) + ' ' + (y - h + 4) + ' Z"/>';
    s += '<path class="net-day" d="M' + (x - 6) + ' ' + (y - h) + ' Q' + (x + w / 2) + ' ' + (y - h - w * .42) + ' ' + (x + w + 6) + ' ' + (y - h) + '"/>';
    return s;
  }

  /* =====================================================================
     TRANH BÉ VẼ (29-11-2026, CVCEC chọn): phối cảnh trải phẳng (fold-over) của trẻ 6–8 tuổi,
     tô sáp màu (lớp sáp và lem viền do cong.js thêm bằng bộ lọc), bố cục ngẫu hứng, nét ngộ nghĩnh.
     Hàm có "lat" = true thì vẽ ngả xuống phía dưới đường (kiểu bé gập tranh).
     ===================================================================== */
  function latQuanh(y, lat, s) {
    return lat ? '<g transform="translate(0 ' + (2 * y) + ') scale(1 -1)">' + s + '</g>' : s;
  }
  // Mặt trời bé vẽ: tròn, tia, mặt cười
  function matTroiBe(x, y, r) {
    var s = '<g class="tia">';
    for (var i = 0; i < 12; i++) {
      var g = i * Math.PI / 6 + 0.13, d1 = r + 10, d2 = r + (i % 2 ? 26 : 36);
      s += '<path d="M' + (x + Math.cos(g) * d1).toFixed(1) + ' ' + (y + Math.sin(g) * d1).toFixed(1) + ' L' + (x + Math.cos(g) * d2).toFixed(1) + ' ' + (y + Math.sin(g) * d2).toFixed(1) + '"/>';
    }
    s += '</g><circle class="mat-troi-be" cx="' + x + '" cy="' + y + '" r="' + r + '"/>';
    s += '<circle class="nguoi" cx="' + (x - r * .35) + '" cy="' + (y - r * .15) + '" r="4"/><circle class="nguoi" cx="' + (x + r * .35) + '" cy="' + (y - r * .15) + '" r="4"/>';
    s += '<path class="net-day" d="M' + (x - r * .4) + ' ' + (y + r * .2) + ' Q' + x + ' ' + (y + r * .6) + ' ' + (x + r * .4) + ' ' + (y + r * .2) + '"/>';
    s += '<circle class="ma-hong" cx="' + (x - r * .55) + '" cy="' + (y + r * .2) + '" r="6"/><circle class="ma-hong" cx="' + (x + r * .55) + '" cy="' + (y + r * .2) + '" r="6"/>';
    return s;
  }
  // Mây viền sóng
  function mayBe(x, y, k) {
    k = k || 1;
    return '<path class="may" transform="translate(' + x + ' ' + y + ') scale(' + k + ')" d="M0 30 C-14 30 -14 8 2 8 C4 -8 26 -12 34 0 C42 -14 68 -12 70 4 C88 0 96 26 78 30 Z"/>';
  }
  function chimBe(x, y) {
    return '<path class="net-chim" d="M' + x + ' ' + y + ' q7 -8 14 0 q7 -8 14 0"/>';
  }
  // Cây kẹo mút: thân nâu, tán tròn xanh; lat = ngả xuống
  function cayBe(x, y, cao, lat) {
    var s = '<rect class="go" x="' + (x - 6) + '" y="' + (y - cao) + '" width="12" height="' + cao + '" rx="4"/>';
    s += '<circle class="tre-la" cx="' + x + '" cy="' + (y - cao - 16) + '" r="30"/>';
    s += '<circle class="lua-dam" cx="' + (x - 12) + '" cy="' + (y - cao - 22) + '" r="5"/><circle class="mai" cx="' + (x + 10) + '" cy="' + (y - cao - 8) + '" r="5"/><circle class="mai" cx="' + (x + 2) + '" cy="' + (y - cao - 30) + '" r="5"/>';
    return latQuanh(y, lat, s);
  }
  // Nhà bé vẽ: tường vuông, mái tam giác đỏ, cửa, cửa sổ chữ thập, ống khói
  function nhaBe(x, y, w, lat) {
    var h = w * .7, m = w * .55;
    var s = '<rect class="tuong-be" x="' + x + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '"/>';
    s += '<path class="mai" d="M' + (x - 12) + ' ' + (y - h) + ' L' + (x + w / 2) + ' ' + (y - h - m) + ' L' + (x + w + 12) + ' ' + (y - h) + ' Z"/>';
    s += '<rect class="go" x="' + (x + w * .58) + '" y="' + (y - h * .62) + '" width="' + (w * .24) + '" height="' + (h * .62) + '" rx="3"/>';
    s += '<rect class="cua-so" x="' + (x + w * .14) + '" y="' + (y - h * .7) + '" width="' + (w * .26) + '" height="' + (w * .22) + '"/>';
    s += '<path class="net-day" d="M' + (x + w * .27) + ' ' + (y - h * .7) + ' v' + (w * .22) + ' M' + (x + w * .14) + ' ' + (y - h * .7 + w * .11) + ' h' + (w * .26) + '"/>';
    return latQuanh(y, lat, s);
  }
  // Người bé vẽ: đầu tròn, nón lá to, váy tam giác, tay chân que
  function nguoiBe(x, y, mauAo, lat) {
    var s = '<path class="net-nguoi" d="M' + (x - 6) + ' ' + y + ' l2 -18 M' + (x + 6) + ' ' + y + ' l-2 -18 M' + (x - 10) + ' ' + (y - 34) + ' l-14 10 M' + (x + 10) + ' ' + (y - 34) + ' l14 -8"/>';
    s += '<path class="' + mauAo + '" d="M' + x + ' ' + (y - 46) + ' L' + (x + 15) + ' ' + (y - 16) + ' L' + (x - 15) + ' ' + (y - 16) + ' Z"/>';
    s += '<circle class="mat-be" cx="' + x + '" cy="' + (y - 54) + '" r="10"/>';
    s += '<circle class="nguoi" cx="' + (x - 3.5) + '" cy="' + (y - 55) + '" r="1.8"/><circle class="nguoi" cx="' + (x + 3.5) + '" cy="' + (y - 55) + '" r="1.8"/>';
    s += '<path class="net-day" d="M' + (x - 3) + ' ' + (y - 50) + ' q3 3 6 0"/>';
    s += '<path class="non" d="M' + (x - 22) + ' ' + (y - 58) + ' L' + x + ' ' + (y - 80) + ' L' + (x + 22) + ' ' + (y - 58) + ' Z"/>';
    return latQuanh(y, lat, s);
  }
  function vitBe(x, y, huong) {
    var h = huong || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + h + ' 1)"><ellipse class="may" cx="0" cy="0" rx="16" ry="10"/><circle class="may" cx="12" cy="-12" r="7"/><path class="vang" d="M18 -13 l9 2 l-9 3 Z"/><circle class="nguoi" cx="13" cy="-14" r="1.5"/></g>';
  }
  function hoaBe(x, y, mau) {
    var s = '<path class="tre-than" d="M' + x + ' ' + y + ' v-16"/>';
    [[0, -8], [7, -2], [4, 6], [-4, 6], [-7, -2]].forEach(function (p) { s += '<circle class="' + mau + '" cx="' + (x + p[0]) + '" cy="' + (y - 22 + p[1]) + '" r="5"/>'; });
    return s + '<circle class="vang" cx="' + x + '" cy="' + (y - 22) + '" r="4"/>';
  }
  // Ruộng lúa nhìn từ trên xuống: các hàng mạ chữ v
  function ruongBe(x, y, w, h, hang) {
    var s = '<rect class="lua" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6"/><path class="net-ma" d="';
    for (var r = 0; r < hang; r++) {
      var yy = y + 12 + r * (h - 18) / Math.max(1, hang - 1);
      for (var c = x + 14; c < x + w - 8; c += 22) s += 'M' + c + ' ' + yy.toFixed(0) + ' l4 -8 M' + (c + 4) + ' ' + yy.toFixed(0) + ' l4 -8 ';
    }
    return s + '"/>';
  }

  // Làng quê – tranh bé vẽ, phối cảnh trải phẳng: đường làng nhìn từ trên xuống, cây và nhà hai bên ngả ra hai phía
  var LANG_QUE_BE =
    '<rect class="troi" x="0" y="0" width="1200" height="300"/>' +
    // trời để trống ở giữa cho tiêu đề; mặt trời, mây, chim ở hai góc
    matTroiBe(1110, 54, 30) + mayBe(60, 36, .9) + mayBe(930, 70, .7) + chimBe(200, 92) + chimBe(228, 80) +
    '<path class="lua-sang" d="M0 166 C200 158 400 170 600 162 C800 154 1000 168 1200 160 V300 H0 Z"/>' +
    // đường làng nhìn từ trên xuống
    '<path class="duong-be" d="M0 204 C220 196 420 212 600 204 C800 196 1000 210 1200 202 V230 C1000 238 800 224 600 232 C420 240 220 224 0 232 Z"/>' +
    // phía trên đường: cao ở hai bên, thấp ở giữa (không che chữ)
    cayBe(70, 200, 46) + nhaBe(130, 202, 92) + cayBe(275, 202, 40) +
    nguoiBe(380, 204, "mai") + hoaBe(450, 205, "mai") + hoaBe(480, 204, "vang-dam") + hoaBe(720, 203, "mai") + hoaBe(750, 202, "vang-dam") + nguoiBe(820, 202, "ao-xanh") +
    cayBe(920, 200, 40) + nhaBe(975, 200, 88) + cayBe(1130, 200, 46) +
    // phía dưới đường: vài thứ ngả ngược xuống (bé gập tranh)
    cayBe(110, 234, 20, true) + ruongBe(220, 252, 160, 38, 2) +
    '<ellipse class="nuoc-be" cx="600" cy="268" rx="74" ry="22"/>' + vitBe(580, 270, 1) + vitBe(628, 266, -1) +
    ruongBe(820, 252, 160, 38, 2) + cayBe(1090, 234, 20, true);

  /* ---------- Thêm hình bé vẽ cho 6 cảnh (29-11-2026) ---------- */
  function troiBe() { return '<rect class="troi" x="0" y="0" width="1200" height="300"/>'; }
  function goc2Ben(mayTrai, mayPhai) { // mặt trời góc phải, mây hai góc – giữa trời để trống cho tiêu đề
    return matTroiBe(1110, 54, 30) + mayBe(50, mayTrai || 36, .9) + mayBe(940, mayPhai || 72, .7) + chimBe(200, 92) + chimBe(228, 80);
  }
  function cayDuaBe(x, y, cao, lat) {
    var n = x % 2 ? 1 : -1, dx = 14 * n, s = '<path class="go" d="M' + (x - 6) + ' ' + y + ' Q' + (x + dx / 2) + ' ' + (y - cao / 2) + ' ' + (x + dx - 3) + ' ' + (y - cao) + ' L' + (x + dx + 3) + ' ' + (y - cao) + ' Q' + (x + dx / 2 + 8) + ' ' + (y - cao / 2) + ' ' + (x + 6) + ' ' + y + ' Z"/>';
    var tx = x + dx, ty = y - cao;
    [-60, -20, 20, 60, 160, 200].forEach(function (g) { s += '<ellipse class="tre-la" cx="' + tx + '" cy="' + ty + '" rx="30" ry="8" transform="rotate(' + g + ' ' + tx + ' ' + ty + ') translate(24 0)"/>'; });
    s += '<circle class="vang-dam" cx="' + (tx - 4) + '" cy="' + (ty + 6) + '" r="5"/><circle class="vang-dam" cx="' + (tx + 5) + '" cy="' + (ty + 7) + '" r="5"/>';
    return latQuanh(y, lat, s);
  }
  function thuyenBe(x, y, w, buom) {
    var s = '<path class="go" d="M' + (x - w / 2) + ' ' + (y - 14) + ' L' + (x + w / 2) + ' ' + (y - 14) + ' L' + (x + w / 2 - 14) + ' ' + y + ' L' + (x - w / 2 + 14) + ' ' + y + ' Z"/>';
    if (buom) s += '<path class="net-day" d="M' + x + ' ' + (y - 14) + ' V' + (y - 64) + '"/><path class="mai" d="M' + (x + 2) + ' ' + (y - 62) + ' Q' + (x + 30) + ' ' + (y - 44) + ' ' + (x + 26) + ' ' + (y - 18) + ' L' + (x + 2) + ' ' + (y - 18) + ' Z"/><path class="mai" d="M' + (x - 2) + ' ' + (y - 56) + ' Q' + (x - 26) + ' ' + (y - 40) + ' ' + (x - 22) + ' ' + (y - 18) + ' L' + (x - 2) + ' ' + (y - 18) + ' Z"/>';
    return s;
  }
  function gheTraiCay(x, y, w) {
    var s = thuyenBe(x, y, w, false);
    ["vang-dam", "mai", "lua-dam", "vang", "mai"].forEach(function (m, i) { s += '<circle class="' + m + '" cx="' + (x - w / 2 + 22 + i * 13) + '" cy="' + (y - 20) + '" r="7"/>'; });
    return s + nguoiBe(x + w / 2 - 24, y - 14, "ao-xanh");
  }
  function denLongBe(x, y, mau) {
    return '<path class="net-day" d="M' + x + ' ' + (y - 10) + ' v6"/><ellipse class="' + mau + '" cx="' + x + '" cy="' + (y + 8) + '" rx="10" ry="13"/><rect class="vang" x="' + (x - 5) + '" y="' + (y - 6) + '" width="10" height="4"/><path class="net-day" d="M' + x + ' ' + (y + 21) + ' v7"/>';
  }
  function nhaPhoBe(x, y, w, lat) {
    var h = w * .8;
    var s = '<rect class="vang" x="' + x + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '"/>';
    s += '<path class="go" d="M' + (x - 8) + ' ' + (y - h) + ' L' + (x + 10) + ' ' + (y - h - 22) + ' H' + (x + w - 10) + ' L' + (x + w + 8) + ' ' + (y - h) + ' Z"/>';
    s += '<rect class="go" x="' + (x + w * .38) + '" y="' + (y - h * .55) + '" width="' + (w * .24) + '" height="' + (h * .55) + '"/>';
    s += '<rect class="cua-so" x="' + (x + w * .1) + '" y="' + (y - h * .8) + '" width="' + (w * .2) + '" height="' + (w * .18) + '"/><rect class="cua-so" x="' + (x + w * .7) + '" y="' + (y - h * .8) + '" width="' + (w * .2) + '" height="' + (w * .18) + '"/>';
    return latQuanh(y, lat, s);
  }
  function denBe(x, y, w) { // đền / đình: tường, cột, mái cong vểnh hai đầu
    var h = w * .42;
    var s = '<rect class="tuong-be" x="' + x + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '"/>';
    for (var c = 1; c < 4; c++) s += '<rect class="mai" x="' + (x + c * w / 4 - 4) + '" y="' + (y - h) + '" width="8" height="' + h + '"/>';
    s += '<path class="go" d="M' + (x - 26) + ' ' + (y - h - 14) + ' Q' + (x - 14) + ' ' + (y - h + 2) + ' ' + (x - 4) + ' ' + (y - h) + ' H' + (x + w + 4) + ' Q' + (x + w + 14) + ' ' + (y - h + 2) + ' ' + (x + w + 26) + ' ' + (y - h - 14) + ' L' + (x + w - 18) + ' ' + (y - h - 40) + ' H' + (x + 18) + ' Z"/>';
    s += '<path class="vang" d="M' + (x + w / 2 - 14) + ' ' + (y - h - 44) + ' h28 l-6 6 h-16 Z"/>';
    return s;
  }
  function thapRuaBe(x, y) {
    var s = '<ellipse class="lua" cx="' + x + '" cy="' + (y + 4) + '" rx="56" ry="14"/>';
    s += '<rect class="tuong-be" x="' + (x - 26) + '" y="' + (y - 40) + '" width="52" height="40"/><rect class="tuong-be" x="' + (x - 20) + '" y="' + (y - 66) + '" width="40" height="26"/><rect class="tuong-be" x="' + (x - 13) + '" y="' + (y - 86) + '" width="26" height="20"/>';
    s += '<path class="go" d="M' + (x - 9) + ' ' + (y - 34) + ' a9 9 0 0 1 18 0 v34 h-18 Z"/><path class="go" d="M' + (x - 6) + ' ' + (y - 58) + ' a6 6 0 0 1 12 0 v10 h-12 Z"/>';
    s += '<path class="mai" d="M' + (x - 18) + ' ' + (y - 86) + ' L' + x + ' ' + (y - 104) + ' L' + (x + 18) + ' ' + (y - 86) + ' Z"/>';
    return s;
  }
  function cauCongBe(x1, x2, y, h) {
    var m = (x1 + x2) / 2;
    var s = '<path class="mai" d="M' + x1 + ' ' + y + ' Q' + m + ' ' + (y - h) + ' ' + x2 + ' ' + y + ' L' + x2 + ' ' + (y + 10) + ' Q' + m + ' ' + (y - h + 10) + ' ' + x1 + ' ' + (y + 10) + ' Z"/><path class="net-day" d="';
    for (var i = 1; i < 10; i++) { var t = i / 10, px = x1 + (x2 - x1) * t, py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y - h) + t * t * y; s += 'M' + px.toFixed(0) + ' ' + py.toFixed(0) + ' v-14 '; }
    return s + '"/>';
  }
  function ruaBe(x, y) { return '<ellipse class="lua-dam" cx="' + x + '" cy="' + y + '" rx="20" ry="13"/><circle class="lua-dam" cx="' + (x + 24) + '" cy="' + (y - 3) + '" r="7"/><circle class="nguoi" cx="' + (x + 26) + '" cy="' + (y - 5) + '" r="1.5"/><path class="net-ma" d="M' + (x - 8) + ' ' + (y - 4) + ' l6 6 l6 -6"/>'; }
  function nuiDaBe(x, y, w, h, lat) {
    var s = '<path class="nui-gan" d="M' + (x - w / 2) + ' ' + y + ' C' + (x - w / 2) + ' ' + (y - h) + ' ' + (x - w / 6) + ' ' + (y - h * 1.05) + ' ' + x + ' ' + (y - h) + ' C' + (x + w / 6) + ' ' + (y - h * .95) + ' ' + (x + w / 2) + ' ' + (y - h * .9) + ' ' + (x + w / 2) + ' ' + y + ' Z"/>';
    s += '<path class="tre-la" d="M' + (x - w / 3) + ' ' + (y - h * .8) + ' q' + (w / 6) + ' -' + (h * .18) + ' ' + (w / 3) + ' 0 q' + (w / 6) + ' -' + (h * .14) + ' ' + (w / 4) + ' 0"/>';
    return latQuanh(y, lat, s);
  }
  function cauTruongTienBe(x1, y, nhip, rong) {
    var s = '<path class="mat-cau-be" d="M' + (x1 - 10) + ' ' + y + ' H' + (x1 + nhip * rong + 10) + '"/><path class="vom-be" d="';
    for (var i = 0; i < nhip; i++) { var a = x1 + i * rong; s += 'M' + a + ' ' + y + ' Q' + (a + rong / 2) + ' ' + (y - rong * .55) + ' ' + (a + rong) + ' ' + y + ' '; }
    s += '"/>';
    for (var j = 0; j <= nhip; j++) s += '<rect class="go" x="' + (x1 + j * rong - 5) + '" y="' + y + '" width="10" height="22"/>';
    return s;
  }
  function cayDaBe(x, y) {
    return '<path class="go" d="M' + (x - 14) + ' ' + y + ' L' + (x - 8) + ' ' + (y - 70) + ' H' + (x + 8) + ' L' + (x + 14) + ' ' + y + ' Z"/>' +
      '<circle class="tre-la" cx="' + (x - 40) + '" cy="' + (y - 86) + '" r="34"/><circle class="tre-la" cx="' + (x + 38) + '" cy="' + (y - 90) + '" r="36"/><circle class="tre-la" cx="' + x + '" cy="' + (y - 116) + '" r="40"/>' +
      '<path class="net-day" d="M' + (x - 30) + ' ' + (y - 70) + ' v30 M' + (x + 26) + ' ' + (y - 72) + ' v34"/>';
  }
  function songBe(y1, y2) {
    return '<path class="nuoc-be" d="M0 ' + y1 + ' C300 ' + (y1 - 8) + ' 600 ' + (y1 + 8) + ' 900 ' + y1 + ' C1050 ' + (y1 - 4) + ' 1150 ' + (y1 + 4) + ' 1200 ' + y1 + ' V' + y2 + ' H0 Z"/>' +
      '<path class="song-be" d="M80 ' + (y1 + 22) + ' q15 -8 30 0 q15 8 30 0 M420 ' + (y1 + 40) + ' q15 -8 30 0 q15 8 30 0 M760 ' + (y1 + 26) + ' q15 -8 30 0 q15 8 30 0 M1040 ' + (y1 + 44) + ' q15 -8 30 0"/>';
  }
  function coNen(y) { return '<path class="lua-sang" d="M0 ' + y + ' C200 ' + (y - 8) + ' 400 ' + (y + 4) + ' 600 ' + (y - 4) + ' C800 ' + (y - 12) + ' 1000 ' + (y + 2) + ' 1200 ' + (y - 6) + ' V300 H0 Z"/>'; }

  var HO_GUOM_BE = troiBe() + goc2Ben() + coNen(160) +
    // bờ hồ phía trên: cây đứng thẳng; đền Ngọc Sơn bên trái
    cayBe(70, 186, 40) + cayBe(1130, 186, 44) + denBe(150, 190, 120) + cayBe(330, 186, 34) + cayBe(880, 184, 36) + cayBe(1000, 186, 40) +
    // mặt hồ nhìn từ trên xuống
    '<path class="nuoc-be" d="M0 196 C200 184 420 200 600 192 C800 184 1000 198 1200 190 V282 C1000 290 800 276 600 286 C400 294 200 280 0 288 Z"/>' +
    '<path class="song-be" d="M420 230 q15 -8 30 0 q15 8 30 0 M560 262 q15 -8 30 0 q15 8 30 0 M980 250 q15 -8 30 0"/>' +
    cauCongBe(230, 470, 214, 46) + thapRuaBe(760, 236) + ruaBe(620, 230) +
    // bờ dưới: cây ngả xuống
    cayBe(120, 288, 14, true) + cayBe(420, 290, 14, true) + cayBe(1060, 288, 14, true);

  var HOI_AN_BE = troiBe() + goc2Ben() + coNen(160) +
    // dây đèn lồng nối hai dãy phố (giữa để thấp, không che chữ)
    '<path class="net-day" d="M0 128 Q300 150 600 136 Q900 122 1200 140"/>' +
    denLongBe(120, 136, "mai") + denLongBe(230, 142, "vang-dam") + denLongBe(340, 145, "mai") + denLongBe(450, 142, "ao-xanh") + denLongBe(560, 138, "mai") + denLongBe(660, 134, "vang-dam") + denLongBe(770, 131, "mai") + denLongBe(880, 130, "ao-xanh") + denLongBe(990, 133, "mai") + denLongBe(1100, 137, "vang-dam") +
    // phố cổ nhìn từ trên: nhà vàng đứng thẳng phía trên đường
    nhaPhoBe(30, 200, 90) + nhaPhoBe(140, 202, 80) + nhaPhoBe(240, 200, 86) + nguoiBe(380, 204, "mai") + nhaPhoBe(450, 202, 78) + nhaPhoBe(660, 200, 82) + nguoiBe(820, 202, "ao-xanh") + nhaPhoBe(900, 200, 84) + nhaPhoBe(1000, 202, 80) + nhaPhoBe(1100, 200, 90) +
    '<path class="duong-be" d="M0 202 C300 196 600 208 900 200 C1050 196 1150 202 1200 200 V224 C900 230 600 220 300 228 C150 232 50 226 0 228 Z"/>' +
    // sông Hoài phía dưới: thuyền và hoa đăng
    songBe(232, 300) + thuyenBe(300, 278, 110, false) + nguoiBe(320, 264, "vang-dam") + thuyenBe(860, 282, 100, false) +
    denLongBe(520, 262, "mai") + denLongBe(600, 270, "vang-dam") + denLongBe(680, 260, "mai");

  var HA_LONG_BE = troiBe() + goc2Ben() +
    songBe(150, 300) +
    // núi đá vôi: cao ở hai bên, thấp ở giữa
    nuiDaBe(80, 196, 130, 110) + nuiDaBe(200, 190, 90, 70) + nuiDaBe(1000, 194, 110, 90) + nuiDaBe(1120, 196, 120, 120) + nuiDaBe(470, 178, 70, 36) + nuiDaBe(760, 176, 80, 40) +
    // thuyền buồm đỏ
    thuyenBe(360, 236, 100, true) + thuyenBe(640, 262, 120, true) + thuyenBe(880, 238, 90, true) +
    // núi ngả xuống ở mép dưới (bé gập tranh)
    nuiDaBe(160, 274, 90, 26, true) + nuiDaBe(1040, 276, 100, 22, true) +
    '<path class="net-chim" d="M520 120 q7 -8 14 0 q7 -8 14 0 M700 108 q7 -8 14 0 q7 -8 14 0"/>';

  var HUE_BE = troiBe() + goc2Ben() + coNen(160) +
    // núi Ngự Bình bên phải, cây hai bên bờ
    '<path class="nui-gan" d="M920 196 C960 130 1000 112 1040 112 C1080 112 1120 130 1160 196 Z"/>' +
    cayBe(60, 192, 40) + cayBe(170, 190, 34) + cayBe(880, 192, 30) +
    songBe(196, 300) +
    // cầu Trường Tiền sáu nhịp
    cauTruongTienBe(260, 214, 6, 110) +
    // thuyền rồng
    '<path class="mai" d="M420 270 C440 286 560 286 580 270 Z"/><path class="vang" d="M576 272 C586 256 598 254 602 262 C596 264 590 268 586 274 Z"/><rect class="vang" x="466" y="254" width="56" height="16" rx="3"/>' +
    cayBe(110, 296, 14, true) + cayBe(1080, 296, 14, true);

  var CHO_NOI_BE = troiBe() + goc2Ben() + coNen(160) +
    // dừa bờ trên đứng thẳng (hai bên cao, giữa trống)
    cayDuaBe(60, 192, 90) + cayDuaBe(170, 192, 70) + cayDuaBe(1030, 192, 72) + cayDuaBe(1140, 192, 92) +
    songBe(190, 300) +
    // ghe chở trái cây
    gheTraiCay(330, 234, 140) + gheTraiCay(640, 268, 160) + gheTraiCay(900, 236, 130) +
    // dừa bờ dưới ngả xuống
    cayDuaBe(120, 300, 24, true) + cayDuaBe(1080, 300, 24, true);

  var DINH_LANG_BE = troiBe() + goc2Ben() + coNen(160) +
    // sân đình nhìn từ trên
    '<path class="duong-be" d="M300 206 H900 L960 296 H240 Z"/>' +
    cayDaBe(130, 214) + denBe(510, 218, 180) + cayBe(1010, 204, 44) + cayBe(1130, 202, 40) +
    // giếng tròn và trẻ chơi trong sân
    '<circle class="nuoc-be" cx="600" cy="258" r="20"/><circle class="tuong-be" cx="600" cy="258" r="20" fill-opacity="0" stroke-width="8"/>' +
    nguoiBe(420, 268, "mai") + nguoiBe(780, 270, "ao-xanh") + nguoiBe(700, 288, "vang-dam") +
    denLongBe(380, 150, "mai") + denLongBe(820, 150, "mai");

  var CANH = {
    /* Chợ nổi Cái Răng, Cần Thơ (miền Nam) */
    "cho-noi": {
      ten: "canhChoNoi",
      be: true,   // tranh bé vẽ (29-11-2026)
      svg: CHO_NOI_BE
    },

    /* Cánh đồng lúa và làng quê */
    "lang-que": {
      ten: "canhLangQue",
      be: true,   // tranh bé vẽ (29-11-2026)
      svg: LANG_QUE_BE
    },
    /* Phố cổ Hội An – Chùa Cầu */
    "hoi-an": {
      ten: "canhHoiAn",
      be: true,   // tranh bé vẽ (29-11-2026)
      svg: HOI_AN_BE
    },

    /* Hồ Gươm – Tháp Rùa – cầu Thê Húc */
    "ho-guom": {
      ten: "canhHoGuom",
      be: true,   // tranh bé vẽ (29-11-2026)
      svg: HO_GUOM_BE
    },

    /* Vịnh Hạ Long – núi đá trên biển, thuyền buồm */
    "ha-long": {
      ten: "canhHaLong",
      be: true,   // tranh bé vẽ (29-11-2026)
      svg: HA_LONG_BE
    },

    /* Đình làng và cây đa */
    "dinh-lang": {
      ten: "canhDinhLang",
      be: true,   // tranh bé vẽ (29-11-2026)
      svg: DINH_LANG_BE
    },

    /* Huế – cầu Trường Tiền, sông Hương, núi Ngự Bình */
    "hue": {
      ten: "canhHue",
      be: true,   // tranh bé vẽ (29-11-2026)
      svg: HUE_BE
    }
  };

  window.CONG_CANH = CANH;
})();
