/*!
 * Tài khoản dùng chung cho cổng vietclass.cvcec.org (module ES).
 * - Nút "Đăng nhập" / con vật + biệt danh ở góc phải thanh trên, kèm menu.
 * - Danh mục chọn (con vật, nhóm tuổi, đối tượng, nước), kiểm tra biệt danh.
 * - Đọc tài khoản và hồ sơ; bật/tắt bảng xếp hạng; tải dữ liệu; xoá hồ sơ, xoá tài khoản.
 * Nạp SAU /chung/cong.js:  <script type="module" src="/js/tai-khoan.js?v=15"></script>
 * Mỗi tài khoản (một email) có đúng 1 hồ sơ học viên: users/{uid}/hoSo/chinh. Xem docs/firestore.rules.
 * Quyền riêng tư (03-12-2026): Firestore KHÔNG lưu họ tên, email (email chỉ nằm ở Firebase Authentication).
 * Tên gọi (không bắt buộc) nằm riêng ở users/{uid}/rieng/caNhan, chỉ chủ tài khoản đọc được; quản trị viên không đọc được.
 * Đồng ý của cha mẹ theo nơi ở: js/dong-y.js (canChaMeDongY).
 */
import { auth, db } from "./firebase-cvcec.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";
import {
  doc, getDoc, getDocs, setDoc, deleteDoc, collection, writeBatch, serverTimestamp, query, orderBy, limit
} from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";
import { DUOI_13, NUOC_16, nguongDongY, canHoiTuoi, canChaMeDongY, canHoiTuoiNguoiDangKy } from "./dong-y.js?v=1";
export { DUOI_13, NUOC_16, nguongDongY, canHoiTuoi, canChaMeDongY, canHoiTuoiNguoiDangKy };

// Đổi phiên bản thì mọi người phải đọc và đồng ý lại khi đăng nhập (taiKhoanDu). 2026-12-03: Chính sách bảo mật mới. 2026-12-04: micro Luyện nói có cha mẹ đồng ý.
// 2026-12-07: lưu kết quả từng câu (chiTiet: mã câu, đúng/sai, loại lỗi) để gợi ý ôn tập; micro ở phần đọc thơ.
export const PHIEN_BAN_DIEU_KHOAN = "2026-12-07";   // 07-12-2026: kết quả từng câu (chiTiet), micro đọc thơ (cuocsong, baihoc)
const KHOA_TAM = "cvcec-tk-tam"; // sessionStorage: tóm tắt hồ sơ để đỡ đọc lại mỗi trang

/* ================= Danh mục ================= */
export const CON_VAT = [
  { id: "trau", e: "🐃", vi: "Trâu", en: "Buffalo" }, { id: "meo", e: "🐱", vi: "Mèo", en: "Cat" },
  { id: "cho", e: "🐶", vi: "Chó", en: "Dog" }, { id: "tho", e: "🐰", vi: "Thỏ", en: "Rabbit" },
  { id: "ga", e: "🐔", vi: "Gà", en: "Chicken" }, { id: "vit", e: "🦆", vi: "Vịt", en: "Duck" },
  { id: "ca", e: "🐟", vi: "Cá", en: "Fish" }, { id: "voi", e: "🐘", vi: "Voi", en: "Elephant" },
  { id: "khi", e: "🐵", vi: "Khỉ", en: "Monkey" }, { id: "gau", e: "🐻", vi: "Gấu", en: "Bear" },
  { id: "cu", e: "🦉", vi: "Cú", en: "Owl" }, { id: "rua", e: "🐢", vi: "Rùa", en: "Turtle" }
];
export const NHOM_TUOI = [
  { id: "duoi-6", vi: "Dưới 6", en: "Under 6" }, { id: "6-9", vi: "6–9", en: "6–9" }, { id: "10-12", vi: "10–12", en: "10–12" },
  { id: "13-17", vi: "13–17", en: "13–17" }, { id: "18-34", vi: "18–34", en: "18–34" }, { id: "35-54", vi: "35–54", en: "35–54" },
  { id: "55+", vi: "55 trở lên", en: "55 and over" }
];
export const DOI_TUONG = [
  { id: "con-em-kieu-bao", vi: "Con em kiều bào", en: "Child of an overseas Vietnamese family" },
  { id: "nguoi-viet-o-nuoc-ngoai", vi: "Người Việt ở nước ngoài", en: "Vietnamese living abroad" },
  { id: "hoc-sinh-viet-nam", vi: "Học sinh tại Việt Nam", en: "Student in Vietnam" },
  { id: "nguoi-nuoc-ngoai", vi: "Người nước ngoài học tiếng Việt", en: "Non-Vietnamese learner of Vietnamese" },
  { id: "khac", vi: "Khác", en: "Other" }
];
export const VAI_TRO = [
  { id: "nguoi-hoc", vi: "Người học", en: "Learner" },
  { id: "phu-huynh", vi: "Phụ huynh", en: "Parent or guardian" },
  { id: "giao-vien", vi: "Giáo viên", en: "Teacher" }
];
// Mã nước ISO 3166-1 (tên lấy từ trình duyệt theo ngôn ngữ đang chọn)
const MA_NUOC = ("AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW").split(" ");

