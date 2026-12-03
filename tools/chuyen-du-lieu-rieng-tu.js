#!/usr/bin/env node
/*!
 * Chuyển dữ liệu cũ sang cách lưu mới của Chính sách bảo mật 2026-12-03. Chạy MỘT lần sau khi dán rules bản 4.
 * MẶC ĐỊNH CHẠY THỬ (chỉ đếm, không ghi). Thêm cờ --ghi mới sửa dữ liệu.
 *
 *   node tools/chuyen-du-lieu-rieng-tu.js          # chạy thử, in số tài liệu sẽ sửa
 *   node tools/chuyen-du-lieu-rieng-tu.js --ghi    # sửa thật
 *
 * Việc làm, với từng users/{uid}:
 *  1. Xoá ô hoTen và email khỏi users/{uid} (email vẫn ở Firebase Authentication để đăng nhập; họ tên thôi không thu).
 *  2. Hồ sơ còn ô tenGoi: chép sang users/{uid}/rieng/caNhan (chỉ chủ tài khoản đọc được) rồi xoá ô tenGoi khỏi hồ sơ.
 *  3. Hồ sơ 13–17 tuổi ở Canada / EU / EEA / Anh chưa trả lời câu "dưới 14/16 tuổi?": coi như cần cha mẹ đồng ý
 *     (an toàn cho trẻ) → tắt bảng xếp hạng và xoá các dòng của hồ sơ trên bảng. Lần sau mở trang Hồ sơ, người
 *     học trả lời câu hỏi; trả lời "không" thì tự bật lại được.
 * Khoá quản trị và trình giả lập: như tools/xoa-tai-khoan-cu.js. Nhật ký chỉ in 6 ký tự đầu của mã tài khoản.
 */
"use strict";
const path = require("path");
const { pathToFileURL } = require("url");
const DU_AN = "truong-tieng-viet-cvcec";

async function chay(argv = process.argv.slice(2)) {
  const ghi = argv.includes("--ghi");
  const { canHoiTuoi } = await import(pathToFileURL(path.join(__dirname, "../js/dong-y.js")).href);
  const admin = require("firebase-admin");
  const tuyChon = { projectId: process.env.GCLOUD_PROJECT || DU_AN };
  if (process.env.FIREBASE_SERVICE_ACCOUNT) tuyChon.credential = admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT));
  else if (!process.env.FIRESTORE_EMULATOR_HOST) tuyChon.credential = admin.credential.applicationDefault();
  admin.initializeApp(tuyChon);
  const db = admin.firestore(), XOA = admin.firestore.FieldValue.delete();
  const kyBxh = (await db.collection("bangXepHang").listDocuments()).map((r) => r.id);
  const dem = { taiKhoan: 0, tenGoi: 0, tatXepHang: 0 };
  for (const ref of await db.collection("users").listDocuments()) {
    const id = ref.id.slice(0, 6) + "…";
    const [tk, hs] = await Promise.all([ref.get(), ref.collection("hoSo").doc("chinh").get()]);
    const t = tk.exists ? tk.data() : null, h = hs.exists ? hs.data() : null;
    if (t && ("hoTen" in t || "email" in t)) {
      dem.taiKhoan++; console.log(`  ${id} bỏ họ tên/email khỏi tài khoản`);
      if (ghi) await ref.update({ hoTen: XOA, email: XOA });
    }
    if (h && "tenGoi" in h) {
      dem.tenGoi++; console.log(`  ${id} chuyển tên gọi sang rieng/caNhan`);
      if (ghi) {
        const b = db.batch();
        const ten = String(h.tenGoi || "").normalize("NFC").trim().slice(0, 40);
        const rieng = ref.collection("rieng").doc("caNhan");
        if (ten && !(await rieng.get()).exists) b.set(rieng, { tenGoi: ten });
        b.update(hs.ref, { tenGoi: XOA });
        await b.commit();
      }
    }
    if (h && canHoiTuoi(h) && typeof h.duoiNguong !== "boolean" && h.choXepHang) {
      dem.tatXepHang++; console.log(`  ${id} tắt bảng xếp hạng (13–17, chưa trả lời câu hỏi tuổi)`);
      if (ghi) {
        const b = db.batch();
        b.update(hs.ref, { choXepHang: false });
        if (h.maCongKhai) kyBxh.forEach((ky) => b.delete(db.doc(`bangXepHang/${ky}/hoSo/${h.maCongKhai}`)));
        await b.commit();
      }
    }
  }
  console.log(`${ghi ? "Đã sửa" : "Chạy thử – sẽ sửa (thêm --ghi để sửa thật)"}: ${dem.taiKhoan} tài khoản bỏ họ tên/email, ` +
    `${dem.tenGoi} hồ sơ chuyển tên gọi, ${dem.tatXepHang} hồ sơ tắt bảng xếp hạng.`);
  return dem;
}
module.exports = { chay };
if (require.main === module) chay().catch((e) => { console.error("Lỗi:", e.message); process.exit(1); });
