/*!
 * nghe-phan-biet.js – Thẻ "Nghe phân biệt" của trang Luyện nói (vietclass.cvcec.org/luyen-noi/#nghe-phan-biet).
 * Tự viết cho Trường Tiếng Việt Của Em (CVCEC), 03-12-2026 (bình duyệt: phản hồi không cần micro).
 *
 * Trò chơi nghe: Trâu Con đọc một tiếng, các bạn chọn đúng tiếng trong nhóm dễ lẫn:
 *   - Dấu thanh: ma / mà / má / mả / mã / mạ… (tiếng gợi ý của thẻ Luyện thanh, GhepTieng.GOI_Y)
 *   - Âm đầu: bà – mà, nhà – ngà, no – lo… (chỉ cặp khác nhau rõ ở giọng chuẩn Hà Nội;
 *     không dùng tr/ch, s/x, d/gi/r vì giọng Hà Nội đọc giống nhau)
 *   - Vần: thu – thư, tai – tay, bàn – bàng…
 * KHÔNG dùng micro, không ghi âm, không gửi giọng nói đi đâu. Chạy được cho khách và người học cần cha mẹ đồng ý theo nơi ở.
 * Âm thanh: tệp giọng Trâu Con (window.LUYEN_NOI_GIONG) phát qua TTV.phat({ tep, chu }); tiếng chưa có tệp
 * thì không được chọn làm câu hỏi (chỉ khi cả kiểu chưa có tệp nào mới tạm đọc chữ qua TTV.phat({ chu })).
 * Kết quả: xong 5 lượt thì gọi TTV.ghiKetQua với hoatDong "nghe-phan-biet" (tính vào kỹ năng Nghe, không tính Nói)
 * qua window.LuyenNoi.guiKetQua (luyen-cau.js). Không thêm khoá localStorage.
 */
