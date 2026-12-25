/*!
 * Giới thiệu từng góc học (cổng vietclass.cvcec.org): cách học (infographic) và tổng quan nội dung.
 * Số liệu lấy từ mã nguồn của từng góc (README, mục lục) ngày 15-11-2026. Sửa ở đây khi góc học thay đổi.
 * thu: bài học thử cho khách chưa đăng nhập.
 * congKhai: true thì ai cũng xem được trong cổng, không cần đăng nhập: cổng mở thẳng trang và trả lời góc học là hợp lệ.
 * luonGioiThieu: true thì lần nào vào góc cũng hiện màn giới thiệu trước (không nhớ "đã xem").
 * urlVao: trang mở khi bấm "Vào học" (mặc định là url của góc trong TTV_DANH_SACH).
 * vaoThang: true thì bấm vào góc mở thẳng trang của góc (khách: chế độ học thử), nút "Hướng dẫn" vẫn xem lại được giới thiệu.
 *   url   – trang mở trong khung khi bấm "Học thử";
 *   duong – các đường dẫn khách được mở trong chế độ học thử (cổng gửi cho góc học qua postMessage);
 *   ten   – tên bài học thử.
 *   Góc chưa có "thu" thì khách chỉ xem giới thiệu và được mời đăng nhập.
 */
