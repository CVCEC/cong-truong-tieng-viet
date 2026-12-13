// Kiểm thử video hoạt hình trang Gợi ý hoạt động học (hoat-dong/video/, tools/dung-video-hoat-dong.js).
// Chạy: node --test tests/*.test.js
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path"), vm = require("vm");
const KB = require("../tools/video-hoat-dong/kich-ban.js");

const GOC = path.join(__dirname, "..");
const THU = path.join(GOC, "hoat-dong/video");
function danhSach() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(THU, "video.js"), "utf8"), ctx);
  return ctx.window.HD_VIDEO;
}
function docVtt(f) {
  const s = fs.readFileSync(f, "utf8");
  assert.match(s, /^WEBVTT\n/);
  const cue = [];
  s.split(/\n\n+/).slice(1).forEach(k => {
    const d = k.trim().split("\n");
    if (d.length < 3) return;
    const m = /^(\d\d):(\d\d):(\d\d)\.(\d{3}) --> (\d\d):(\d\d):(\d\d)\.(\d{3})( .*)?$/.exec(d[1]);
    assert.ok(m, "dòng thời gian sai: " + d[1]);
    const g = (a, b, c, e) => +a * 3600 + +b * 60 + +c + +e / 1000;
    cue.push({ bd: g(m[1], m[2], m[3], m[4]), kt: g(m[5], m[6], m[7], m[8]), chu: d.slice(2).join(" ") });
  });
  return cue;
}

test("mỗi hoạt động có kịch bản: dịch tiếng Anh đủ từng bước", () => {
  const ds = KB.hoatDongCoVideo();
  assert.ok(ds.length >= 3, "thí điểm ít nhất 3 hoạt động");
  ds.forEach(({ hd, kb }) => {
    assert.equal(kb.en.buoc.length, hd.cac_buoc.length, hd.slug);
    kb.en.buoc.forEach(b => { assert.ok(b[0] && b[1], hd.slug); });
  });
});

test("video.js trỏ tới tệp có thật, mỗi tệp dưới 25 MB, thời lượng 45–90 giây", () => {
  const ds = danhSach();
  const coKB = KB.hoatDongCoVideo().map(x => x.hd.slug);
  assert.ok(Object.keys(ds).length >= 3);
  Object.keys(ds).forEach(slug => {
    assert.ok(coKB.includes(slug), slug + " chưa có trong kich-ban.js");
    const v = ds[slug];
    [v.mp4, v.poster, v.vtt.vi, v.vtt.en].forEach(p => {
      const f = path.join(GOC, "hoat-dong", p);
      assert.ok(fs.existsSync(f), "thiếu " + p);
      assert.ok(fs.statSync(f).size < 25 * 1024 * 1024, p + " quá 25 MB");
    });
    assert.ok(v.giay >= 45 && v.giay <= 90, slug + ": " + v.giay + " giây");
    assert.ok(["du", "cho", "mot-phan"].includes(v.giong));
  });
});

test("phụ đề: chữ tiếng Việt đúng nguyên văn các bước (NFC), tiếng Anh đủ cảnh, thời gian tăng dần", () => {
  const ds = danhSach();
  KB.hoatDongCoVideo().filter(x => ds[x.hd.slug]).forEach(({ hd }) => {
    const vi = docVtt(path.join(GOC, "hoat-dong", ds[hd.slug].vtt.vi));
    const en = docVtt(path.join(GOC, "hoat-dong", ds[hd.slug].vtt.en));
    [vi, en].forEach(cue => {
      for (let i = 0; i < cue.length; i++) {
        assert.ok(cue[i].kt > cue[i].bd);
        if (i) assert.ok(cue[i].bd >= cue[i - 1].kt - 0.002, hd.slug + " cue " + i);
      }
      assert.ok(cue[cue.length - 1].kt <= ds[hd.slug].giay + 1);
    });
    const chuVi = vi.map(c => c.chu).join(" ");
    assert.equal(chuVi, chuVi.normalize("NFC"));
    // mọi câu của dữ liệu đều có trong phụ đề, không thêm lời hướng dẫn mới
    hd.cac_buoc.forEach(b => {
      assert.ok(chuVi.includes(b[0].normalize("NFC")), hd.slug + ": thiếu tiêu đề " + b[0]);
      assert.equal(vi.filter(c => b[1].normalize("NFC").includes(c.chu)).map(c => c.chu).join(" "), b[1].normalize("NFC"), hd.slug + ": " + b[0]);
    });
    const thua = vi.filter(c => c.chu !== hd.ten && !hd.cac_buoc.some(b => b[0] === c.chu || b[1].includes(c.chu)));
    assert.deepEqual(thua.map(c => c.chu), ["Nhạc: CVCEC tự soạn", "Copyrighted by CVCEC Trường Tiếng Việt Của Em 2026"]);
    assert.ok(en.some(c => c.chu === hd.ten_en));
    assert.ok(en.some(c => /Music: composed by CVCEC/.test(c.chu)));
  });
});

test("câu đọc của video có trong giong-ai/can-doc.tsv (robot giọng VieNeu)", () => {
  const tsv = fs.readFileSync(path.join(GOC, "giong-ai/can-doc.tsv"), "utf8").split("\n");
  const co = new Map(tsv.map(d => d.split("\t")).map(c => [c[0], c]));
  KB.hoatDongCoVideo().forEach(({ hd }) => {
    KB.cauDoc(hd).forEach(c => {
      assert.ok(co.has(c.tep), "thiếu " + c.tep + " – chạy node tools/tao-can-doc.js");
      assert.equal(co.get(c.tep)[1], c.chuDoc);
      assert.doesNotMatch(c.chuDoc, /×/);
      assert.equal(co.get(c.tep)[2], "hoat-dong-video");
    });
  });
});

test("trang: thẻ video không có nút tải về, có phụ đề EN và VI", () => {
  const js = fs.readFileSync(path.join(GOC, "hoat-dong/hoat-dong.js"), "utf8");
  assert.match(js, /controlsList="nodownload/);
  assert.match(js, /disablePictureInPicture/);
  assert.match(js, /srclang="en"/);
  assert.match(js, /srclang="vi"/);
  assert.doesNotMatch(js, /autoplay/);
  assert.doesNotMatch(js, /speechSynthesis/);
  const html = fs.readFileSync(path.join(GOC, "hoat-dong/index.html"), "utf8");
  assert.match(html, /\/hoat-dong\/video\/video\.js\?v=\d+/);
});

test("phụ đề: mỗi dòng không quá 48 ký tự để điện thoại hiện đủ", () => {
  const ds = danhSach();
  Object.keys(ds).forEach(slug => ["vi", "en"].forEach(nn => {
    fs.readFileSync(path.join(GOC, "hoat-dong", ds[slug].vtt[nn]), "utf8").split("\n")
      .filter(d => d && !/^\d+$/.test(d) && !/-->/.test(d) && d !== "WEBVTT")
      .forEach(d => assert.ok(d.length <= 48 || !d.includes(" "), slug + "." + nn + ": " + d));
  }));
});
