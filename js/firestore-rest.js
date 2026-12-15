/*!
 * Đọc Firestore qua REST, CHỈ lấy các trường cần (field mask) – dùng cho Bảng theo dõi CVCEC (quan-tri/).
 * Vì sao: SDK web luôn tải nguyên tài liệu. REST cho phép "select" (runQuery) và "mask" (batchGet) để máy
 * quản trị viên không nhận các ô không cần cho bảng (nguyên tắc 4 của PIPEDA: hạn chế thu thập / sử dụng).
 * Module ES thuần, không phụ thuộc Firebase SDK: thử được bằng Node (tests/firestore-rest.test.js).
 * Quyền đọc vẫn do Security Rules quyết định (gửi kèm ID token của người đăng nhập).
 */

export const DU_AN = "truong-tieng-viet-cvcec";
export const GOC = `https://firestore.googleapis.com/v1/projects/${DU_AN}/databases/(default)/documents`;
export const TEN_GOC = `projects/${DU_AN}/databases/(default)/documents`;

// Trường được phép tải cho từng loại tài liệu. KHÔNG có hoTen, email, tenGoi.
export const TRUONG_TAI_KHOAN = ["ngayTao", "vaiTro", "nuoc"];
export const TRUONG_HO_SO = ["nuoc", "bietDanh", "nhomTuoi", "doiTuong"];
export const TRUONG_TONG_HOP = ["soBaiXong", "tongSao", "tongGiay", "soHoatDong", "ngayHocCuoi", "theoChuongTrinh"];

// Giá trị REST của Firestore → giá trị JS
export function giaTri(v) {
  if (!v || typeof v !== "object") return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return Number(v.doubleValue);
  if ("booleanValue" in v) return !!v.booleanValue;
  if ("timestampValue" in v) return new Date(v.timestampValue);
  if ("nullValue" in v) return null;
  if ("mapValue" in v) return truong(v.mapValue.fields);
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(giaTri);
  if ("referenceValue" in v) return v.referenceValue;
  return null;
}
export function truong(fields) {
  const o = {};
  Object.entries(fields || {}).forEach(([k, v]) => { o[k] = giaTri(v); });
  return o;
}
// "projects/…/documents/users/abc" → "abc"; "…/users/abc/hoSo/chinh" → "abc"
export function uidTuTen(ten) {
  const m = /\/documents\/users\/([^/]+)/.exec(ten || "");
  return m ? m[1] : null;
}

export function thanTruyVanUsers() {
  return { structuredQuery: { from: [{ collectionId: "users" }], select: { fields: TRUONG_TAI_KHOAN.map((f) => ({ fieldPath: f })) } } };
}
export function thanBatchGet(duongDan, truongCan) {
  return { documents: duongDan.map((p) => `${TEN_GOC}/${p}`), mask: { fieldPaths: truongCan } };
}

async function goi(fetchFn, url, token, than) {
  const r = await fetchFn(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
    body: JSON.stringify(than)
  });
  if (!r.ok) {
    let ma = "http-" + r.status;
    try { const j = await r.json(); if (j && j.error && j.error.status) ma = j.error.status.toLowerCase().replace(/_/g, "-"); } catch (e) {}
    const loi = new Error(ma); loi.code = ma; throw loi;
  }
  return r.json();
}

// Danh sách tài khoản: [{ uid, ngayTao, vaiTro, nuoc }]
export async function docTaiKhoanRutGon(token, fetchFn = fetch) {
  const kq = await goi(fetchFn, `${GOC}:runQuery`, token, thanTruyVanUsers());
  return (kq || []).filter((x) => x.document).map((x) => ({ uid: uidTuTen(x.document.name), ...truong(x.document.fields) }));
}

// Đọc nhiều tài liệu, chỉ các trường trong truongCan. Trả về Map đường dẫn → dữ liệu (thiếu thì không có trong Map).
export async function docNhieu(token, duongDan, truongCan, fetchFn = fetch, moiLan = 100) {
  const m = new Map();
  for (let i = 0; i < duongDan.length; i += moiLan) {
    const lo = duongDan.slice(i, i + moiLan);
    const kq = await goi(fetchFn, `${GOC}:batchGet`, token, thanBatchGet(lo, truongCan));
    (kq || []).forEach((x) => { if (x.found) m.set(x.found.name.slice(TEN_GOC.length + 1), truong(x.found.fields)); });
  }
  return m;
}

/* ---------- Phiếu khảo sát phụ huynh (rules bản 7, 16-12-2026) ----------
 * Bảng theo dõi chỉ tải các câu chọn (mã). Câu tự do (c14, c15) KHÔNG tải về máy quản trị viên:
 * chỉ đếm số phiếu có ghi bằng truy vấn đếm (runAggregationQuery) trên máy chủ. */
export const TRUONG_KHAO_SAT = ["c1", "c2", "c3", "c4", "c5", "c6hieu", "c6noi", "c6doc", "c6viet", "c7", "c8", "c9", "c10", "c11", "c12", "c13"];
export function thanTruyVanKhaoSat() {
  return { structuredQuery: { from: [{ collectionId: "traLoi" }], select: { fields: TRUONG_KHAO_SAT.map((f) => ({ fieldPath: f })) } } };
}
export function thanDemCoTruong(ten) {
  return {
    structuredAggregationQuery: {
      structuredQuery: { from: [{ collectionId: "traLoi" }], where: { unaryFilter: { op: "IS_NOT_NULL", field: { fieldPath: ten } } } },
      aggregations: [{ alias: "n", count: {} }]
    }
  };
}
const goiPhieu = (maPhieu) => `${GOC}/khaoSat/${encodeURIComponent(maPhieu)}`;
// Mọi câu trả lời của một phiếu, chỉ các trường mã: [{ c1, c2, … }]
export async function docKhaoSat(token, maPhieu, fetchFn = fetch) {
  const kq = await goi(fetchFn, `${goiPhieu(maPhieu)}:runQuery`, token, thanTruyVanKhaoSat());
  return (kq || []).filter((x) => x.document).map((x) => truong(x.document.fields));
}
// Số phiếu có trường `ten` (ví dụ đã ghi câu tự do) – chỉ nhận về một con số
export async function demCoTruong(token, maPhieu, ten, fetchFn = fetch) {
  const kq = await goi(fetchFn, `${goiPhieu(maPhieu)}:runAggregationQuery`, token, thanDemCoTruong(ten));
  const dong = (kq || []).find((x) => x.result);
  return dong ? Number(giaTri(dong.result.aggregateFields.n) || 0) : 0;
}
