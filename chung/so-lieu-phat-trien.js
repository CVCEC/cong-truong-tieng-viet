/*!
 * Số liệu cho biểu đồ "Hành trình phát triển" / "Our growth" ở trang /gioi-thieu/ (Đợt 5, CVCEC 04-12-2026).
 * Vẽ bằng /chung/bieu-do-phat-trien.js. CVCEC tự điền số liệu ở tệp này; không sửa mã vẽ.
 *
 * QUY TẮC: chỉ ghi số liệu ĐÃ CÔNG BỐ, kèm nguồn (đường dẫn) và ngày lấy. Không ước đoán, không làm tròn thêm.
 * Chuỗi nào chưa có số liệu thì để diem: [] – trang tự hiện "Số liệu đang cập nhật".
 *
 * Cách điền một chuỗi:
 *   diem: [ { nam: <năm, số>, giaTri: <số> }, ... ]   // mỗi năm một điểm
 *   nguon: { ten: "<tên trang/tài liệu>", url: "https://...", ngayLay: "NN-TT-NNNN" }
 * Sau khi sửa tệp này, nâng số ?v= của so-lieu-phat-trien.js trong gioi-thieu/index.html.
 *
 * Ghi chú 04-12-2026: lúc soạn, máy làm việc KHÔNG mở được https://leadingurbanchange.cvcec.org/ và https://cvcec.org/
 * (mạng của phiên làm việc chặn hai tên miền này), tìm trên web cũng không thấy số liệu công khai.
 * Vì vậy hai chuỗi dưới đây chưa có số; CVCEC điền theo số liệu đang công bố trên trang của mình.
 */
window.CONG_SO_LIEU_PHAT_TRIEN = {
  // Ngày cập nhật số liệu gần nhất (NN-TT-NNNN). null = chưa có số liệu.
  capNhat: null,
  chuoi: [
    {
      id: "leading-urban-change",
      ten_vi: "Leading Urban Change",
      ten_en: "Leading Urban Change",
      // Đơn vị của giá trị, ví dụ "người tham gia" / "participants" – CVCEC ghi đúng như trang nguồn.
      donVi_vi: "",
      donVi_en: "",
      nguon: { ten: "leadingurbanchange.cvcec.org", url: "https://leadingurbanchange.cvcec.org/", ngayLay: "" },
      diem: []
    },
    {
      id: "viet-youth",
      ten_vi: "Viet Youth Readiness Hub",
      ten_en: "Viet Youth Readiness Hub",
      donVi_vi: "",
      donVi_en: "",
      nguon: { ten: "cvcec.org", url: "https://cvcec.org/", ngayLay: "" },
      diem: []
    }
  ],
  // Mốc đã công bố (không phải số liệu). Nguồn: bài báo đã đăng ở trang Tin tức của cổng.
  moc: [
    {
      ngay: "19-04-2026",
      vi: "CVCEC ra mắt Viet Youth Readiness Hub (Nhóm Tuổi trẻ Việt) và Lớp tiếng Việt cộng đồng cho trẻ em",
      en: "CVCEC launches the Viet Youth Readiness Hub and a community Vietnamese class for children",
      nguon: { ten: "Báo ảnh Việt Nam", url: "https://vietnam.vnanet.vn/vietnamese/tin-van/ton-vinh-tieng-viet-boi-dap-coi-nguon-cho-the-he-tre-nguoi-viet-tai-canada-441338.html" }
    }
  ]
};