export function nn() { return window.CONG ? window.CONG.ngonNgu() : "vi"; }
export function nhan(muc) { return muc ? (nn() === "en" ? muc.en : muc.vi) : ""; }
// Biệt danh không bắt buộc (CVCEC 29-11-2026): để trống thì tự đặt theo con vật đại diện, ví dụ "Bạn Trâu 482".
// Không dùng tên gọi (có thể là tên thật) – quy tắc "không hiện tên thật".
export function bietDanhTuDong(idConVat) {
  const cv = CON_VAT.find((c) => c.id === idConVat) || CON_VAT[0];
  return "Bạn " + cv.vi + " " + (100 + Math.floor(Math.random() * 900));
}
export function conVat(id) { return CON_VAT.find((c) => c.id === id) || CON_VAT[0]; }
export function coNuoc(ma) {
  if (!/^[A-Z]{2}$/.test(ma || "")) return "";
  return String.fromCodePoint(...[...ma].map((ch) => 0x1F1E6 + ch.charCodeAt(0) - 65));
}
export function tenNuoc(ma) {
  try { return new Intl.DisplayNames([nn() === "en" ? "en" : "vi"], { type: "region" }).of(ma) || ma; } catch (e) { return ma; }
}
export function dsNuoc() {
  const ds = MA_NUOC.map((ma) => ({ ma, ten: tenNuoc(ma) }));
  ds.sort((a, b) => a.ten.localeCompare(b.ten, nn() === "en" ? "en" : "vi"));
  return ds;
}
export function doanNuoc() {
  const ls = [].concat(navigator.languages || [], navigator.language || []);
  for (const l of ls) { const m = /-([A-Z]{2})$/i.exec(l); if (m && MA_NUOC.includes(m[1].toUpperCase())) return m[1].toUpperCase(); }
  return "CA";
}

/* ================= Kiểm tra biệt danh ================= */
// Từ thô tục thường gặp (tiếng Việt có/không dấu, tiếng Anh). So sánh sau khi bỏ dấu, chữ thường.
// Chỉ giữ từ không thể nhầm với từ thường khi bỏ dấu (vd. "lớn", "các", "dài" không bị chặn).
const TU_CAM = ["dit", "djt", "du ma", "duma", "dmm", "dcm", "vcl", "vkl", "cho chet", "fuck", "fuk", "shit", "bitch", "cunt", "porn", "sex", "nazi", "asshole"];
function boDau(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase(); }
export function kiemTraBietDanh(b) {
  const s = (b || "").normalize("NFC").trim();
  if (!s) return "bdTrong";
  if (s.length > 20) return "bdDai";
  if (/@/.test(s) || /\S+\.(com|org|net|ca|vn)\b/i.test(s)) return "bdEmail";
  if (/([0-9][ .()+-]*){7,}/.test(s)) return "bdSo";
  if (/(https?:|www\.)/i.test(s)) return "bdEmail";
  const tu = " " + boDau(s).replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ") + " ";
  const lien = boDau(s).replace(/[^a-z0-9]/g, "");
  for (const t of TU_CAM) {
    if (tu.includes(" " + t + " ")) return "bdTho";
    if (t.length >= 4 && lien.includes(t.replace(/ /g, ""))) return "bdTho";
  }
  return null;
}
export function maNgauNhien(n = 20) {
  const k = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const so = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(so, (x) => k[x % k.length]).join("");
}

