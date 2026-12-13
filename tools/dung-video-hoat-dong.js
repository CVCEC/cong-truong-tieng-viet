#!/usr/bin/env node
/*
 * Dựng video hoạt hình (MP4) minh hoạ một hoạt động của trang Gợi ý hoạt động học (/hoat-dong/).
 *
 *   node tools/dung-video-hoat-dong.js                 dựng lại mọi hoạt động có trong hoat-dong/video/kich-ban.js
 *   node tools/dung-video-hoat-dong.js tim-nguoi …     chỉ dựng các hoạt động này
 *   Tuỳ chọn: --fps 24 (mặc định) · --crf 28 · --thu (chỉ dựng ảnh bìa và phụ đề, không dựng MP4)
 *
 * Cần: Node, Playwright + Chromium, ffmpeg/ffprobe, Python 3 + numpy.
 * Ảnh và phông của bộ mẫu: đặt MAU_CHUNG=<thư mục bản sao kho mau-chung> để đọc trên máy;
 * không đặt thì tải thẳng từ mau.cvcec.org.
 *
 * Nội dung: tên và các bước lấy nguyên văn từ hoat-dong/du-lieu.js; phụ đề tiếng Anh từ hoat-dong/video/kich-ban.js.
 * Giọng: tệp hoat-dong/am-thanh/<slug>-<số>.mp3 do robot giọng đọc (giong-ai/, VieNeu-TTS Ngọc Huyền, từ 13-12-2026) tạo theo giong-ai/can-doc.tsv
 * (thêm câu bằng node tools/tao-can-doc.js). Câu nào đã có tệp thì video có giọng câu đó, cảnh kéo dài theo giọng;
 * chưa có thì dựng bản "chờ giọng" (nhạc + phụ đề). Khi robot đọc xong, chạy lại lệnh này để chèn giọng.
 * Nhạc: tools/video-hoat-dong/nhac.py (CVCEC tự soạn, tổng hợp bằng mã). Không dùng giọng máy của trình duyệt.
 *
 * Kết quả trong hoat-dong/video/: <slug>.mp4 (dưới 25 MB), <slug>.jpg (ảnh bìa), <slug>.vi.vtt, <slug>.en.vtt
 * và video.js (window.HD_VIDEO – trang đọc tệp này để hiện nút "Xem video").
 */
"use strict";
var fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
var KB = require("./video-hoat-dong/kich-ban.js");
var GOC = KB.GOC, THU_MUC = path.join(GOC, "hoat-dong/video");
var GIOI_HAN = 25 * 1024 * 1024;

var thamSo = process.argv.slice(2), tuyChon = { fps: 24, crf: 28, thu: false }, chon = [];
for (var i = 0; i < thamSo.length; i++) {
  if (thamSo[i] === "--fps") tuyChon.fps = +thamSo[++i];
  else if (thamSo[i] === "--crf") tuyChon.crf = +thamSo[++i];
  else if (thamSo[i] === "--thu") tuyChon.thu = true;
  else chon.push(thamSo[i]);
}

function napPlaywright() {
  try { return require("playwright"); } catch (e) {}
  var thu = ["/opt/node22/lib/node_modules/playwright", path.join(cp.execSync("npm root -g").toString().trim(), "playwright")];
  for (var j = 0; j < thu.length; j++) try { return require(thu[j]); } catch (e) {}
  throw new Error("Chưa có Playwright (npm i -g playwright && npx playwright install chromium)");
}
function doDai(f) {
  return parseFloat(cp.execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());
}
function r3(x) { return Math.round(x * 1000) / 1000; }

