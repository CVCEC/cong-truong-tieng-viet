#!/usr/bin/env node
/*!
 * Xoá tài khoản không dùng quá 24 tháng, lịch sử từng lượt chơi và kết quả từng câu cũ hơn 24 tháng
 * – Chính sách bảo mật 2026-12-07, mục 10 "Lưu bao lâu, xoá thế nào".
 * Dự án dùng gói Spark (không có Cloud Functions theo lịch) nên script chạy trên GitHub Actions:
 * tự chạy mỗi tháng ở chế độ CHỈ LIỆT KÊ (để CVCEC đọc nhật ký), và CVCEC bấm tay chế độ "xoa" để xoá thật
 * (Actions → "Xoá tài khoản không dùng" → Run workflow), hoặc chạy trên máy. Hướng dẫn: docs/xoa-tai-khoan-cu.md
 *
 * MẶC ĐỊNH CHỈ LIỆT KÊ, không xoá gì. Thêm cờ --xoa mới xoá thật.
 *
 *   node tools/xoa-tai-khoan-cu.js                      # liệt kê tài khoản sẽ bị xoá và số dòng lịch sử cũ
 *   node tools/xoa-tai-khoan-cu.js --xoa                # xoá thật
 *   node tools/xoa-tai-khoan-cu.js --bao-truoc=bao.csv  # ghi tệp email của tài khoản sắp tới hạn (còn ≤ 30 ngày)
 *                                                       # để CVCEC gửi thư báo trước; tệp này KHÔNG được đưa vào kho
 *   node tools/xoa-tai-khoan-cu.js --nhat-ky=nhat-ky.txt  # ghi thêm nhật ký ra tệp (workflow lưu tệp này 90 ngày)
 *   Tuỳ chọn: --thang=24 (số tháng không dùng), --khong-lich-su (bỏ qua việc xoá lịch sử và kết quả từng câu cũ),
 *             --khong-khao-sat (bỏ qua việc xoá câu trả lời khảo sát)
 *
 * Khoá quản trị: biến môi trường FIREBASE_SERVICE_ACCOUNT (nội dung JSON của khoá service account) hoặc
 * GOOGLE_APPLICATION_CREDENTIALS (đường dẫn tới tệp khoá). TUYỆT ĐỐI không đưa khoá vào kho.
 * Thử trên trình giả lập: đặt FIRESTORE_EMULATOR_HOST và FIREBASE_AUTH_EMULATOR_HOST.
 *
 * "Lần dùng cuối" = mốc mới nhất trong: đăng nhập / làm mới phiên (Firebase Authentication), ngày tạo tài khoản,
 * lần đồng ý điều khoản, lần sửa hồ sơ, lần ghi kết quả học gần nhất. Quản trị viên (admins/{uid}) không bị xoá.
 * Nhật ký chỉ in 6 ký tự đầu của mã tài khoản, không in email, biệt danh hay tên.
 * "Lịch sử cũ" gồm hai bộ sưu tập con của hồ sơ: lichSu (từng lượt chơi) và chiTiet (kết quả từng câu, từ 2026-12-07).
 *
 * Phiếu khảo sát ẩn danh (từ 2026-12-16, Chính sách bảo mật mục 4a): câu trả lời gốc khaoSat/{maPhieu}/traLoi xoá
 * sau thangLuu (24) tháng kể từ ngày đóng phiếu. Ngày đóng khai báo ở khao-sat/phieu.json (dongNgay; null = chưa đóng,
 * không xoá gì). Số liệu gộp đã công bố không nằm trong Firestore nên không bị ảnh hưởng.
 */
"use strict";

const DU_AN = "truong-tieng-viet-cvcec";
const NGAY = 86400000;

function docCo(argv) {
  const co = { xoa: false, thang: 24, lichSu: true, khaoSat: true, baoTruoc: null, nhatKy: null };
  for (const a of argv) {
    if (a === "--xoa") co.xoa = true;
    else if (a === "--khong-lich-su") co.lichSu = false;
    else if (a === "--khong-khao-sat") co.khaoSat = false;
    else if (a.startsWith("--thang=")) co.thang = Math.max(1, parseInt(a.slice(8), 10) || 24);
    else if (a.startsWith("--bao-truoc=")) co.baoTruoc = a.slice(12);
    else if (a.startsWith("--nhat-ky=")) co.nhatKy = a.slice(10);
    else if (a === "-h" || a === "--help") co.troGiup = true;
    else throw new Error("Cờ không hiểu: " + a);
  }
  return co;
}