/* ================= Kỳ bảng xếp hạng (giờ UTC, tuần ISO bắt đầu thứ Hai) ================= */
export function kyThang(d = new Date()) { return d.toISOString().slice(0, 7); }
export function kyTuan(d = new Date()) {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const thu = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - thu);
  const dauNam = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const tuan = Math.ceil(((t - dauNam) / 86400000 + 1) / 7);
  return t.getUTCFullYear() + "-W" + String(tuan).padStart(2, "0");
}

/* ================= Đọc tài khoản, hồ sơ ================= */
// Không còn họ tên, email (03-12-2026): tài liệu tài khoản chỉ có những ô dưới đây.
export const TAI_KHOAN_DU = ["ngayTao", "nuoc", "vaiTro", "nhomTuoi", "dongYLuc", "phienBanDieuKhoan"];
export async function docTaiKhoan(uid) {
  const s = await getDoc(doc(db, "users", uid));
  return s.exists() ? s.data() : null;
}
export async function docHoSo(uid) {
  const s = await getDoc(doc(db, "users", uid, "hoSo", "chinh"));
  return s.exists() ? s.data() : null;
}
// Tên gọi (không bắt buộc): tài liệu riêng, chỉ chủ tài khoản đọc/ghi được (rules: /users/{uid}/rieng/caNhan)
export async function docTenGoi(uid) {
  try { const s = await getDoc(doc(db, "users", uid, "rieng", "caNhan")); return s.exists() ? (s.data().tenGoi || "") : ""; }
  catch (e) { return ""; }
}
export async function luuTenGoi(uid, tenGoi) {
  const t = String(tenGoi || "").normalize("NFC").trim().slice(0, 40);
  if (t) await setDoc(doc(db, "users", uid, "rieng", "caNhan"), { tenGoi: t });
  else await deleteDoc(doc(db, "users", uid, "rieng", "caNhan"));
}
export function taiKhoanDu(tk) { return !!tk && TAI_KHOAN_DU.every((k) => tk[k] != null) && tk.phienBanDieuKhoan === PHIEN_BAN_DIEU_KHOAN; }
export function luuTam(uid, hs) {
  try { sessionStorage.setItem(KHOA_TAM, JSON.stringify(hs ? tomTatHoSo(uid, hs) : { uid, chuaXong: true })); } catch (e) {}
}
// Tóm tắt hồ sơ cho các trang. canChaMe (03-12-2026): true khi người học cần cha mẹ đồng ý theo nơi ở
// (dưới 13; dưới 14 ở Canada; dưới 16 ở EU/EEA/Anh) – Luyện nói dùng cờ này để tắt micro.
function tomTatHoSo(uid, hs) {
  return { uid, bietDanh: hs.bietDanh, conVat: hs.conVat, nhomTuoi: hs.nhomTuoi || null, canChaMe: canChaMeDongY(hs), dongYMicro: hs.dongYMicro === true };
}
export function xoaTam() { try { sessionStorage.removeItem(KHOA_TAM); } catch (e) {} }
function docTam(uid) {
  try { const v = JSON.parse(sessionStorage.getItem(KHOA_TAM) || "null"); return v && v.uid === uid ? v : null; } catch (e) { return null; }
}

