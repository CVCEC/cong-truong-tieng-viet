#!/usr/bin/env node
/*!
 * Xoá tài khoản không dùng quá 24 tháng và lịch sử chi tiết cũ hơn 24 tháng – Chính sách bảo mật 2026-12-03, mục "Thời hạn lưu".
 * Dự án dùng gói Spark (không có Cloud Functions theo lịch) nên CVCEC chạy script này bằng tay, mỗi tháng một lần
 * (GitHub Actions → "Xoá tài khoản không dùng" → Run workflow, hoặc trên máy). Hướng dẫn: docs/xoa-tai-khoan-cu.md
 *
 * MẶC ĐỊNH CHỈ LIỆT KÊ, không xoá gì. Thêm cờ --xoa mới xoá thật.
 *
 *   node tools/xoa-tai-khoan-cu.js                      # liệt kê tài khoản sẽ bị xoá và số dòng lịch sử cũ
 *   node tools/xoa-tai-khoan-cu.js --xoa                # xoá thật
 *   node tools/xoa-tai-khoan-cu.js --bao-truoc=bao.csv  # ghi tệp email của tài khoản sắp tới hạn (còn ≤ 30 ngày)
 *                                                       # để CVCEC gửi thư báo trước; tệp này KHÔNG được đưa vào kho
 *   Tuỳ chọn: --thang=24 (số tháng không dùng), --khong-lich-su (bỏ qua việc xoá lịch sử cũ)
 *
 * Khoá quản trị: biến môi trường FIREBASE_SERVICE_ACCOUNT (nội dung JSON của khoá service account) hoặc
 * GOOGLE_APPLICATION_CREDENTIALS (đường dẫn tới tệp khoá). TUYỆT ĐỐI không đưa khoá vào kho.
 * Thử trên trình giả lập: đặt FIRESTORE_EMULATOR_HOST và FIREBASE_AUTH_EMULATOR_HOST.
 *
 * "Lần dùng cuối" = mốc mới nhất trong: đăng nhập / làm mới phiên (Firebase Authentication), ngày tạo tài khoản,
 * lần đồng ý điều khoản, lần sửa hồ sơ, lần ghi kết quả học gần nhất. Quản trị viên (admins/{uid}) không bị xoá.
 * Nhật ký chỉ in 6 ký tự đầu của mã tài khoản, không in email, biệt danh hay tên.
 */
"use strict";

const DU_AN = "truong-tieng-viet-cvcec";
const NGAY = 86400000;

function docCo(argv) {
  const co = { xoa: false, thang: 24, lichSu: true, baoTruoc: null };
  for (const a of argv) {
    if (a === "--xoa") co.xoa = true;
    else if (a === "--khong-lich-su") co.lichSu = false;
    else if (a.startsWith("--thang=")) co.thang = Math.max(1, parseInt(a.slice(8), 10) || 24);
    else if (a.startsWith("--bao-truoc=")) co.baoTruoc = a.slice(12);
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

async function xoaLichSuCu(db, cat, thatSu) {
  const q = db.collectionGroup("lichSu").where("thoiDiem", "<", new Date(cat));
  let dem = 0;
  for (;;) {
    let s;
    try { s = await q.limit(400).get(); }
    catch (e) {
      // Lần đầu: Firestore cần chỉ mục "collection group" cho lichSu.thoiDiem; thông báo lỗi có sẵn đường link tạo chỉ mục.
      if (e.code === 9 || /index/i.test(e.message)) { console.log("Cần tạo chỉ mục cho lichSu.thoiDiem (xem docs/xoa-tai-khoan-cu.md, bước 3):\n  " + e.message); return -1; }
      throw e;
    }
    if (s.empty) break;
    dem += s.size;
    if (!thatSu) break;                 // chỉ liệt kê: đếm lô đầu là đủ báo có dữ liệu cũ
    const b = db.batch(); s.docs.forEach((d) => b.delete(d.ref)); await b.commit();
  }
  return dem;
}

async function chay(argv = process.argv.slice(2)) {
  const co = docCo(argv);
  if (co.troGiup) { console.log(require("fs").readFileSync(__filename, "utf8").split("*/")[0]); return; }
  const { auth, db } = await khoiTao();
  const nay = new Date();
  const ds = await thuThap(auth, db);
  const { xoa, baoTruoc, cat } = phanLoai(ds, co.thang, nay);
  console.log(`Mốc cắt: không dùng từ trước ${new Date(cat).toISOString().slice(0, 10)} (${co.thang} tháng). Tổng ${ds.length} tài khoản.`);
  console.log(`${co.xoa ? "XOÁ" : "Sẽ xoá (chạy lại với --xoa để xoá thật)"}: ${xoa.length} tài khoản.`);
  xoa.forEach((x) => console.log(`  - ${rutGon(x.uid)}…  dùng lần cuối ${x.lanCuoi ? new Date(x.lanCuoi).toISOString().slice(0, 10) : "(không rõ)"}`));
  if (co.baoTruoc) {
    const dong = ["email,han_xoa"].concat(baoTruoc.map((x) => `${x.email},${new Date(x.lanCuoi + (nay.getTime() - cat)).toISOString().slice(0, 10)}`));
    require("fs").writeFileSync(co.baoTruoc, dong.join("\n") + "\n", { mode: 0o600 });
    console.log(`Đã ghi ${baoTruoc.length} email cần báo trước vào ${co.baoTruoc}. Gửi thư xong thì xoá tệp này; không đưa vào kho.`);
  } else if (baoTruoc.length) console.log(`${baoTruoc.length} tài khoản sẽ tới hạn trong 30 ngày tới (dùng --bao-truoc=tệp.csv để lấy email gửi thư báo).`);
  if (co.xoa && xoa.length) {
    const kyBxh = (await db.collection("bangXepHang").listDocuments()).map((r) => r.id);
    for (const x of xoa) { await xoaMot(auth, db, x, kyBxh); console.log(`  đã xoá ${rutGon(x.uid)}…`); }
  }
  if (co.lichSu) {
    const n = await xoaLichSuCu(db, cat, co.xoa);
    if (n >= 0) console.log(co.xoa ? `Đã xoá ${n} dòng lịch sử cũ hơn ${co.thang} tháng.` : (n ? `Có dòng lịch sử cũ hơn ${co.thang} tháng (ít nhất ${n}); --xoa sẽ xoá.` : "Không có dòng lịch sử quá hạn."));
  }
  console.log("Xong. Ghi lại ngày chạy và số tài khoản đã xoá vào sổ (docs/quyen-rieng-tu-ke-hoach.md, mục Lưu giữ).");
}

module.exports = { docCo, ms, lanDungCuoi, mocCat, phanLoai, rutGon, chay };
if (require.main === module) chay().catch((e) => { console.error("Lỗi:", e.message); process.exit(1); });
