// Kiểm thử đọc noi-dung.txt và chấm câu (luyen-noi/cham-cau.js). Chạy: node --test tests/*.test.js
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const C = require("../luyen-noi/cham-cau.js");

test("tách dấu thanh, coi hoà và hòa là một", () => {
  assert.deepEqual(C.tachThanh("hoà"), C.tachThanh("hòa"));
  assert.deepEqual(C.tachThanh("Khỏe"), C.tachThanh("khoẻ"));
  assert.deepEqual(C.tachThanh("người"), { goc: "ngươi", thanh: "huyen" });
  assert.deepEqual(C.tachThanh("ăn"), { goc: "ăn", thanh: "ngang" });
  assert.equal(C.tachThanh("mẹ").thanh, "nang");
  assert.equal(C.tachThanh("mã").thanh, "nga");
});

test("tách tiếng: bỏ dấu câu, chữ thường, đổi số ra chữ", () => {
  assert.deepEqual(C.tachTieng("Em chào cô ạ."), ["em", "chào", "cô", "ạ"]);
  assert.deepEqual(C.tachTieng("Nhà em có 4 người!"), ["nhà", "em", "có", "bốn", "người"]);
  assert.equal(C.soRaChu(15), "mười lăm");
  assert.equal(C.soRaChu(21), "hai mươi mốt");
  assert.equal(C.soRaChu(24), "hai mươi tư");
  assert.equal(C.soRaChu(105), "một trăm linh năm");
});

test("đọc đúng hết: 100 điểm", () => {
  const r = C.soCau("Em chào cô ạ.", "em chào cô ạ");
  assert.equal(r.diem, 100);
  assert.ok(r.tieng.every(t => t.ketQua === "dung"));
});

test("đúng chữ sai dấu: tô cam, nửa điểm", () => {
  const r = C.soCau("Em yêu bố mẹ.", "em yêu bố me");
  assert.equal(r.tieng[3].ketQua, "sai-thanh");
  assert.equal(r.tieng[3].nghe, "me");
  assert.equal(r.diem, Math.round(3.5 / 4 * 100));
});

test("sai chữ, thiếu tiếng, thừa tiếng", () => {
  const r = C.soCau("Con mèo đang ngủ.", "con chó ngủ");
  assert.equal(r.tieng[0].ketQua, "dung");
  assert.equal(r.tieng[3].ketQua, "dung");
  assert.deepEqual([r.dung, r.sai, r.thieu], [2, 1, 1]);
  assert.equal(r.diem, 50);
  const thua = C.soCau("Con mèo đang ngủ.", "à con mèo đang ngủ rồi");
  assert.equal(thua.diem, 100);
  const rong = C.soCau("Con mèo đang ngủ.", "");
  assert.equal(rong.diem, 0);
  assert.ok(rong.tieng.every(t => t.ketQua === "thieu"));
});

test("chọn cách nghe cho điểm cao nhất", () => {
  const r = C.chamTotNhat("Mình khỏe, cảm ơn bạn.", ["mình khoe cảm ơn bạn", "mình khoẻ cảm ơn bạn"]);
  assert.equal(r.diem, 100);
  assert.equal(C.mucDiem(100), "tot");
  assert.equal(C.mucDiem(70), "gan-dung");
  assert.equal(C.mucDiem(30), "can-luyen");
});

test("mã câu ổn định, đổi khi sửa chữ", () => {
  assert.equal(C.maCau("Em chào cô ạ."), C.maCau("  Em chào cô ạ. ".normalize("NFD")));
  assert.notEqual(C.maCau("Em chào cô ạ."), C.maCau("Em chào thầy ạ."));
  assert.match(C.maCau("xin chào"), /^[0-9a-f]{8}$/);
});