// Tách câu: sau . ! ? (có thể kèm ngoặc kép) và trước chữ hoa / ngoặc kép mở. "…" không tách.
function tachCau(s) {
  return KB.nfc(s).split(/(?<=[.!?]["”)]?)\s+(?=[\p{Lu}"“(])/u).map(function (x) { return x.trim(); }).filter(Boolean);
}
// Rải các đoạn chữ trong [bd, kt] theo độ dài
function raiDoan(ds, bd, kt) {
  var nang = ds.map(function (x) { return x.length + 12; }), tong = nang.reduce(function (a, b) { return a + b; }, 0), t = bd;
  return ds.map(function (x, j) { var d = (kt - bd) * nang[j] / tong, o = { chu: x, bd: r3(t), kt: r3(t + d) }; t += d; return o; });
}

function lapKichBan(hd, kb) {
  var cau = KB.cauDoc(hd), canh = [], t = 0, giong = [], coGiong = 0;
  if (!kb.en || !Array.isArray(kb.en.buoc) || kb.en.buoc.length !== hd.cac_buoc.length)
    throw new Error(hd.slug + ": kich-ban.js cần en.buoc đủ " + hd.cac_buoc.length + " bước");
  cau.forEach(function (c) {
    var f = path.join(GOC, c.tep), d = fs.existsSync(f) ? doDai(f) : 0;
    if (d) coGiong++;
    var dai, truoc = c.k === 0 ? 0.8 : 0.6;
    if (c.k === 0) dai = d ? Math.max(4.5, truoc + d + 1.0) : 4.5;
    else dai = d ? Math.max(6, truoc + d + 1.0) : Math.max(7, Math.min(15, c.chu.length / 13 + 1.8));
    if (d) giong.push([r3(t + truoc), f]);
    var b = c.k ? hd.cac_buoc[c.k - 1] : null, e = c.k ? kb.en.buoc[c.k - 1] : null;
    var vi = c.k ? [KB.nfc(b[0])].concat(tachCau(b[1])) : [KB.nfc(hd.ten)];
    var en = c.k ? [e[0]].concat(tachCau(e[1])) : [hd.ten_en];
    var bdChu = truoc, ktChu = d ? truoc + d : dai - 0.8;
    canh.push({ loai: c.k ? "buoc" : "mo", k: c.k, bd: r3(t), dai: r3(dai),
      doan: raiDoan(vi, bdChu, ktChu), doanEn: raiDoan(en, bdChu, ktChu) });
    t += dai;
  });
  var ket = 6;
  canh.push({ loai: "ket", k: 0, bd: r3(t), dai: ket,
    doan: [{ chu: "Nhạc: CVCEC tự soạn", bd: 0.4, kt: 3.2 }, { chu: "Copyrighted by CVCEC Trường Tiếng Việt Của Em 2026", bd: 3.2, kt: ket - 0.3 }],
    doanEn: [{ chu: "Music: composed by CVCEC", bd: 0.4, kt: 3.2 }, { chu: "Copyrighted by CVCEC Trường Tiếng Việt Của Em 2026", bd: 3.2, kt: ket - 0.3 }] });
  t += ket;
  return { slug: hd.slug, canh: canh, tong: r3(t), giong: giong, coGiong: coGiong, soCau: cau.length };
}

function gioVtt(x) {
  var ms = Math.round(x * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60;
  return ("0" + h).slice(-2) + ":" + ("0" + m).slice(-2) + ":" + ("0" + s).slice(-2) + "." + ("00" + (ms % 1000)).slice(-3);
}
// Ngắt câu phụ đề dài thành các dòng ≤ 48 ký tự (trình duyệt điện thoại không tự xuống dòng ổn định)
function ngatDong(chu, toiDa) {
  var dong = [], cur = "";
  chu.split(/\s+/).forEach(function (t) {
    if (cur && (cur + " " + t).length > toiDa) { dong.push(cur); cur = t; } else cur = cur ? cur + " " + t : t;
  });
  if (cur) dong.push(cur);
  return dong.join("\n");
}

function vietVtt(kb, khoa) {
  var dong = ["WEBVTT", ""], n = 0;
  kb.canh.forEach(function (c) {
    c[khoa].forEach(function (d) {
      n++;
      // phụ đề nằm sát đáy khung (dải đồi xanh), không đè cảnh lớp học
      dong.push(String(n), gioVtt(c.bd + d.bd) + " --> " + gioVtt(c.bd + d.kt) + " line:97%,end align:center size:94%", ngatDong(d.chu, 48), "");
    });
  });
  return dong.join("\n");
}

function docDanhSach() {
  var f = path.join(THU_MUC, "video.js");
  if (!fs.existsSync(f)) return {};
  var m = /window\.HD_VIDEO\s*=\s*(\{[\s\S]*\});/.exec(fs.readFileSync(f, "utf8"));
  return m ? JSON.parse(m[1]) : {};
}
function ghiDanhSach(ds) {
  var sap = {};
  KB.docHoatDong().forEach(function (hd) { if (ds[hd.slug]) sap[hd.slug] = ds[hd.slug]; });
  fs.writeFileSync(path.join(THU_MUC, "video.js"),
    "/* Video hoạt hình của trang Gợi ý hoạt động học – do tools/dung-video-hoat-dong.js ghi ra, không sửa tay.\n" +
    "   Đường dẫn tính từ /hoat-dong/. giong: \"du\" = đủ giọng đọc, \"cho\" = chưa có giọng (nhạc + phụ đề), \"mot-phan\" = có một phần. */\n" +
    "window.HD_VIDEO = " + JSON.stringify(sap, null, 1) + ";\n");
  // nâng số ?v= của video.js trong trang để máy người dùng tải danh sách mới
  var trang = path.join(GOC, "hoat-dong/index.html"), h = fs.readFileSync(trang, "utf8");
  var h2 = h.replace(/(\/hoat-dong\/video\/video\.js\?v=)(\d+)/, function (_, a, n) { return a + (+n + 1); });
  if (h2 !== h) fs.writeFileSync(trang, h2);
}

async function moTrang(pw) {
  var trinh = await pw.chromium.launch();
  var ctx = await trinh.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  var MAU = process.env.MAU_CHUNG && fs.existsSync(process.env.MAU_CHUNG) ? process.env.MAU_CHUNG : null;
  var LOAI = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
  await ctx.route("**/*", function (route) {
    var u = new URL(route.request().url()), base = null;
    if (u.hostname === "dung-video.local") base = GOC;
    else if (u.hostname === "mau.cvcec.org" && MAU) base = MAU;
    else if (u.hostname === "mau.cvcec.org") return route.continue();
    else return route.fulfill({ status: 404, body: "" }); // không gọi Google Fonts hay dịch vụ ngoài
    var f = path.join(base, decodeURIComponent(u.pathname));
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return route.fulfill({ status: 404, body: "" });
    route.fulfill({ status: 200, contentType: LOAI[path.extname(f)] || "application/octet-stream", body: fs.readFileSync(f) });
  });
  var trang = await ctx.newPage();
  var loi = [];
  trang.on("pageerror", function (e) { loi.push(String(e)); });
  await trang.goto("https://dung-video.local/tools/video-hoat-dong/khung.html");
  await trang.evaluate(function () { return window.napAnh(["trau-pointing.png", "trau-wave.png", "logo.png"]); });
  if (loi.length) throw new Error("Trang dựng khung báo lỗi: " + loi.join("; "));
  return { trinh: trinh, trang: trang };
}

async function dung(pw, hd, kbHd, ds) {
  var kb = lapKichBan(hd, kbHd);
  var slug = hd.slug, tmp = fs.mkdtempSync(path.join(os.tmpdir(), "dung-video-"));
  console.log("• " + slug + ": " + kb.tong.toFixed(1) + " giây, giọng " + kb.coGiong + "/" + kb.soCau + " câu");
  fs.writeFileSync(path.join(THU_MUC, slug + ".vi.vtt"), vietVtt(kb, "doan"));
  fs.writeFileSync(path.join(THU_MUC, slug + ".en.vtt"), vietVtt(kb, "doanEn"));

  var t = await moTrang(pw), trang = t.trang;
  try {
    var ok = await trang.evaluate(function (k) { return window.napKichBan(k); }, { slug: slug, canh: kb.canh, tong: kb.tong });
    if (!ok) throw new Error(slug + ": không thấy trong du-lieu.js");
    // Ảnh bìa: giữa bước 2
    var c2 = kb.canh[2] || kb.canh[1];
    await trang.evaluate(function (x) { window.veKhung(x); }, c2.bd + c2.dai * 0.6);
    await trang.waitForTimeout(60);
    await trang.screenshot({ path: path.join(THU_MUC, slug + ".jpg"), type: "jpeg", quality: 82 });
    if (tuyChon.thu) return;

    // Âm thanh: nhạc tự soạn (+ giọng nếu có)
    var dsGiong = kb.giong.map(function (g, j) {
      var w = path.join(tmp, "g" + j + ".wav");
      cp.execFileSync("ffmpeg", ["-v", "error", "-y", "-i", g[1], "-ac", "1", "-ar", "44100", "-c:a", "pcm_s16le", w]);
      return [g[0], w];
    });
    var fGiong = path.join(tmp, "giong.json"), fAm = path.join(tmp, "am.wav");
    fs.writeFileSync(fGiong, JSON.stringify(dsGiong));
    cp.execFileSync("python3", [path.join(__dirname, "video-hoat-dong/nhac.py"), "--giay", String(kb.tong), "--hat", slug, "--ra", fAm].concat(dsGiong.length ? ["--giong", fGiong] : []), { stdio: "inherit" });

    var ra = path.join(THU_MUC, slug + ".mp4"), raTam = path.join(tmp, "ra.mp4");
    var ff = cp.spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(tuyChon.fps), "-c:v", "mjpeg", "-i", "-",
      "-i", fAm, "-c:v", "libx264", "-preset", "slow", "-tune", "animation", "-crf", String(tuyChon.crf), "-pix_fmt", "yuv420p",
      "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", "-shortest", "-metadata", "title=" + hd.ten + " – Trường Tiếng Việt Của Em",
      "-metadata", "copyright=Copyrighted by CVCEC Trường Tiếng Việt Của Em 2026", raTam], { stdio: ["pipe", "inherit", "inherit"] });
    var xong = new Promise(function (ok2, hong) { ff.on("close", function (m) { m === 0 ? ok2() : hong(new Error("ffmpeg lỗi " + m)); }); });
    var soKhung = Math.ceil(kb.tong * tuyChon.fps);
    for (var f = 0; f < soKhung; f++) {
      await trang.evaluate(function (x) { window.veKhung(x); }, f / tuyChon.fps);
      var anh = await trang.screenshot({ type: "jpeg", quality: 92 });
      if (!ff.stdin.write(anh)) await new Promise(function (r) { ff.stdin.once("drain", r); });
      if (f % (tuyChon.fps * 10) === 0) process.stdout.write("  " + Math.round(100 * f / soKhung) + "%\r");
    }
    ff.stdin.end();
    await xong;
    var co = fs.statSync(raTam).size;
    if (co >= GIOI_HAN) throw new Error(slug + ".mp4 nặng " + (co / 1048576).toFixed(1) + " MB (quá 25 MB) – tăng --crf");
    fs.copyFileSync(raTam, ra);
    console.log("  " + slug + ".mp4: " + (co / 1048576).toFixed(2) + " MB");
    ds[slug] = {
      mp4: "video/" + slug + ".mp4", poster: "video/" + slug + ".jpg",
      vtt: { vi: "video/" + slug + ".vi.vtt", en: "video/" + slug + ".en.vtt" },
      giay: Math.round(kb.tong), giong: kb.coGiong === kb.soCau ? "du" : kb.coGiong ? "mot-phan" : "cho",
      ngay: new Date().toISOString().slice(0, 10),
      // mã bản dựng (theo nội dung MP4 và phụ đề) để máy người dùng tải lại khi video được dựng lại
      ban: [ra, path.join(THU_MUC, slug + ".vi.vtt"), path.join(THU_MUC, slug + ".en.vtt")].reduce(function (h, f) { return h.update(fs.readFileSync(f)); }, require("crypto").createHash("sha1")).digest("hex").slice(0, 10)
    };
  } finally {
    await t.trinh.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

(async function () {
  var pw = napPlaywright();
  var dsHd = KB.hoatDongCoVideo().filter(function (x) { return !chon.length || chon.indexOf(x.hd.slug) >= 0; });
  chon.forEach(function (s) { if (!dsHd.some(function (x) { return x.hd.slug === s; })) throw new Error(s + ": chưa có trong hoat-dong/video/kich-ban.js"); });
  var ds = docDanhSach();
  for (var j = 0; j < dsHd.length; j++) {
    await dung(pw, dsHd[j].hd, dsHd[j].kb, ds);
    if (!tuyChon.thu) ghiDanhSach(ds);
  }
})().catch(function (e) { console.error(e.message || e); process.exit(1); });
