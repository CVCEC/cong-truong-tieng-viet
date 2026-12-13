#!/usr/bin/env node
/* Phân giọng cho robot giọng đọc VieNeu-TTS (CVCEC duyệt 13-12-2026) – ghi giong-ai/giong.tsv.
   Lời Trâu Con (dòng "TRÂU CON:" trong hội thoại của luyen-noi/noi-dung.txt) → hai-dang (giọng nam Hải Đăng).
   Còn lại (từ, câu, lượt "BẠN:", Bảng âm, Nghe phân biệt, lời video Hoạt động) → ngoc-huyen (giọng nữ Ngọc Huyền).
   Một câu vừa là lời Trâu Con vừa là từ/câu/lượt của bạn (cùng một tệp) → ngoc-huyen, lý do "nghi-ngo" để người nghe xem.
   Chạy: node tools/phan-giong.js (workflow giong-ai.yml tự chạy trước robot). */
"use strict";
var fs = require("fs"), path = require("path");
var GOC = path.join(__dirname, "..");
var ChamCau = require(path.join(GOC, "luyen-noi/cham-cau.js"));
var nd = ChamCau.docNoiDung(fs.readFileSync(path.join(GOC, "luyen-noi/noi-dung.txt"), "utf8"));
var trau = {}, khac = {};
nd.chuDe.forEach(function (cd) {
  cd.tu.concat(cd.cau).forEach(function (m) { khac[m.ma] = true; });
  cd.hoiThoai.forEach(function (h) { h.luot.forEach(function (l) { (l.ai === "trau" ? trau : khac)[l.ma] = true; }); });
});
var dong = fs.readFileSync(path.join(GOC, "giong-ai/can-doc.tsv"), "utf8").split("\n").slice(1).filter(Boolean);
var ra = ["tep\tgiong\tly_do"], dem = { "hai-dang": 0, "ngoc-huyen": 0, "nghi-ngo": 0 };
dong.forEach(function (l) {
  var tep = l.split("\t")[0];
  var m = /luyen-noi\/audio\/kore\/([0-9a-f]+)\.mp3$/.exec(tep), ma = m && m[1];
  var giong = "ngoc-huyen", lyDo = "bai";
  if (ma && trau[ma] && !khac[ma]) { giong = "hai-dang"; lyDo = "trau-con"; }
  else if (ma && trau[ma]) { lyDo = "nghi-ngo: vừa là lời Trâu Con vừa là lời bạn/từ/câu"; dem["nghi-ngo"]++; }
  dem[giong]++;
  ra.push(tep + "\t" + giong + "\t" + lyDo);
});
fs.writeFileSync(path.join(GOC, "giong-ai/giong.tsv"), ra.join("\n") + "\n");
console.log("giong-ai/giong.tsv: Hải Đăng " + dem["hai-dang"] + ", Ngọc Huyền " + dem["ngoc-huyen"] + " (nghi ngờ " + dem["nghi-ngo"] + ")");