window.CONG_GT = {
  baihoc: {
    gioiThieu: { vi: "Tiếng Việt cơ bản: lộ trình từ bảng chữ cái, âm, vần tới tập đọc. Mỗi bài là một chuỗi trò chơi cùng Trâu Con.", en: "Basic Vietnamese: a step-by-step path from the alphabet, sounds and rhymes to reading. Each lesson is a series of games with Trâu Con." },
    buoc: [
      { e: "👂", vi: "Nghe Trâu Con dẫn bài và đọc mẫu", en: "Listen as Trâu Con introduces the lesson and reads aloud" },
      { e: "🎮", vi: "Chơi lần lượt các trò chơi của bài", en: "Play the lesson's games one by one" },
      { e: "⭐", vi: "Mỗi trò được 1–3 sao: càng ít lỗi, càng nhiều sao", en: "Earn 1–3 stars per game: fewer mistakes, more stars" },
      { e: "🔁", vi: "Sau mỗi chặng có bài ôn tập", en: "Review lessons after each stage" },
      { e: "📝", vi: "In phiếu bài tập về nhà để luyện thêm", en: "Print the homework sheet for extra practice" }
    ],
    tongQuan: [
      { so: "80", vi: "bài học", en: "lessons" },
      { so: "12", vi: "bài ôn tập", en: "review lessons" },
      { so: "7–11", vi: "trò chơi mỗi bài", en: "games per lesson" }
    ],
    phan: [
      { vi: "Bài 1–2: bảng chữ cái, phụ âm ghép", en: "Lessons 1–2: the alphabet, consonant clusters" },
      { vi: "Bài 3–70: âm và vần", en: "Lessons 3–70: sounds and rhymes" },
      { vi: "Bài 71–80: tập đọc", en: "Lessons 71–80: reading" }
    ],
    vaoThang: true, // mở thẳng danh sách Bài 1–80; khách học thử Bài 1, bài khác ghi "Đăng nhập để học"
    thu: { url: "https://baihoc.cvcec.org/?phan=tieng-viet", duong: ["/", "/bai-1/"], ten: { vi: "Bài 1: Bảng chữ cái, nguyên âm và phụ âm", en: "Lesson 1: The alphabet, vowels and consonants" } }
  },
  vanhoa: {
    gioiThieu: { vi: "Văn hoá truyền thống: lễ Tết, phong tục và đời sống Việt qua bài đọc, từ mới và trò chơi.", en: "Traditional culture: Vietnamese festivals, customs and daily life through readings, new words and games." },
    buoc: [
      { e: "📜", vi: "Đọc thơ mở đầu cùng Trâu Con", en: "Read the opening poem with Trâu Con" },
      { e: "🔤", vi: "Học từ mới, từ khó", en: "Learn new and hard words" },
      { e: "📖", vi: "Đọc từng đoạn và trả lời câu hỏi", en: "Read each passage and answer questions" },
      { e: "🎮", vi: "Chơi trò ôn từ, xếp câu, điền từ", en: "Play word, sentence and fill-in games" },
      { e: "⭐", vi: "Mỗi trò được 1–3 sao", en: "Earn 1–3 stars per game" }
    ],
    tongQuan: [
      { so: "64", vi: "bài học (Bài 81–145)", en: "lessons (Lessons 81–145)" },
      { so: "10", vi: "trò chơi mỗi bài", en: "games per lesson" }
    ],
    phan: [
      { vi: "Lễ Tết: Giỗ Tổ Hùng Vương, Tết Đoan Ngọ, Tết Trung thu, Tết Nguyên đán…", en: "Festivals: Hùng Kings' Day, Đoan Ngọ, Mid-Autumn, Lunar New Year…" },
      { vi: "Gia đình, thầy cô và những ngày tri ân", en: "Family, teachers and days of gratitude" },
      { vi: "Ẩm thực, áo dài, văn hoá dân gian, ca dao, tục ngữ", en: "Food, áo dài, folk culture, folk verses and proverbs" },
      { vi: "Đời sống: nghề nghiệp, giao thông, sức khoẻ, thiên nhiên", en: "Daily life: jobs, transport, health, nature" }
    ],
    vaoThang: true, // mở thẳng danh sách Bài 81–145; khách học thử Bài 81
    thu: { url: "https://baihoc.cvcec.org/?phan=van-hoa", duong: ["/", "/bai-81/"], ten: { vi: "Bài 81: Ngày Nhà giáo Việt Nam – Tri ân cha mẹ", en: "Lesson 81: Vietnamese Teachers' Day – Thanking our parents" } }
  },
  vuihoc: {
    // 13-12-2026 (CVCEC): đổi tên "Tiếng Việt theo bậc – Chương trình CVCEC"; sách Vui học tiếng Việt Quyển 1–2 đã gỡ.
    gioiThieu: { vi: "Bài học Bậc 0–5 do Trường Tiếng Việt Của Em tự biên soạn cho người học từ 15 tuổi, tham chiếu Khung năng lực tiếng Việt dùng cho người nước ngoài. Có thêm tuyến Đọc – viết cho người đã nói được và bài xếp bậc.", en: "Level 0–5 lessons written by Trường Tiếng Việt Của Em for learners aged 15 and over, with reference to the Vietnamese Language Proficiency Framework for foreigners. There is also a reading & writing track for people who already speak, and a placement check." },
    buoc: [
      { e: "🎯", vi: "Nghe câu mục tiêu của bài", en: "Listen to the lesson goal" },
      { e: "👀", vi: "Xem mẫu", en: "Watch the example" },
      { e: "🎮", vi: "Chơi từng phần: chọn tranh, điền từ, xếp câu, đoạn nghe", en: "Play each part: pick the picture, fill the gap, order the sentence, listening" },
      { e: "⭐", vi: "Nhận sao và bưu thiếp văn hoá", en: "Get stars and a culture postcard" },
      { e: "➡️", vi: "Bài tiếp, hoặc ôn lại khi dưới 80%", en: "Next lesson, or review when under 80%" }
    ],
    tongQuan: [
      { so: "6", vi: "bậc: Bậc 0 đến Bậc 5", en: "levels: Level 0 to Level 5" },
      { so: "4", vi: "kỹ năng: Nghe, Nói, Đọc, Viết", en: "skills: Listening, Speaking, Reading, Writing" }
    ],
    phan: [
      { vi: "Bậc 0–1: làm quen và sơ cấp", en: "Levels 0–1: getting started and elementary" },
      { vi: "Bậc 2–5: sơ cấp, trung cấp, cao cấp", en: "Levels 2–5: elementary, intermediate, advanced" },
      { vi: "Đọc – viết cho người đã nói được; bài xếp bậc", en: "Reading & writing for people who already speak; placement check" }
    ],
    vaoThang: true, // trang chủ góc là danh sách bài theo bậc: mở thẳng, không qua màn giới thiệu
    thu: { url: "https://vuihoctiengviet.cvcec.org/", duong: ["/", "/chuong-trinh/cv-b0-01/"], ten: { vi: "Bậc 0 · Bài 1: Xin chào, tôi là…", en: "Level 0 · Lesson 1: Hello, I’m…" } }
  },
  vietnam: {
    gioiThieu: { vi: "Cùng Trâu Con đi dọc dải đất chữ S qua 31 trạm, từ Lũng Cú tới Đất Mũi Cà Mau, ghé cả quần đảo Hoàng Sa và Trường Sa.", en: "Travel the S-shaped land with Trâu Con through 31 stops, from Lũng Cú to Cà Mau Cape, including the Hoàng Sa and Trường Sa islands." },
    buoc: [
      { e: "🎬", vi: "Xem phim giới thiệu địa danh", en: "Watch a film about the place" },
      { e: "🔑", vi: "Ghi nhớ 3–4 ý chính", en: "Remember 3–4 key ideas" },
      { e: "🃏", vi: "Lật thẻ từ, có câu ví dụ", en: "Flip word cards with example sentences" },
      { e: "🎮", vi: "Chơi trò chơi của trạm", en: "Play the stop's game" },
      { e: "🍜", vi: "Ăn gì, có gì: món ăn, phong tục", en: "Food and customs of the place" },
      { e: "❓", vi: "Đố vui: đúng ít nhất 2/3 câu", en: "Quiz: get at least 2 of 3 right" },
      { e: "⭐", vi: "Nhận một ngôi sao vàng", en: "Earn a gold star" }
    ],
    tongQuan: [
      { so: "31", vi: "trạm khắp Việt Nam", en: "stops across Vietnam" },
      { so: "7", vi: "bước mỗi trạm", en: "steps per stop" },
      { so: "31", vi: "ngôi sao vàng để sưu tầm", en: "gold stars to collect" }
    ],
    phan: [
      { vi: "Có hộ chiếu, huy hiệu theo vùng miền", en: "With a passport and regional badges" },
      { vi: "Nút EN giải thích ngắn bằng tiếng Anh", en: "EN button for short English explanations" }
    ],
    vaoThang: true, // trang Khám phá Việt Nam có bản đồ, Tổng quan và Hướng dẫn: mở thẳng để khách thấy ngay bản đồ
    thu: { url: "https://vietnam.cvcec.org/", duong: ["/"], baiThu: "lung-cu", ten: { vi: "Trạm 1: Lũng Cú – Điểm cực Bắc", en: "Stop 1: Lũng Cú, the northern tip" } }
  },
  venhaem: {
    gioiThieu: { vi: "Ẩm thực Việt: học tiếng Việt qua 18 món ăn. Nghe giới thiệu món, học từ, vào bếp nấu từng bước cùng Trâu Con rồi chơi trò ôn từ.", en: "Vietnamese Food: learn Vietnamese through 18 dishes. Hear about each dish, learn its words, cook step by step with Trâu Con, then play word games." },
    buoc: [
      { e: "👂", vi: "Nghe giới thiệu món ăn", en: "Listen to the dish's introduction" },
      { e: "🔤", vi: "Học từ của món", en: "Learn the dish's words" },
      { e: "🍳", vi: "Nấu theo từng bước", en: "Cook step by step" },
      { e: "🗣️", vi: "Nhớ các bước rồi nói lại", en: "Remember the steps, then say them" },
      { e: "🎲", vi: "Chơi trò ôn từ", en: "Play word games" }
    ],
    tongQuan: [
      { so: "18", vi: "món ăn Việt", en: "Vietnamese dishes" }
    ],
    phan: [
      { vi: "Miền Bắc: Phở bò · Phở gà · Bún chả · Nem rán · Bún mọc · Phở cuốn · Mâm cơm chay · Xôi gấc", en: "The North: Phở bò · Phở gà · Bún chả · Nem rán · Bún mọc · Phở cuốn · Mâm cơm chay · Xôi gấc" },
      { vi: "Miền Trung: Bún bò Huế · Mì Quảng · Chè bắp · Cơm gà Hội An · Bánh xèo chay", en: "The Centre: Bún bò Huế · Mì Quảng · Chè bắp · Cơm gà Hội An · Bánh xèo chay" },
      { vi: "Miền Nam: Bánh mì · Gỏi cuốn · Cơm tấm · Canh chua cá · Bò lá lốt", en: "The South: Bánh mì · Gỏi cuốn · Cơm tấm · Canh chua cá · Bò lá lốt" }
    ],
    vaoThang: true, // 29-11-2026: góc Ẩm thực Việt của Làng; trang chủ là phần học qua món ăn
    thu: { url: "https://venhaem.cvcec.org/", duong: ["/", "/vao-bep/"], baiThu: "nem", ten: { vi: "Món 1: Nem rán", en: "Dish 1: Nem rán (crispy fried spring rolls)" } }
  },
  khobau: {
    gioiThieu: { vi: "Kho báu lời ông bà: thành ngữ, tục ngữ, ca dao qua trò chơi. Mỗi câu có nghĩa đen, nghĩa bóng, từ khó và ví dụ.", en: "A treasure of ancestors' sayings: idioms, proverbs and folk verses through games. Each saying has its literal and figurative meaning, hard words and examples." },
    buoc: [
      { e: "📖", vi: "Đọc câu, hiểu nghĩa đen và nghĩa bóng", en: "Read the saying, learn its literal and figurative meaning" },
      { e: "🔤", vi: "Xem từ khó, ví dụ, gợi ý tiếng Anh", en: "See hard words, examples and English hints" },
      { e: "✏️", vi: "4 bài luyện: Điền từ, Xếp câu, Hiểu nghĩa, Chọn tranh", en: "4 exercises: fill in, order the words, meaning, choose the picture" },
      { e: "🏆", vi: "Sưu tầm câu vào kho báu, nhận sao", en: "Collect sayings into your treasure and earn stars" },
      { e: "🎲", vi: "Chơi 7 trò chơi chung", en: "Play 7 shared games" }
    ],
    tongQuan: [
      { so: "60", vi: "câu: 20 thành ngữ, 20 tục ngữ, 20 ca dao", en: "sayings: 20 idioms, 20 proverbs, 20 folk verses" },
      { so: "4", vi: "bài luyện mỗi câu", en: "exercises per saying" },
      { so: "7", vi: "trò chơi chung", en: "shared games" }
    ],
    phan: [],
    // Góc một trang: mọi bài cùng một đường dẫn, nên học thử kiểm tra bằng mã bài (TTV.choPhepBai)
    thu: { url: "https://khobau.cvcec.org/#cau-tn01", duong: ["/"], baiThu: "tn01", ten: { vi: "Câu 1: Ếch ngồi đáy giếng", en: "Saying 1: Ếch ngồi đáy giếng (A frog at the bottom of a well)" } }
  },
  hatca: {
    gioiThieu: { vi: "Dành cho mọi bạn, kể cả bạn mới bắt đầu: học tiếng Việt qua đồng dao, vè, dân ca và hát ru. Vỗ tay theo nhịp mõ, hiểu lời, học thuộc, chơi trò chơi để nhớ, rồi chơi trò dân gian thật cùng gia đình.", en: "For every learner, including beginners: learn Vietnamese through traditional chants, folk rhymes, folk songs and lullabies. Clap to the beat, understand the words, learn them by heart, play games to remember, then play the real folk game with your family." },
    buoc: [
      { e: "🎵", vi: "Nghe và đọc theo nhịp mõ, vỗ tay mỗi tiếng", en: "Chant along to the woodblock beat, one clap per syllable" },
      { e: "🔍", vi: "Hiểu lời: thẻ từ cần biết và câu hỏi nhanh", en: "Understand the words: word cards and quick questions" },
      { e: "🧠", vi: "Nhớ lời: điền từ, xếp câu, che dần chữ", en: "Remember the lyrics: fill the gaps, put lines in order, hide the words" },
      { e: "🎮", vi: "Chơi mà nhớ: lật thẻ tìm vần, tiếp sức đọc bài", en: "Play to remember: rhyme memory cards and a line relay" },
      { e: "🤸", vi: "Cùng chơi: trò chơi dân gian thật với bạn bè, gia đình", en: "Play together: the real folk game with friends and family" },
      { e: "🎼", vi: "Học hát cùng giảng viên âm nhạc (video đang cập nhật)", en: "Learn to sing with a music teacher (video coming soon)" },
      { e: "⭐", vi: "Mỗi bước 1 sao, đủ 5 sao là thuộc bài", en: "1 star per step, 5 stars when you know the song" }
    ],
    tongQuan: [
      { so: "24", vi: "bài học", en: "lessons" },
      { so: "3", vi: "phần: Đồng dao, Vè, Dân ca & hát ru", en: "parts: Chants, Folk rhymes, Folk songs & lullabies" },
      { so: "6", vi: "bước, 5 sao mỗi bài", en: "steps, 5 stars per lesson" }
    ],
    phan: [
      { vi: "Đồng dao (Bài 1–12): vừa đọc vừa chơi", en: "Chants (Lessons 1–12): chant while you play" },
      { vi: "Vè và ca dao vui (Bài 13–16): vè chim, mèo trèo cây cau, lúa ngô, vè nói ngược", en: "Folk rhymes (Lessons 13–16): the bird rhyme, the cat up the areca tree, rice and corn, the topsy-turvy rhyme" },
      { vi: "Dân ca & hát ru (Bài 17–24): ba miền Bắc, Trung, Nam", en: "Folk songs & lullabies (Lessons 17–24): North, Central and South" }
    ],
    vaoThang: true, // trang chủ đã có Mục tiêu, Học xong, Tổng quan, Hướng dẫn
    thu: { url: "https://hatca.cvcec.org/", duong: ["/", "/bai.html"], baiThu: "dung-dang-dung-de", ten: { vi: "Bài 1: Dung dăng dung dẻ", en: "Lesson 1: Dung dăng dung dẻ (Walking hand in hand)" } }
  },
  cotich: {
    gioiThieu: { vi: "Trâu Con kể chuyện: 30 truyện cổ tích Việt Nam, mỗi ngày một truyện, đọc trong sách lật và chơi trò ôn từ.", en: "Trâu Con tells stories: 30 Vietnamese fairy tales, one a day, read in a flip book with word games." },
    buoc: [
      { e: "🧑‍🤝‍🧑", vi: "Gặp các nhân vật", en: "Meet the characters" },
      { e: "📖", vi: "Đọc truyện trong sách lật; chạm từ tô vàng để xem nghĩa", en: "Read the flip book; tap highlighted words for their meaning" },
      { e: "💌", vi: "Thông điệp và câu tục ngữ, ca dao", en: "The message, with a related saying" },
      { e: "🖼️", vi: "Xếp tranh và kể lại truyện", en: "Order the pictures and retell the story" },
      { e: "🔤", vi: "Đố từ, điền từ", en: "Word quiz and fill in the blanks" },
      { e: "💭", vi: "Tình huống và suy ngẫm: nếu là em, em sẽ làm gì?", en: "Situations and reflection: what would you do?" }
    ],
    tongQuan: [
      { so: "30", vi: "truyện cổ tích", en: "fairy tales" },
      { so: "8", vi: "phần mỗi truyện", en: "parts per story" }
    ],
    phan: [
      { vi: "Nút EN giải thích ngắn bằng tiếng Anh ở mọi phần", en: "EN button with short English explanations in every part" }
    ],
    // Góc một trang: mọi bài cùng một đường dẫn, nên học thử kiểm tra bằng mã bài (TTV.choPhepBai)
    thu: { url: "https://truyencotich.cvcec.org/#t01", duong: ["/"], baiThu: "t01", ten: { vi: "Ngày 1: Sự tích con trâu", en: "Day 1: The legend of the water buffalo" } }
  },
  cuocsong: {
    gioiThieu: { vi: "Nâng cao, dành cho các bạn đã đọc thông, viết được câu: thơ “Lên Sáu”, “Lên Tám” của Tản Đà. Nghe cô Hà đọc thơ và giảng, hiểu “Thơ nói gì?”, làm “Em làm được” rồi viết theo mức Dễ – Vừa – Khó. Mới bắt đầu thì học “Thơ lễ nghĩa” trong Bài 1–145 trước nhé.", en: "Advanced, for children who can read well and write sentences: Tản Đà's poems “Lên Sáu” and “Lên Tám”. Listen to cô Hà read and explain the verses, then write at an Easy, Medium or Hard level. Beginners start with the short poem game in Lessons 1–145." },
    buoc: [
      { e: "📜", vi: "Nghe cô Hà đọc thơ và đọc theo", en: "Listen to cô Hà read the poem and read along" },
      { e: "🎬", vi: "Xem Trâu Con kể ý nghĩa khổ thơ", en: "Watch Trâu Con explain what the verses mean" },
      { e: "👂", vi: "Nghe cô Hà giảng, chữ sáng theo giọng cô", en: "Listen to cô Hà's lesson as the words light up" },
      { e: "🖼️", vi: "Trả lời câu hỏi có tranh, nhận sao", en: "Answer picture questions and earn stars" },
      { e: "🙇", vi: "Em làm được: chọn việc làm ngoan", en: "Em làm được: choose the good thing to do" },
      { e: "✏️", vi: "Viết theo mức: Dễ, Vừa, Khó", en: "Write at your level: Easy, Medium, Hard" }
    ],
    tongQuan: [
      { so: "18", vi: "bài “Lên Sáu” (36 khổ)", en: "“Lên Sáu” lessons (36 verses)" },
      { so: "32", vi: "bài “Lên Tám” (64 khổ), đang thêm", en: "“Lên Tám” lessons (64 verses), more coming" },
      { so: "2", vi: "khổ thơ mỗi bài", en: "verses per lesson" }
    ],
    phan: [
      { vi: "Nút EN giải thích bằng tiếng Anh ở mọi phần", en: "EN button with English explanations in every part" }
    ],
    // Góc một trang: mọi bài cùng /kho.html#…, nên học thử kiểm tra bằng mã bài (TTV.choPhepBai)
    thu: { url: "https://cuocsong.cvcec.org/kho.html#lensau-1", duong: ["/", "/kho.html"], baiThu: "lensau-1", ten: { vi: "“Lên Sáu” – Bài 1: Học chữ nước ta", en: "“Lên Sáu” – Lesson 1: Learning our own language" } }
  },
  nguphap: {
    gioiThieu: { vi: "Nâng cao, dành cho các bạn đã đọc được câu ngắn: 37 bài ngữ pháp từ tiếng, từ, cụm từ đến câu và hội thoại. Mỗi bài 5 bước: Khởi động, Khám phá, Trò chơi, Luyện tập, Vận dụng, có Trâu Con chấm bài viết. Mới bắt đầu thì học Tiếng Việt cơ bản trước nhé.", en: "Advanced, for children who can read short sentences: 37 grammar lessons from syllables and words to phrases, sentences and conversation. Each lesson has 5 steps: Warm-up, Discover, Games, Practise, Apply, and Trâu Con checks the child's writing. Beginners start with Basic Vietnamese." },
    buoc: [
      { e: "🌱", vi: "Khởi động: một câu hỏi vui và bức tranh", en: "Warm-up: a fun question and a picture" },
      { e: "🔍", vi: "Khám phá 4 thẻ ví dụ", en: "Discover 4 example cards" },
      { e: "🎮", vi: "Trò chơi có hình: chọn tranh, xếp thẻ, chạm từ, xếp vào giỏ", en: "Picture games: choose, order cards, tap words, sort into baskets" },
      { e: "✏️", vi: "Luyện tập 3 câu, tự đối chiếu gợi ý", en: "Practise 3 questions and check the hints" },
      { e: "✍️", vi: "Vận dụng: viết về cuộc sống của em, Trâu Con chấm bài", en: "Apply: write about your own life and Trâu Con checks it" },
      { e: "⭐", vi: "Mỗi bước 1 sao, đủ 5 sao là xong bài", en: "1 star per step, 5 stars to finish a lesson" }
    ],
    tongQuan: [
      { so: "37", vi: "bài học", en: "lessons" },
      { so: "3", vi: "phần: Tập 1, Tập 2, Hiểu ý trong hội thoại", en: "parts: Part 1, Part 2, Understanding conversation" },
      { so: "8", vi: "chủ đề", en: "topics" },
      { so: "116", vi: "trò chơi có hình", en: "picture games" }
    ],
    phan: [
      { vi: "Tập 1 (Bài 1–16): từ và từ loại", en: "Part 1 (Lessons 1–16): words and word classes" },
      { vi: "Tập 2 (Bài 17–34): cụm từ và câu", en: "Part 2 (Lessons 17–34): phrases and sentences" },
      { vi: "Bài 35–37: hiểu ý trong hội thoại", en: "Lessons 35–37: understanding meaning in conversation" }
    ],
    vaoThang: true, // trang chủ Ngữ pháp đã có Mục tiêu, Học xong, Tổng quan, Hướng dẫn: mở thẳng
    // Khách học thử cũng vào trang chủ trước (Mục tiêu, Hướng dẫn), rồi mới chọn Bài 1.
    // Mọi bài cùng /bai.html#bai-N, nên học thử kiểm tra bằng mã bài (TTV.choPhepBai)
    thu: { url: "https://nguphap.cvcec.org/", duong: ["/", "/bai.html"], baiThu: "bai-1", ten: { vi: "Bài 1: Ngữ pháp quanh em", en: "Lesson 1: Grammar all around us" } }
  },
  luyennoi: {
    gioiThieu: { vi: "Luyện nói – Luyện thanh cùng Trâu Con: học bảng âm tiếng Việt (IPA) và cách ghép âm vần, luyện 6 thanh điệu, luyện từ, luyện câu, chơi Nghe phân biệt và nói chuyện với Trâu Con theo chủ đề. Máy nghe và chấm điểm từng chữ: đúng tô xanh, sai dấu tô cam; không có micro thì tự luyện theo mẫu. Có 4 mức từ bé tới lớn; vào từ Học theo bậc thì chủ đề người lớn theo Bậc 0–2.", en: "Speaking and tones with Trâu Con: learn the Vietnamese sound chart (IPA) and how to blend sounds into syllables, practise the 6 tones, words and sentences, and talk with Trâu Con by topic. The computer listens and scores every word: green is correct, orange is a wrong tone; without a microphone you practise with the model. 4 levels from little ones to teens; from Learn by level, adult topics by Level 0–2." },
    buoc: [
      { e: "🔈", vi: "Mở Bảng âm: nghe từng âm, xem cách ghép và đánh vần", en: "Open the Sound chart: hear each sound, see how to blend and spell" },
      { e: "🎵", vi: "Luyện thanh: đi cùng Trâu Con qua 6 nhân vật dấu thanh, nói theo và thu sao", en: "Tones: walk with Trâu Con past the 6 tone-mark characters, speak along and collect stars" },
      { e: "🌱", vi: "Chọn mức: Mức 1, 2, 3 hoặc 4 (vào từ Học theo bậc: chọn Bậc 0–2)", en: "Choose a level: Level 1, 2, 3 or 4 (from Learn by level: choose Level 0–2)" },
      { e: "📚", vi: "Chọn chủ đề: chào hỏi, gia đình, Tết…", en: "Choose a topic: greetings, family, Tết…" },
      { e: "👂", vi: "Nghe Trâu Con đọc mẫu", en: "Listen to Trâu Con read the model" },
      { e: "🎤", vi: "Bấm 🎤 nói theo, nhận 1–3 sao", en: "Press 🎤, say it and get 1–3 stars" },
      { e: "🎵", vi: "Sai dấu thì sang Luyện thanh tiếng đó", en: "Wrong tone? Practise that syllable's tone" },
      { e: "💬", vi: "Nói chuyện cùng Trâu Con theo lượt", en: "Take turns talking with Trâu Con" }
    ],
    mucTieu: [
      { vi: "Nghe và nhận ra các âm của tiếng Việt: âm đầu, nguyên âm, vần, âm cuối", en: "Hear and recognise Vietnamese sounds: initials, vowels, rhymes and finals" },
      { vi: "Phân biệt và đọc đúng 6 thanh: ngang, huyền, ngã, hỏi, sắc, nặng", en: "Tell apart and say the 6 tones correctly: ngang, huyền, ngã, hỏi, sắc, nặng" },
      { vi: "Biết ghép âm đầu, vần và thanh thành tiếng, đánh vần theo cách của lớp tiếng Việt", en: "Blend initial, rhyme and tone into a syllable and spell it the way Vietnamese class does" },
      { vi: "Mạnh dạn nói từ, câu ngắn và trò chuyện theo chủ đề gần gũi", en: "Speak words, short sentences and simple conversations on everyday topics with confidence" }
    ],
    hocXong: [
      { vi: "Đọc được một tiếng với đủ 6 thanh và tự nghe ra mình đọc đúng hay chưa", en: "Read a syllable in all 6 tones and hear for yourself whether it is right" },
      { vi: "Tự đánh vần một tiếng mới, ví dụ: bờ – a – ba – huyền – bà", en: "Spell out a new syllable on your own, e.g. bờ – a – ba – huyền – bà" },
      { vi: "Đọc bảng âm tiếng Việt theo ký hiệu IPA, biết chỗ giọng Hà Nội và giọng Sài Gòn khác nhau", en: "Read the Vietnamese sound chart in IPA and know where Hà Nội and Sài Gòn accents differ" },
      { vi: "Tự tin chào hỏi, giới thiệu bản thân và nói chuyện ngắn bằng tiếng Việt", en: "Greet people, introduce yourself and hold a short conversation in Vietnamese with confidence" }
    ],
    tongQuan: [
      { so: "4", vi: "mức, từ dưới 6 tuổi tới 13 tuổi trở lên", en: "levels, from under 6 to 13 and older" },
      { so: "30", vi: "chủ đề", en: "topics" },
      { so: "6", vi: "nhân vật dấu thanh trên đường đi học", en: "tone-mark characters on the road to school" }
    ],
    phan: [
      { vi: "Bảng âm (IPA): âm đầu, nguyên âm, vần, âm cuối, thanh điệu, có loa đọc mẫu và cách ghép âm vần", en: "Sound chart (IPA): initials, vowels, rhymes, finals and tones, with model audio and syllable blending" },
      { vi: "Luyện thanh – Đường đi học của Trâu Con: 6 con đường có hình giống hệt 6 dấu thanh; giọng của em hiện thành dấu chân Trâu Con", en: "Tones – Trâu Con's road to school: 6 roads shaped exactly like the 6 tone marks; your voice appears as Trâu Con's hoofprints" },
      { vi: "Luyện từ, Luyện câu: mỗi chủ đề 8 từ, 5 câu", en: "Words and sentences: 8 words and 5 sentences per topic" },
      { vi: "Hội thoại cùng Trâu Con: 4–8 lượt mỗi đoạn", en: "Talk with Trâu Con: 4–8 turns per conversation" },
      { vi: "Nghe phân biệt: nghe Trâu Con đọc rồi chọn đúng tiếng trong nhóm dễ lẫn (dấu thanh, âm đầu, vần), không cần micro", en: "Listen and choose: hear Trâu Con say a syllable and pick it from a group that is easy to mix up (tones, initials, rhymes); no microphone needed" },
      { vi: "Chấm câu cần Chrome, Edge hoặc Safari và tài khoản không cần cha mẹ đồng ý theo nơi ở; giọng đọc được gửi tới dịch vụ nhận dạng của Google hoặc Apple, CVCEC không lưu. Không có micro thì tự luyện: nghe mẫu, nói theo, nghe chậm, tự đánh giá", en: "Scoring needs Chrome, Edge or Safari and an account that does not need parental consent where you live; your voice goes to Google's or Apple's recognition service, and CVCEC keeps nothing. Without a microphone, practise on your own: listen, repeat, listen slowly, rate yourself" }
    ],
    // Lần nào vào góc cũng hiện màn giới thiệu trước (cách học, mục tiêu, học xong em sẽ…); bấm "Vào học" / "Học thử" mới mở trang.
    luonGioiThieu: true,
    // Góc một trang: khách học thử được dùng cả trang Luyện nói
    // Vào học / Học thử: mở thẳng thẻ Luyện thanh (thẻ đầu tiên), để bé đi lần lượt từ trái sang phải
    urlVao: "https://vietclass.cvcec.org/luyen-noi/#luyen-thanh",
    thu: { url: "https://vietclass.cvcec.org/luyen-noi/#luyen-thanh", duong: ["/luyen-noi/"], ten: { vi: "Luyện nói – Luyện thanh: Luyện thanh, Bảng âm, Luyện từ", en: "Speaking & Tones: tones, sound chart, words" } }
  },
  trienlam: {
    gioiThieu: { vi: "Triển lãm Em học tiếng Việt: trang vở và bài đọc của các bạn nhỏ trong lớp học của trường.", en: "The Em học tiếng Việt exhibition: notebook pages and readings by young learners in the school's classes." },
    buoc: [
      { e: "📒", vi: "Xem trang vở của các bạn", en: "Look at the learners' notebook pages" },
      { e: "📻", vi: "Nghe bài đọc trên máy cát-xét của lớp", en: "Listen to readings on the class cassette player" },
      { e: "💬", vi: "Học theo cách các bạn viết và đọc", en: "Learn from how they write and read" }
    ],
    tongQuan: [],
    phan: [
      { vi: "Tài liệu chỉ để xem, không tải về", en: "Materials are for viewing only, not for download" },
      { vi: "Ai cũng xem được, không cần đăng nhập", en: "Open to everyone, no sign-in needed" }
    ],
    congKhai: true // xem công khai trong cổng, không cần đăng nhập (17-11-2026)
  }
};