// Mốc thời gian → số mili giây (nhận Date, chuỗi ngày, Timestamp của Firestore). Không đọc được thì 0.
function ms(v) {
  if (!v) return 0;
  if (typeof v.toMillis === "function") return v.toMillis();
  if (v instanceof Date) return v.getTime();
  const t = Date.parse(v);
  return isNaN(t) ? 0 : t;
}
function lanDungCuoi(moc) { return Math.max(0, ...moc.map(ms)); }
// Mốc cắt: hôm nay lùi n tháng (theo lịch)
function mocCat(thang, nay = new Date()) { const d = new Date(nay); d.setMonth(d.getMonth() - thang); return d.getTime(); }
const rutGon = (uid) => String(uid).slice(0, 6);

async function khoiTao() {
  const admin = require("firebase-admin");
  const tuyChon = { projectId: process.env.GCLOUD_PROJECT || DU_AN };
  if (process.env.FIREBASE_SERVICE_ACCOUNT) tuyChon.credential = admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT));
  else if (!process.env.FIRESTORE_EMULATOR_HOST) tuyChon.credential = admin.credential.applicationDefault();
  admin.initializeApp(tuyChon);
  return { auth: admin.auth(), db: admin.firestore() };
}

async function moiNguoiDungAuth(auth) {
  const m = new Map();
  let trang;
  do {
    const kq = await auth.listUsers(1000, trang);
    kq.users.forEach((u) => m.set(u.uid, u));
    trang = kq.pageToken;
  } while (trang);
  return m;
}

async function thuThap(auth, db) {
  const [nguoiAuth, dsTk, dsQt] = await Promise.all([
    moiNguoiDungAuth(auth),
    db.collection("users").listDocuments(),      // gồm cả tài liệu chỉ còn bộ sưu tập con
    db.collection("admins").listDocuments()
  ]);
  const quanTri = new Set(dsQt.map((r) => r.id));
  const uids = new Set([...nguoiAuth.keys(), ...dsTk.map((r) => r.id)]);
  const ds = [];
  for (const uid of uids) {
    const goc = db.doc(`users/${uid}`);
    const [tk, hs, th] = await Promise.all([goc.get(), goc.collection("hoSo").doc("chinh").get(), db.doc(`users/${uid}/hoSo/chinh/tongHop/tatCa`).get()]);
    const u = nguoiAuth.get(uid);
    const t = tk.exists ? tk.data() : {}, h = hs.exists ? hs.data() : {}, g = th.exists ? th.data() : {};
    ds.push({
      uid, laQuanTri: quanTri.has(uid), coAuth: !!u, email: u ? u.email || null : null,
      maCongKhai: h.maCongKhai || null,
      lanCuoi: lanDungCuoi([
        u && u.metadata.lastSignInTime, u && u.metadata.lastRefreshTime, u && u.metadata.creationTime,
        t.ngayTao, t.dongYLuc, h.ngayTao, h.capNhat, g.capNhat
      ])
    });
  }
  return ds;
}

// Chọn tài khoản tới hạn xoá và tài khoản cần báo trước (còn ≤ 30 ngày)
function phanLoai(ds, thang, nay = new Date()) {
  const cat = mocCat(thang, nay), catBao = cat + 30 * NGAY;
  const xoa = ds.filter((x) => !x.laQuanTri && x.lanCuoi < cat);
  const baoTruoc = ds.filter((x) => !x.laQuanTri && x.lanCuoi >= cat && x.lanCuoi < catBao && x.email);
  return { xoa, baoTruoc, cat };
}