(function (goc, tao) {
  if (typeof module === "object" && module.exports) {
    module.exports = tao(require("./ghep-tieng.js"), require("./cham-cau.js"));
  } else {
    goc.NghePhanBiet = tao(goc.GhepTieng, goc.ChamCau);
  }
})(typeof self !== "undefined" ? self : this, function (GhepTieng, ChamCau) {
  "use strict";

  /* =====================================================================
     DỮ LIỆU
     ===================================================================== */
  // Dấu thanh: mỗi tiếng gợi ý của thẻ Luyện thanh với mọi thanh ghép được (tiếng tắc chỉ có sắc, nặng)
  function boThanh() {
    var ra = [], co = {};
    GhepTieng.GOI_Y.forEach(function (g) {
      var ds = GhepTieng.thanhDung(g.cuoi).map(function (th) { return GhepTieng.ghep(g.dau, g.van, g.cuoi, th).chu; })
        .filter(function (c) { return !!c; });
      var k = ds.join("|");
      if (ds.length >= 2 && !co[k]) { co[k] = true; ra.push({ ds: ds }); }
    });
    return ra;
  }
  // Âm đầu: cặp tối thiểu (cùng vần, cùng thanh). phan = phần khác nhau, theo thứ tự của ds.
  var AM_DAU = [
    { ds: ["bà", "mà"], phan: ["b", "m"] },
    { ds: ["ba", "ma"], phan: ["b", "m"] },
    { ds: ["nhà", "ngà"], phan: ["nh", "ng"] },
    { ds: ["tô", "đô"], phan: ["t", "đ"] },
    { ds: ["đỏ", "tỏ"], phan: ["đ", "t"] },
    { ds: ["thỏ", "tỏ"], phan: ["th", "t"] },
    { ds: ["khế", "kế"], phan: ["kh", "k"] },
    { ds: ["no", "lo"], phan: ["n", "l"] },
    { ds: ["năm", "lăm"], phan: ["n", "l"] },
    { ds: ["phở", "bở"], phan: ["ph", "b"] }
  ];
  // Vần: cặp tối thiểu (cùng âm đầu, cùng thanh)
  var VAN = [
    { ds: ["thu", "thư"], phan: ["u", "ư"] },
    { ds: ["tai", "tay"], phan: ["ai", "ay"] },
    { ds: ["cao", "cau"], phan: ["ao", "au"] },
    { ds: ["rau", "rao"], phan: ["au", "ao"] },
    { ds: ["bàn", "bàng"], phan: ["an", "ang"] },
    { ds: ["cân", "căn"], phan: ["ân", "ăn"] },
    { ds: ["cô", "co", "cơ"], phan: ["ô", "o", "ơ"] },
    { ds: ["mê", "me"], phan: ["ê", "e"] },
    { ds: ["tin", "tinh"], phan: ["in", "inh"] },
    { ds: ["hạt", "hạc"], phan: ["at", "ac"] }
  ];
  var KIEU = [
    { id: "thanh", bieu: "🎵", vi: "Dấu thanh", en: "Tones", bo: boThanh() },
    { id: "am-dau", bieu: "🅱️", vi: "Âm đầu", en: "First sounds", bo: AM_DAU },
    { id: "van", bieu: "🔤", vi: "Vần", en: "Rhymes", bo: VAN }
  ];
  var SO_LUOT = 5;
  var NGUONG = 0.8; // ngưỡng thành thạo 80%: dưới ngưỡng thì mời "Ôn lại"

  var TEN_THANH = {
    vi: { ngang: "ngang", huyen: "huyền", sac: "sắc", hoi: "hỏi", nga: "ngã", nang: "nặng" },
    en: { ngang: "ngang (level)", huyen: "huyền (falling)", sac: "sắc (rising)", hoi: "hỏi (dipping)", nga: "ngã (broken rising)", nang: "nặng (heavy)" }
  };
  var TA_THANH = {
    vi: { ngang: "giọng đều, không lên không xuống", huyen: "giọng thấp, đi xuống nhẹ", sac: "giọng đi lên cao",
      hoi: "giọng đi xuống rồi vòng lên", nga: "giọng đi lên, có chỗ ngắt", nang: "giọng thấp, ngắn, dừng gấp" },
    en: { ngang: "the voice stays level", huyen: "the voice is low and falls gently", sac: "the voice rises high",
      hoi: "the voice dips, then comes back up", nga: "the voice rises with a little break", nang: "the voice is low, short and stops sharply" }
  };

  function nfc(s) { return String(s == null ? "" : s).normalize("NFC"); }
  function timKieu(id) { for (var i = 0; i < KIEU.length; i++) if (KIEU[i].id === id) return KIEU[i]; return KIEU[0]; }

  /** Mọi tiếng của trò chơi (tools/tao-can-doc.js thêm vào danh sách robot giọng đọc AI cần đọc). */
  function tatCaTieng() {
    var ra = [], co = {};
    KIEU.forEach(function (k) { k.bo.forEach(function (b) { b.ds.forEach(function (c) { c = nfc(c); if (!co[c]) { co[c] = true; ra.push(c); } }); }); });
    return ra;
  }

  /**
   * Chọn một câu hỏi. coGiong(chu) → true nếu tiếng đã có tệp giọng. rand() → [0, 1).
   * Chỉ chọn tiếng có tệp làm tiếng cần nghe; kiểu chưa có tệp nào thì chọn tự do (trang tạm đọc chữ).
   * truoc: tiếng của câu trước (tránh hỏi lại ngay). Trả { bo, dich, ds, coTep }.
   */
  function chonCau(kieuId, coGiong, rand, truoc) {
    rand = rand || Math.random;
    var k = timKieu(kieuId);
    var dung = [];
    k.bo.forEach(function (b) { b.ds.forEach(function (c) { if (coGiong(c)) dung.push({ bo: b, dich: c }); }); });
    var coTep = dung.length > 0;
    if (!coTep) k.bo.forEach(function (b) { b.ds.forEach(function (c) { dung.push({ bo: b, dich: c }); }); });
    if (dung.length > 1 && truoc) dung = dung.filter(function (x) { return x.dich !== truoc; });
    var x = dung[Math.floor(rand() * dung.length) % dung.length];
    return { bo: x.bo, dich: x.dich, ds: x.bo.ds.slice(), coTep: coTep };
  }

  /** Câu gợi ý khi chọn sai (nói về bài làm, không nói về người học). */
  function goiY(kieuId, cau, chon, nn) {
    nn = nn === "en" ? "en" : "vi";
    if (kieuId === "thanh") {
      var t = ChamCau.tachThanh(chon).thanh;
      return nn === "en"
        ? "You picked the " + TEN_THANH.en[t] + " tone: " + TA_THANH.en[t] + ". Listen again."
        : "Tiếng các bạn chọn có thanh " + TEN_THANH.vi[t] + ": " + TA_THANH.vi[t] + ". Nghe lại nhé.";
    }
    var p = cau.bo.phan || [], a = p[cau.ds.indexOf(chon)] || "", b = p[cau.ds.indexOf(cau.dich)] || "";
    if (kieuId === "am-dau") {
      return nn === "en" ? "These differ in the first sound: " + a + " – " + b + ". Listen to the start."
        : "Hai tiếng khác nhau ở âm đầu: " + a + " – " + b + ". Nghe kỹ đầu tiếng nhé.";
    }
    return nn === "en" ? "These differ in the rhyme: " + a + " – " + b + ". Listen to the end."
      : "Hai tiếng khác nhau ở vần: " + a + " – " + b + ". Nghe kỹ cuối tiếng nhé.";
  }

  /** Sao theo tỉ lệ đúng ngay lần đầu: ≥ 90% → 3, ≥ 60% → 2, trên 0 → 1, bằng 0 → 0. */
  function saoTheoTiLe(dung, tong) {
    var r = tong ? dung / tong : 0;
    return r >= 0.9 ? 3 : (r >= 0.6 ? 2 : (r > 0 ? 1 : 0));
  }

  /* =====================================================================
     GIAO DIỆN (chỉ chạy trong trình duyệt)
     ===================================================================== */
  function giaoDien() {
    var CHU = {
      vi: {
        tieuDe: "Nghe phân biệt", huongDan: "Nghe rồi chọn đúng tiếng.",
        ghiChu: "Không cần micro", ghiChuNd: "Trò này chỉ nghe và chạm. Không có giọng nói nào được ghi lại hay gửi đi.",
        chonKieu: "Chọn kiểu nghe", batDau: "Bắt đầu", nghe: "Nghe", ngheLai: "Nghe lại", tiep: "Tiếp",
        luot: function (a, b) { return "Lượt " + a + "/" + b; },
        dung: "Đúng rồi!", thuLai: "Thử lại nhé",
        dapAn: function (c) { return "Tiếng đúng là “" + c + "”. Mình nghe lại cùng nhau nhé."; },
        chuaTep: "Tiếng này chưa có giọng Trâu Con, máy tạm đọc chữ.",
        xong: function (d, t) { return "Các bạn chọn đúng ngay " + d + "/" + t + " lượt."; },
        khen: { 3: "Tuyệt quá! Tai các bạn nghe rất tinh.", 2: "Giỏi lắm! Chơi thêm một lần để nghe chắc hơn nhé.", 1: "Các bạn đã bắt đầu nghe ra rồi. Mình cùng chơi lại nhé.", 0: "Không sao đâu! Mình nghe chậm lại và chơi lại cùng nhau nhé." },
        onLai: "Ôn lại", choiTiep: "Chơi lần nữa", sao: "sao"
      },
      en: {
        tieuDe: "Listen and choose", huongDan: "Listen, then pick the right word.",
        ghiChu: "No microphone needed", ghiChuNd: "This game is only listening and tapping. No voice is recorded or sent anywhere.",
        chonKieu: "Choose what to listen for", batDau: "Start", nghe: "Listen", ngheLai: "Listen again", tiep: "Next",
        luot: function (a, b) { return "Round " + a + "/" + b; },
        dung: "Correct!", thuLai: "Try again",
        dapAn: function (c) { return "The right word is “" + c + "”. Let's listen to it again."; },
        chuaTep: "Trâu Con hasn't recorded this word yet; the device reads it for now.",
        xong: function (d, t) { return "You got " + d + "/" + t + " right on the first try."; },
        khen: { 3: "Wonderful! You have sharp ears.", 2: "Well done! Play once more to make it stick.", 1: "You're starting to hear the difference. Let's play again.", 0: "That's okay! Let's listen slowly and play again together." },
        onLai: "Review", choiTiep: "Play again", sao: "stars"
      }
    };
    function nn() { return (window.CONG && window.CONG.ngonNgu && window.CONG.ngonNgu() === "en") ? "en" : "vi"; }
    function T(k) { return CHU[nn()][k]; }
    function tao(the, lop, chu) { var e = document.createElement(the); if (lop) e.className = lop; if (chu != null) e.textContent = chu; return e; }
    function nut(lop, chu, f) { var b = tao("button", lop, chu); b.type = "button"; if (f) b.addEventListener("click", f); return b; }
    function img(ten, lop) { var i = tao("img", lop); i.src = "/assets/trau/" + ten; i.alt = ""; i.width = 300; i.height = 360; i.loading = "lazy"; return i; }

    function tepGiong(chu) {
      var g = window.LUYEN_NOI_GIONG, ma = ChamCau.maCau(chu);
      if (!g || !g.files || !g.files[ma] || !g.sprites) return "";
      var s = g.sprites[g.files[ma][0]];
      return s ? "/luyen-noi/" + s : "";
    }
    function coGiong(chu) { return !!tepGiong(chu); }
    var amRieng = null;
    function phat(chu) {
      var tep = tepGiong(chu);
      if (window.TTV && typeof window.TTV.phat === "function") return window.TTV.phat(tep ? { tep: tep, chu: chu } : { chu: chu });
      // Không có bộ mẫu: chỉ phát tệp (không đọc bằng giọng máy)
      if (!tep) return Promise.resolve();
      try { if (amRieng) amRieng.pause(); amRieng = new Audio(tep); var p = amRieng.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
      return Promise.resolve();
    }

    var S = { kieu: "thanh", luot: 0, dung: 0, cau: null, saiLuot: 0, daChon: {}, xongLuot: false, ketThuc: false, batDau: 0, chuaBatDau: true };
    function moi(kieu) {
      S = { kieu: kieu || S.kieu, luot: 0, dung: 0, cau: null, saiLuot: 0, daChon: {}, xongLuot: false, ketThuc: false, batDau: 0, chuaBatDau: true };
    }
    function cauMoi() {
      S.cau = chonCau(S.kieu, coGiong, Math.random, S.cau ? S.cau.dich : null);
      S.saiLuot = 0; S.daChon = {}; S.xongLuot = false;
    }
    function maBai() {
      var h = window.LuyenNoi && typeof window.LuyenNoi.huong === "function" ? window.LuyenNoi.huong() : "lang";
      return (h === "lo-trinh" ? "b0-nghe-" : "lang-nghe-") + S.kieu;
    }

    var phanHoi = null; // { loai: "dung"|"sai"|"dap-an", chu }
    function ve() {
      var hop = document.getElementById("ln-panel-nghe-phan-biet-noi-dung");
      if (!hop) return;
      hop.textContent = "";
      var gc = tao("div", "ln-ghi-chu");
      var p = tao("p"); var bt = tao("span", "ln-bieu-tuong", "🎧"); bt.setAttribute("aria-hidden", "true"); p.appendChild(bt);
      var s = tao("span"); s.appendChild(tao("strong", null, T("ghiChu"))); s.appendChild(tao("br")); s.appendChild(tao("span", null, T("ghiChuNd")));
      p.appendChild(s); gc.appendChild(p); hop.appendChild(gc);

      var the = tao("section", "ln-the np");
      var h = tao("h2"); h.appendChild(img("listening.png", "ln-h2-trau")); h.appendChild(tao("span", null, T("tieuDe"))); the.appendChild(h);
      the.appendChild(tao("p", "ln-ghi-chu-nho np-huong-dan", T("huongDan")));

      var hang = tao("div", "ln-chip-hang np-kieu"); hang.setAttribute("role", "group"); hang.setAttribute("aria-label", T("chonKieu"));
      KIEU.forEach(function (k) {
        var b = nut("ln-chip", null, function () { if (k.id === S.kieu && !S.ketThuc) return; moi(k.id); phanHoi = null; ve(); });
        b.setAttribute("aria-pressed", k.id === S.kieu ? "true" : "false");
        b.setAttribute("data-kieu", k.id);
        var e = tao("span", null, k.bieu + " "); e.setAttribute("aria-hidden", "true"); b.appendChild(e);
        b.appendChild(document.createTextNode(k[nn()]));
        hang.appendChild(b);
      });
      the.appendChild(hang);

      if (S.ketThuc) { veKetThuc(the); hop.appendChild(the); return; }
      if (S.chuaBatDau) {
        var tr = tao("div", "ln-trau"); tr.appendChild(img("wave.png")); tr.appendChild(tao("p", "ln-bong", T("huongDan"))); the.appendChild(tr);
        the.appendChild(nut("ttv-nut ln-nut-to np-bat-dau", "▶ " + T("batDau"), function () {
          S.chuaBatDau = false; S.batDau = Date.now(); cauMoi(); phanHoi = null; ve(); phat(S.cau.dich);
        }));
        hop.appendChild(the); return;
      }
      var c = S.cau;
      var dau = tao("div", "np-dau");
      dau.appendChild(tao("p", "np-luot", T("luot")(S.luot + 1, SO_LUOT)));
      var bNghe = nut("ttv-nut ln-nut-to np-nghe", "🔊 " + (S.saiLuot || S.xongLuot ? T("ngheLai") : T("nghe")), function () { phat(c.dich); });
      dau.appendChild(bNghe);
      the.appendChild(dau);
      if (!c.coTep) the.appendChild(tao("p", "ln-ghi-chu-nho", T("chuaTep")));

      var luoi = tao("div", "np-luoi" + (c.ds.length > 3 ? " np-luoi-6" : ""));
      c.ds.forEach(function (chu) {
        var b = nut("np-lua", chu, function () { chon(chu); });
        b.lang = "vi";
        if (S.daChon[chu]) { b.classList.add("np-sai"); b.disabled = true; }
        if (S.xongLuot) { b.disabled = true; if (chu === c.dich) b.classList.add("np-dung"); }
        luoi.appendChild(b);
      });
      the.appendChild(luoi);

      var ph = tao("div", "np-phan-hoi"); ph.setAttribute("aria-live", "polite");
      if (phanHoi) {
        var o = tao("p", "ln-tin " + (phanHoi.loai === "dung" ? "ln-tin-dung" : "ln-tin-sai"));
        if (phanHoi.loai === "dung") o.appendChild(tao("strong", null, T("dung")));
        else if (phanHoi.loai === "sai") { o.appendChild(tao("strong", null, T("thuLai"))); o.appendChild(document.createTextNode(" " + goiY(S.kieu, c, phanHoi.chu, nn()))); }
        else { o.appendChild(tao("strong", null, T("thuLai"))); o.appendChild(document.createTextNode(" " + T("dapAn")(c.dich))); }
        ph.appendChild(o);
      }
      the.appendChild(ph);
      if (S.xongLuot) {
        the.appendChild(nut("ttv-nut ln-nut-to np-tiep", T("tiep") + " →", function () {
          S.luot++;
          phanHoi = null;
          if (S.luot >= SO_LUOT) { ketThuc(); ve(); return; }
          cauMoi(); ve(); phat(S.cau.dich);
        }));
      }
      hop.appendChild(the);
    }

    function chon(chu) {
      var c = S.cau;
      if (!c || S.xongLuot || S.daChon[chu]) return;
      if (nfc(chu) === nfc(c.dich)) {
        if (!S.saiLuot) S.dung++;
        S.xongLuot = true; phanHoi = { loai: "dung", chu: chu };
      } else {
        S.saiLuot++; S.daChon[chu] = true;
        if (S.saiLuot >= 2 || Object.keys(S.daChon).length >= c.ds.length - 1) { S.xongLuot = true; phanHoi = { loai: "dap-an", chu: chu }; }
        else phanHoi = { loai: "sai", chu: chu };
      }
      ve();
      var f = document.querySelector(S.xongLuot ? ".np-tiep" : ".np-nghe");
      if (f && f.focus) try { f.focus({ preventScroll: true }); } catch (e) {}
      if (phanHoi.loai === "dap-an") setTimeout(function () { phat(c.dich); }, 400);
    }

    function ketThuc() {
      S.ketThuc = true;
      var sao = saoTheoTiLe(S.dung, SO_LUOT);
      S.sao = sao;
      var kq = { bai: maBai(), hoatDong: "nghe-phan-biet", soTroChoi: 1, diem: S.dung, diemToiDa: SO_LUOT, sao: sao,
        thoiGianGiay: Math.round((Date.now() - (S.batDau || Date.now())) / 1000) };
      if (window.LuyenNoi && typeof window.LuyenNoi.guiKetQua === "function") { try { window.LuyenNoi.guiKetQua(kq); } catch (e) {} }
    }

    function veKetThuc(the) {
      var sao = S.sao || 0;
      var o = tao("div", "ln-trau np-ket-thuc");
      o.appendChild(img(sao >= 2 ? "cheer.png" : (sao === 1 ? "thumbs-up.png" : "thinking.png")));
      var d = tao("div");
      var sv = tao("p", "cd-sao np-sao", "★★★".slice(0, sao) + "☆☆☆".slice(0, 3 - sao));
      sv.setAttribute("role", "img"); sv.setAttribute("aria-label", sao + " " + T("sao"));
      d.appendChild(sv);
      d.appendChild(tao("p", "ln-bong", T("xong")(S.dung, SO_LUOT) + " " + T("khen")[sao]));
      o.appendChild(d);
      the.appendChild(o);
      var duoi = S.dung / SO_LUOT < NGUONG;
      the.appendChild(nut("ttv-nut ln-nut-to np-lai", "↻ " + (duoi ? T("onLai") : T("choiTiep")), function () {
        moi(S.kieu); S.chuaBatDau = false; S.batDau = Date.now(); cauMoi(); phanHoi = null; ve(); phat(S.cau.dich);
      }));
    }

    function khoiDong() {
      ve();
      if (window.CONG && window.CONG.khiDoiChu) window.CONG.khiDoiChu(ve);
      // Giọng mẫu và chế độ (Làng / Lộ trình) có thể đến sau: vẽ lại khi trang báo đổi hướng
      document.addEventListener("luyen-noi-huong", ve);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", khoiDong);
    else khoiDong();
  }

  if (typeof window !== "undefined" && typeof document !== "undefined" && !(typeof module === "object" && module.exports)) giaoDien();

  return { KIEU: KIEU, SO_LUOT: SO_LUOT, NGUONG: NGUONG, tatCaTieng: tatCaTieng, chonCau: chonCau, goiY: goiY, saoTheoTiLe: saoTheoTiLe, timKieu: timKieu };
});
