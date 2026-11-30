/*!
 * Phần bổ sung cho thẻ "Các góc học" của Guide book (/guide-book/#goc-<id>) – ba con đường, 30-11-2026.
 * Thẻ của mỗi góc đã lấy sẵn nội dung từ chung/gioi-thieu-goc.js (gioiThieu, buoc, mucTieu, hocXong, tongQuan, phan, thu).
 * Tệp này là CHỖ CHÈN THÊM nội dung hướng dẫn chuyển từ trang chủ của từng góc (Mục tiêu, Hướng dẫn cho cha mẹ & thầy cô…).
 * Mỗi góc một mảng phần, song ngữ như nguồn; phần nào thiếu bản tiếng Anh thì ghi en giống vi và báo CVCEC dịch.
 *   window.CONG_SO_TAY = {
 *     hatca: [
 *       { tieuDe: { vi: "Hướng dẫn cho cha mẹ & thầy cô", en: "Notes for parents and teachers" },
 *         doan: [{ vi: "…", en: "…" }],          // các đoạn văn (không bắt buộc)
 *         ds:   [{ vi: "…", en: "…" }] }          // danh sách gạch đầu dòng (không bắt buộc)
 *     ]
 *   };
 * Chữ chỉ là văn bản thuần (không HTML). Không ghi tên trẻ, phụ huynh.
 */
window.CONG_SO_TAY = window.CONG_SO_TAY || {};