/* Trạng thái đăng nhập cho các trang: goi(trangThai) mỗi khi đổi.
   trangThai = { user, tomTat: {bietDanh, conVat, nhomTuoi} | {chuaXong:true} | null }
   nhomTuoi (từ 29-11-2026) để Luyện nói tắt micro cho hồ sơ dưới 13 tuổi.
   canChaMe (từ 03-12-2026): người học cần cha mẹ đồng ý theo nơi ở → Luyện nói nên tắt micro khi canChaMe !== false.
   dongYMicro (từ 04-12-2026): cha mẹ đã bật "Cho dùng micro ở Luyện nói" → Luyện nói mở micro dù canChaMe. */
const nghe = [];
let trangThai = { daBiet: false, user: null, tomTat: null };
export function theoDoi(fn) { nghe.push(fn); if (trangThai.daBiet) fn(trangThai); }
function bao() {
  nghe.forEach((fn) => { try { fn(trangThai); } catch (e) { console.error(e); } });
  // Cho các mã thường (không phải module), ví dụ trang chủ cần biết đã đăng nhập chưa trước khi mở góc học
  window.CVCEC_TK = { trangThai };
  try { document.dispatchEvent(new CustomEvent("cvcec-tk", { detail: trangThai })); } catch (e) {}
}
// N1 (bình duyệt 01-12-2026): Firebase tải được nhưng chậm báo trạng thái → sau khoảng 6 giây coi như khách.
// Khi onAuthStateChanged báo muộn, trạng thái thật ghi đè và các trang vẽ lại.
setTimeout(() => {
  if (trangThai.daBiet) return;
  trangThai = { daBiet: true, user: null, tomTat: null, hetHan: true };
  bao();
}, 6000);
onAuthStateChanged(auth, async (user) => {
  if (!user) { xoaTam(); trangThai = { daBiet: true, user: null, tomTat: null }; bao(); return; }
  let tomTat = docTam(user.uid);
  if (tomTat && !tomTat.chuaXong && (!("canChaMe" in tomTat) || !("dongYMicro" in tomTat))) tomTat = null; // bản lưu tạm cũ chưa có cờ cha mẹ đồng ý / micro
  if (!tomTat) {
    try {
      const [tk, hs] = await Promise.all([docTaiKhoan(user.uid), docHoSo(user.uid)]);
      tomTat = taiKhoanDu(tk) && hs ? tomTatHoSo(user.uid, hs) : { uid: user.uid, chuaXong: true };
      if (!tomTat.chuaXong) luuTam(user.uid, hs);
    } catch (e) { tomTat = { uid: user.uid, chuaXong: true }; }
  }
  trangThai = { daBiet: true, user, tomTat };
  bao();
});
export async function dangXuat(veTrang = "/") {
  xoaTam();
  await signOut(auth);
  if (veTrang) location.href = veTrang;
}

