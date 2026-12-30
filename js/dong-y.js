/*!
 * Đồng ý của cha mẹ theo nơi ở (module ES thuần, không dùng Firebase) – cổng vietclass.cvcec.org.
 * Quy tắc (03-12-2026, xem bao-mat/ và docs/firestore.rules – hai nơi phải khớp nhau):
 *  - Mọi nơi: người học dưới 13 tuổi cần cha mẹ / người giám hộ đăng ký và đồng ý.
 *  - Canada: dưới 14 tuổi (theo Luật 25 của Quebec; không hỏi tỉnh để khỏi thu thêm dữ liệu).
 *  - Nước EU, EEA, Vương quốc Anh (và các vùng lãnh thổ đi kèm): dưới 16 tuổi (GDPR Điều 8, UK GDPR).
 * Không thu ngày sinh: với nhóm 13–17, khi nơi ở có ngưỡng 14 hoặc 16, hỏi thêm một câu có/không
 * ("Người học dưới 14/16 tuổi?") và lưu câu trả lời trong ô duoiNguong (true/false) của hồ sơ.
 * Chưa trả lời thì coi như CẦN cha mẹ đồng ý (an toàn cho trẻ).
 */

// EU 27 + EEA (IS, LI, NO) + Vương quốc Anh (GB) + vùng thuộc EU có mã nước riêng (AX, GF, GP, MQ, RE, YT, MF)
// + vùng lệ thuộc Anh có luật tương tự UK GDPR (GI, IM, JE, GG). Danh sách này phải khớp với nuoc16() trong firestore.rules.
export const NUOC_16 = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT",
  "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  "IS", "LI", "NO", "GB",
  "AX", "GF", "GP", "MQ", "RE", "YT", "MF",
  "GI", "IM", "JE", "GG"
];
export const DUOI_13 = ["duoi-6", "6-9", "10-12"];

// Tuổi từ đó người học tự đồng ý được, theo nước tham dự của hồ sơ
export function nguongDongY(nuoc) {
  if (nuoc === "CA") return 14;
  if (NUOC_16.includes(nuoc)) return 16;
  return 13;
}

// Hồ sơ nhóm 13–17 ở nơi có ngưỡng 14/16: cần hỏi thêm câu "dưới 14/16 tuổi?"
export function canHoiTuoi(hs) {
  return !!hs && hs.nhomTuoi === "13-17" && nguongDongY(hs.nuoc) > 13;
}

// Người học có cần cha mẹ / người giám hộ đồng ý không (dùng chung cho hồ sơ, bảng xếp hạng và micro ở Luyện nói)
export function canChaMeDongY(hs) {
  if (!hs || !hs.nhomTuoi) return true;                 // chưa rõ: an toàn cho trẻ
  if (DUOI_13.includes(hs.nhomTuoi)) return true;
  if (canHoiTuoi(hs)) return hs.duoiNguong !== false;   // chỉ "không" rõ ràng mới được tự đồng ý
  return false;
}

// Người đăng ký tài khoản (bước "Thông tin tài khoản"): 13–17 tuổi ở nơi có ngưỡng 14/16 thì hỏi thêm;
// trả lời "dưới ngưỡng" thì nhờ cha mẹ đăng ký (không lưu câu trả lời).
export function canHoiTuoiNguoiDangKy(nhomTuoi, nuoc) {
  return nhomTuoi === "13-17" && nguongDongY(nuoc) > 13;
}

// Bước hỏi tuổi TRƯỚC khi tạo tài khoản đăng nhập (30-12-2026). Trả về:
//  "chua" (chưa trả lời đủ) · "duoi-13" · "duoi-nguong" (nhờ cha mẹ đăng ký) · "duoc" (được tạo tài khoản).
export function buocTuoiDangKy(nhomTuoi, nuoc, duoiNguong) {
  if (nhomTuoi === "duoi-13") return "duoi-13";
  if (nhomTuoi === "18+") return "duoc";
  if (nhomTuoi !== "13-17" || !nuoc) return "chua";
  if (!canHoiTuoiNguoiDangKy(nhomTuoi, nuoc)) return "duoc";
  if (duoiNguong === "co") return "duoi-nguong";
  return duoiNguong === "khong" ? "duoc" : "chua";
}
