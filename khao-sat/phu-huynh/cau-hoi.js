/*!
 * Phiếu khảo sát phụ huynh 2026 – nội dung và MÃ lựa chọn (dùng chung cho /khao-sat/phu-huynh/ và /quan-tri/).
 * Chữ lấy đúng từ bản nháp CVCEC duyệt (Claude Docs "Nghiên cứu về học sinh gốc Việt – bản nháp Chính sách và
 * phiếu khảo sát", 15-12-2026). Lời tiếng Anh của các lựa chọn là bản dịch của chữ tiếng Việt trong bản nháp.
 *
 * Firestore lưu MÃ, không lưu chữ hiển thị: khaoSat/{MA_PHIEU}/traLoi/{tự sinh}.
 * Đổi / thêm mã ở đây thì PHẢI sửa cùng lúc docs/firestore.rules (hàm hopLeTraLoiPhuHuynh) – tests/khao-sat.test.js
 * kiểm hai nơi khớp nhau. Không đổi mã của phiếu đã mở (số liệu cũ sẽ không gộp được).
 */
(function () {
  "use strict";
  var TINH = [
    ["AB", "Alberta", "Alberta"], ["BC", "British Columbia", "British Columbia"], ["MB", "Manitoba", "Manitoba"],
    ["NB", "New Brunswick", "New Brunswick"], ["NL", "Newfoundland và Labrador", "Newfoundland and Labrador"],
    ["NS", "Nova Scotia", "Nova Scotia"], ["NT", "Lãnh thổ Tây Bắc", "Northwest Territories"], ["NU", "Nunavut", "Nunavut"],
    ["ON", "Ontario", "Ontario"], ["PE", "Đảo Hoàng tử Edward", "Prince Edward Island"], ["QC", "Québec", "Quebec"],
    ["SK", "Saskatchewan", "Saskatchewan"], ["YT", "Yukon", "Yukon"]
  ];
  var HOC_KHU = [
    ["TDSB", "Toronto District School Board"], ["TCDSB", "Toronto Catholic District School Board"],
    ["YRDSB", "York Region District School Board"], ["YCDSB", "York Catholic District School Board"],
    ["PDSB", "Peel District School Board"], ["DPCDSB", "Dufferin-Peel Catholic District School Board"],
    ["DDSB", "Durham District School Board"], ["HDSB", "Halton District School Board"],
    ["OCDSB", "Ottawa-Carleton District School Board"], ["OCSB", "Ottawa Catholic School Board"],
    ["HWDSB", "Hamilton-Wentworth District School Board"], ["WRDSB", "Waterloo Region District School Board"]
  ].map(function (h) { return [h[0], h[0] + " – " + h[1], h[0] + " – " + h[1]]; })
    .concat([["khac", "Khác", "Other"], ["kmtl", "Không muốn trả lời", "Prefer not to answer"]]);
  var MUC_KN = [["chua", "chưa được", "not yet"], ["chut", "một chút", "a little"], ["kha", "khá", "fairly well"], ["tot", "tốt", "well"]];
  var KY_NANG = [["c6hieu", "hiểu", "understand"], ["c6noi", "nói", "speak"], ["c6doc", "đọc", "read"], ["c6viet", "viết", "write"]];

  // kieu: "chon" (một), "nhieu" (nhiều), "danhSach" (ô thả xuống, một), "kyNang" (4 dòng × 4 mức), "tuDo" (≤ 1000 ký tự)
  // batBuoc: phải trả lời mới gửi được (câu hiện ra). hienKhi: câu chỉ hiện khi câu khác có giá trị đó.
  var CAU = [
    { so: 1, ma: "c1", kieu: "danhSach", batBuoc: true, nhom: 1,
      vi: "Gia đình đang sống ở tỉnh, bang nào?", en: "Which province or territory do you live in?",
      chon: TINH },
    { so: 2, ma: "c2", kieu: "chon", batBuoc: true,
      vi: "Có bao nhiêu con đang học từ mẫu giáo tới lớp 12?", en: "How many of your children are in Kindergarten to Grade 12?",
      chon: [["k1", "1", "1"], ["k2", "2", "2"], ["k3", "3", "3"], ["k4", "4 trở lên", "4 or more"]] },
    { so: 3, ma: "c3", kieu: "nhieu", batBuoc: true,
      vi: "Các con học lớp mấy?", en: "What grades are they in?",
      chon: [["l-k3", "K–3", "K–3"], ["l4-6", "4–6", "4–6"], ["l7-8", "7–8", "7–8"], ["l9-12", "9–12", "9–12"]] },
    { so: 4, ma: "c4", kieu: "danhSach", batBuoc: false, hienKhi: { ma: "c1", la: "ON" },
      vi: "Học khu của con (không bắt buộc).", en: "Your child's school board (optional).",
      chon: HOC_KHU },
    { so: 5, ma: "c5", kieu: "nhieu", batBuoc: true,
      vi: "Ở nhà, gia đình dùng những tiếng nào?", en: "Which languages do you use at home?",
      chon: [["vi", "tiếng Việt", "Vietnamese"], ["en", "tiếng Anh", "English"], ["fr", "tiếng Pháp", "French"], ["khac", "tiếng khác", "another language"]] },
    { so: 6, ma: "c6", kieu: "kyNang", batBuoc: true, nhom: 2,
      vi: "Con của anh chị <strong>hiểu, nói, đọc, viết</strong> tiếng Việt ở mức nào?",
      en: "How well does your child <strong>understand, speak, read, write</strong> Vietnamese?",
      kyNang: KY_NANG, chon: MUC_KN },
    { so: 7, ma: "c7", kieu: "chon", batBuoc: true,
      vi: "Khi người nhà nói tiếng Việt, con thường trả lời bằng tiếng gì?",
      en: "When family members speak Vietnamese, your child usually answers in…",
      chon: [["vi", "tiếng Việt", "Vietnamese"], ["lan", "lẫn hai tiếng", "a mix of two languages"], ["en", "tiếng Anh", "English"], ["fr", "tiếng Pháp", "French"]] },
    { so: 8, ma: "c8", kieu: "nhieu", batBuoc: true, rieng: "chua",
      vi: "Con đã từng học tiếng Việt ở đâu?", en: "Where has your child learned Vietnamese?",
      chon: [["ile", "lớp International Languages của học khu", "a school board International Languages class"],
             ["cong-dong", "lớp cộng đồng, chùa, nhà thờ", "a community, temple or church class"],
             ["mang", "lớp trên mạng", "an online class"], ["nha", "ở nhà", "at home"], ["chua", "chưa học", "has not learned yet"]] },
    { so: 9, ma: "c9", kieu: "chon", batBuoc: true, nhom: 3,
      vi: "Trường của con đã từng hỏi về nguồn gốc dân tộc hay văn hoá của gia đình chưa?",
      en: "Has your child's school ever asked about your family's ethnic or cultural background?",
      chon: [["co", "có", "yes"], ["chua", "chưa", "no"], ["knho", "không nhớ", "I don't remember"]] },
    { so: 10, ma: "c10", kieu: "chon", batBuoc: true, hienKhi: { ma: "c9", la: "co" },
      vi: "Nếu có, trong các lựa chọn có chữ \"Vietnamese\" không, hay chỉ có nhóm lớn như \"East/Southeast Asian\"?",
      en: "If yes, was \"Vietnamese\" a choice, or only a broad group such as \"East/Southeast Asian\"?",
      chon: [["co-vn", "có chữ Vietnamese", "\"Vietnamese\" was a choice"], ["nhom-lon", "chỉ có nhóm lớn", "only a broad group"],
             ["tu-ghi", "được tự ghi", "we could write it in"], ["knho", "không nhớ", "I don't remember"]] },
    { so: 11, ma: "c11", kieu: "chon", batBuoc: true,
      vi: "Anh chị thấy nhà trường có biết con là người gốc Việt không?",
      en: "Do you feel your child's school knows that your child is of Vietnamese heritage?",
      chon: [["ro", "rõ ràng biết", "clearly knows"], ["co-le-biet", "có lẽ biết", "probably knows"],
             ["co-le-khong", "có lẽ không", "probably not"], ["khong", "không biết", "does not know"]] },
    { so: 12, ma: "c12", kieu: "chon", batBuoc: true, nhom: 4,
      vi: "Nếu có lớp tiếng Việt miễn phí vào sáng thứ Bảy ở một trường gần nhà, anh chị có cho con học không?",
      en: "If a free Saturday-morning Vietnamese class opened at a school near you, would you enrol your child?",
      chon: [["co", "có", "yes"], ["co-the", "có thể", "maybe"], ["khong", "không", "no"]] },
    { so: 13, ma: "c13", kieu: "nhieu", batBuoc: true, toiDa: 2,
      vi: "Điều gì quan trọng nhất với anh chị ở một lớp tiếng Việt?", en: "What matters most to you in a Vietnamese class?",
      chon: [["ong-ba", "nói chuyện với ông bà, gia đình", "talking with grandparents and family"], ["doc-viet", "đọc và viết", "reading and writing"],
             ["van-hoa", "văn hoá và lịch sử", "culture and history"], ["tu-hao", "tự hào về nguồn gốc", "pride in their heritage"],
             ["ban", "có bạn cùng gốc Việt", "friends of Vietnamese heritage"]] },
    { so: 14, ma: "c14", kieu: "tuDo", batBuoc: false, nhom: 5,
      vi: "Con có gặp khó khăn nào ở trường liên quan tới việc là người gốc Việt không? (không bắt buộc, xin đừng ghi tên ai)",
      en: "Has your child faced any challenges at school related to being of Vietnamese heritage? (optional; please do not write anyone's name)" },
    { so: 15, ma: "c15", kieu: "tuDo", batBuoc: false,
      vi: "Anh chị muốn nhà trường hoặc học khu biết thêm điều gì? (không bắt buộc)",
      en: "What else would you like schools or school boards to know? (optional)" }
  ];
  var NHOM = {
    1: ["Gia đình và việc học", "Your family and school"],
    2: ["Tiếng Việt của con", "Your child's Vietnamese"],
    3: ["Nhà trường có ghi nhận con không", "Does the school recognise your child?"],
    4: ["Lớp tiếng Việt thứ Bảy", "Saturday Vietnamese classes"],
    5: ["Ý kiến thêm", "Anything else"]
  };

  window.KHAO_SAT_PH = {
    MA_PHIEU: "phuHuynh-2026",   // khaoSat/{MA_PHIEU}/traLoi – phải có trong danh sách phiếu đang mở của rules
    PHIEN_BAN: "ph-2026-1",      // phiên bản nội dung phiếu, lưu trong mỗi câu trả lời (trường phienBan)
    TU_DO_TOI_DA: 1000,
    CAU: CAU,
    NHOM: NHOM,
    // Mọi trường có thể có trong một câu trả lời (khớp keys().hasOnly của rules)
    TRUONG: ["phienBan", "luc", "c1", "c2", "c3", "c4", "c5", "c6hieu", "c6noi", "c6doc", "c6viet", "c7", "c8", "c9", "c10", "c11", "c12", "c13", "c14", "c15"],
    TRUONG_TU_DO: ["c14", "c15"]
  };
})();