/* ================= Bảng xếp hạng: bật, tắt, cập nhật dòng ================= */
// Bình duyệt 01-12-2026: dòng xếp hạng KHÔNG còn nhóm tuổi; hồ sơ dưới 13 tuổi không lên bảng xếp hạng.
// 03-12-2026: hồ sơ cần cha mẹ đồng ý theo nơi ở (canChaMeDongY) cũng không lên bảng xếp hạng.
function dongBxh(hs, soBaiXong, tongSao) {
  return { bietDanh: hs.bietDanh, conVat: hs.conVat, nuoc: hs.nuoc, soBaiXong, tongSao, capNhat: serverTimestamp() };
}
export function duocXepHang(hs) { return !!hs && !canChaMeDongY(hs); }
// Ghi (vào batch b) 3 dòng của kỳ hiện tại, số liệu lấy đúng từ bản tổng hợp riêng.
export async function ghiDongBxh(b, uid, hsMoi) {
  const goc = `users/${uid}/hoSo/chinh`;
  const thang = kyThang(), tuan = kyTuan();
  const [th, thg, dongTuan] = await Promise.all([
    getDoc(doc(db, `${goc}/tongHop/tatCa`)),
    getDoc(doc(db, `${goc}/thang/${thang}`)),
    getDoc(doc(db, `bangXepHang/tuan-${tuan}/hoSo/${hsMoi.maCongKhai}`))
  ]);
  const a = th.exists() ? th.data() : { soBaiXong: 0, tongSao: 0 };
  const m = thg.exists() ? thg.data() : { soBaiXong: 0, tongSao: 0 };
  const w = dongTuan.exists() ? dongTuan.data() : { soBaiXong: 0, tongSao: 0 };
  b.set(doc(db, `bangXepHang/tat-ca/hoSo/${hsMoi.maCongKhai}`), dongBxh(hsMoi, a.soBaiXong, a.tongSao));
  b.set(doc(db, `bangXepHang/thang-${thang}/hoSo/${hsMoi.maCongKhai}`), dongBxh(hsMoi, m.soBaiXong, m.tongSao));
  b.set(doc(db, `bangXepHang/tuan-${tuan}/hoSo/${hsMoi.maCongKhai}`), dongBxh(hsMoi, w.soBaiXong, w.tongSao));
}
// Mọi kỳ (tháng, tuần) từ ngày tạo hồ sơ tới nay – để xoá sạch khi tắt xếp hạng hoặc xoá tài khoản
function moiKy(tuNgay) {
  const ky = ["tat-ca"];
  const dau = tuNgay instanceof Date ? tuNgay : new Date(Date.now() - 400 * 86400000);
  const nay = new Date();
  for (let d = new Date(Date.UTC(dau.getUTCFullYear(), dau.getUTCMonth(), 1)); d <= nay; d.setUTCMonth(d.getUTCMonth() + 1)) ky.push("thang-" + kyThang(d));
  const tuan = new Set();
  for (let d = new Date(dau.getTime() - 7 * 86400000); d <= new Date(nay.getTime() + 7 * 86400000); d = new Date(d.getTime() + 86400000)) tuan.add("tuan-" + kyTuan(d));
  return ky.concat([...tuan]);
}
export function xoaDongBxh(b, hs) {
  const ngay = hs.ngayTao && hs.ngayTao.toDate ? hs.ngayTao.toDate() : null;
  moiKy(ngay).forEach((ky) => b.delete(doc(db, `bangXepHang/${ky}/hoSo/${hs.maCongKhai}`)));
}

