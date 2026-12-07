#!/usr/bin/env node
/* Sinh chung/goi-y-goc.js: "Gợi ý cho cha mẹ & thầy cô theo từng bài" của góc Ngữ pháp và Hát cùng Trâu Con
   (CVCEC 07-12-2026: bỏ nút gợi ý trong bài, đưa về Sổ tay hướng dẫn, thẻ #goc-nguphap và #goc-hatca).
   Nguồn vẫn ở kho góc, KHÔNG chép tay vào cổng:
     - nguphap: data/bai-hoc.js (goiY, khamPha[i].goiY, trang) và data/goi-y-chung.js (gợi ý chung, song ngữ)
     - hatca:   data/bai-hat.js (goiY theo bước) và data/bai-hat-en.js (bản dịch goiY)
   Cách chạy (từ thư mục kho cổng, hai kho góc đặt cạnh):
     node tools/tao-goi-y-goc.js [đường dẫn kho nguphap] [đường dẫn kho hatca]
   Mặc định: ../nguphap và ../hatca. Chỉ chuyển chỗ nội dung đã có; không thêm lời mới ngoài nhãn bước. */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const GOC = path.resolve(__dirname, "..");
const KHO_NP = path.resolve(process.argv[2] || path.join(GOC, "..", "nguphap"));
const KHO_HC = path.resolve(process.argv[3] || path.join(GOC, "..", "hatca"));

function nap(tep) {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(tep, "utf8"), ctx, { filename: tep });
  return ctx.window;
}
const sach = s => (typeof s === "string" ? s.trim() : "");

// ---------- Ngữ pháp ----------
function nguPhap() {
  const N = nap(path.join(KHO_NP, "data/bai-hoc.js")).NGU_PHAP;
  const tepChung = path.join(KHO_NP, "data/goi-y-chung.js");
  const CHUNG = fs.existsSync(tepChung) ? nap(tepChung).NP_GOI_Y_CHUNG || [] : [];
  // Nhãn bước như trên trang bài (bai.html, TEN_BUOC)
  const B = { khoiDong: ["Khởi động", "Warm-up"], khamPha: ["Khám phá", "Discover"], troChoi: ["Trò chơi", "Games"],
    luyenTap: ["Luyện tập", "Practise"], vanDung: ["Vận dụng", "Apply"] };
  const nhan = k => ({ vi: B[k][0], en: B[k][1] });
  const bai = N.bai.slice().sort((a, b) => a.so - b.so).map(b => {
    const g = b.goiY || {}, muc = [];
    const them = (nh, vi) => { vi = vi.map(sach).filter(Boolean); if (vi.length) muc.push({ nhan: nh, vi: vi }); };
    them(nhan("khoiDong"), [g.khoiDong, b.trang ? "Tham chiếu giáo trình: " + b.trang + "." : ""]);
    (b.khamPha || []).forEach((k, i) => them({ vi: "Khám phá · Thẻ " + (i + 1) + ": " + k.ten, en: "Discover · Card " + (i + 1) + ": " + k.ten }, [k.goiY]));
    them(nhan("luyenTap"), [g.luyenTap, g.dapAn]);
    them(nhan("vanDung"), [g.vanDung]);
    return { id: "goc-nguphap-bai-" + b.so, ten: { vi: "Bài " + b.so + " – " + b.ten, en: "Lesson " + b.so + " – " + b.ten + (b.en && b.en.ten ? " (" + b.en.ten + ")" : "") }, muc: muc };
  }).filter(b => b.muc.length);
  return {
    tieuDe: { vi: "Gợi ý cho cha mẹ & thầy cô theo từng bài", en: "Tips for parents & teachers, lesson by lesson (in Vietnamese)" },
    chung: CHUNG.filter(c => B[c.buoc]).map(c => ({ nhan: nhan(c.buoc), vi: [sach(c.vi)], en: c.en ? [sach(c.en)] : undefined })),
    bai: bai
  };
}

// ---------- Hát cùng Trâu Con ----------
function hatCa() {
  const H = nap(path.join(KHO_HC, "data/bai-hat.js")).HAT_CA;
  const E = nap(path.join(KHO_HC, "data/bai-hat-en.js")).HAT_CA_EN || { bai: {} };
  // Nhãn bước như trên trang bài (bai.html, BUOC)
  const B = [["nghe", "Nghe & đọc theo", "Listen & chant along"], ["hieu", "Hiểu lời", "Understand the words"],
    ["nho", "Nhớ lời", "Remember the words"], ["choi", "Chơi mà nhớ", "Play to remember"], ["cungChoi", "Cùng chơi", "Play together"]];
  const bai = H.bai.filter(b => b.trangThai !== "du-kien").sort((a, b) => a.so - b.so).map(b => {
    const g = b.goiY || {}, ge = ((E.bai || {})[b.ma] || {}).goiY || {}, muc = [];
    B.forEach(([k, vi, en]) => {
      if (!sach(g[k])) return;
      const m = { nhan: { vi: vi, en: en }, vi: [sach(g[k])] };
      if (sach(ge[k])) m.en = [sach(ge[k])];
      muc.push(m);
    });
    return { id: "goc-hatca-bai-" + b.ma, ten: { vi: "Bài " + b.so + " – " + b.ten, en: "Lesson " + b.so + " – " + b.ten + (b.en ? " (" + b.en + ")" : "") }, muc: muc };
  }).filter(b => b.muc.length);
  return { tieuDe: { vi: "Gợi ý cho cha mẹ & thầy cô theo từng bài", en: "Tips for parents & teachers, lesson by lesson" }, bai: bai };
}

const DL = { nguphap: nguPhap(), hatca: hatCa() };
const dau = "/*! Sinh tự động bằng node tools/tao-goi-y-goc.js – KHÔNG sửa tay. Sửa gợi ý ở kho góc rồi chạy lại.\n" +
  " * Nguồn: nguphap data/bai-hoc.js + data/goi-y-chung.js; hatca data/bai-hat.js + data/bai-hat-en.js.\n" +
  " * Guide book (/guide-book/) hiện ở cuối thẻ #goc-<id>: mỗi bài một mục gấp/mở, id \"goc-<id>-bai-<số hoặc mã bài>\".\n" +
  " * Mỗi mục: { nhan: {vi, en}, vi: [đoạn], en?: [đoạn] }; thiếu bản en thì hiện bản vi (lang=\"vi\"). */\n";
const ra = path.join(GOC, "chung/goi-y-goc.js");
fs.writeFileSync(ra, dau + "window.CONG_GOI_Y = " + JSON.stringify(DL).replace(/,\{"id":/g, ",\n{\"id\":").replace(/"bai":\[\{"id":/g, "\"bai\":[\n{\"id\":") + ";\n");
console.log("Đã ghi chung/goi-y-goc.js: nguphap " + DL.nguphap.bai.length + " bài, hatca " + DL.hatca.bai.length + " bài.");
