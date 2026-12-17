#!/usr/bin/env node
/* Tạo lại giong-ai/can-doc.tsv (danh sách câu robot giọng đọc AI cần đọc cho trang Luyện nói)
   từ luyen-noi/noi-dung.txt (từ, câu, hội thoại), Bảng âm (luyen-noi/bang-am.js)
   và các tiếng của trò Nghe phân biệt (luyen-noi/nghe-phan-biet.js, 03-12-2026);
   cuối danh sách: lời video hoạt hình của trang Gợi ý hoạt động học (hoat-dong/video/kich-ban.js, 04-12-2026,
   nhóm "hoat-dong-video", tệp hoat-dong/am-thanh/<slug>-<số>.mp3).
   Chạy sau khi sửa noi-dung.txt:  node tools/tao-can-doc.js
   Câu mới hoặc câu đã sửa chữ có mã mới (FNV-1a của chữ) nên robot sẽ đọc ở lần chạy sau;
   tệp của câu cũ vẫn giữ trong luyen-noi/audio/kore/ (không xoá tự động). */
"use strict";
var fs = require("fs"), path = require("path");
var GOC = path.join(__dirname, "..");
var ChamCau = require(path.join(GOC, "luyen-noi/cham-cau.js"));
var BangAm = require(path.join(GOC, "luyen-noi/bang-am.js"));
var NghePhanBiet = require(path.join(GOC, "luyen-noi/nghe-phan-biet.js"));
var VideoHd = require(path.join(GOC, "tools/video-hoat-dong/kich-ban.js"));

var nd = ChamCau.docNoiDung(fs.readFileSync(path.join(GOC, "luyen-noi/noi-dung.txt"), "utf8"));
if (nd.loi.length) {
  console.error("noi-dung.txt có dòng máy chưa hiểu: " + nd.loi.map(function (l) { return "dòng " + l.dong; }).join(", "));
  process.exit(1);
}
var am = BangAm.tatCaAm();
var laAm = {}; am.forEach(function (x) { laAm[x.ma] = true; });

var dong = ["tep\tchu\tnhom\tcach"], co = {};
function them(ma, chu, nhom, cach) {
  if (co[ma]) return; co[ma] = true;
  dong.push("luyen-noi/audio/kore/" + ma + ".mp3\t" + chu.replace(/\t|\n/g, " ") + "\t" + nhom + "\t" + cach);
}
// cach "van" = đọc theo âm (chữ cái, vần, đánh vần); từ trùng với một mục Bảng âm cũng đọc theo cách đó
ChamCau.tatCaCau(nd).forEach(function (x) { them(x.ma, x.chu, x.chuDe, laAm[x.ma] ? "van" : ""); });
am.forEach(function (x) { them(x.ma, x.chu, "bang-am", "van"); });
// Luyện thanh (CVCEC 17-12-2026): mọi tiếng mở (không âm cuối) ghép được, đủ các thanh, đọc sẵn bằng giọng trường
// để không phải dùng giọng máy của thiết bị (giọng máy iPhone/iPad không có tiếng Việt đọc "ghẽ" thành tiếng Anh).
// Đọc như một tiếng (cach ""), không đọc theo tên chữ cái.
var GhepTieng = require(path.join(GOC, "luyen-noi/ghep-tieng.js"));
GhepTieng.AM_DAU.forEach(function (d) {
  GhepTieng.VAN.forEach(function (v) {
    GhepTieng.THANH.forEach(function (t) {
      var g = GhepTieng.ghep(d.ma, v.ma, "", t);
      if (g.hopLe && g.chu) them(ChamCau.maCau(g.chu), g.chu, "luyen-thanh", "");
    });
  });
});
// Nghe phân biệt: mỗi tiếng đọc riêng, rõ, như đọc một từ (không đánh vần)
NghePhanBiet.tatCaTieng().forEach(function (chu) { them(ChamCau.maCau(chu), chu, "nghe-phan-biet", ""); });

// Video hoạt hình trang Hoạt động: câu 0 = tên hoạt động, câu k = tiêu đề + nội dung bước k (nguyên văn du-lieu.js)
VideoHd.hoatDongCoVideo().forEach(function (x) {
  VideoHd.cauDoc(x.hd).forEach(function (c) {
    if (co[c.tep]) return; co[c.tep] = true;
    dong.push(c.tep + "\t" + c.chuDoc.replace(/\t|\n/g, " ") + "\thoat-dong-video\t");
  });
});

fs.writeFileSync(path.join(GOC, "giong-ai/can-doc.tsv"), dong.join("\n") + "\n");
console.log("Đã ghi giong-ai/can-doc.tsv: " + (dong.length - 1) + " câu.");