/* ================= Lưu hồ sơ (tạo / sửa), kèm cập nhật bảng xếp hạng ================= */
// duLieu có thể kèm tenGoi: tên gọi được lưu riêng (luuTenGoi), không nằm trong hồ sơ.
export async function luuHoSo(uid, duLieu, hsCu) {
  const { tenGoi, ...conLai } = duLieu;
  const hs = { ...conLai, capNhat: serverTimestamp() };
  if (canHoiTuoi(hs)) hs.duoiNguong = hs.duoiNguong === false ? false : true;   // chưa trả lời: coi như dưới ngưỡng
  else delete hs.duoiNguong;
  const canChaMe = canChaMeDongY(hs);
  if (canChaMe) hs.choXepHang = false;   // cần cha mẹ đồng ý: luôn tắt xếp hạng
  // 04-12-2026: cha mẹ cho dùng micro ở Luyện nói (rules bản 5: trường bool, không bắt buộc). Chỉ ghi khi bật và hồ sơ
  // cần cha mẹ đồng ý; tắt hoặc không cần thì bỏ trường. Dữ liệu không kèm trường này thì giữ lựa chọn cũ.
  const micro = ("dongYMicro" in hs) ? hs.dongYMicro : (hsCu ? hsCu.dongYMicro : false);
  if (canChaMe && micro === true) hs.dongYMicro = true; else delete hs.dongYMicro;
  if (!hsCu) {
    hs.ngayTao = serverTimestamp();
    hs.maCongKhai = maNgauNhien(20);
    hs.dongYGiamHoLuc = canChaMe ? serverTimestamp() : null;
  } else {
    hs.ngayTao = hsCu.ngayTao;
    hs.maCongKhai = hsCu.maCongKhai;
    hs.dongYGiamHoLuc = canChaMe ? (hsCu.dongYGiamHoLuc || serverTimestamp()) : null;
  }
  // Ghi từng phần, tối đa 400 thao tác một lượt (giới hạn của Firestore là 500)
  const ds = [];
  let b = writeBatch(db), dem = 0;
  const them = (fn) => { fn(b); dem++; if (dem >= 400) { ds.push(b); b = writeBatch(db); dem = 0; } };
  them((x) => x.set(doc(db, "users", uid, "hoSo", "chinh"), hs));
  if (hs.choXepHang && !hsCu) {
    // Hồ sơ mới: rules xác nhận chủ dòng xếp hạng bằng hồ sơ đã có, nên ghi hồ sơ trước, dòng xếp hạng sau
    await b.commit();
    b = writeBatch(db); dem = 0;
    await ghiDongBxh(b, uid, hs); dem += 3;
  } else if (hs.choXepHang) {
    await ghiDongBxh(b, uid, hs); dem += 3;
  } else if (hsCu && hsCu.choXepHang) {
    xoaDongBxh({ delete: (r) => them((x) => x.delete(r)) }, hsCu);
  }
  ds.push(b);
  for (const lo of ds) await lo.commit();
  if (tenGoi !== undefined) { try { await luuTenGoi(uid, tenGoi); } catch (e) { console.warn(e); } }
  const hsSau = { ...hs };
  luuTam(uid, hsSau);
  return hsSau;
}

/* ================= Đồng ý cho nghiên cứu (không bắt buộc) ================= */
// users/{uid}/hoSo/chinh/dongY/nghienCuu = { dongY, luc (máy chủ ghi), phienBan }. Xem docs/de-xuat-du-lieu-nghien-cuu.md
export async function docDongYNghienCuu(uid) {
  try {
    const s = await getDoc(doc(db, "users", uid, "hoSo", "chinh", "dongY", "nghienCuu"));
    return s.exists() ? s.data() : null;
  } catch (e) { return null; }
}
export async function luuDongYNghienCuu(uid, dongY) {
  await setDoc(doc(db, "users", uid, "hoSo", "chinh", "dongY", "nghienCuu"), { dongY: !!dongY, luc: serverTimestamp(), phienBan: PHIEN_BAN_DIEU_KHOAN });
}

