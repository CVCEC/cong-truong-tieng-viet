/* Dùng chung cho tools/tao-can-doc.js, tools/dung-video-hoat-dong.js và tests/hoat-dong-video.test.js:
   đọc du-lieu.js (HOAT_DONG) và hoat-dong/video/kich-ban.js, trả về các câu đọc của video từng hoạt động.
   Câu đọc lấy nguyên văn dữ liệu: câu 0 = tên hoạt động; câu k = "tiêu đề bước k. nội dung bước k".
   Tệp giọng: hoat-dong/am-thanh/<slug>-<k>.mp3 (trùng tên tệp mà video 2D trong trang đã dùng cho từng bước). */
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm");
var GOC = path.join(__dirname, "..", "..");

function docHoatDong() {
  var ctx = {};
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(GOC, "hoat-dong/du-lieu.js"), "utf8") + "\n;this.HOAT_DONG = HOAT_DONG;", ctx);
  return ctx.HOAT_DONG;
}
function docKichBan() {
  var f = path.join(GOC, "hoat-dong/video/kich-ban.js");
  delete require.cache[require.resolve(f)];
  return require(f);
}
function nfc(s) { return String(s).normalize("NFC"); }
function noiCau(tieuDe, noiDung) {
  tieuDe = nfc(tieuDe).trim();
  return tieuDe + (/[.!?…:]$/.test(tieuDe) ? " " : ". ") + nfc(noiDung).trim();
}
// Bản gửi robot giọng (cột "chu" của giong-ai/can-doc.tsv): giống chữ hiển thị, chỉ đổi ký hiệu máy hay đọc sai
// sang chữ đọc được, ví dụ "3×3" → "ba nhân ba". Chữ trên trang, trong khung hình và phụ đề không đổi.
var SO = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];
function choGiong(s) {
  return s.replace(/(\d)\s*×\s*(\d)/g, function (_, a, b) { return SO[+a] + " nhân " + SO[+b]; });
}
function cauDoc(hd) {
  var ra = [{ k: 0, tep: "hoat-dong/am-thanh/" + hd.slug + "-0.mp3", chu: nfc(hd.ten) }];
  hd.cac_buoc.forEach(function (b, i) {
    ra.push({ k: i + 1, tep: "hoat-dong/am-thanh/" + hd.slug + "-" + (i + 1) + ".mp3", chu: noiCau(b[0], b[1]) });
  });
  ra.forEach(function (c) { c.chuDoc = choGiong(c.chu); });
  return ra;
}
// Danh sách hoạt động có kịch bản video, theo thứ tự trong du-lieu.js
function hoatDongCoVideo() {
  var kb = docKichBan();
  return docHoatDong().filter(function (hd) { return kb[hd.slug]; }).map(function (hd) { return { hd: hd, kb: kb[hd.slug] }; });
}
module.exports = { GOC: GOC, docHoatDong: docHoatDong, docKichBan: docKichBan, cauDoc: cauDoc, hoatDongCoVideo: hoatDongCoVideo, nfc: nfc, choGiong: choGiong };
