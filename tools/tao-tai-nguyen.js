#!/usr/bin/env node
/* Sinh chung/tai-nguyen.js cho trang Tài nguyên (/tai-nguyen/, CVCEC duyệt 15-12-2026): danh sách phiếu bài tập in được
   của kho baihoc (CVCEC/truong-tieng-viet, baihoc.cvcec.org). Không chép tay vào cổng: sửa bài ở kho baihoc rồi chạy lại.

   Quy tắc "bài có phiếu" theo đúng tools/build.mjs của kho baihoc:
     - bai.json có mau "bo-am"  → phiếu âm (loai "am"), dựng tự động từ chung/mau/phieu-am.*
     - bai.json có mau "bo-doc" → phiếu đọc (loai "doc"), dựng tự động từ chung/mau/phieu-doc.*
     - hoặc thư mục bài có sẵn phieu-bai-tap.html / phieu-bai-tap.pdf (loai theo mau; không có mau thì "am")
   Thư mục trên trang thật (slugOf của build.mjs): bài ôn tập "on-tap-<on>", bài thường "bai-<so>" (không có số 0 đứng đầu).
   Tên tiếng Anh: chung/ten-en.json (khoá = số bài hoặc on-tap-N); bài "Âm …"/"Vần …" tự đặt Sound/Rhyme như build.mjs.

   Cách chạy (từ thư mục kho cổng):
     node tools/tao-tai-nguyen.js [--goc <thư mục kho baihoc>] [--ref origin/main]
   --goc mặc định ../truong-tieng-viet. --ref: đọc bằng "git show <ref>:<tệp>" (không cần checkout), như tools/tao-tu-dien.js. */
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");

const CONG = path.resolve(__dirname, "..");
const RA = path.join(CONG, "chung", "tai-nguyen.js");

function thamSo(argv) {
  const o = { goc: path.join(CONG, "..", "truong-tieng-viet"), ref: null };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--goc") o.goc = path.resolve(argv[++i]);
    else if (argv[i] === "--ref") o.ref = argv[++i];
  }
  return o;
}

function taoKho(thuMuc, ref) {
  let tatCa = null; // danh sách mọi tệp (chỉ khi đọc theo ref)
  function dsRef() {
    if (!tatCa) {
      const ra = cp.execFileSync("git", ["-C", thuMuc, "ls-tree", "-r", "--name-only", ref], { encoding: "utf8", maxBuffer: 64 << 20 });
      tatCa = new Set(ra.split("\n").filter(Boolean));
    }
    return tatCa;
  }
  return {
    doc: function (tep) {
      if (!ref) return fs.readFileSync(path.join(thuMuc, tep), "utf8");
      return cp.execFileSync("git", ["-C", thuMuc, "show", ref + ":" + tep], { encoding: "utf8", maxBuffer: 64 << 20 });
    },
    co: function (tep) { return ref ? dsRef().has(tep) : fs.existsSync(path.join(thuMuc, tep)); },
    thuMucGoc: function () {
      if (!ref) return fs.readdirSync(thuMuc).filter(d => fs.statSync(path.join(thuMuc, d)).isDirectory());
      const s = new Set(); dsRef().forEach(t => { const i = t.indexOf("/"); if (i > 0) s.add(t.slice(0, i)); });
      return [...s];
    }
  };
}

const nfc = s => String(s == null ? "" : s).normalize("NFC");

function main() {
  const o = thamSo(process.argv.slice(2));
  if (!fs.existsSync(o.goc)) { console.error("Không thấy kho baihoc ở " + o.goc + " (dùng --goc)"); process.exit(1); }
  const kho = taoKho(o.goc, o.ref);
  const TEN_EN = JSON.parse(kho.doc("chung/ten-en.json"));
  const tenEnOf = m => {
    const k = m.on ? "on-tap-" + m.on : String(m.so);
    if (TEN_EN[k]) return TEN_EN[k];
    const a = /^(Âm|Vần) (.+)$/.exec(m.ten);
    if (a) { const nhieu = a[2].includes(","); return (a[1] === "Âm" ? (nhieu ? "Sounds " : "Sound ") : (nhieu ? "Rhymes " : "Rhyme ")) + a[2]; }
    return "";
  };
  const LOAI = { "bo-am": "am", "bo-doc": "doc" };

  const bai = kho.thuMucGoc()
    .filter(d => /^(bai|on-tap)-\d{2,3}$/.test(d) && kho.co(d + "/bai.json"))
    .map(d => ({ dir: d, meta: JSON.parse(kho.doc(d + "/bai.json")) }))
    .sort((a, b) => a.meta.so - b.meta.so);

  const phieu = [];
  for (const { dir, meta } of bai) {
    const coHtml = kho.co(dir + "/phieu-bai-tap.html"), coPdf = kho.co(dir + "/phieu-bai-tap.pdf");
    if (!LOAI[meta.mau] && !coHtml && !coPdf) continue;
    const muc = {
      thuMuc: meta.on ? "on-tap-" + meta.on : "bai-" + meta.so,
      so: meta.on ? meta.on : meta.so,
      on: !!meta.on,
      ten: nfc(meta.ten),
      tenEn: tenEnOf(meta),
      loai: LOAI[meta.mau] || "am"
    };
    // Bài chỉ có phiếu PDF riêng (build.mjs: phieuHref) – hiện chưa có bài nào
    if (coPdf && !coHtml && !LOAI[meta.mau]) muc.tep = "phieu-bai-tap.pdf";
    phieu.push(muc);
  }

  const capNhat = new Date().toISOString().slice(0, 10);
  const dem = { am: phieu.filter(p => p.loai === "am").length, doc: phieu.filter(p => p.loai === "doc").length };
  const ma = "/* Tự sinh bằng tools/tao-tai-nguyen.js từ kho baihoc (CVCEC/truong-tieng-viet). KHÔNG sửa tay. */\n" +
    "window.CONG_TAI_NGUYEN = {\n  capNhat: " + JSON.stringify(capNhat) + ",\n  phieu: [\n" +
    phieu.map(p => "    " + JSON.stringify(p)).join(",\n") + "\n  ]\n};\n";
  fs.writeFileSync(RA, ma);
  console.log("Đã ghi " + path.relative(CONG, RA) + ": " + phieu.length + " phiếu (" + dem.am + " phiếu âm, " + dem.doc + " phiếu đọc) từ " + bai.length + " bài" + (o.ref ? " (" + o.ref + ")" : ""));
  const khong = bai.filter(b => !phieu.some(p => p.thuMuc === (b.meta.on ? "on-tap-" + b.meta.on : "bai-" + b.meta.so)));
  if (khong.length) console.log("Không có phiếu: " + khong.map(b => b.dir).join(", "));
}

main();
