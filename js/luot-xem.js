/*!
 * Bộ đếm lượt xem ẩn danh (CVCEC duyệt 22-12-2026; Chính sách bảo mật bản 2026-12-22).
 * Mỗi lần mở một trang của cổng hoặc một góc học trong khung, cộng 1 vào luotXem/{YYYY-MM-DD} (ngày UTC),
 * trường = mã góc trong TTV_DANH_SACH (vd. "baihoc", "venhaem") hoặc "cong" cho trang của cổng.
 * - Chỉ gửi một con số: không IP (CVCEC không lưu), không uid, không user agent, không mã thiết bị, không cookie.
 *   Gửi qua REST, KHÔNG kèm token đăng nhập, nên Firestore không biết ai đang xem.
 * - Mỗi phiên trình duyệt tính tối đa 1 lượt cho mỗi góc mỗi ngày (sessionStorage, khoá MỚI "cvcec-luot-xem").
 * - Ghi sau khi trang tải xong; lỗi thì bỏ qua im lặng.
 * - Chỉ quản trị viên (admins/{uid}) đọc được luotXem (docs/firestore.rules, bản 7).
 * Module ES thuần, thử được bằng Node (tests/luot-xem.test.js). Nạp bằng import() từ chung/cong.js.
 */
import { GOC, TEN_GOC } from "./firestore-rest.js?v=1";

export const KHOA_PHIEN = "cvcec-luot-xem"; // sessionStorage, khoá mới (không đụng khoá cũ)
export const BO_SUU_TAP = "luotXem";
export const MA_CONG = "cong";
const MAU_MA = /^[a-z0-9-]{1,30}$/;

export function maHopLe(ma) { return typeof ma === "string" && MAU_MA.test(ma); }

// Ngày theo UTC: "YYYY-MM-DD"
export function ngayUTC(d = new Date()) { return d.toISOString().slice(0, 10); }

// Tên trường cho fieldPath của REST: tên không phải định danh đơn giản thì bọc bằng dấu `
export function duongTruong(ma) { return /^[A-Za-z_][A-Za-z0-9_]*$/.test(ma) ? ma : "`" + ma + "`"; }

// Thân yêu cầu documents:commit – chỉ một phép cộng 1 (increment), không có dữ liệu nào khác.
export function thanGhi(ngay, ma) {
  return {
    writes: [{
      transform: {
        document: `${TEN_GOC}/${BO_SUU_TAP}/${ngay}`,
        fieldTransforms: [{ fieldPath: duongTruong(ma), increment: { integerValue: "1" } }]
      }
    }]
  };
}

// Đã tính góc này hôm nay trong phiên chưa? Nếu chưa thì đánh dấu và trả về true (cần đếm).
// kho: đối tượng giống sessionStorage (getItem/setItem). Không dùng được kho thì không đếm (tránh đếm lặp).
export function canDem(ma, kho, ngay = ngayUTC()) {
  if (!maHopLe(ma) || !kho) return false;
  try {
    let v = null;
    try { v = JSON.parse(kho.getItem(KHOA_PHIEN) || "null"); } catch (e) { v = null; }
    const ds = v && v.n === ngay && Array.isArray(v.g) ? v.g.filter(maHopLe) : [];
    if (ds.includes(ma)) return false;
    ds.push(ma);
    kho.setItem(KHOA_PHIEN, JSON.stringify({ n: ngay, g: ds }));
    return true;
  } catch (e) { return false; }
}

// Gửi một lượt (không chờ, không báo lỗi).
export async function gui(ma, fetchFn = (typeof fetch === "function" ? fetch : null), ngay = ngayUTC()) {
  if (!fetchFn || !maHopLe(ma)) return false;
  try {
    const r = await fetchFn(`${GOC}:commit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(thanGhi(ngay, ma)),
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store"
    });
    return !!(r && r.ok);
  } catch (e) { return false; }
}

function khoPhien() { try { return window.sessionStorage; } catch (e) { return null; } }

// Đếm một lượt xem cho mã góc (hoặc "cong"), sau khi trang tải xong.
export function demLuotXem(ma) {
  if (typeof window === "undefined" || !maHopLe(ma)) return;
  const chay = () => {
    const ngay = ngayUTC();
    if (!canDem(ma, khoPhien(), ngay)) return;
    gui(ma, window.fetch && window.fetch.bind(window), ngay);
  };
  const sau = () => setTimeout(() => {
    if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(chay, { timeout: 3000 });
    else chay();
  }, 1000);
  if (document.readyState === "complete") sau();
  else window.addEventListener("load", sau, { once: true });
}

// Bảng quản trị: gộp các tài liệu luotXem/{ngay} → { ngay: [{ngay, tong}], goc: Map(ma → {n7, n30}) }
// dsNgay: [{ ngay: "YYYY-MM-DD", dem: { ma: số } }]; homNay: "YYYY-MM-DD" (UTC); soNgay: số cột.
export function tongHopLuotXem(dsNgay, homNay = ngayUTC(), soNgay = 30) {
  const ngayCot = [];
  const goc = new Date(homNay + "T00:00:00Z");
  for (let i = soNgay - 1; i >= 0; i--) ngayCot.push(ngayUTC(new Date(goc.getTime() - i * 86400000)));
  const n7 = ngayCot.slice(-7)[0];
  const theoNgay = new Map(ngayCot.map((n) => [n, 0]));
  const theoGoc = new Map();
  (dsNgay || []).forEach(({ ngay, dem }) => {
    if (!theoNgay.has(ngay)) return;
    Object.entries(dem || {}).forEach(([ma, v]) => {
      const so = Number(v) || 0;
      if (!maHopLe(ma) || so <= 0) return;
      theoNgay.set(ngay, theoNgay.get(ngay) + so);
      const g = theoGoc.get(ma) || { n7: 0, n30: 0 };
      g.n30 += so; if (ngay >= n7) g.n7 += so;
      theoGoc.set(ma, g);
    });
  });
  return { ngay: ngayCot.map((n) => ({ ngay: n, tong: theoNgay.get(n) })), goc: theoGoc };
}
