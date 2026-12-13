/*!
 * luyen-cau.js – Ba thẻ "Luyện từ", "Luyện câu", "Hội thoại cùng Trâu Con" của trang Luyện nói (vietclass.cvcec.org/luyen-noi/).
 * Tự viết cho Trường Tiếng Việt Của Em (CVCEC).
 *
 * - Nội dung lấy từ luyen-noi/noi-dung.txt (đọc bằng ChamCau.docNoiDung).
 * - Giọng mẫu: ưu tiên tệp giọng Trâu Con (giọng VieNeu do robot giong-ai tạo, từ 13-12-2026, window.LUYEN_NOI_GIONG); câu chưa có tệp
 *   thì tạm đọc bằng giọng máy qua bộ mẫu TTV.phat({ chu }) (04-12-2026, quy tắc 7).
 * - Luyện nói từng mục (04-12-2026): nghe mẫu → bấm 🎤 nói theo → nhận 1–3 sao (ChamCau.saoCau: 3 = khớp hẳn,
 *   2 = gần đúng, 1 = có cố gắng). Nhận dạng giọng nói của trình duyệt (Web Speech API, vi-VN): trình duyệt gửi giọng
 *   tới Google (Chrome, Edge) hoặc Apple (Safari) để đổi thành chữ. CVCEC không nhận, không lưu âm thanh.
 * - Hội thoại: lượt của các bạn ghi âm thêm bằng MediaRecorder để nghe lại giọng mình; bản ghi chỉ ở trong bộ nhớ trang,
 *   không lưu, không gửi đi, xoá khi rời trang.
 * - Micro: mở với tài khoản không cần cha mẹ đồng ý theo nơi ở (js/dong-y.js canChaMeDongY), hoặc cần nhưng cha mẹ đã
 *   bật “Cho dùng micro ở Luyện nói” (hồ sơ: dongYMicro === true; Chính sách bảo mật 2026-12-04).
 * - Không có micro (khách, người học cần cha mẹ đồng ý theo nơi ở, trình duyệt không hỗ trợ): TỰ LUYỆN – nghe mẫu → tự nói → nghe mẫu chậm
 *   → tự đánh giá bằng 3 mặt cười. Không ghi âm, không gửi gì đi; tự đánh giá chỉ giữ trong trang, không tính vào kỹ năng Nói.
 * - Hai hướng (03-12-2026, bình duyệt): "lang" (Làng Trâu Con, dưới 15 tuổi) xếp chủ đề theo 4 mức tuổi (dòng MỨC:);
 *   "lo-trinh" (Lộ trình 15+) xếp chủ đề theo Bậc 0–2 (dòng BẬC:), câu người lớn xưng "tôi".
 *   Hướng lấy theo cửa vào gần nhất (sessionStorage "cvcec-cua" của cổng, chỉ đọc); vào thẳng thì theo lựa chọn
 *   đã lưu, không có thì theo nhóm tuổi trong hồ sơ (khách và chưa rõ: Làng).
 * - Ghi kết quả (03-12-2026): Luyện từ, Luyện câu (đọc đủ mọi mục của chủ đề) và Hội thoại (xong một đoạn) gọi
 *   TTV.ghiKetQua qua LuyenNoi.guiKetQua với hoatDong "luyen-tu" / "luyen-cau" / "hoi-thoai"; mã bài
 *   "b<bậc>-<chủ đề>" (Lộ trình) hoặc "lang-<chủ đề>" (Làng). sao = trung bình sao các mục (làm tròn), diem = trung bình
 *   điểm khớp. Chỉ gửi điểm số, không gửi âm thanh hay chữ máy nghe được.
 *
 * Khoá localStorage (mới, chỉ trang này dùng):
 *   "luyen-noi-chu-de"  – chủ đề đang chọn
 *   "luyen-noi-hien-anh" – "1" hiện nghĩa tiếng Anh, "0" ẩn
 *   "luyen-noi-the"      – thẻ đang mở (luyen-thanh | bang-am | nghe-phan-biet | luyen-tu | luyen-cau | hoi-thoai)
 *   "luyen-noi-muc"      – mức đang chọn (1–4), hướng Làng
 *   "luyen-noi-huong"    – (mới 03-12-2026) hướng tự chọn khi vào thẳng trang: "lang" | "lo-trinh"
 *   "luyen-noi-bac"      – (mới 03-12-2026) bậc đang chọn (0–2), hướng Lộ trình
 */