test("đọc tệp nội dung: chủ đề, từ, câu, hội thoại, dòng lỗi", () => {
  const nd = C.docNoiDung([
    "# ghi chú",
    "TU: lạc chỗ",
    "CHỦ ĐỀ: Chào hỏi | Greetings",
    "MỨC: 1",
    "ảnh: wave.png",
    "TỪ: xin chào | hello",
    "Cau: Em chào cô ạ. | Hello, teacher.",
    "TRAU CON: Chào các bạn!",
    "BẠN: Chào Trâu Con! | Hi!",
    "HỘI THOẠI: Đoạn hai",
    "TRÂU CON: Tạm biệt!",
    "linh tinh",
    "CHỦ ĐỀ: Chào hỏi",
    "MUC: 9"
  ].join("\n"));
  assert.equal(nd.chuDe.length, 2);
  const cd = nd.chuDe[0];
  assert.equal(cd.id, "chao-hoi");
  assert.equal(nd.chuDe[1].id, "chao-hoi-2");
  assert.equal(cd.tenEn, "Greetings");
  assert.equal(cd.anh, "wave.png");
  assert.equal(cd.muc, 1);
  assert.equal(nd.chuDe[1].muc, 2, "mức sai thì giữ mặc định 2");
  assert.deepEqual(cd.tu.map(m => m.chu), ["xin chào"]);
  assert.equal(cd.cau[0].en, "Hello, teacher.");
  assert.equal(cd.hoiThoai.length, 2);
  assert.deepEqual(cd.hoiThoai[0].luot.map(l => l.ai), ["trau", "ban"]);
  assert.equal(cd.hoiThoai[1].ten, "Đoạn hai");
  assert.deepEqual(nd.loi.map(l => [l.dong, l.lyDo]), [[2, "chua-co-chu-de"], [12, "khong-hieu"], [14, "muc-sai"]]);
});

test("tệp noi-dung.txt của trường đọc được, không lỗi, đủ chủ đề", () => {
  const van = fs.readFileSync(path.join(__dirname, "../luyen-noi/noi-dung.txt"), "utf8");
  const nd = C.docNoiDung(van);
  assert.deepEqual(nd.loi, []);
  assert.ok(nd.chuDe.length >= 24);
  // Chủ đề của Làng ghi rõ mức (mỗi mức ít nhất 6 chủ đề); chủ đề của Lộ trình 15+ ghi rõ bậc (Bậc 0–2, mỗi bậc ít nhất 2).
  const lang = nd.chuDe.filter(c => c.bac == null), loTrinh = nd.chuDe.filter(c => c.bac != null);
  lang.forEach(cd => assert.ok(cd.coMuc, cd.ten + " cần dòng MỨC: hoặc BẬC:"));
  [1, 2, 3, 4].forEach(m => assert.ok(lang.filter(c => c.muc === m).length >= 6, "Mức " + m + " cần ít nhất 6 chủ đề"));
  [0, 1, 2].forEach(b => assert.ok(loTrinh.filter(c => c.bac === b).length >= 2, "Bậc " + b + " cần ít nhất 2 chủ đề"));
  // Mã bài gửi về cổng ("b<bậc>-<id>", "lang-<id>") phải hợp lệ: chữ thường, số, gạch nối, tối đa 40 ký tự
  nd.chuDe.forEach(cd => {
    const ma = cd.bac != null ? "b" + cd.bac + "-" + cd.id : "lang-" + cd.id;
    assert.match(ma, /^[a-z0-9-]{1,40}$/, ma);
  });
  // Lộ trình 15+: câu của người học xưng "tôi" (giọng người lớn), không mở đầu bằng "Em"/"Con"/"Cháu" xưng hô của trẻ
  loTrinh.forEach(cd => {
    assert.ok(cd.cau.some(m => /(^|\s)tôi(\s|[.,!?]|$)/i.test(m.chu)), cd.ten + " cần câu xưng tôi");
    cd.cau.concat(...cd.hoiThoai.map(h => h.luot.filter(l => l.ai === "ban"))).forEach(m =>
      assert.ok(!/^(Em|Con|Cháu)\s(?!ơi)/.test(m.chu), cd.ten + ": " + m.chu));
  });
  const anh = fs.readdirSync(path.join(__dirname, "../assets/trau"));
  nd.chuDe.forEach(cd => {
    assert.ok(cd.tu.length >= 6, cd.ten + " cần ít nhất 6 từ");
    assert.ok(cd.cau.length >= 4, cd.ten + " cần ít nhất 4 câu");
    assert.ok(cd.hoiThoai.length >= 1, cd.ten + " cần một hội thoại");
    cd.hoiThoai.forEach(h => assert.ok(h.luot.some(l => l.ai === "ban"), h.ten + " cần lượt của các bạn"));
    // Độ dài câu theo mức (số tiếng): mức 1 ngắn, lên mức thì dài dần.
    const dai = m => C.tachTieng(m.chu).length;
    const tran = cd.bac != null ? { 0: 8, 1: 12, 2: 14 }[cd.bac] : { 1: 6, 2: 8, 3: 13, 4: 16 }[cd.muc];
    cd.cau.forEach(m => assert.ok(dai(m) <= tran, `${cd.ten}: câu quá dài cho ${cd.bac != null ? "bậc " + cd.bac : "mức " + cd.muc}: ${m.chu}`));
    if (cd.bac == null && cd.muc >= 3) assert.ok(cd.cau.some(m => dai(m) >= 7), cd.ten + " (mức " + cd.muc + ") cần câu dài hơn");
    if (cd.bac == null && cd.muc >= 3) cd.hoiThoai.forEach(h => assert.ok(h.luot.length >= 8, h.ten + " cần 8 lượt"));
    // Trâu Con xưng "mình", gọi "các bạn": không xưng "tớ", "tôi" hay gọi "cậu".
    cd.hoiThoai.forEach(h => h.luot.filter(l => l.ai === "trau").forEach(l =>
      assert.ok(!/(^|\s)(tớ|tôi|cậu)(\s|[.,!?]|$)/i.test(l.chu), "Trâu Con: " + l.chu)));
    // Mọi chữ đều chuẩn NFC
    cd.cau.concat(cd.tu).forEach(m => assert.equal(m.chu, m.chu.normalize("NFC")));
    assert.ok(!cd.anh || anh.includes(cd.anh), "Không có ảnh " + cd.anh);
    // Mọi câu mẫu tự chấm với chính nó được 100 điểm.
    cd.cau.concat(cd.tu).forEach(m => assert.equal(C.soCau(m.chu, m.chu).diem, 100, m.chu));
  });
  const all = C.tatCaCau(nd);
  assert.equal(new Set(all.map(x => x.ma)).size, all.length);
});