async function xoaMot(auth, db, x, kyBxh) {
  if (x.maCongKhai) {
    const b = db.batch();
    kyBxh.forEach((ky) => b.delete(db.doc(`bangXepHang/${ky}/hoSo/${x.maCongKhai}`)));
    await b.commit();
  }
  await db.recursiveDelete(db.doc(`users/${x.uid}`));   // tài khoản, hồ sơ, tên gọi, tiến độ, lịch sử, đồng ý
  if (x.coAuth) { try { await auth.deleteUser(x.uid); } catch (e) { if (e.code !== "auth/user-not-found") throw e; } }
}

// Bộ sưu tập con có ô thoiDiem, xoá khi cũ hơn mốc cắt (cần chỉ mục "collection group" cho từng bộ)
const LICH_SU_CU = ["lichSu", "chiTiet"];
async function xoaLichSuCu(db, cat, thatSu, ten = "lichSu", ghi = console.log) {
  const q = db.collectionGroup(ten).where("thoiDiem", "<", new Date(cat));
  let dem = 0;
  for (;;) {
    let s;
    try { s = await q.limit(400).get(); }
    catch (e) {
      // Lần đầu: Firestore cần chỉ mục "collection group" cho <ten>.thoiDiem; thông báo lỗi có sẵn đường link tạo chỉ mục.
      if (e.code === 9 || /index/i.test(e.message)) { ghi(`Cần tạo chỉ mục cho ${ten}.thoiDiem (xem docs/xoa-tai-khoan-cu.md, bước 3):\n  ` + e.message); return -1; }
      throw e;
    }
    if (s.empty) break;
    dem += s.size;
    if (!thatSu) break;                 // chỉ liệt kê: đếm lô đầu là đủ báo có dữ liệu cũ
    const b = db.batch(); s.docs.forEach((d) => b.delete(d.ref)); await b.commit();
  }
  return dem;
}

// ---------- Phiếu khảo sát: xoá câu trả lời gốc sau thangLuu tháng kể từ ngày đóng phiếu ----------
const TEP_PHIEU = require("path").join(__dirname, "..", "khao-sat", "phieu.json");
function docCauHinhPhieu(tep = TEP_PHIEU) { return JSON.parse(require("fs").readFileSync(tep, "utf8")); }
// Ngày hết hạn lưu của một phiếu (mili giây), hoặc null khi phiếu chưa đóng
function hanXoaPhieu(p, thangLuu) {
  if (!p || !p.dongNgay) return null;
  const d = new Date(p.dongNgay + "T00:00:00Z");
  if (isNaN(d)) throw new Error("dongNgay không hợp lệ ở phiếu " + p.ma + ": " + p.dongNgay);
  d.setUTCMonth(d.getUTCMonth() + thangLuu);
  return d.getTime();
}
// Các phiếu đã quá hạn lưu tại thời điểm nay
function phieuQuaHan(cauHinh, nay = new Date()) {
  const thang = cauHinh.thangLuu || 24;
  return (cauHinh.phieu || []).filter((p) => { const h = hanXoaPhieu(p, thang); return h != null && nay.getTime() >= h; });
}
async function xoaKhaoSatCu(db, thatSu, ghi = console.log, nay = new Date()) {
  const cauHinh = docCauHinhPhieu();
  const thang = cauHinh.thangLuu || 24;
  (cauHinh.phieu || []).forEach((p) => {
    const h = hanXoaPhieu(p, thang);
    ghi(`Phiếu khảo sát ${p.ma}: ${h == null ? "chưa đóng, giữ nguyên" : `đóng ${p.dongNgay}, hạn xoá ${new Date(h).toISOString().slice(0, 10)}`}.`);
  });
  for (const p of phieuQuaHan(cauHinh, nay)) {
    const q = db.collection(`khaoSat/${p.ma}/traLoi`);
    let dem = 0;
    for (;;) {
      const s = await q.limit(400).get();
      if (s.empty) break;
      dem += s.size;
      if (!thatSu) break;               // chỉ liệt kê: đếm lô đầu là đủ báo còn dữ liệu
      const b = db.batch(); s.docs.forEach((d) => b.delete(d.ref)); await b.commit();
    }
    ghi(thatSu ? `Đã xoá ${dem} câu trả lời của phiếu ${p.ma} (quá ${thang} tháng sau ngày đóng).`
      : (dem ? `Phiếu ${p.ma} quá hạn lưu, còn câu trả lời (ít nhất ${dem}); --xoa sẽ xoá.` : `Phiếu ${p.ma} quá hạn lưu, không còn câu trả lời.`));
  }
}