(function () {
  "use strict";

  var ChamCau = window.ChamCau, GhepTieng = window.GhepTieng;
  var KHOA_CHU_DE = "luyen-noi-chu-de", KHOA_ANH = "luyen-noi-hien-anh", KHOA_THE = "luyen-noi-the", KHOA_MUC = "luyen-noi-muc";
  var KHOA_HUONG = "luyen-noi-huong", KHOA_BAC = "luyen-noi-bac";
  // Bốn mức, từ bé tới lớn (khớp nhóm tuổi trong hồ sơ học viên). Mức của mỗi chủ đề ghi ở dòng "MỨC:" trong noi-dung.txt.
  // Từ 04-12-2026 trang chỉ hiện "Mức N"; tên và tuổi giữ trong dữ liệu để soạn bài.
  var CAC_MUC = [
    { so: 1, vi: "Mầm", en: "Sprout", tuoi: { vi: "Dưới 6 tuổi", en: "Under 6" }, anh: "peeking.png" },
    { so: 2, vi: "Chồi", en: "Bud", tuoi: { vi: "6–9 tuổi", en: "Ages 6–9" }, anh: "reading.png" },
    { so: 3, vi: "Lá", en: "Leaf", tuoi: { vi: "10–12 tuổi", en: "Ages 10–12" }, anh: "running.png" },
    { so: 4, vi: "Cây", en: "Tree", tuoi: { vi: "13 tuổi trở lên", en: "13 and older" }, anh: "hiking.png" }
  ];
  // Lộ trình 15+: Bậc 0–2 theo Khung năng lực tiếng Việt (tham chiếu). Bậc của mỗi chủ đề ghi ở dòng "BẬC:".
  var CAC_BAC = [
    { so: 0, vi: "Làm quen", en: "Getting started", anh: "wave.png" },
    { so: 1, vi: "Sơ cấp", en: "Elementary", anh: "reading.png" },
    { so: 2, vi: "Sơ cấp", en: "Elementary", anh: "hiking.png" }
  ];
  var CAC_THE = ["luyen-thanh", "bang-am", "nghe-phan-biet", "luyen-tu", "luyen-cau", "hoi-thoai"];

  /* ---------- Chữ trên trang (VI / EN) ---------- */
  var CHU = {
    vi: {
      dangTai: "Mình đang lấy bài…",
      loiTai: "Mình chưa lấy được bài luyện nói. Các bạn kiểm tra mạng rồi tải lại trang nhé.",
      chonChuDe: "Chọn chủ đề", hienAnh: "Hiện nghĩa tiếng Anh", chonMuc: "Chọn mức", nhanMuc: "Mức",
      mucTrong: "Mức này chưa có chủ đề. Các bạn chọn mức khác nhé.",
      ngheMau: "Nghe mẫu", doc: "Nói theo", dangNghe: "Mình đang nghe…", docLai: "Nói lại",
      tuHuongDan: "Nghe mẫu → bấm 🎤 nói theo → nhận sao.",
      cauHuongDan: "Nghe mẫu → bấm 🎤 nói cả câu → nhận sao.",
      saoDung: "Đúng rồi!", saoThu: "Thử lại nhé", sao: "sao",
      goiYSao: { 3: "Các bạn nói rất rõ.", 2: "Gần đúng rồi! Xem chữ màu cam, đỏ rồi nói lại.", 1: "Các bạn đã cố gắng! Nghe mẫu rồi nói chậm từng tiếng nhé." },
      ghiChuNghe: "Máy nghe và chấm sao",
      ghiChuNgheNd: "Micro mở với tài khoản không cần cha mẹ đồng ý theo nơi ở, hoặc khi cha mẹ đã bật “Cho dùng micro ở Luyện nói” trong trang Hồ sơ. Khi các bạn bấm 🎤, trình duyệt gửi giọng nói tới dịch vụ nhận dạng giọng nói của Google (Chrome, Edge) hoặc Apple (Safari) để viết lại câu. CVCEC không nhận và không lưu âm thanh; chỉ sao và điểm được lưu vào Góc học tập. Bản ghi để nghe lại ở Hội thoại chỉ nằm trên máy này, không lưu, không gửi đi.",
      ghiChuTuLuyen: "Tự luyện, không cần micro",
      ghiChuTuLuyenNd: "Nghe mẫu, tự nói theo, nghe mẫu chậm, rồi tự chọn mặt cười. Không có âm thanh nào được ghi lại hay gửi đi.",
      ghiChuCham: "Điểm chỉ để tham khảo",
      ghiChuChamNd: "Máy có thể nghe nhầm, nhất là khi phòng ồn. Thầy cô vẫn là người nghe giỏi nhất.",
      khongHoTro: "Trình duyệt này chưa nghe và chấm được câu. Các bạn dùng Chrome, Edge hoặc Safari nhé. Các bạn vẫn tự luyện theo mẫu được.",
      tatDuoi13: "Với người học cần cha mẹ đồng ý theo nơi ở (dưới 13 tuổi; dưới 14 tuổi ở Canada; dưới 16 tuổi ở EU/EEA/Anh), micro chỉ bật khi cha mẹ đồng ý: cha mẹ vào trang Hồ sơ và bật “Cho dùng micro ở Luyện nói” (tắt lại được bất cứ lúc nào). Hồ sơ 13–17 tuổi chưa trả lời câu hỏi tuổi ở trang Hồ sơ cũng được tính như vậy. Trong lúc chờ, các bạn tự luyện theo mẫu ở đây, chơi “Nghe phân biệt” và luyện thanh ở thẻ Luyện thanh nhé.",
      canDangNhap: "Cần đăng nhập tài khoản không cần cha mẹ đồng ý theo nơi ở để dùng micro. Các bạn vẫn tự luyện theo mẫu và chơi “Nghe phân biệt” được.",
      mayNghe: "Máy nghe được:", khongNghe: "(chưa nghe thấy gì)",
      chuGiai: { dung: "Đúng", "sai-thanh": "Sai dấu", sai: "Chưa đúng", thieu: "Chưa đọc" },
      luyenThanh: function (t) { return "Luyện thanh “" + t + "”"; },
      diem: "điểm", muc: { tot: "Tốt", "gan-dung": "Gần đúng", "can-luyen": "Cần luyện thêm" },
      khen: {
        tot: "Tuyệt quá! Các bạn đọc rất rõ.",
        "gan-dung": "Gần đúng rồi! Các bạn xem chữ màu cam, màu đỏ rồi đọc lại nhé.",
        "can-luyen": "Mình cùng luyện thêm nhé! Các bạn nghe mẫu rồi đọc chậm lại một chút."
      },
      loi: {
        "not-allowed": "Máy chưa cho dùng micro. Các bạn nhờ bố mẹ bật quyền micro cho trang này (bấm biểu tượng ổ khoá hoặc “aA” cạnh địa chỉ trang), rồi bấm lại nhé.",
        "service-not-allowed": "Máy chưa cho nhận dạng giọng nói. Trên iPad, các bạn nhờ bố mẹ bật Cài đặt → Cài đặt chung → Bàn phím → Bật Đọc chính tả, rồi thử lại nhé.",
        "no-speech": "Mình chưa nghe thấy gì. Các bạn đọc to hơn, gần micro hơn nhé.",
        "audio-capture": "Mình không tìm thấy micro. Các bạn kiểm tra tai nghe hoặc micro rồi thử lại nhé.",
        "network": "Máy cần có mạng internet để chấm câu. Các bạn kiểm tra mạng rồi thử lại nhé.",
        "language-not-supported": "Trình duyệt này chưa nghe được tiếng Việt. Các bạn thử Chrome hoặc Safari nhé.",
        chung: "Có lỗi khi nghe. Các bạn thử lại nhé."
      },
      htChon: "Chọn đoạn hội thoại", htBatDau: "Bắt đầu nói chuyện", htTiep: "Tiếp", htLamLai: "Nói chuyện lại",
      htLuotBan: "Đến lượt các bạn đọc:", htTrau: "Trâu Con", htBan: "Các bạn",
      htXong: function (d) { return "Mình nói chuyện xong rồi! Các bạn được " + d + " sao. Cảm ơn các bạn nhé."; },
      htGhi: "Ghi âm và nói", htGhiLai: "Ghi âm lại", htNgheLai: "Nghe lại giọng mình", htNgheCau: "Nghe câu mẫu",
      htBuoc: "Nghe câu mẫu → ghi âm và nói → nghe lại giọng mình.",
      htBanGhi: "Bản ghi chỉ nằm trên máy này, không lưu, không gửi đi, và mất khi rời trang.",
      htKhongGhi: "Máy chưa ghi âm được để nghe lại, nhưng vẫn chấm sao.",
      htXongKhongDiem: "Mình nói chuyện xong rồi! Cảm ơn các bạn nhé.",
      htGoiY: "Các bạn đọc xong thì bấm “Tiếp” nhé.",
      tuTrong: "Chủ đề này chưa có từ.", cauTrong: "Chủ đề này chưa có câu.", htTrong: "Chủ đề này chưa có hội thoại.",
      chonHuong: "Các bạn luyện theo hướng nào?", huongLang: "Làng Trâu Con (dưới 15 tuổi)", huongLoTrinh: "Học theo bậc (từ 15 tuổi)",
      chonBac: "Chọn bậc", nhanBac: "Bậc", bacTrong: "Bậc này chưa có chủ đề. Các bạn chọn bậc khác nhé.",
      thamChieu: "Bậc tham chiếu Khung năng lực tiếng Việt dùng cho người nước ngoài.",
      ngheCham: "Nghe chậm", tuHoi: "Các bạn nói được thế nào?",
      tuDanhGia: { de: "Dễ", vua: "Tạm được", kho: "Còn khó" },
      tuPhanHoi: {
        de: "Tuyệt quá! Các bạn nói rất tự tin.",
        vua: "Tốt lắm! Nghe mẫu chậm thêm một lần rồi nói lại nhé.",
        kho: "Không sao đâu! Mình nghe mẫu chậm, nói từng tiếng một, rồi thử lại nhé."
      },
      tuBuoc: "Nghe mẫu → nói theo → nghe chậm → chọn mặt cười."
    },
    en: {
      dangTai: "Loading the lessons…",
      loiTai: "I couldn't load the speaking lessons. Please check your internet and reload the page.",
      chonChuDe: "Choose a topic", hienAnh: "Show English meaning", chonMuc: "Choose a level", nhanMuc: "Level",
      mucTrong: "This level has no topics yet. Please choose another level.",
      ngheMau: "Listen", doc: "Say it", dangNghe: "I'm listening…", docLai: "Say it again",
      tuHuongDan: "Listen → press 🎤 and say it → get stars.",
      cauHuongDan: "Listen → press 🎤 and say the sentence → get stars.",
      saoDung: "Correct!", saoThu: "Try again", sao: "stars",
      goiYSao: { 3: "You said it very clearly.", 2: "Almost! Look at the orange and red words, then say it again.", 1: "Good effort! Listen to the model, then say it slowly, one syllable at a time." },
      ghiChuNghe: "The browser listens and gives stars",
      ghiChuNgheNd: "The microphone is on for accounts that do not need parental consent where they live, or when a parent has turned on “Allow the microphone in Speaking” on the Profile page. When you press 🎤, your browser sends your voice to Google’s (Chrome, Edge) or Apple’s (Safari) speech recognition service to write down what you said. CVCEC does not receive or keep any audio; only stars and scores are saved to your learning corner. In Conversation, the recording you play back stays on this device only: it is not saved or sent anywhere.",
      ghiChuTuLuyen: "Practise on your own, no microphone",
      ghiChuTuLuyenNd: "Listen to the model, say it, listen slowly, then pick a face. No audio is recorded or sent anywhere.",
      ghiChuCham: "Scores are for reference only",
      ghiChuChamNd: "The computer can mishear, especially in a noisy room. Your teacher is still the best listener.",
      khongHoTro: "This browser can't listen and score yet. Please use Chrome, Edge or Safari. You can still practise with the model.",
      tatDuoi13: "For learners who need parental consent where they live (under 13; under 14 in Canada; under 16 in the EU/EEA/UK), the microphone only turns on with a parent's consent: the parent opens the Profile page and turns on “Allow the microphone in Speaking” (it can be turned off at any time). A 13–17 profile that has not answered the age question on the Profile page counts the same way. Until then, you can practise with the model here, play “Listen and choose”, and practise tones on the Tones card.",
      canDangNhap: "Sign in with an account that does not need parental consent where you live to use the microphone. You can still practise with the model and play “Listen and choose”.",
      mayNghe: "The computer heard:", khongNghe: "(nothing heard yet)",
      chuGiai: { dung: "Correct", "sai-thanh": "Wrong tone", sai: "Not quite", thieu: "Not read" },
      luyenThanh: function (t) { return "Practise the tone of “" + t + "”"; },
      diem: "points", muc: { tot: "Great", "gan-dung": "Almost", "can-luyen": "Keep practising" },
      khen: {
        tot: "Wonderful! You read very clearly.",
        "gan-dung": "Almost there! Look at the orange and red words, then read again.",
        "can-luyen": "Let's practise more! Listen to the model, then read a little more slowly."
      },
      loi: {
        "not-allowed": "The microphone isn't allowed yet. Ask a parent to allow the microphone for this page (tap the lock or “aA” icon next to the address), then try again.",
        "service-not-allowed": "Speech recognition isn't allowed. On iPad, ask a parent to turn on Settings → General → Keyboard → Enable Dictation, then try again.",
        "no-speech": "I didn't hear anything. Please speak louder and closer to the microphone.",
        "audio-capture": "I can't find a microphone. Check your headset or microphone and try again.",
        "network": "Scoring needs an internet connection. Please check your internet and try again.",
        "language-not-supported": "This browser can't recognise Vietnamese yet. Please try Chrome or Safari.",
        chung: "Something went wrong while listening. Please try again."
      },
      htChon: "Choose a conversation", htBatDau: "Start talking", htTiep: "Next", htLamLai: "Talk again",
      htLuotBan: "Your turn to read:", htTrau: "Trâu Con", htBan: "You",
      htXong: function (d) { return "We finished talking! You got " + d + " stars. Thank you!"; },
      htGhi: "Record and speak", htGhiLai: "Record again", htNgheLai: "Play my voice", htNgheCau: "Hear the model",
      htBuoc: "Hear the model → record and speak → play your voice back.",
      htBanGhi: "The recording stays on this device only: it is not saved or sent, and it is gone when you leave the page.",
      htKhongGhi: "This device couldn't record for playback, but your stars are still counted.",
      htXongKhongDiem: "We finished talking! Thank you.",
      htGoiY: "When you've finished reading, press “Next”.",
      tuTrong: "This topic has no words yet.", cauTrong: "This topic has no sentences yet.", htTrong: "This topic has no conversation yet.",
      chonHuong: "Which way are you practising?", huongLang: "Trâu Con's Village (under 15)", huongLoTrinh: "Learn by level (15+)",
      chonBac: "Choose a level", nhanBac: "Level", bacTrong: "This level has no topics yet. Please choose another level.",
      thamChieu: "Levels refer to the Vietnamese Language Proficiency Framework for foreigners.",
      ngheCham: "Listen slowly", tuHoi: "How did it go?",
      tuDanhGia: { de: "Easy", vua: "Okay", kho: "Still hard" },
      tuPhanHoi: {
        de: "Wonderful! You said it with confidence.",
        vua: "Good! Listen slowly once more, then say it again.",
        kho: "That's okay! Listen slowly, say it one syllable at a time, then try again."
      },
      tuBuoc: "Listen → say it → listen slowly → pick a face."
    }
  };
  function ngonNgu() { return (window.CONG && window.CONG.ngonNgu && window.CONG.ngonNgu() === "en") ? "en" : "vi"; }
  function T(k) { return CHU[ngonNgu()][k]; }

  function doc(khoa) { try { return window.localStorage.getItem(khoa); } catch (e) { return null; } }
  function ghi(khoa, v) { try { window.localStorage.setItem(khoa, v); } catch (e) {} }

  function $(sel, goc) { return (goc || document).querySelector(sel); }
  function tao(the, lop, chu) {
    var el = document.createElement(the);
    if (lop) el.className = lop;
    if (chu != null) el.textContent = chu;
    return el;
  }
  function nut(lop, chu, khiBam) {
    var b = tao("button", lop, chu); b.type = "button";
    if (khiBam) b.addEventListener("click", khiBam);
    return b;
  }
  function anhTrau(ten) { return "/assets/trau/" + ten; }
  function imgTrau(ten, lop) { var i = tao("img", lop); i.src = anhTrau(ten); i.alt = ""; i.width = 300; i.height = 360; i.loading = "lazy"; return i; }

  /* ---------- Trạng thái ---------- */
  var S = {
    nd: null, loiTai: false,
    chuDe: doc(KHOA_CHU_DE) || "",
    muc: parseInt(doc(KHOA_MUC), 10) || 0,
    hienAnh: doc(KHOA_ANH) !== "0",
    bac: (function () { var b = parseInt(doc(KHOA_BAC), 10); return b >= 0 && b <= 2 ? b : -1; })(),
    ketQua: {},          // ma câu → kết quả chấm gần nhất
    tuDanhGia: {},       // ma câu → "de" | "vua" | "kho" (tự luyện, chỉ giữ trong trang)
    daGui: {},           // mã bài + hoạt động → điểm đã gửi (gửi lại khi điểm cao hơn)
    batDau: {},          // mã bài + hoạt động → lúc chấm câu đầu tiên
    dangNghe: false,
    ht: { chuDe: "", so: 0, buoc: -1, diem: {} } // hội thoại: buoc = số lượt đã hiện (-1: chưa bắt đầu)
  };

  /* ---------- Hướng học: Làng (theo mức tuổi) hay Lộ trình 15+ (theo bậc) ---------- */
  function docPhien(khoa) { try { return window.sessionStorage.getItem(khoa); } catch (e) { return null; } }
  /** Cửa vào gần nhất ở cổng (chỉ đọc; trang này không ghi khoá cvcec-cua). */
  function cuaVao() { var c = docPhien("cvcec-cua"); return c === "lang" || c === "lo-trinh" ? c : ""; }
  /** Hướng theo hồ sơ: khách, chưa rõ, dưới 13 tuổi → Làng; 13–17 theo lựa chọn ở Góc học tập (mặc định Làng); người lớn → Lộ trình. */
  function huongTheoHoSo() {
    try {
      var tt = window.CVCEC_TK && window.CVCEC_TK.trangThai;
      var n = tt && tt.daBiet && tt.user && tt.tomTat && !tt.tomTat.chuaXong ? tt.tomTat.nhomTuoi : null;
      if (!n || n === "duoi-6" || n === "6-9" || n === "10-12") return "lang";
      if (n === "13-17") return doc("cvcec-goc-hoc-tap-huong") === "lo-trinh" ? "lo-trinh" : "lang";
      return "lo-trinh";
    } catch (e) { return "lang"; }
  }
  function huong() {
    var c = cuaVao();
    if (c) return c;
    var l = doc(KHOA_HUONG);
    if (l === "lang" || l === "lo-trinh") return l;
    return huongTheoHoSo();
  }
  var huongDaVe = null;
  function baoDoiHuong() {
    var h = huong();
    if (h === huongDaVe) return;
    huongDaVe = h;
    try { document.dispatchEvent(new CustomEvent("luyen-noi-huong", { detail: { huong: h } })); } catch (e) {}
  }

  /** Chủ đề đang hiện: hướng Làng lấy chủ đề theo mức (không có dòng BẬC:), hướng Lộ trình lấy theo bậc. */
  function chuDeTheoMuc(m) { return S.nd ? S.nd.chuDe.filter(function (c) { return c.bac == null && c.muc === m; }) : []; }
  function chuDeTheoBac(b) { return S.nd ? S.nd.chuDe.filter(function (c) { return c.bac === b; }) : []; }
  /** Mức đang chọn: lấy từ lần trước; chưa có thì lấy mức của chủ đề đã chọn, không thì Mức 1. */
  function mucDangChon() {
    if (S.muc >= 1 && S.muc <= CAC_MUC.length) return S.muc;
    if (S.nd) for (var i = 0; i < S.nd.chuDe.length; i++) if (S.nd.chuDe[i].id === S.chuDe && S.nd.chuDe[i].bac == null) return S.nd.chuDe[i].muc;
    return 1;
  }
  function bacDangChon() {
    if (S.bac >= 0 && S.bac <= 2) return S.bac;
    if (S.nd) for (var i = 0; i < S.nd.chuDe.length; i++) if (S.nd.chuDe[i].id === S.chuDe && S.nd.chuDe[i].bac != null) return S.nd.chuDe[i].bac;
    return 0;
  }
  function chuDeDangHien() { return huong() === "lo-trinh" ? chuDeTheoBac(bacDangChon()) : chuDeTheoMuc(mucDangChon()); }
  /** Mã bài gửi về cổng: "b<bậc>-<chủ đề>" (Lộ trình 15+) hoặc "lang-<chủ đề>" (Làng). */
  function maBaiCua(cd) {
    if (!cd) return "";
    var ma = cd.bac != null && huong() === "lo-trinh" ? "b" + cd.bac + "-" + cd.id : "lang-" + cd.id;
    return ma.slice(0, 40).replace(/-+$/, "");
  }
  function chuDeDangChon() {
    var ds = chuDeDangHien();
    if (!ds.length) return null;
    for (var i = 0; i < ds.length; i++) if (ds[i].id === S.chuDe) return ds[i];
    return ds[0];
  }

  /* =====================================================================
     GIỌNG MẪU (tệp giọng mẫu, không dùng giọng máy)
     ===================================================================== */
  var dangPhat = null;
  function coGiong(ma) {
    var g = window.LUYEN_NOI_GIONG;
    return !!(g && g.files && g.files[ma] && g.sprites && g.sprites[g.files[ma][0]]);
  }
  function dungPhat() {
    if (dangPhat) { try { dangPhat.am.pause(); } catch (e) {} clearTimeout(dangPhat.hen); if (dangPhat.xong) dangPhat.xong(); dangPhat = null; }
  }
  /** Phát một câu trong gói giọng. toc: tốc độ (1 = thường, 0.75 = chậm). Trả về Promise xong khi phát hết (hoặc khi bị dừng). */
  function phatGiong(ma, toc, chu) {
    dungPhat();
    if (!coGiong(ma)) {
      // 04-12-2026: câu chưa có tệp giọng mẫu thì tạm đọc bằng giọng máy qua bộ mẫu (quy tắc 7), không gọi speechSynthesis trực tiếp
      if (chu && window.TTV && typeof window.TTV.phat === "function") {
        try { return Promise.resolve(window.TTV.phat({ chu: chu }, toc && toc < 1 ? { toc: 0.6 } : undefined)).then(function () {}, function () {}); } catch (e) {}
      }
      return Promise.resolve();
    }
    toc = toc > 0 && toc <= 1 ? toc : 1;
    var g = window.LUYEN_NOI_GIONG, f = g.files[ma];
    var src = "/luyen-noi/" + g.sprites[f[0]];
    return new Promise(function (xong) {
      var am = new Audio(); am.preload = "auto"; am.src = src;
      try { am.playbackRate = toc; am.defaultPlaybackRate = toc; am.preservesPitch = true; am.webkitPreservesPitch = true; } catch (e) {}
      var p = { am: am, hen: 0, xong: xong };
      dangPhat = p;
      var batDau = function () {
        try { am.currentTime = f[1]; } catch (e) {}
        var r = am.play();
        if (r && r.catch) r.catch(function () { if (dangPhat === p) { dangPhat = null; xong(); } });
        try { am.playbackRate = toc; } catch (e) {}
        p.hen = setTimeout(function () { if (dangPhat === p) { am.pause(); dangPhat = null; xong(); } }, f[2] * 1000 / toc + 150);
      };
      if (am.readyState >= 1) batDau(); else am.addEventListener("loadedmetadata", batDau, { once: true });
      am.addEventListener("error", function () { if (dangPhat === p) { dangPhat = null; xong(); } }, { once: true });
    });
  }

  /* =====================================================================
     NHẬN DẠNG GIỌNG NÓI
     ===================================================================== */
  var NhanDangMay = window.SpeechRecognition || window.webkitSpeechRecognition;
  // Từ 29-11-2026: hồ sơ dưới 13 tuổi không dùng nhận dạng giọng nói (trình duyệt gửi giọng tới Google/Apple).
  // Từ 01-12-2026 (bình duyệt): tắt cả với khách chưa đăng nhập, tài khoản chưa xong hồ sơ và khi chưa rõ trạng thái
  // đăng nhập. Chỉ mở khi đã biết chắc hồ sơ có nhóm tuổi từ 13 trở lên.
  // Từ 03-12-2026: ngưỡng theo nơi ở – micro chỉ mở khi tomTat.canChaMe === false (cổng tính bằng canChaMeDongY
  // trong js/dong-y.js: Canada từ 14, EU/EEA/Anh từ 16, nơi khác từ 13; hồ sơ 13–17 chưa trả lời câu hỏi tuổi coi
  // như dưới ngưỡng). Mã "tat-duoi-13" giữ tên cũ, nghĩa là "cần cha mẹ đồng ý theo nơi ở".
  function lyDoKhoa() {
    try {
      var tt = window.CVCEC_TK && window.CVCEC_TK.trangThai;
      if (!tt || !tt.daBiet || !tt.user) return "can-dang-nhap";
      var tom = tt.tomTat && !tt.tomTat.chuaXong ? tt.tomTat : null;
      var n = tom ? tom.nhomTuoi : null;
      if (!n) return "can-dang-nhap";
      // 04-12-2026 (CVCEC, Chính sách bảo mật 2026-12-04): cha mẹ đồng ý dùng micro (ô dongYMicro của hồ sơ) thì mở micro.
      if (tom.canChaMe !== false && tom.dongYMicro !== true) return "tat-duoi-13";
      return null;
    } catch (e) { return "can-dang-nhap"; }
  }
  var NhanDang = null;
  function chuKhoa() { var l = lyDoKhoa(); return l === "tat-duoi-13" ? T("tatDuoi13") : l ? T("canDangNhap") : T("khongHoTro"); }
  // Vẽ (hoặc gỡ) lời báo micro ngay dưới phần ghi chú của mỗi thẻ, kể cả khi trạng thái đăng nhập đến sau
  function veBaoMicro(hop) {
    var gc = hop.querySelector(".ln-ghi-chu");
    var cu = hop.querySelector(".ln-khong-ho-tro");
    if (NhanDang) { if (cu) cu.remove(); return; }
    if (!cu) {
      cu = tao("p", "ln-tin ln-tin-sai ln-khong-ho-tro"); cu.setAttribute("role", "note");
      if (gc && gc.nextSibling) hop.insertBefore(cu, gc.nextSibling); else hop.appendChild(cu);
    }
    cu.textContent = chuKhoa();
    // Micro tắt có chủ ý (khách, cần cha mẹ đồng ý) là thông tin, không phải lỗi; trình duyệt không hỗ trợ mới hiện màu lỗi
    cu.classList.toggle("ln-tin-sai", !lyDoKhoa());
  }
  function capNhatNhanDang() {
    NhanDang = lyDoKhoa() ? null : NhanDangMay;
    // Chỉ ba thẻ dùng micro chấm câu (Luyện thanh xử lý âm thanh trên máy, Nghe phân biệt không dùng micro)
    var ds = document.querySelectorAll("#ln-panel-luyen-tu .ln-ghi-chu, #ln-panel-luyen-cau .ln-ghi-chu, #ln-panel-hoi-thoai .ln-ghi-chu");
    for (var i = 0; i < ds.length; i++) if (ds[i].parentNode) veBaoMicro(ds[i].parentNode);
  }
  var daKhoiDong = false;
  document.addEventListener("cvcec-tk", function () {
    var truoc = NhanDang, huongTruoc = huongDaVe;
    capNhatNhanDang();
    baoDoiHuong();
    // Trạng thái micro hoặc hướng học đổi (vừa biết đăng nhập/nhóm tuổi): vẽ lại
    if (daKhoiDong && (truoc !== NhanDang || huongTruoc !== huongDaVe)) veMoi();
  });

  /* =====================================================================
     GỬI KẾT QUẢ (chỉ điểm số; không gửi âm thanh hay chữ máy nghe được)
     ===================================================================== */
  /**
   * kq: { bai, hoatDong, soTroChoi, diem, diemToiDa, sao, thoiGianGiay }.
   * TTV.ghiKetQua (bộ mẫu) gửi lên cổng; cổng chỉ ghi khi người học đã đăng nhập và xong hồ sơ (khách không được ghi).
   * Trang này chỉ chạy trong khung của cổng (bộ mẫu che trang khi mở thẳng), nên không cần đường gửi nào khác.
   */
  function guiKetQua(kq) {
    if (!kq || !kq.bai || !kq.hoatDong) return false;
    if (!window.TTV || typeof window.TTV.ghiKetQua !== "function") return false;
    try { return !!window.TTV.ghiKetQua(kq); } catch (e) { return false; }
  }
  function saoTheoDiem(d) { return d >= 85 ? 3 : (d >= 60 ? 2 : (d > 0 ? 1 : 0)); }
  function giayTu(khoa) {
    var t = S.batDau[khoa];
    return t ? Math.min(7200, Math.max(0, Math.round((Date.now() - t) / 1000))) : 0;
  }
  /** Luyện từ / Luyện câu: gửi khi mọi mục của chủ đề đã được chấm ít nhất một lần; gửi lại khi điểm trung bình cao hơn. */
  function xetGuiDanhSach(cd, loai) {
    if (!cd) return;
    var ds = loai === "tu" ? cd.tu : cd.cau;
    if (!ds.length) return;
    var tong = 0, tongSao = 0;
    for (var i = 0; i < ds.length; i++) {
      var r = S.ketQua[ds[i].ma];
      if (!r) return;
      tong += r.diemCao != null ? r.diemCao : r.diem;
      tongSao += r.saoCao != null ? r.saoCao : ChamCau.saoCau(r);
    }
    var saoTb = Math.round(tongSao / ds.length);
    var tb = Math.round(tong / ds.length), bai = maBaiCua(cd), hd = loai === "tu" ? "luyen-tu" : "luyen-cau", khoa = bai + "|" + hd;
    if (S.daGui[khoa] != null && S.daGui[khoa] >= tb) return;
    S.daGui[khoa] = tb;
    guiKetQua({ bai: bai, hoatDong: hd, soTroChoi: 3, diem: tb, diemToiDa: 100, sao: saoTb, thoiGianGiay: giayTu(khoa) });
  }
  function ghiBatDau(cd, hd) { var k = maBaiCua(cd) + "|" + hd; if (!S.batDau[k]) S.batDau[k] = Date.now(); }

  window.LuyenNoi = window.LuyenNoi || {};
  window.LuyenNoi.guiKetQua = guiKetQua;
  window.LuyenNoi.huong = huong;
  var dangChay = null;

  /** Nghe một lần. moiLuc(chuTamThoi) cho chữ đang nghe. Trả về Promise<[các cách máy nghe]>. */
  function nghe(soTieng, moiLuc) {
    capNhatNhanDang();
    if (!NhanDang) return Promise.reject({ ma: lyDoKhoa() || "khong-ho-tro" });
    return new Promise(function (xong, loi) {
      var r;
      try { r = new NhanDang(); } catch (e) { loi({ ma: "chung" }); return; }
      r.lang = "vi-VN";
      r.interimResults = true;
      r.maxAlternatives = 5;
      r.continuous = false;
      var ds = [], tam = "", daXong = false, coLoi = null;
      var hetGio = setTimeout(function () { try { r.stop(); } catch (e) {} }, Math.min(20000, 5000 + soTieng * 900));
      r.onresult = function (ev) {
        tam = "";
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          var kq = ev.results[i];
          if (kq.isFinal) {
            for (var j = 0; j < kq.length; j++) ds.push(kq[j].transcript);
          } else tam += kq[0].transcript;
        }
        if (moiLuc) moiLuc(tam || (ds[0] || ""));
      };
      r.onerror = function (ev) { coLoi = ev.error || "chung"; };
      r.onend = function () {
        clearTimeout(hetGio);
        if (daXong) return;
        daXong = true; dangChay = null;
        if (!ds.length && tam) ds.push(tam);
        if (ds.length) xong(ds);
        else if (coLoi && coLoi !== "aborted") loi({ ma: coLoi });
        else if (coLoi === "aborted") loi({ ma: "aborted" });
        else loi({ ma: "no-speech" });
      };
      dangChay = r;
      try { r.start(); } catch (e) { clearTimeout(hetGio); dangChay = null; loi({ ma: "chung" }); }
    });
  }
  function dungNghe() { if (dangChay) { try { dangChay.abort(); } catch (e) {} dangChay = null; } }
  window.addEventListener("pagehide", function () { dungNghe(); dungPhat(); });

  function loiNghe(e) {
    var bang = T("loi");
    if (e && e.ma === "tat-duoi-13") return T("tatDuoi13");
    if (e && e.ma === "can-dang-nhap") return T("canDangNhap");
    if (e && e.ma === "khong-ho-tro") return T("khongHoTro");
    return (e && bang[e.ma]) || bang.chung;
  }

  /* =====================================================================
     TÁCH TIẾNG ĐỂ LUYỆN THANH (tìm âm đầu + vần + âm cuối của một tiếng)
     ===================================================================== */
  var bangTach = null;
  function tachTiengGhep(tieng) {
    if (!GhepTieng) return null;
    if (!bangTach) {
      bangTach = {};
      GhepTieng.AM_DAU.forEach(function (d) {
        GhepTieng.VAN.forEach(function (v) {
          GhepTieng.AM_CUOI.forEach(function (c) {
            GhepTieng.thanhDung(c.ma).forEach(function (th) {
              var g = GhepTieng.ghep(d.ma, v.ma, c.ma, th);
              if (g.hopLe && !bangTach[g.chu]) bangTach[g.chu] = { dau: d.ma, van: v.ma, cuoi: c.ma, thanh: th };
            });
          });
        });
      });
    }
    var k = ChamCau.tachThanh(tieng), t = String(tieng).normalize("NFC").toLowerCase();
    if (bangTach[t]) return bangTach[t];
    // Kiểu đặt dấu cũ (hòa ↔ hoà): tìm theo phần chữ + thanh.
    for (var chu in bangTach) {
      var k2 = ChamCau.tachThanh(chu);
      if (k2.goc === k.goc && k2.thanh === k.thanh) return bangTach[chu];
    }
    return null;
  }

  /* =====================================================================
     THẺ (TAB)
     ===================================================================== */
  function moThe(ten, cuon) {
    if (CAC_THE.indexOf(ten) < 0) ten = "luyen-thanh";
    dungNghe(); dungPhat();
    CAC_THE.forEach(function (t) {
      var b = $("#ln-tab-" + t), p = $("#ln-panel-" + t);
      var mo = t === ten;
      if (b) { b.setAttribute("aria-selected", mo ? "true" : "false"); b.tabIndex = mo ? 0 : -1; }
      if (p) p.hidden = !mo;
    });
    ghi(KHOA_THE, ten);
    if (ten === "luyen-thanh") { try { window.dispatchEvent(new Event("resize")); } catch (e) {} }
    if (cuon) { var bar = $(".ln-tabs"); if (bar && bar.scrollIntoView) bar.scrollIntoView({ block: "start", behavior: "smooth" }); }
  }

  function ganThe() {
    var bar = $(".ln-tabs");
    if (!bar) return;
    CAC_THE.forEach(function (t, i) {
      var b = $("#ln-tab-" + t);
      if (!b) return;
      b.addEventListener("click", function () {
        moThe(t);
        try { history.replaceState(null, "", "#" + t); } catch (e) {}
      });
      b.addEventListener("keydown", function (e) {
        var di = e.key === "ArrowRight" ? 1 : (e.key === "ArrowLeft" ? -1 : 0);
        if (!di) return;
        e.preventDefault();
        var t2 = CAC_THE[(i + di + CAC_THE.length) % CAC_THE.length];
        moThe(t2); $("#ln-tab-" + t2).focus();
      });
    });
    var bat = (location.hash || "").replace("#", "");
    moThe(CAC_THE.indexOf(bat) >= 0 ? bat : (doc(KHOA_THE) || "luyen-thanh"));
    window.addEventListener("hashchange", function () {
      var h = (location.hash || "").replace("#", "");
      if (CAC_THE.indexOf(h) >= 0) moThe(h);
      else if (h.indexOf("ln-buoc-") === 0) moThe("luyen-thanh");
    });
  }

  /** Mở thẻ Luyện thanh với tiếng đã chọn. */
  function sangLuyenThanh(tieng) {
    var t = tachTiengGhep(tieng);
    moThe("luyen-thanh");
    try { history.replaceState(null, "", "#luyen-thanh"); } catch (e) {}
    if (t && window.LuyenNoi && typeof window.LuyenNoi.chonTieng === "function") window.LuyenNoi.chonTieng(t.dau, t.van, t.cuoi);
    var b3 = $("#ln-buoc-3");
    if (b3 && b3.scrollIntoView) setTimeout(function () { b3.scrollIntoView({ block: "start", behavior: "smooth" }); }, 60);
  }

  /* =====================================================================
     PHẦN CHUNG CỦA 3 THẺ MỚI: ghi chú, chọn chủ đề, hiện tiếng Anh
     ===================================================================== */
  function veDauPanel(hop) {
    capNhatNhanDang();
    var gc = tao("div", "ln-ghi-chu");
    var ghiChu = NhanDang ? [["🎤", T("ghiChuNghe"), T("ghiChuNgheNd")], ["⭐", T("ghiChuCham"), T("ghiChuChamNd")]]
      : [["🔒", T("ghiChuTuLuyen"), T("ghiChuTuLuyenNd")]];
    ghiChu.forEach(function (x) {
      var p = tao("p");
      var bt = tao("span", "ln-bieu-tuong", x[0]); bt.setAttribute("aria-hidden", "true");
      p.appendChild(bt);
      var s = tao("span"); s.appendChild(tao("strong", null, x[1])); s.appendChild(tao("br")); s.appendChild(tao("span", null, x[2]));
      p.appendChild(s);
      gc.appendChild(p);
    });
    hop.appendChild(gc);
    veBaoMicro(hop);

    var the = tao("section", "ln-the ln-chu-de");
    var nn = ngonNgu(), h15 = huong() === "lo-trinh";
    // Vào thẳng trang (không qua cửa Làng / Lộ trình của cổng): cho chọn hướng
    if (!cuaVao()) {
      var hh = tao("h2"); hh.appendChild(tao("span", null, T("chonHuong"))); the.appendChild(hh);
      var hangHuong = tao("div", "ln-chip-hang ln-huong-hang");
      hangHuong.setAttribute("role", "group"); hangHuong.setAttribute("aria-label", T("chonHuong"));
      [["lang", T("huongLang")], ["lo-trinh", T("huongLoTrinh")]].forEach(function (x) {
        var b = nut("ln-chip ln-huong-nut", x[1], function () {
          if (S.dangNghe || huong() === x[0]) return;
          ghi(KHOA_HUONG, x[0]);
          S.ht = { chuDe: "", so: 0, buoc: -1, diem: {} };
          dungPhat(); baoDoiHuong(); veMoi();
        });
        b.setAttribute("aria-pressed", huong() === x[0] ? "true" : "false");
        b.setAttribute("data-huong", x[0]);
        hangHuong.appendChild(b);
      });
      the.appendChild(hangHuong);
    }
    if (h15) {
      // Chọn bậc (Lộ trình 15+)
      var hb = tao("h2"); hb.appendChild(tao("span", null, T("chonBac"))); the.appendChild(hb);
      var hangBac = tao("div", "ln-muc-hang ln-bac-hang");
      hangBac.setAttribute("role", "group"); hangBac.setAttribute("aria-label", T("chonBac"));
      var bacNay = bacDangChon();
      CAC_BAC.forEach(function (m) {
        var b = nut("ln-muc-nut ln-bac-nut", null, function () {
          if (S.dangNghe) return;
          S.bac = m.so; ghi(KHOA_BAC, String(m.so));
          S.ht = { chuDe: "", so: 0, buoc: -1, diem: {} };
          dungPhat(); veMoi();
        });
        b.setAttribute("aria-pressed", m.so === bacNay ? "true" : "false");
        b.setAttribute("data-bac", String(m.so));
        b.appendChild(imgTrau(m.anh));
        var chuBac = tao("span", "ln-muc-chu");
        chuBac.appendChild(tao("span", "ln-muc-so", T("nhanBac") + " " + m.so));
        chuBac.appendChild(tao("span", "ln-muc-ten", m[nn]));
        b.appendChild(chuBac);
        hangBac.appendChild(b);
      });
      the.appendChild(hangBac);
      the.appendChild(tao("p", "ln-ghi-chu-nho", T("thamChieu")));
    }
    // Chọn mức (Làng)
    var hm = tao("h2"); hm.appendChild(tao("span", null, T("chonMuc")));
    var hangMuc = tao("div", "ln-muc-hang");
    hangMuc.setAttribute("role", "group"); hangMuc.setAttribute("aria-label", T("chonMuc"));
    if (!h15) { the.appendChild(hm); the.appendChild(hangMuc); }
    var mucNay = mucDangChon();
    if (!h15) CAC_MUC.forEach(function (m) {
      var b = nut("ln-muc-nut", null, function () {
        if (S.dangNghe) return;
        S.muc = m.so; ghi(KHOA_MUC, String(m.so));
        S.ht = { chuDe: "", so: 0, buoc: -1, diem: {} };
        dungPhat(); veMoi();
      });
      b.setAttribute("aria-pressed", m.so === mucNay ? "true" : "false");
      b.appendChild(imgTrau(m.anh));
      var chuMuc = tao("span", "ln-muc-chu");
      chuMuc.appendChild(tao("span", "ln-muc-so", T("nhanMuc") + " " + m.so));
      // 04-12-2026 (CVCEC): chỉ ghi "Mức 1, Mức 2…" (EN "Level 1…"), không còn tên Mầm, Chồi, Lá, Cây
      b.appendChild(chuMuc);
      hangMuc.appendChild(b);
    });

    var h = tao("h2"); h.appendChild(tao("span", null, T("chonChuDe"))); the.appendChild(h);
    var hang = tao("div", "ln-chu-de-hang");
    hang.setAttribute("role", "group"); hang.setAttribute("aria-label", T("chonChuDe"));
    var cd = chuDeDangChon();
    if (!cd) the.appendChild(tao("p", "ln-tin", h15 ? T("bacTrong") : T("mucTrong")));
    chuDeDangHien().forEach(function (c) {
      var b = nut("ln-chu-de-nut", null, function () {
        if (S.dangNghe) return;
        S.chuDe = c.id; ghi(KHOA_CHU_DE, c.id);
        S.ht = { chuDe: c.id, so: 0, buoc: -1, diem: {} };
        dungPhat(); veMoi();
      });
      b.setAttribute("aria-pressed", cd && cd.id === c.id ? "true" : "false");
      b.appendChild(imgTrau(c.anh || "wave.png"));
      var ten = tao("span", "ln-chu-de-ten"); ten.lang = "vi"; ten.textContent = c.ten;
      b.appendChild(ten);
      if (c.tenEn) { var en = tao("span", "ln-chu-de-en", c.tenEn); en.lang = "en"; b.appendChild(en); }
      hang.appendChild(b);
    });
    the.appendChild(hang);
    var nhan = tao("label", "ln-hien-anh");
    var o = tao("input"); o.type = "checkbox"; o.checked = S.hienAnh;
    o.addEventListener("change", function () { S.hienAnh = o.checked; ghi(KHOA_ANH, o.checked ? "1" : "0"); document.body.classList.toggle("ln-an-tieng-anh", !S.hienAnh); });
    nhan.appendChild(o); nhan.appendChild(document.createTextNode(" " + T("hienAnh")));
    the.appendChild(nhan);
    hop.appendChild(the);
  }

  /* =====================================================================
     MỘT THẺ ĐỌC (dùng cho từ, câu và lượt của các bạn trong hội thoại)
     ===================================================================== */
  function chuMau(m, lop) {
    var p = tao("p", lop); p.lang = "vi";
    var r = S.ketQua[m.ma];
    if (!r) { p.textContent = m.chu; return p; }
    // Tô màu từng chữ theo kết quả: mỗi chữ của câu mẫu ứng với một hoặc nhiều tiếng (ví dụ số "4" = "bốn").
    var tu = m.chu.split(/(\s+)/), k = 0, hang = { dung: 0, "sai-thanh": 1, sai: 2, thieu: 3 };
    tu.forEach(function (w) {
      if (/^\s+$/.test(w) || !w) { p.appendChild(document.createTextNode(w)); return; }
      var n = ChamCau.tachTieng(w).length;
      if (!n) { p.appendChild(document.createTextNode(w)); return; }
      var xau = "dung";
      for (var i = 0; i < n && k < r.tieng.length; i++, k++) if (hang[r.tieng[k].ketQua] > hang[xau]) xau = r.tieng[k].ketQua;
      var s = tao("span", "ln-t ln-t-" + xau, w);
      s.title = T("chuGiai")[xau];
      p.appendChild(s);
    });
    return p;
  }

  function chuoiSao(n) { var t = ""; for (var i = 0; i < 3; i++) t += i < n ? "★" : "☆"; return t; }
  /** Kết quả một lần nói (04-12-2026): sao 1–3 + "Đúng rồi!" / "Thử lại nhé" + gợi ý ngắn; không hiện điểm số. */
  function veKetQuaCau(hop, m, r) {
    hop.textContent = "";
    if (!r) return;
    var sao = r.sao != null ? r.sao : ChamCau.saoCau(r);
    var o = tao("div", "ln-diem ln-diem-" + (sao >= 3 ? "tot" : sao === 2 ? "gan-dung" : "can-luyen"));
    o.appendChild(imgTrau(sao >= 3 ? "cheer.png" : sao === 2 ? "thumbs-up.png" : "thinking.png"));
    var chu = tao("div");
    var dong = tao("p", "ln-diem-so");
    var ss = tao("span", "ln-sao", chuoiSao(sao));
    ss.setAttribute("role", "img"); ss.setAttribute("aria-label", sao + " " + T("sao"));
    dong.appendChild(ss);
    dong.appendChild(tao("strong", "ln-nhan-sao", sao >= 3 ? T("saoDung") : T("saoThu")));
    chu.appendChild(dong);
    if (sao > 0) chu.appendChild(tao("p", "ln-khen", T("goiYSao")[sao]));
    var ng = tao("p", "ln-may-nghe");
    ng.appendChild(tao("span", null, T("mayNghe") + " "));
    var q = tao("q", null, r.nghe || T("khongNghe")); q.lang = "vi";
    ng.appendChild(q);
    chu.appendChild(ng);
    o.appendChild(chu);
    hop.appendChild(o);

    // Chú giải màu
    var cg = tao("p", "ln-chu-giai-mau");
    ["dung", "sai-thanh", "sai", "thieu"].forEach(function (k) {
      var dem = { dung: r.dung, "sai-thanh": r.saiThanh, sai: r.sai, thieu: r.thieu }[k];
      if (!dem && k !== "dung") return;
      cg.appendChild(tao("span", "ln-t ln-t-" + k, T("chuGiai")[k] + ": " + dem));
    });
    hop.appendChild(cg);

    // Tiếng sai dấu: mời sang luyện thanh
    var daCo = {};
    var hangNut = tao("div", "ln-the-nut");
    r.tieng.forEach(function (t) {
      if (t.ketQua !== "sai-thanh" || daCo[t.chu]) return;
      daCo[t.chu] = true;
      if (!tachTiengGhep(t.chu)) return;
      hangNut.appendChild(nut("ttv-nut-phu ln-nut-nho", "🎵 " + T("luyenThanh")(t.chu), function () { sangLuyenThanh(t.chu); }));
    });
    if (hangNut.childNodes.length) hop.appendChild(hangNut);
  }

  function khoaNutDoc(khoa) {
    var ds = document.querySelectorAll(".ln-nut-doc, .ln-chu-de-nut, .ln-ht-nut");
    for (var i = 0; i < ds.length; i++) { if (khoa) ds[i].setAttribute("disabled", ""); else ds[i].removeAttribute("disabled"); }
  }

  /* ---------- Ghi âm để nghe lại (chỉ Hội thoại, 04-12-2026) ----------
     MediaRecorder ghi song song với nhận dạng giọng nói của trình duyệt. Bản ghi chỉ là một đối tượng Blob trong bộ nhớ
     của trang (URL blob:), không lưu vào máy, không gửi đi; xoá khi ghi lại, khi nói chuyện lại và khi rời trang. */
  var banGhi = {};   // mã câu → URL blob
  function xoaBanGhi(ma) {
    Object.keys(banGhi).forEach(function (k) {
      if (ma && k !== ma) return;
      try { URL.revokeObjectURL(banGhi[k]); } catch (e) {}
      delete banGhi[k];
    });
  }
  window.addEventListener("pagehide", function () { xoaBanGhi(); });
  function batGhiAm() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return Promise.resolve(null);
    return navigator.mediaDevices.getUserMedia({ audio: true }).then(function (luong) {
      var manh = [], may;
      try { may = new MediaRecorder(luong); } catch (e) { luong.getTracks().forEach(function (t) { t.stop(); }); return null; }
      may.ondataavailable = function (e) { if (e.data && e.data.size) manh.push(e.data); };
      try { may.start(); } catch (e) { luong.getTracks().forEach(function (t) { t.stop(); }); return null; }
      return {
        dung: function () {
          return new Promise(function (xong) {
            var ket = function () {
              luong.getTracks().forEach(function (t) { t.stop(); });
              xong(manh.length ? new Blob(manh, { type: may.mimeType || manh[0].type || "audio/webm" }) : null);
            };
            if (may.state === "inactive") { ket(); return; }
            may.onstop = ket;
            try { may.stop(); } catch (e) { ket(); }
          });
        }
      };
    }, function () { return null; });
  }

  /** Thẻ đọc: m = { chu, en, ma }; loai = "tu" | "cau" | "ban"; xongCham(r) khi chấm xong.
   *  Luyện nói (04-12-2026): nghe mẫu → bấm 🎤 nói theo → chấm sao (ChamCau.saoCau). Lượt "ban" của Hội thoại
   *  ghi âm thêm để các bạn nghe lại giọng mình. */
  function theDoc(m, loai, xongCham) {
    var ghiAm = loai === "ban";
    var the = tao("article", "ln-the-cau ln-the-" + loai);
    var chuHop = tao("div", "ln-cau-chu-hop");
    chuHop.appendChild(chuMau(m, "ln-cau-chu" + (loai === "tu" ? " ln-cau-chu-to" : "")));
    if (m.en) { var en = tao("p", "ln-cau-en", m.en); en.lang = "en"; chuHop.appendChild(en); }
    the.appendChild(chuHop);

    var hang = tao("div", "ln-the-nut");
    var bNghe = nut("ttv-nut-phu ln-nut-nghe", "🔈 " + (ghiAm ? T("htNgheCau") : T("ngheMau")), function () {
      if (S.dangNghe) return;
      bNghe.classList.add("ln-dang-phat");
      phatGiong(m.ma, 1, m.chu).then(function () { bNghe.classList.remove("ln-dang-phat"); });
    });
    hang.appendChild(bNghe);
    if (!NhanDang) return theTuLuyen(the, m, loai, hang);
    var nhanNut = function () { return "🎤 " + (ghiAm ? (S.ketQua[m.ma] ? T("htGhiLai") : T("htGhi")) : (S.ketQua[m.ma] ? T("docLai") : T("doc"))); };
    var bDoc = nut("ttv-nut ln-nut-doc", nhanNut());
    hang.appendChild(bDoc);
    var bNgheLai = null;
    function veNutNgheLai() {
      if (!ghiAm) return;
      if (bNgheLai) { bNgheLai.remove(); bNgheLai = null; }
      if (!banGhi[m.ma]) return;
      bNgheLai = nut("ttv-nut-phu ln-nut-nghe ln-nut-nghe-lai", "▶ " + T("htNgheLai"), function () {
        if (S.dangNghe || !banGhi[m.ma]) return;
        dungPhat();
        var am = new Audio(banGhi[m.ma]);
        dangPhat = { am: am, hen: 0, xong: null };
        var r = am.play(); if (r && r.catch) r.catch(function () {});
      });
      hang.appendChild(bNgheLai);
    }
    veNutNgheLai();
    the.appendChild(hang);
    if (ghiAm) {
      the.appendChild(tao("p", "ln-ghi-chu-nho ln-ht-buoc", T("htBuoc")));
      the.appendChild(tao("p", "ln-ghi-chu-nho ln-ht-ban-ghi", "🔒 " + T("htBanGhi")));
    }

    var tam = tao("p", "ln-nghe-tam"); tam.lang = "vi"; tam.setAttribute("aria-live", "polite");
    the.appendChild(tam);
    var kq = tao("div", "ln-ket-qua"); kq.setAttribute("aria-live", "polite");
    the.appendChild(kq);
    if (S.ketQua[m.ma]) veKetQuaCau(kq, m, S.ketQua[m.ma]);

    bDoc.addEventListener("click", function () {
      if (S.dangNghe) return;
      dungPhat();
      S.dangNghe = true; khoaNutDoc(true);
      bDoc.textContent = "🎤 " + T("dangNghe"); bDoc.classList.add("ln-dang-ghi");
      tam.textContent = "";
      // Nhận dạng bắt đầu ngay trong cú chạm; ghi âm để nghe lại (Hội thoại) chạy song song
      var nghePromise = nghe(ChamCau.tachTieng(m.chu).length, function (s) { tam.textContent = s; });
      var ghi = ghiAm ? batGhiAm() : Promise.resolve(null);
      function dungGhi() {
        return ghi.then(function (g) { return g ? g.dung() : null; }).then(function (blob) {
          if (!ghiAm) return;
          xoaBanGhi(m.ma);
          if (blob) banGhi[m.ma] = URL.createObjectURL(blob);
        }, function () {});
      }
      nghePromise
        .then(function (ds) {
          var r = ChamCau.chamTotNhat(m.chu, ds);
          r.sao = ChamCau.saoCau(r);
          var cu = S.ketQua[m.ma];
          r.diemCao = Math.max(r.diem, cu ? (cu.diemCao != null ? cu.diemCao : cu.diem) : 0);
          r.saoCao = Math.max(r.sao, cu ? (cu.saoCao || 0) : 0);
          S.ketQua[m.ma] = r;
          if (window.LuyenNoi && typeof window.LuyenNoi.khiChamCau === "function") {
            try { window.LuyenNoi.khiChamCau({ cau: m.chu, loai: loai, diem: r.diem, sao: r.sao }); } catch (e) {}
          }
          return dungGhi().then(function () {
            xongNghe();
            chuHop.replaceChild(chuMau(m, "ln-cau-chu" + (loai === "tu" ? " ln-cau-chu-to" : "")), chuHop.firstChild);
            tam.textContent = "";
            veKetQuaCau(kq, m, r);
            if (ghiAm && !banGhi[m.ma]) kq.appendChild(tao("p", "ln-ghi-chu-nho", T("htKhongGhi")));
            veNutNgheLai();
            if (xongCham) xongCham(r);
          });
        })
        .catch(function (e) {
          dungGhi().then(function () {
            xongNghe();
            tam.textContent = "";
            veNutNgheLai();
            if (e && e.ma === "aborted") return;
            kq.textContent = "";
            kq.appendChild(tao("p", "ln-tin ln-tin-sai", loiNghe(e)));
          });
        });
      function xongNghe() {
        S.dangNghe = false; khoaNutDoc(false);
        bDoc.classList.remove("ln-dang-ghi");
        bDoc.textContent = nhanNut();
        if (!NhanDang) bDoc.disabled = true;
      }
    });
    return the;
  }

  /**
   * Tự luyện không micro (khách, người học cần cha mẹ đồng ý theo nơi ở, trình duyệt không hỗ trợ):
   * nghe mẫu → tự nói → nghe mẫu chậm → tự đánh giá bằng 3 mặt cười. Không ghi âm, không gửi gì đi,
   * không gọi TTV.ghiKetQua (tự đánh giá không tính vào kỹ năng Nói).
   */
  function theTuLuyen(the, m, loai, hang) {
    the.classList.add("ln-tu-luyen");
    var bCham = nut("ttv-nut-phu ln-nut-nghe ln-nut-cham", "🐢 " + T("ngheCham"), function () {
      bCham.classList.add("ln-dang-phat");
      phatGiong(m.ma, 0.75, m.chu).then(function () { bCham.classList.remove("ln-dang-phat"); });
    });
    hang.appendChild(bCham);
    the.appendChild(hang);
    if (loai !== "ban") the.appendChild(tao("p", "ln-ghi-chu-nho ln-tu-buoc", T("tuBuoc")));
    var hoi = tao("p", "ln-tu-hoi", T("tuHoi"));
    the.appendChild(hoi);
    var mat = tao("div", "ln-mat-hang");
    mat.setAttribute("role", "group"); mat.setAttribute("aria-label", T("tuHoi"));
    var ph = tao("p", "ln-tin ln-tu-phan-hoi"); ph.setAttribute("aria-live", "polite");
    function vePhanHoi() {
      var k = S.tuDanhGia[m.ma];
      ph.textContent = k ? T("tuPhanHoi")[k] : "";
      ph.hidden = !k;
      var ds = mat.querySelectorAll("button");
      for (var i = 0; i < ds.length; i++) ds[i].setAttribute("aria-pressed", ds[i].getAttribute("data-muc") === k ? "true" : "false");
    }
    [["de", "😀"], ["vua", "🙂"], ["kho", "😐"]].forEach(function (x) {
      var b = nut("ln-mat-nut", null, function () { S.tuDanhGia[m.ma] = x[0]; vePhanHoi(); });
      b.setAttribute("data-muc", x[0]);
      var e = tao("span", "ln-mat-bieu", x[1]); e.setAttribute("aria-hidden", "true");
      b.appendChild(e);
      b.appendChild(tao("span", "ln-mat-chu", T("tuDanhGia")[x[0]]));
      mat.appendChild(b);
    });
    the.appendChild(mat);
    the.appendChild(ph);
    vePhanHoi();
    return the;
  }

  /* =====================================================================
     THẺ LUYỆN TỪ, LUYỆN CÂU
     ===================================================================== */
  function veDanhSach(id, loai) {
    var hop = $("#ln-panel-" + id + "-noi-dung");
    if (!hop) return;
    hop.textContent = "";
    if (!veTrangThaiTai(hop)) return;
    veDauPanel(hop);
    var cd = chuDeDangChon();
    if (!cd) return;
    var the = tao("section", "ln-the");
    var h = tao("h2");
    h.appendChild(imgTrau(cd.anh || "wave.png", "ln-h2-trau"));
    var t = tao("span", null, cd.ten); t.lang = "vi"; h.appendChild(t);
    the.appendChild(h);
    the.appendChild(tao("p", "ln-ghi-chu-nho", loai === "tu" ? T("tuHuongDan") : T("cauHuongDan")));
    var ds = loai === "tu" ? cd.tu : cd.cau;
    if (!ds.length) the.appendChild(tao("p", "ln-tin", loai === "tu" ? T("tuTrong") : T("cauTrong")));
    var luoi = tao("div", loai === "tu" ? "ln-luoi-tu" : "ln-luoi-cau");
    ds.forEach(function (m) {
      luoi.appendChild(theDoc(m, loai, function () {
        ghiBatDau(cd, loai === "tu" ? "luyen-tu" : "luyen-cau");
        xetGuiDanhSach(cd, loai);
      }));
    });
    the.appendChild(luoi);
    hop.appendChild(the);
  }

  /* =====================================================================
     THẺ HỘI THOẠI CÙNG TRÂU CON
     ===================================================================== */
  function veHoiThoai() {
    var hop = $("#ln-panel-hoi-thoai-noi-dung");
    if (!hop) return;
    hop.textContent = "";
    if (!veTrangThaiTai(hop)) return;
    veDauPanel(hop);
    var cd = chuDeDangChon();
    if (!cd) return;
    if (S.ht.chuDe !== cd.id) S.ht = { chuDe: cd.id, so: 0, buoc: -1, diem: {} };
    var the = tao("section", "ln-the ln-ht");
    var h = tao("h2");
    h.appendChild(imgTrau("wave.png", "ln-h2-trau"));
    var t = tao("span", null, cd.ten); t.lang = "vi"; h.appendChild(t);
    the.appendChild(h);
    if (!cd.hoiThoai.length) { the.appendChild(tao("p", "ln-tin", T("htTrong"))); hop.appendChild(the); return; }

    if (cd.hoiThoai.length > 1) {
      var chon = tao("div", "ln-chip-hang");
      chon.setAttribute("role", "group"); chon.setAttribute("aria-label", T("htChon"));
      cd.hoiThoai.forEach(function (doan, i) {
        var b = nut("ln-chip ln-ht-nut", doan.ten, function () { dungPhat(); S.ht = { chuDe: cd.id, so: i, buoc: -1, diem: {} }; veHoiThoai(); });
        b.lang = "vi";
        b.setAttribute("aria-pressed", S.ht.so === i ? "true" : "false");
        chon.appendChild(b);
      });
      the.appendChild(chon);
    }
    var doan = cd.hoiThoai[Math.min(S.ht.so, cd.hoiThoai.length - 1)];
    var tieuDe = tao("p", "ln-ht-ten");
    var tv = tao("strong", null, doan.ten); tv.lang = "vi"; tieuDe.appendChild(tv);
    if (doan.tenEn) { var te = tao("span", "ln-cau-en", " · " + doan.tenEn); te.lang = "en"; tieuDe.appendChild(te); }
    the.appendChild(tieuDe);

    var khung = tao("div", "ln-ht-khung");
    the.appendChild(khung);
    var cuoi = tao("div", "ln-ht-cuoi");
    the.appendChild(cuoi);
    hop.appendChild(the);

    if (S.ht.buoc < 0) {
      khung.appendChild(dongTrau({ chu: "", en: "" }, true));
      cuoi.appendChild(nut("ttv-nut ln-nut-to ln-ht-nut", "💬 " + T("htBatDau"), function () { S.ht.buoc = 0; tienLen(doan, true); }));
      return;
    }
    veCacLuot(doan, khung, cuoi);
  }

  function dongTrau(l, cho) {
    var d = tao("div", "ln-ht-dong ln-ht-trau");
    d.appendChild(imgTrau(cho ? "wave.png" : "listening.png", "ln-ht-anh"));
    var b = tao("div", "ln-ht-bong");
    b.appendChild(tao("span", "ln-ht-ai", T("htTrau")));
    if (cho) { var p = tao("p", "ln-cau-chu", "…"); b.appendChild(p); d.appendChild(b); return d; }
    var c = tao("p", "ln-cau-chu", l.chu); c.lang = "vi"; b.appendChild(c);
    if (l.en) { var en = tao("p", "ln-cau-en", l.en); en.lang = "en"; b.appendChild(en); }
    var bn = nut("ttv-nut-phu ln-nut-nho", "🔈 " + T("ngheMau"), function () { if (!S.dangNghe) phatGiong(l.ma, 1, l.chu); });
    b.appendChild(bn);
    d.appendChild(b);
    return d;
  }

  /** Hiện các lượt tới lượt của các bạn tiếp theo; phát giọng Trâu Con nếu có. */
  function tienLen(doan, phat) {
    var L = doan.luot, phatDs = [];
    while (S.ht.buoc < L.length) {
      var l = L[S.ht.buoc];
      S.ht.buoc++;
      if (l.ai === "trau") phatDs.push(l);
      else break; // dừng ở lượt của các bạn (đã hiện)
    }
    veHoiThoai();
    var khung = $(".ln-ht-khung");
    if (khung && khung.lastChild && khung.lastChild.scrollIntoView) khung.lastChild.scrollIntoView({ block: "nearest", behavior: "smooth" });
    if (phat && phatDs.length) {
      var chuoi = Promise.resolve();
      phatDs.forEach(function (l) { chuoi = chuoi.then(function () { return phatGiong(l.ma, 1, l.chu); }); });
    }
  }

  function veCacLuot(doan, khung, cuoi) {
    var L = doan.luot, n = Math.min(S.ht.buoc, L.length);
    for (var i = 0; i < n; i++) {
      var l = L[i];
      if (l.ai === "trau") { khung.appendChild(dongTrau(l)); continue; }
      var d = tao("div", "ln-ht-dong ln-ht-ban");
      var b = tao("div", "ln-ht-bong ln-ht-bong-ban");
      b.appendChild(tao("span", "ln-ht-ai", i === n - 1 && S.ht.diem[i] == null ? T("htLuotBan") : T("htBan")));
      (function (vt) {
        b.appendChild(theDoc(l, "ban", function (r) {
          ghiBatDau(chuDeDangChon(), "hoi-thoai");
          S.ht.diem[vt] = r.diem;
          S.ht.sao = S.ht.sao || {};
          S.ht.sao[vt] = r.sao;
          var bt = $(".ln-ht-tiep");
          if (bt) { bt.disabled = false; bt.classList.add("ln-nhac"); }
        }));
      })(i);
      d.appendChild(b);
      khung.appendChild(d);
    }
    var hetLuot = S.ht.buoc >= L.length;
    var luotCuoi = L[n - 1];
    if (hetLuot && (!luotCuoi || luotCuoi.ai === "trau" || S.ht.diem[n - 1] != null)) {
      // Xong đoạn hội thoại
      var dsDiem = Object.keys(S.ht.diem).map(function (k) { return S.ht.diem[k]; }).filter(function (d) { return d >= 0; });
      var tb = dsDiem.length ? Math.round(dsDiem.reduce(function (a, b) { return a + b; }, 0) / dsDiem.length) : null;
      var dsSao = Object.keys(S.ht.diem).filter(function (k) { return S.ht.diem[k] >= 0 && S.ht.sao && S.ht.sao[k] != null; }).map(function (k) { return S.ht.sao[k]; });
      var saoTb = dsSao.length ? Math.round(dsSao.reduce(function (a, b) { return a + b; }, 0) / dsSao.length) : (tb != null ? saoTheoDiem(tb) : 0);
      // Gửi kết quả một lần cho mỗi lượt nói chuyện có điểm (chỉ khi có micro chấm, không gửi tự đánh giá)
      if (tb != null && !S.ht.daGui) {
        S.ht.daGui = true;
        var cdHt = chuDeDangChon(), baiHt = maBaiCua(cdHt), khoaHt = baiHt + "|hoi-thoai";
        guiKetQua({ bai: baiHt, hoatDong: "hoi-thoai", soTroChoi: 3, diem: tb, diemToiDa: 100, sao: saoTb, thoiGianGiay: giayTu(khoaHt) });
        delete S.batDau[khoaHt];
      }
      var xong = tao("div", "ln-trau");
      xong.appendChild(imgTrau("cheer.png"));
      xong.appendChild(tao("p", "ln-bong", tb == null ? T("htXongKhongDiem") : T("htXong")(saoTb)));
      cuoi.appendChild(xong);
      cuoi.appendChild(nut("ttv-nut-phu ln-nut-to ln-ht-nut", "↻ " + T("htLamLai"), function () {
        S.ht = { chuDe: S.ht.chuDe, so: S.ht.so, buoc: 0, diem: {} };
        L.forEach(function (l) { delete S.ketQua[l.ma]; xoaBanGhi(l.ma); });
        tienLen(doan, true);
      }));
      return;
    }
    // Đang chờ lượt của các bạn
    var cho = luotCuoi && luotCuoi.ai === "ban";
    if (cho) {
      cuoi.appendChild(tao("p", "ln-ghi-chu-nho", T("htGoiY")));
      var bt = nut("ttv-nut ln-nut-to ln-ht-tiep ln-ht-nut", T("htTiep") + " →", function () {
        if (S.dangNghe) return;
        if (S.ht.diem[n - 1] == null) S.ht.diem[n - 1] = -1; // bấm Tiếp khi chưa đọc: bỏ qua lượt này, không tính điểm
        if (S.ht.buoc >= L.length) { veHoiThoai(); return; }
        tienLen(doan, true);
      });
      cuoi.appendChild(bt);
    }
  }

  /* =====================================================================
     TẢI NỘI DUNG, VẼ, KHỞI ĐỘNG
     ===================================================================== */
  function veTrangThaiTai(hop) {
    if (S.nd && S.nd.chuDe.length) return true;
    hop.appendChild(tao("p", "ln-tin" + (S.loiTai ? " ln-tin-sai" : ""), S.loiTai ? T("loiTai") : T("dangTai")));
    return false;
  }

  function veMoi() {
    if (S.dangNghe) return;
    document.body.classList.toggle("ln-an-tieng-anh", !S.hienAnh);
    veDanhSach("luyen-tu", "tu");
    veDanhSach("luyen-cau", "cau");
    veHoiThoai();
  }

  function taiNoiDung() {
    var url = "/luyen-noi/noi-dung.txt";
    return fetch(url, { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.arrayBuffer(); })
      .then(function (ab) { return new TextDecoder("utf-8").decode(ab); })
      .then(function (van) {
        S.nd = ChamCau.docNoiDung(van);
        if (S.nd.loi.length && window.console) console.warn("luyen-noi/noi-dung.txt: có dòng máy chưa hiểu", S.nd.loi);
        if (!S.nd.chuDe.length) S.loiTai = true;
      })
      .catch(function (e) { S.loiTai = true; if (window.console) console.warn("Không tải được noi-dung.txt", e); });
  }

  function khoiDong() {
    if (!ChamCau) return;
    ganThe();
    daKhoiDong = true;
    baoDoiHuong();
    veMoi();
    taiNoiDung().then(veMoi);
    if (window.CONG && window.CONG.khiDoiChu) window.CONG.khiDoiChu(function () { veMoi(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", khoiDong);
  else khoiDong();
})();