/* ================= Tải dữ liệu của tôi ================= */
function sangJson(v) {
  if (v && typeof v.toDate === "function") return v.toDate().toISOString();
  if (Array.isArray(v)) return v.map(sangJson);
  if (v && typeof v === "object") { const o = {}; for (const k of Object.keys(v)) o[k] = sangJson(v[k]); return o; }
  return v;
}
// user (không bắt buộc): để kèm email đăng nhập (nằm ở Firebase Authentication, không ở Firestore).
export async function layDuLieu(uid, user) {
  const goc = `users/${uid}/hoSo/chinh`;
  const kq = { taiXuong: new Date().toISOString(), nguon: "Trường Tiếng Việt Của Em – vietclass.cvcec.org", taiKhoan: await docTaiKhoan(uid), hoSo: await docHoSo(uid) };
  if (user) kq.dangNhap = { email: user.email || null, cachDangNhap: (user.providerData || []).map((p) => p.providerId), taoLuc: user.metadata && user.metadata.creationTime || null, dangNhapGanNhat: user.metadata && user.metadata.lastSignInTime || null };
  kq.tenGoi = await docTenGoi(uid);
  for (const ten of ["tongHop", "thang", "bai", "lichSu", "dongY", "chiTiet"]) {
    let s;
    // chiTiet (kết quả từng câu, từ 2026-12-07): rules cũ chưa cho đọc thì bỏ qua
    try { s = await getDocs(collection(db, `${goc}/${ten}`)); } catch (e) { if (ten === "chiTiet") continue; throw e; }
    kq[ten] = s.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  if (kq.hoSo && kq.hoSo.choXepHang) {
    const s = await getDoc(doc(db, `bangXepHang/tat-ca/hoSo/${kq.hoSo.maCongKhai}`));
    kq.bangXepHang = s.exists() ? s.data() : null;
  }
  // Dữ liệu cổng lưu trên máy này (khoá "cvcec-…", "luyen-noi-…", "ttv-…" của cổng và bộ mẫu): chỉ để bạn xem, không gửi đi đâu
  kq.trenMayNay = {};
  const TIEN_TO = ["cvcec-", "luyen-noi-", "ttv-"];
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && TIEN_TO.some((t) => k.startsWith(t))) kq.trenMayNay[k] = localStorage.getItem(k); } } catch (e) {}
  return sangJson(kq);
}
export function taiTep(ten, noiDung) {
  const blob = new Blob([JSON.stringify(noiDung, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = ten;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* ================= Xoá hồ sơ học viên / xoá tài khoản ================= */
async function xoaTheoLo(dsRef) {
  for (let i = 0; i < dsRef.length; i += 400) {
    const b = writeBatch(db);
    dsRef.slice(i, i + 400).forEach((r) => b.delete(r));
    await b.commit();
  }
}
// Xoá hồ sơ học viên và mọi dữ liệu học tập của hồ sơ (kể cả các dòng bảng xếp hạng)
export async function xoaHoSo(uid) {
  const goc = `users/${uid}/hoSo/chinh`;
  const hs = await docHoSo(uid);
  const ds = [];
  if (hs && hs.maCongKhai) xoaDongBxh({ delete: (r) => ds.push(r) }, hs);
  for (const ten of ["lichSu", "chiTiet", "bai", "thang", "tongHop", "dongY"]) {
    let s;
    try { s = await getDocs(collection(db, `${goc}/${ten}`)); } catch (e) { if (ten === "chiTiet") continue; throw e; }
    s.docs.forEach((d) => ds.push(d.ref));
  }
  await xoaTheoLo(ds);                                  // bảng xếp hạng phải xoá khi hồ sơ còn
  await xoaTheoLo([doc(db, goc), doc(db, "users", uid, "rieng", "caNhan")]);
  xoaTam();
}
// Xoá toàn bộ: hồ sơ, tiến độ, bảng xếp hạng, tài khoản trên Firestore, rồi tài khoản đăng nhập
export async function xoaTaiKhoan(user) {
  await xoaHoSo(user.uid);
  await xoaTheoLo([doc(db, "users", user.uid)]);
  xoaTam();
  await user.delete(); // cần đăng nhập gần đây; trang Hồ sơ lo phần đăng nhập lại
}

/* ================= Nút tài khoản trên thanh trên ================= */
const CHU_TK = {
  vi: { tkDangNhap: "Đăng nhập", tkGocHocTap: "Góc học tập của em", tkHoSo: "Hồ sơ", tkDangXuat: "Đăng xuất", tkHoanTat: "Hoàn tất đăng ký", tkMenu: "Tài khoản của {ten}", tkChao: "Chào {ten}!", tkCvcec: "Về trang chủ CVCEC", tkTabMoi: "(mở tab mới)" },
  en: { tkDangNhap: "Sign in", tkGocHocTap: "My learning corner", tkHoSo: "Profile", tkDangXuat: "Sign out", tkHoanTat: "Finish signing up", tkMenu: "{ten}'s account", tkChao: "Hello, {ten}!", tkCvcec: "CVCEC home", tkTabMoi: "(opens in a new tab)" }
};
function chuTk(k, ten) { return CHU_TK[nn()][k].replace("{ten}", ten || ""); }
function veNutTaiKhoan(tt) {
  const cho = document.querySelectorAll("[data-cong-tk]");
  cho.forEach((o) => {
    o.textContent = "";
    if (!tt.user) {
      const a = document.createElement("a");
      a.className = "tk-nut";
      a.href = "/dang-nhap/?ve=" + encodeURIComponent(location.pathname + location.hash);
      a.textContent = chuTk("tkDangNhap");
      o.appendChild(a);
      return;
    }
    if (!tt.tomTat || tt.tomTat.chuaXong) {
      const a = document.createElement("a");
      a.className = "tk-nut";
      a.href = "/dang-nhap/";
      a.textContent = chuTk("tkHoanTat");
      o.appendChild(a);
      return;
    }
    const cv = conVat(tt.tomTat.conVat);
    const nut = document.createElement("button");
    nut.type = "button";
    nut.className = "tk-nut";
    nut.setAttribute("aria-expanded", "false");
    nut.setAttribute("aria-haspopup", "true");
    nut.setAttribute("aria-label", chuTk("tkMenu", tt.tomTat.bietDanh));
    nut.innerHTML = '<span class="tk-con-vat" aria-hidden="true"></span><span class="tk-ten"></span>';
    nut.querySelector(".tk-con-vat").textContent = cv.e;
    nut.querySelector(".tk-ten").textContent = tt.tomTat.bietDanh;
    const menu = document.createElement("ul");
    menu.className = "tk-menu";
    menu.hidden = true;
    const dau = document.createElement("li");
    dau.className = "tk-menu-dau";
    dau.textContent = chuTk("tkChao", tt.tomTat.bietDanh);
    menu.appendChild(dau);
    [["/goc-hoc-tap/", "📚", "tkGocHocTap"], ["/ho-so/", "🪪", "tkHoSo"]].forEach(([href, icon, k]) => {
      const li = document.createElement("li"), a = document.createElement("a");
      a.href = href;
      a.innerHTML = '<span aria-hidden="true"></span>';
      a.firstChild.textContent = icon;
      a.appendChild(document.createTextNode(chuTk(k)));
      li.appendChild(a); menu.appendChild(li);
    });
    // Đợt 5 (CVCEC 04-12-2026): "Về trang chủ CVCEC" – link ra ngoài, mở tab mới
    const liCv = document.createElement("li"), cv2 = document.createElement("a");
    cv2.href = "https://cvcec.org"; cv2.target = "_blank"; cv2.rel = "noopener"; cv2.className = "tk-cvcec";
    cv2.innerHTML = '<span aria-hidden="true">🏠</span>';
    cv2.appendChild(document.createTextNode(chuTk("tkCvcec")));
    const anTab = document.createElement("span"); anTab.className = "bdpt-an"; anTab.textContent = " " + chuTk("tkTabMoi");
    cv2.appendChild(anTab);
    liCv.appendChild(cv2); menu.appendChild(liCv);
    const li = document.createElement("li"), ra = document.createElement("button");
    ra.type = "button";
    ra.innerHTML = '<span aria-hidden="true">🚪</span>';
    ra.appendChild(document.createTextNode(chuTk("tkDangXuat")));
    ra.addEventListener("click", () => dangXuat("/"));
    li.appendChild(ra); menu.appendChild(li);
    const dong = () => { menu.hidden = true; nut.setAttribute("aria-expanded", "false"); };
    nut.addEventListener("click", (e) => {
      e.stopPropagation();
      const mo = menu.hidden;
      menu.hidden = !mo;
      nut.setAttribute("aria-expanded", String(mo));
      if (mo) { const a = menu.querySelector("a"); if (a) a.focus(); }
    });
    document.addEventListener("click", (e) => { if (!o.contains(e.target)) dong(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { dong(); nut.focus(); } });
    o.appendChild(nut);
    o.appendChild(menu);
  });
}
let ttCuoi = null;
theoDoi((tt) => { ttCuoi = tt; veNutTaiKhoan(tt); });
if (window.CONG) window.CONG.khiDoiChu(() => { if (ttCuoi) veNutTaiKhoan(ttCuoi); });