async function chay(argv = process.argv.slice(2)) {
  const co = docCo(argv);
  if (co.troGiup) { console.log(require("fs").readFileSync(__filename, "utf8").split("*/")[0]); return; }
  // Nhật ký: in ra màn hình và (nếu có --nhat-ky) ghi vào tệp. Không bao giờ ghi email hay mã tài khoản đầy đủ.
  const dong = [];
  const ghi = (t) => { console.log(t); dong.push(t); };
  const luuNhatKy = () => { if (co.nhatKy) require("fs").writeFileSync(co.nhatKy, dong.join("\n") + "\n"); };
  try {
    const { auth, db } = await khoiTao();
    const nay = new Date();
    ghi(`Nhật ký xoá dữ liệu cũ – ${nay.toISOString()} – chế độ ${co.xoa ? "XOÁ THẬT" : "chỉ liệt kê (chạy thử)"}`);
    const ds = await thuThap(auth, db);
    const { xoa, baoTruoc, cat } = phanLoai(ds, co.thang, nay);
    ghi(`Mốc cắt: không dùng từ trước ${new Date(cat).toISOString().slice(0, 10)} (${co.thang} tháng). Tổng ${ds.length} tài khoản.`);
    ghi(`${co.xoa ? "XOÁ" : "Sẽ xoá (chạy lại với --xoa để xoá thật)"}: ${xoa.length} tài khoản.`);
    xoa.forEach((x) => ghi(`  - ${rutGon(x.uid)}…  dùng lần cuối ${x.lanCuoi ? new Date(x.lanCuoi).toISOString().slice(0, 10) : "(không rõ)"}`));
    if (co.baoTruoc) {
      const dongCsv = ["email,han_xoa"].concat(baoTruoc.map((x) => `${x.email},${new Date(x.lanCuoi + (nay.getTime() - cat)).toISOString().slice(0, 10)}`));
      require("fs").writeFileSync(co.baoTruoc, dongCsv.join("\n") + "\n", { mode: 0o600 });
      ghi(`Đã ghi ${baoTruoc.length} email cần báo trước vào tệp riêng (không ghi vào nhật ký). Gửi thư xong thì xoá tệp này; không đưa vào kho.`);
    } else if (baoTruoc.length) ghi(`${baoTruoc.length} tài khoản sẽ tới hạn trong 30 ngày tới (dùng --bao-truoc=tệp.csv để lấy email gửi thư báo).`);
    if (co.xoa && xoa.length) {
      const kyBxh = (await db.collection("bangXepHang").listDocuments()).map((r) => r.id);
      for (const x of xoa) { await xoaMot(auth, db, x, kyBxh); ghi(`  đã xoá ${rutGon(x.uid)}…`); }
    }
    if (co.lichSu) {
      for (const ten of LICH_SU_CU) {
        const nhan = ten === "lichSu" ? "dòng lịch sử từng lượt chơi" : "dòng kết quả từng câu";
        const n = await xoaLichSuCu(db, cat, co.xoa, ten, ghi);
        if (n >= 0) ghi(co.xoa ? `Đã xoá ${n} ${nhan} cũ hơn ${co.thang} tháng.` : (n ? `Có ${nhan} cũ hơn ${co.thang} tháng (ít nhất ${n}); --xoa sẽ xoá.` : `Không có ${nhan} quá hạn.`));
      }
    }
    if (co.khaoSat) await xoaKhaoSatCu(db, co.xoa, ghi, nay);
    ghi("Xong. Ghi lại ngày chạy và số đã xoá vào sổ lưu giữ (docs/quyen-rieng-tu-ke-hoach.md, mục 3).");
  } catch (e) { ghi("Lỗi: " + e.message); luuNhatKy(); throw e; }
  luuNhatKy();
}

module.exports = { docCo, ms, lanDungCuoi, mocCat, phanLoai, rutGon, chay, LICH_SU_CU, docCauHinhPhieu, hanXoaPhieu, phieuQuaHan };
if (require.main === module) chay().catch((e) => { console.error("Lỗi:", e.message); process.exit(1); });