test("dòng BẬC: gắn chủ đề vào Lộ trình 15+ (Bậc 0–5), sai thì báo lỗi", () => {
  const nd = C.docNoiDung([
    "CHỦ ĐỀ: Chào hỏi lịch sự | Polite greetings",
    "BẬC: 0",
    "CÂU: Xin chào.",
    "CHỦ ĐỀ: Trong lớp",
    "BAC: 2",
    "CHỦ ĐỀ: Lạ",
    "BẬC: 9",
    "CHỦ ĐỀ: Làng",
    "MỨC: 1"
  ].join("\n"));
  assert.equal(nd.chuDe[0].bac, 0);
  assert.equal(nd.chuDe[1].bac, 2);
  assert.equal(nd.chuDe[2].bac, null);
  assert.equal(nd.chuDe[3].bac, null);
  assert.deepEqual(nd.loi.map(l => [l.dong, l.lyDo]), [[7, "bac-sai"]]);
});

test("câu đã đổi sang trung tính: không còn giả định người học gốc Việt", () => {
  const van = fs.readFileSync(path.join(__dirname, "../luyen-noi/noi-dung.txt"), "utf8");
  const nd = C.docNoiDung(van);
  const tatCa = C.tatCaCau(nd).map(x => x.chu).join("\n");
  ["về Việt Nam thăm ông bà", "tự hào là người Việt Nam", "cội nguồn", "Ở nhà em nói tiếng Việt", "sống giữa hai nền văn hóa", "sống xa quê"]
    .forEach(c => assert.ok(!tatCa.includes(c), "còn câu: " + c));
});

test("sao một lần nói: 3 khớp đúng, 2 gần đúng, 1 có cố gắng, 0 chưa nghe", () => {
  const sao = (mau, nghe) => C.saoCau(C.chamTotNhat(mau, [nghe]));
  assert.equal(sao("Em chào cô ạ.", "em chào cô ạ"), 3);
  assert.equal(sao("Em chào cô ạ.", "EM CHÀO CÔ Ạ!"), 3);           // hoa thường, dấu câu
  assert.equal(sao("hoà bình", "hòa bình"), 3);                     // kiểu bỏ dấu cũ (NFC)
  assert.equal(sao("Em chào cô ạ.", "em chào cô a"), 2);            // sai một dấu thanh
  assert.equal(sao("Em chào cô ạ.", "em chào"), 1);                 // mới nói được một phần
  assert.equal(sao("Em chào cô ạ.", ""), 0);
  assert.equal(C.saoCau(null), 0);
});
