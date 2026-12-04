/*
 * Kịch bản video hoạt hình (MP4) của trang Gợi ý hoạt động học (/hoat-dong/).
 * Lời tiếng Việt KHÔNG nằm ở đây: công cụ lấy nguyên văn tên và các bước (ten, cac_buoc) trong du-lieu.js,
 * nên video luôn bám đúng dữ liệu hoạt động. Tệp này chỉ có bản dịch tiếng Anh cho phụ đề EN
 * (dịch sát từng bước; câu mẫu tiếng Việt trong ngoặc kép giữ nguyên, kèm nghĩa tiếng Anh).
 *
 * Làm video cho một hoạt động khác:
 *   1. Thêm một mục <slug> với en.buoc = [[tiêu đề, nội dung], …] đủ và đúng thứ tự các bước trong du-lieu.js.
 *   2. node tools/tao-can-doc.js            (thêm câu cần đọc cho robot giọng: hoat-dong/am-thanh/<slug>-<số>.mp3)
 *   3. node tools/dung-video-hoat-dong.js <slug>   (dựng MP4, ảnh bìa, phụ đề VI/EN, cập nhật video.js)
 *   Khi robot đã đọc xong câu: chạy lại bước 3 (một lệnh) để chèn giọng vào video.
 * Trang không nạp tệp này (chỉ công cụ và bài kiểm tra dùng).
 */
var HD_VIDEO_KICH_BAN = {
  "tim-nguoi": {
    en: {
      buoc: [
        ["Prepare the grid", "Give each learner a 3×3 grid. Each box is a prompt with a picture, for example \"có em trai\" (has a younger brother) or \"biết bơi\" (can swim)."],
        ["Model the question", "The teacher and the class turn a prompt into a question with the frame có … không: \"Bạn có em trai không?\" (Do you have a younger brother?) The class reads it together, paying attention to the tones."],
        ["Mingle and ask", "Learners walk around the room; each one asks a classmate only one question. If the classmate answers \"Có, mình có em trai.\" (Yes, I have a younger brother.), write that classmate's name in the box."],
        ["Ask one more question", "For every \"Có\" (Yes) answer, ask one more question such as \"Em trai bạn mấy tuổi?\" (How old is your younger brother?) and note a short answer."],
        ["Report back", "Learners go back to their seats and share: \"Bạn ấy có em trai. Em trai bạn ấy năm tuổi.\" (This classmate has a younger brother. The brother is five.) The class sees who completed the grid."]
      ]
    }
  },
  "chinh-ta-tiep-suc": {
    en: {
      buoc: [
        ["Post the text", "Tape one copy of the text on the wall for each group, far from the desks. Groups of 3–4 sit together with one sheet of paper."],
        ["Set the roles", "One learner is the Runner, one is the Writer. Rules: the Runner may not write, and the Writer may not stand up. Swap roles every two sentences."],
        ["Run, read, remember", "The Runner goes to the wall, reads and memorises a chunk, then comes back and reads it to the Writer. Read each syllable clearly, with its full tone."],
        ["Ask and check the tone marks", "The Writer asks again: \"Chữ chợ có dấu gì?\" (Which tone mark does \"chợ\" have?), \"Viết tr hay ch?\" (Is it tr or ch?) The whole group checks the tone marks and punctuation."],
        ["Compare and retell", "Groups compare their copy with the original, count errors sentence by sentence, then say the main idea of the text in one sentence."]
      ]
    }
  },
  "bowling-van": {
    en: {
      buoc: [
        ["Set up the lane", "Stand the pins in a triangle at the end of an open space. Draw a rhyme chart on the board: an, inh, ông."],
        ["Model one turn", "The teacher rolls the ball, picks up a fallen pin and reads: \"Bàn – vần an!\" (Bàn – the \"an\" rhyme!)"],
        ["Roll and read", "Teams take turns. The roller reads every pin they knock down; the team helps when needed."],
        ["Sort into rhyme groups", "The team sticks each syllable under the right rhyme group on the board."],
        ["Read the chart", "The whole class reads each rhyme group aloud and adds one new syllable to each group, possibly changing the tone: ban, bán, bàn, bạn."]
      ]
    }
  }
};
if (typeof module !== "undefined" && module.exports) module.exports = HD_VIDEO_KICH_BAN;
