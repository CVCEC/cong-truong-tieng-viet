/*!
 * Số liệu cho mục "Hành trình phát triển" / "Our growth" ở trang /gioi-thieu/ (Đợt 5, CVCEC 04-12-2026).
 * Vẽ bằng /chung/bieu-do-phat-trien.js. CVCEC sửa số liệu ở tệp này; không sửa mã vẽ.
 *
 * QUY TẮC: chỉ ghi số liệu ĐÃ CÔNG BỐ, chép nguyên văn từ nguồn (en = nguyên văn tiếng Anh của nguồn,
 * vi = bản dịch), kèm nguồn (đường dẫn) và ngày lấy. Không ước đoán, không làm tròn thêm.
 * Số liệu trên các trang nguồn KHÔNG theo năm, nên trang dùng thẻ số liệu và biểu đồ cột theo hạng mục.
 * Nhóm nào chưa có số: để the: [] – trang hiện "Số liệu đang cập nhật".
 * Không có thẻ và không có biểu đồ nào: trang ẩn phần số liệu, chỉ giữ dòng mốc thời gian.
 * Sau khi sửa tệp này, nâng số ?v= của so-lieu-phat-trien.js trong gioi-thieu/index.html.
 *
 * Lấy ngày 04-12-2026 từ:
 *   https://leadingurbanchange.cvcec.org/ (Final report · Leading Urban Change 2026)
 *   https://www.cvcec.org/programs/viet-youth-readiness-hub
 * CVCEC xác nhận 04-12-2026: "1 trong 15 dự án" là đúng (có dự án hai người chung); số bài học dùng 436
 * (tổng bài học và hoạt động trên các góc, theo cvcec.org) thay cho số 70 của báo cáo Leading Urban Change.
 */
(function () {
  var LUC = { ten: "leadingurbanchange.cvcec.org", url: "https://leadingurbanchange.cvcec.org/", ngayLay: "04-12-2026" };
  var VYRH = { ten: "cvcec.org – Viet Youth Readiness Hub", url: "https://www.cvcec.org/programs/viet-youth-readiness-hub", ngayLay: "04-12-2026" };

  window.CONG_SO_LIEU_PHAT_TRIEN = {
    capNhat: "04-12-2026",
    // Thẻ số liệu theo chương trình. so = con số đúng như nguồn ghi (giữ dấu "+").
    nhom: [
      {
        id: "leading-urban-change",
        ten: "Leading Urban Change 2026",
        nguon: LUC,
        the: [
          { so: "1/15", vi: "dự án (16 người tham gia) trong khoá Leading Urban Change 2026", en: "1 of 15 projects (16 participants) in the Leading Urban Change 2026 cohort" },
          { so: "300+", vi: "học sinh, thanh niên và phụ huynh được tiếp cận qua cẩm nang định hướng", en: "students, youth and parents reached with orientation guides" },
          { so: "436", vi: "bài học và hoạt động miễn phí trên các góc học của Trường Tiếng Việt Của Em", en: "free lessons and activities across the corners of Trường Tiếng Việt Của Em", nguon: { ten: "cvcec.org", url: "https://www.cvcec.org/", ngayLay: "04-12-2026" } },
          { so: "15+", vi: "thủ lĩnh thanh niên được tập huấn trực tiếp", en: "youth leaders trained in person" },
          { so: "10+", vi: "đối tác tổ chức tại Canada và Việt Nam", en: "institutional partners in Canada and Vietnam" },
          { so: "3", vi: "tỉnh bang có giáo viên tình nguyện", en: "provinces with volunteer teachers" }
        ]
      },
      {
        id: "viet-youth",
        ten: "Viet Youth Readiness Hub",
        nguon: VYRH,
        the: [
          { so: "10", vi: "thủ lĩnh thanh niên 16–20 tuổi: 2 đồng trưởng nhóm và 8 người hướng dẫn", en: "youth leaders aged 16–20: 2 co-leads and 8 mentors" },
          { so: "15+", vi: "thủ lĩnh thanh niên được tập huấn", en: "youth leaders trained" },
          { so: "4", vi: "học sinh lớp 12 khoá trước nhận thư mời và học bổng đại học (Waterloo, Guelph, Saskatchewan, Toronto Metropolitan University)", en: "Grade 12 students from last year's cohort received offers and scholarships from Waterloo, Guelph, Saskatchewan and Toronto Metropolitan University", nguon: LUC }
        ]
      }
    ],
    // Biểu đồ cột theo hạng mục (không theo năm).
    bieuDo: [
      {
        id: "hoc-vien",
        tieuDe_vi: "Học viên các lớp CVCEC",
        tieuDe_en: "Learners in CVCEC classes",
        ghiChu_vi: "Số học viên lớp trực tiếp và trực tuyến theo nơi học. Toronto: khoá đầu, tháng 12-2026.",
        ghiChu_en: "In-person and online class participants by location. Toronto = first intake, December 2026.",
        // Trang nguồn trích: "Source: CVCEC Annual Report 2025–2026."
        nguon: { ten: "leadingurbanchange.cvcec.org (CVCEC Annual Report 2025–2026)", url: LUC.url, ngayLay: "04-12-2026" },
        hangMuc: [
          { vi: "PEI · Charlottetown (học trực tiếp)", en: "PEI · Charlottetown (in person)", giaTri: 24 },
          { vi: "PEI · Summerside (trực tuyến)", en: "PEI · Summerside (online)", giaTri: 7 },
          { vi: "Toronto · trẻ em", en: "Toronto · children", giaTri: 6 },
          { vi: "Toronto · người lớn", en: "Toronto · adults", giaTri: 10 }
        ]
      }
    ],
    // Mốc đã công bố (không phải số liệu).
    moc: [
      { ngay: "06-12-2024", vi: "CVCEC được thành lập, là tổ chức phi lợi nhuận liên bang", en: "CVCEC incorporated as a federal not-for-profit", nguon: LUC },
      { ngay: "19-04-2026", vi: "CVCEC ra mắt Viet Youth Readiness Hub (Nhóm Tuổi trẻ Việt) và Lớp tiếng Việt cộng đồng cho trẻ em", en: "CVCEC launches the Viet Youth Readiness Hub and a community Vietnamese class for children",
        nguon: { ten: "Báo ảnh Việt Nam", url: "https://vietnam.vnanet.vn/vietnamese/tin-van/ton-vinh-tieng-viet-boi-dap-coi-nguon-cho-the-he-tre-nguoi-viet-tai-canada-441338.html" } },
      { ngay: "Xuân 2026", ngay_en: "Spring 2026", vi: "Được chọn vào Leading Urban Change (1/15 dự án, 16 người tham gia); hoàn thành chương trình 12 tuần vào tháng 6", en: "Selected for Leading Urban Change (1 of 15 projects, 16 participants); 12-week program completed in June", nguon: LUC },
      { ngay: "01-06-2026", vi: "Các lớp ở PEI gia nhập CVCEC: 31 em từ 5 đến 14 tuổi", en: "PEI classes join CVCEC — 31 children aged 5–14", nguon: LUC },
      { ngay: "12-2026", ngay_en: "December 2026", vi: "Lớp học trực tiếp đầu tiên tại North York Central Library: 6 trẻ em và 10 người lớn ở khoá đầu", en: "First in-person classes at North York Central Library — 6 children and 10 adults in the first intake", nguon: LUC }
    ]
  };
})();
