/*!
 * Hướng dẫn của từng góc học trong Guide book (/guide-book/#goc-<id>) – ba con đường, đợt 2 (30-11-2026).
 * Nội dung gom NGUYÊN VĂN từ trang chủ của từng góc (các góc không còn trang hướng dẫn riêng).
 * Thẻ góc đã có sẵn phần lấy từ chung/gioi-thieu-goc.js; tệp này là phần bổ sung, hiện ngay dưới đó.
 * Mỗi góc một mảng khối: { khoa, tieuDe: {vi, en}, html: {vi, en} }
 *   khoa: tong-quan | muc-tieu | hoc-xong | dong-hanh | cha-me | khac (tiêu đề trống thì Guide book dùng nhãn theo khoa)
 *   html: chỉ các thẻ p, ul, li, b, strong, em, img (đã lọc khi gom). Thiếu một bản ngôn ngữ thì Guide book hiện bản còn lại,
 *   gắn lang tương ứng; không tự dịch.
 * Kho báu: mục "Bảy trò chơi" chuyển từ trang chủ Kho báu về đây (Đợt H, CVCEC 04-12-2026; chép nguyên văn từ app.js của khobautiengviet).
 * Kho báu: mục "Ba anh em khác nhau thế nào?" vẫn ở trang Kho báu (CVCEC giữ, 30-11-2026), nên không chép vào đây.
 * Ẩm thực Việt (Đợt H, 04-12-2026; chỉ có bản tiếng Anh): chuyển từ trang chủ venhaem các ý của "Tổng quan" và "Hướng dẫn · Study guide"
 *   không trùng với khối sẵn có và không nhắc chương trình chuyến đi đang tạm ẩn (host family, video, coffee talk); bỏ các ý còn lại.
 * Khám phá Việt Nam: câu ghi chú của mục "Dành cho bố mẹ / thầy cô" trong Cài đặt (js/app.js) chuyển về cuối khối "Hướng dẫn cho cha mẹ & thầy cô" (Đợt H, 04-12-2026).
 * Ngữ pháp, Hát cùng Trâu Con (07-12-2026, CVCEC): nút "Gợi ý cho cha mẹ & thầy cô" trong bài đã bỏ; gợi ý theo từng bài sinh tự động
 *   vào chung/goi-y-goc.js (node tools/tao-goi-y-goc.js), Guide book hiện ở cuối thẻ góc. Câu nhắc tới nút trong khối "cha-me" đổi theo.
 * Không ghi tên trẻ, phụ huynh.
 */
window.CONG_SO_TAY = {
 "baihoc": [
  {
   "khoa": "dong-hanh",
   "tieuDe": {
    "vi": "",
    "en": ""
   },
   "html": {
    "vi": "<p>Chào các bạn! Mình là Trâu Con. Các bạn chọn một bài để cùng mình học và chơi nhé!</p>",
    "en": "<p>Hello! I'm Trâu Con, the little buffalo. Choose a lesson to learn and play with me!</p>"
   }
  },
  {
   "khoa": "tong-quan",
   "tieuDe": {
    "vi": "",
    "en": ""
   },
   "html": {
    "vi": "<p>Bài 1–80: bảng chữ cái, âm, vần, tập đọc, kèm 12 bài ôn tập.</p>",
    "en": "<p>Lessons 1–80: the alphabet, sounds, rhymes and reading, plus 12 review lessons.</p>"
   }
  }
 ],
 "cotich": [
  {
   "khoa": "cha-me",
   "tieuDe": {
    "vi": "Mỗi ngày khoảng 20 phút",
    "en": "About 20 minutes a day"
   },
   "html": {
    "vi": "<p>Gặp nhân vật → đọc sách lật → thông điệp → bốn trò chơi → viết suy ngẫm. Tiến độ được lưu trên máy của các bạn.</p>",
    "en": "<p>Meet the characters → read the flip book → the message → four games → write a reflection. Your progress is saved on this device.</p>"
   }
  },
  {
   "khoa": "cha-me",
   "tieuDe": {
    "vi": "Dành cho bố mẹ và thầy cô · Mỗi ngày một truyện, khoảng 20 phút",
    "en": "For parents and teachers · One story a day, about 20 minutes"
   },
   "html": {
    "vi": "<ul><li><b>Nhân vật</b>: xem tranh bìa, làm quen các nhân vật. Hỏi con: “Con đoán truyện sẽ kể chuyện gì?”</li><li><b>Đọc truyện</b>: sách lật từng trang. Chữ tô vàng là <b>từ cần nhớ</b>; chạm vào để xem nghĩa, nghe đọc và cất vào Sổ từ. Nút “Nghe đọc” đọc to cả trang.</li><li><b>Thông điệp</b>: lời nhắn nhủ của câu chuyện (có câu tục ngữ liên quan nếu có).</li><li><b>Xếp tranh</b>: xếp tranh đúng thứ tự, sau đó con nhìn tranh <b>kể lại</b> bằng lời của mình. Đây là phần luyện nói quan trọng nhất.</li><li><b>Đố từ</b> và <b>Điền từ</b>: ôn từ cần nhớ trong truyện.</li><li><b>Tình huống</b>: câu hỏi trắc nghiệm về cách các nhân vật hành xử, và “nếu là con, con sẽ làm gì?”.</li><li><b>Suy ngẫm</b>: chọn cảm xúc và viết vài câu. Bấm “Sao chép” để gửi bài cho thầy cô qua tin nhắn.</li></ul>",
    "en": "<ul><li><b>Characters</b>: look at the cover picture and meet the characters. Ask: “What do you think the story will be about?”</li><li><b>Read</b>: a flip book, one page at a time. Yellow words are <b>words to remember</b>; tap one to see its meaning, hear it and save it to the word book. The “Listen to this page” button reads the whole page aloud in Vietnamese.</li><li><b>Message</b>: what the story teaches (with a related Vietnamese saying when there is one).</li><li><b>Order</b>: put the pictures in the right order, then look at them and <b>retell</b> the story in your own words. This is the most important speaking practice.</li><li><b>Word quiz</b> and <b>Fill in</b>: review the words to remember from the story.</li><li><b>Situations</b>: multiple-choice questions about how the characters behave, and “what would you do?”.</li><li><b>Reflect</b>: choose a feeling and write a few sentences. Press “Copy” to send the writing to your teacher by message.</li></ul>"
   }
  },
  {
   "khoa": "khac",
   "tieuDe": {
    "vi": "Ngôi sao và tiến độ",
    "en": "Stars and progress"
   },
   "html": {
    "vi": "<p>Mỗi truyện có 6 ngôi sao. Truyện hôm nay là truyện đầu tiên chưa đủ sao. Các truyện đều mở sẵn để thầy cô chọn truyện theo bài học. Tiến độ lưu trên trình duyệt của từng máy, không cần đăng nhập; đổi máy hoặc xoá dữ liệu trình duyệt thì bắt đầu lại.</p>",
    "en": "<p>Each story has 6 stars. Today's story is the first story that does not have all its stars yet. All stories are open, so teachers can choose one to match a lesson. Progress is saved in the browser on each device, with no sign-in needed; on a new device, or after clearing browser data, you start again.</p>"
   }
  },
  {
   "khoa": "khac",
   "tieuDe": {
    "vi": "Gợi ý tiếng Anh",
    "en": "English help"
   },
   "html": {
    "vi": "<p>Chọn <b>EN · English</b> (nút ở góc trên, hoặc nút EN của cổng) để chuyển toàn bộ lời hướng dẫn sang tiếng Anh; lời truyện, từ cần nhớ và câu hỏi về truyện vẫn giữ tiếng Việt. Nghĩa tiếng Anh của từ cần nhớ luôn có khi chạm vào từ.</p>",
    "en": "<p>With <b>EN · English</b> selected (the button at the top, or the portal's EN button), all instructions are in English, while the story text, words to remember and questions about the story stay in Vietnamese, because they are what you are learning. Every word to remember shows its English meaning when you tap it.</p>"
   }
  },
  {
   "khoa": "tong-quan",
   "tieuDe": {
    "vi": "Về nội dung",
    "en": "About the stories"
   },
   "html": {
    "vi": "<p>Ba mươi truyện cổ tích, truyền thuyết và ngụ ngôn dân gian Việt Nam được Trường Tiếng Việt Của Em kể lại ngắn gọn cho trẻ 5–12 tuổi. Một số chi tiết đáng sợ trong bản gốc được kể nhẹ nhàng hơn. Bố mẹ có thể kể thêm bản đầy đủ khi con lớn hơn.</p>",
    "en": "<p>Thirty Vietnamese folk tales, legends and fables, retold briefly by Trường Tiếng Việt Của Em for children aged 5–12 and beginners of all ages. Some frightening details of the original versions are told more gently. Families can tell the full version later.</p>"
   }
  }
 ],
 "cuocsong": [
  {
   "khoa": "tong-quan",
   "tieuDe": {
    "vi": "Bài thơ “Lên Sáu”",
    "en": "The poem “Lên Sáu”"
   },
   "html": {
    "vi": "<p>Nhà thơ Tản Đà viết bài thơ “Lên Sáu” năm 1919 cho các bạn nhỏ sáu tuổi mới đi học. Mỗi khổ thơ là một bài học cuộc sống: yêu chữ nước mình, biết ơn cha mẹ, lễ phép, giữ gìn sức khoẻ và tìm hiểu thế giới quanh em.</p>",
    "en": "<p>“Lên Sáu” (Turning Six) is a poem the poet Tản Đà wrote in 1919 for six-year-olds starting school. Each lesson teaches a life lesson: loving your language, thanking your parents, being polite, keeping healthy and exploring the world. Choose a lesson to listen to cô Hà, follow her words and answer the questions.</p>"
   }
  },
  {
   "khoa": "tong-quan",
   "tieuDe": {
    "vi": "Bài thơ “Lên Tám”",
    "en": "The poem “Lên Tám”"
   },
   "html": {
    "vi": "<p>“Lên Tám” là bài thơ tiếp theo nhà thơ Tản Đà viết cho các bạn nhỏ, dành cho các bạn lớn hơn. Bài thơ dạy về con người và sự học, lòng biết ơn ông cha và cha mẹ, chữ Hiếu, tình anh em, họ hàng và việc chăm chỉ học hành.</p>",
    "en": "<p>“Lên Tám” (Turning Eight) is the next poem Tản Đà wrote for children, for slightly older learners. It talks about people and learning, thanking our ancestors and parents, love for your parents, brothers and sisters, family, and studying hard. In each lesson, cô Hà reads and explains two verses.</p>"
   }
  },
  {
   "khoa": "tong-quan",
   "tieuDe": {
    "vi": "",
    "en": ""
   },
   "html": {
    "vi": "<p>Mỗi bài có hai khổ thơ. Ở mỗi bài, các bạn:</p><ul><li>nghe cô Hà đọc thơ và đọc theo,</li><li>nghe cô Hà giảng, chữ sáng theo giọng cô,</li><li>xem Trâu Con kể, hiểu “Thơ nói gì?”, làm câu hỏi “Em làm được”,</li><li>trả lời câu hỏi có tranh và viết theo mức Dễ – Vừa – Khó (ở các bài đã soạn đủ).</li></ul>",
    "en": "<p>Each lesson has two verses. In each lesson, you:</p><ul><li>listen to cô Hà read the poem and read along,</li><li>listen to cô Hà’s lesson while the words light up with her voice,</li><li>watch Trâu Con retell it, learn “What does the poem say?” and answer the “I can do it” questions,</li><li>answer picture questions and write at the Easy – Medium – Hard level (in completed lessons).</li></ul>"
   }
  },
  {
   "khoa": "khac",
   "tieuDe": {
    "vi": "",
    "en": ""
   },
   "html": {
    "vi": "<p><b>Nâng cao</b> · dành cho các bạn đã đọc thông, viết được câu. Mới bắt đầu? Các bạn học “Thơ lễ nghĩa” trong Bài 1–145 trước nhé: mỗi bài một đoạn thơ, Trâu Con giải thích ngắn và hỏi một việc làm ngoan.</p>",
    "en": "<p><b>Advanced</b> · for learners who can read fluently and write sentences. Just starting? Please learn “Thơ lễ nghĩa” (Poems of good manners) in Lessons 1–145 first: each lesson has one short verse, a short explanation from Trâu Con and one question about a good deed.</p>"
   }
  }
 ],
 "hatca": [
  {
   "khoa": "dong-hanh",
   "tieuDe": {
    "vi": "Chào các bạn! Mình là Trâu Con.",
    "en": "Hello everyone! I'm Trâu Con."
   },
   "html": {
    "vi": "<p>Ngày nhỏ, ông bà và cha mẹ mình lớn lên cùng những câu <b>đồng dao</b>, bài <b>vè</b> và <b>lời ru</b>. Ở góc học này, mình cùng các bạn <b>vỗ tay theo nhịp</b>, đọc cho thuộc, <b>chơi trò chơi</b> để nhớ lời, rồi mang bài về chơi cùng gia đình và bạn bè nhé!</p><ul><li><b>24</b> bài học</li><li><b>3</b> phần</li><li><b>5</b> bước, 5 sao mỗi bài</li><li><b>1</b> trò chơi cùng nhau mỗi bài</li></ul>",
    "en": "<p>Sing with Trâu Con teaches Vietnamese through traditional children's chants (đồng dao), folk list-rhymes (vè), folk songs and lullabies. Short lines, a strong beat and rhyme help learners say every syllable and tone clearly, and remember new words without effort. Every lesson has 5 steps: Listen &amp; chant along, Understand the words, Remember the lyrics, Play to remember, and Play together – a real folk game or a family challenge.</p><p>Vietnamese grandparents and parents grew up with <b>đồng dao</b> chants, <b>vè</b> rhymes and <b>lullabies</b>. In this corner, let's <b>clap to the beat</b> together, read until we know the words by heart, <b>play games</b> to remember them, then take each song home to play with family and friends!</p><ul><li><b>24</b> lessons</li><li><b>3</b> parts</li><li><b>5</b> steps, 5 stars per lesson</li><li><b>1</b> game to play together in each lesson</li></ul>"
   }
  },
  {
   "khoa": "muc-tieu",
   "tieuDe": {
    "vi": "Mục tiêu học tập",
    "en": "Learning goals"
   },
   "html": {
    "vi": "<p><b>Góc học này dành cho ai?</b></p><p>Dành cho <b>mọi bạn học tiếng Việt</b>, kể cả bạn mới bắt đầu. Bạn chưa đọc thông thì nghe và đọc theo nhịp; bạn đọc được rồi thì tự đọc, điền từ và học thuộc.</p><p><b>Góc học giúp các bạn</b></p><ul><li><b>Nói tròn tiếng, rõ dấu thanh</b>: mỗi tiếng một nhịp vỗ tay; câu ngắn 4–5 tiếng nên dễ đọc theo.</li><li><b>Nghe ra vần và nhịp</b>: <em>dẻ – trẻ</em>, <em>quê – dê</em>. Đây là nền tảng để đọc trôi chảy và làm thơ sau này.</li><li><b>Thuộc lòng lời bài</b>: đọc hoặc hát trọn bài mà không cần nhìn.</li><li><b>Thêm vốn từ</b>: người thân trong họ hàng (<em>cậu, mợ</em>…), con vật, đồ vật, công việc ở làng quê; từ láy và tiếng đệm vui như <em>xì xà xì xụp</em>.</li><li><b>Hiểu văn hoá Việt</b>: trò chơi dân gian đi kèm đồng dao, dân ca các miền, lời ru của bà, của mẹ.</li><li><b>Gắn kết gia đình</b>: hát cùng ông bà, cha mẹ; hỏi xem ngày nhỏ ông bà đã chơi trò gì.</li></ul>",
    "en": "<p><b>Who is this corner for?</b></p><p>For <b>everyone learning Vietnamese</b>, including complete beginners. If you can't read fluently yet, listen and chant along to the beat; if you can read, read on your own, fill in the words and learn them by heart.</p><p><b>This corner helps you</b></p><ul><li><b>Say each syllable fully, with clear tones</b>: one clap per syllable; short 4–5 syllable lines are easy to follow.</li><li><b>Hear rhyme and rhythm</b>: <em>dẻ – trẻ</em>, <em>quê – dê</em>. This is the foundation for fluent reading and, later, writing poems.</li><li><b>Know the words by heart</b>: say or sing the whole piece without looking.</li><li><b>Grow your vocabulary</b>: family members (<em>cậu, mợ</em>…), animals, objects and village work; reduplicated words and fun filler sounds like <em>xì xà xì xụp</em>.</li><li><b>Understand Vietnamese culture</b>: folk games that go with the chants, folk songs of each region, lullabies of grandmothers and mothers.</li><li><b>Bring the family together</b>: sing with grandparents and parents; ask what games they played as children.</li></ul>"
   }
  },
  {
   "khoa": "hoc-xong",
   "tieuDe": {
    "vi": "Học xong, các bạn có thể",
    "en": "After this corner, you can"
   },
   "html": {
    "vi": "<p><b>Đồng dao</b></p><p>Phần 1 · Bài 1–12</p><ul><li>Đọc thuộc các bài đồng dao, <b>đúng nhịp, rõ dấu thanh</b>.</li><li><b>Chơi được trò chơi dân gian</b> đi kèm: dắt tay đi chơi, chi chi chành chành, kéo cưa lừa xẻ, rồng rắn lên mây…</li><li>Tìm được <b>các tiếng cùng vần</b> trong bài.</li><li>Hiểu từ chỉ người thân, con vật, đồ vật quen thuộc ở làng quê.</li></ul><p><b>Vè</b></p><p>Phần 2 · Bài 13–16</p><ul><li>Đọc vè <b>vui, đúng nhịp</b>; nhớ tên nhiều loài chim, con vật, cây trái.</li><li>Đọc vui bài đồng dao <b>chú kiến leo cành</b>, nhận ra các câu lặp lại và đổi chỗ.</li><li>Nhận ra cách vè <b>tả đặc điểm</b> để đoán ra tên.</li><li><b>Tự đặt thêm 2–4 câu vè</b> về con vật hoặc đồ vật em thích.</li></ul><p><b>Dân ca &amp; hát ru</b></p><p>Phần 3 · Bài 17–24</p><ul><li><b>Hát theo</b> một số làn điệu dân ca, hát ru Bắc Bộ, Trung Bộ (xứ Huế), Nam Bộ.</li><li>Nhận ra <b>lời ru</b>; hát ru em bé, ru búp bê.</li><li>Biết bài hát đến từ <b>miền nào</b> của Việt Nam.</li></ul><p><b>Cuối góc học</b>, các bạn chọn 3 bài thuộc nhất để đọc, hát tặng ông bà trong một buổi gọi video hoặc dịp Tết.</p>",
    "en": "<p><b>Children's chants (Đồng dao)</b></p><p>Part 1 · Lessons 1–12</p><ul><li>Say the chants by heart, <b>on the beat, with clear tones</b>.</li><li><b>Play the folk games</b> that go with them: walking hand in hand, catch the finger, sawing the log, the dragon-snake…</li><li>Find <b>the rhyming words</b> in each chant.</li><li>Understand words for family members, animals and everyday things in the countryside.</li></ul><p><b>Folk list-rhymes (Vè)</b></p><p>Part 2 · Lessons 13–16</p><ul><li>Say the rhymes <b>cheerfully, on the beat</b>; remember the names of many birds, animals and crops.</li><li>Chant the rhyme about <b>the little ant climbing branches</b> and notice the lines that repeat and swap.</li><li>Notice how a rhyme <b>describes features</b> so you can guess the name.</li><li><b>Make up 2–4 lines of your own</b> about an animal or object you like.</li></ul><p><b>Folk songs &amp; lullabies (Dân ca &amp; hát ru)</b></p><p>Part 3 · Lessons 17–24</p><ul><li><b>Sing along</b> with some folk songs and lullabies from the North, the Centre (Huế) and the South.</li><li>Recognise <b>a lullaby</b>; sing a baby or a doll to sleep.</li><li>Know <b>which region</b> of Vietnam a song comes from.</li></ul><p><b>At the end of the corner</b>, choose the 3 pieces you know best and say or sing them for your grandparents on a video call or at Tết.</p>"
   }
  },
  {
   "khoa": "tong-quan",
   "tieuDe": {
    "vi": "Tổng quan nội dung",
    "en": "Course overview"
   },
   "html": {
    "vi": "<p><b>24 bài, chia thành 3 phần</b></p><p><b>Phần 1 · Đồng dao Bài 1–12 · 12 bài</b></p><p>Vừa đọc vừa chơi: dắt tay, kéo cưa, bắt ngón tay…</p><p>Dung dăng dung dẻ Chi chi chành chành Kéo cưa lừa xẻ Nu na nu nống Tập tầm vông Rồng rắn lên mây Thả đỉa ba ba Lộn cầu vồng Xỉa cá mè Con vỏi con voi Bà còng đi chợ trời mưa Ông giẳng ông giăng</p><p><b>Phần 2 · Vè Bài 13–16 · 4 bài</b></p><p>Vè và đồng dao kể chuyện: tên chim, mèo và chuột, cây trái, chú kiến leo cành… đọc vui, nhớ nhanh</p><p>Vè chim Con mèo mà trèo cây cau Lúa ngô là cô đậu nành Con kiến mà leo cành đa</p><p><b>Phần 3 · Dân ca &amp; hát ru Bài 17–24 · 8 bài</b></p><p>Làn điệu dân ca ba miền và lời ru của bà, của mẹ</p><p>Bắc kim thang Ru em (hát ru xứ Huế) Trống cơm Cò lả Cái ngủ mày ngủ cho lâu Lý ngựa ô Ru con Ví dầu</p><p><b>Mỗi bài học có 6 bước</b></p><ul><li><b>Nghe &amp; đọc theo</b> Vỗ tay theo nhịp mõ, đọc theo từng tiếng</li><li><b>Hiểu lời</b> Thẻ từ cần biết và câu hỏi nhanh</li><li><b>Nhớ lời</b> Điền từ, xếp câu, che dần chữ</li><li><b>Chơi mà nhớ</b> Lật thẻ tìm vần, tiếp sức đọc bài</li><li><b>Cùng chơi</b> Trò chơi dân gian thật và thử thách cho cả nhà</li><li><b>Học hát cùng giảng viên</b> Thầy cô dạy nhạc hát mẫu từng câu (video đang cập nhật)</li><li><b>Nhận sao</b> 5 bước đầu mỗi bước 1 sao, đủ 5 sao là thuộc bài</li></ul>",
    "en": "<p><b>24 lessons in 3 parts</b></p><p><b>Part 1 · Children's chants (Đồng dao) Lessons 1–12 · 12 lessons</b></p><p>Chant while you play: walking hand in hand, sawing, catching fingers…</p><p>Dung dăng dung dẻ Chi chi chành chành Kéo cưa lừa xẻ Nu na nu nống Tập tầm vông Rồng rắn lên mây Thả đỉa ba ba Lộn cầu vồng Xỉa cá mè Con vỏi con voi Bà còng đi chợ trời mưa Ông giẳng ông giăng</p><p><b>Part 2 · Folk list-rhymes (Vè) Lessons 13–16 · 4 lessons</b></p><p>Rhymes that tell and list: birds, the cat and the mouse, crops, a little ant climbing branches… fun to say, quick to remember</p><p>Vè chim Con mèo mà trèo cây cau Lúa ngô là cô đậu nành Con kiến mà leo cành đa</p><p><b>Part 3 · Folk songs &amp; lullabies (Dân ca &amp; hát ru) Lessons 17–24 · 8 lessons</b></p><p>Folk songs from the three regions and the lullabies of grandmothers and mothers</p><p>Bắc kim thang Ru em (hát ru xứ Huế) Trống cơm Cò lả Cái ngủ mày ngủ cho lâu Lý ngựa ô Ru con Ví dầu</p><p><b>Each lesson has 6 steps</b></p><ul><li><b>Listen &amp; chant along</b> Clap to the woodblock beat, chant syllable by syllable</li><li><b>Understand the words</b> Word cards and quick questions</li><li><b>Remember the words</b> Fill in words, order the lines, hide words step by step</li><li><b>Play to remember</b> Rhyme-matching cards, relay reading</li><li><b>Play together</b> A real folk game and challenges for the whole family</li><li><b>Sing with a teacher</b> A music teacher sings each line for you (videos coming soon)</li><li><b>Earn stars</b> 1 star for each of the first 5 steps; 5 stars means you know the piece</li></ul>"
   }
  },
  {
   "khoa": "cha-me",
   "tieuDe": {
    "vi": "Hướng dẫn cho cha mẹ & thầy cô",
    "en": "Guide for parents & teachers"
   },
   "html": {
    "vi": "<p><b>Mỗi buổi học</b></p><ul><li><b>Ngắn mà đều</b>: 10–15 phút mỗi ngày tốt hơn một buổi dài mỗi tuần.</li><li><b>Một bài trong 2–3 ngày</b>: ngày đầu Nghe và Hiểu lời; ngày sau Nhớ lời và Chơi mà nhớ; ngày cuối Cùng chơi và đọc thuộc cho cả nhà nghe.</li><li><b>Nghe nhiều trước khi thuộc</b>: cho bé đọc theo nhịp vài lần, chưa vội bắt thuộc lòng.</li><li><b>Học theo thứ tự trong mỗi phần</b>; ba phần có thể học xen nhau.</li></ul><p><b>Đồng hành cùng bé</b></p><ul><li><b>Khen trước, sửa sau.</b> Bé đọc sai dấu thì đợi bé đọc xong rồi cùng đọc lại câu đó.</li><li><b>Vỗ tay, dậm chân theo nhịp.</b> Vừa vận động vừa đọc giúp bé nhớ lâu hơn.</li><li><b>Đưa bài vào sinh hoạt</b>: đọc trên xe, lúc tắm, hát ru trước giờ ngủ.</li><li><b>Kể chuyện ngày xưa</b>: ông bà, cha mẹ kể ngày nhỏ đã chơi trò này ở đâu, với ai.</li><li><b>Dị bản là chuyện bình thường.</b> Nhà mình thuộc bản khác thì cứ đọc cho bé nghe: “Ở quê ông bà đọc thế này”.</li></ul><p><b>Với thầy cô</b></p><ul><li>Dùng một bài đồng dao <b>3 phút</b> để mở đầu buổi học hoặc chuyển hoạt động.</li><li>Chiếu bước <b>Nghe &amp; đọc theo</b> lên màn hình, cả lớp vỗ tay đọc theo nhịp mõ.</li><li>Cho cả lớp chơi trò dân gian của bài vào giờ ra chơi hoặc buổi sinh hoạt.</li><li>Mục <b>“Gợi ý cho cha mẹ &amp; thầy cô theo từng bài”</b> ở cuối thẻ này: cách dẫn dắt và câu hỏi mở rộng cho từng bước.</li></ul><p><b>Sao và dữ liệu</b></p><ul><li>Mỗi bài có <b>5 sao</b>, mỗi bước một sao.</li><li>Sao lưu trên máy đang học. Góc học <b>không ghi âm, không thu giọng</b> của bé.</li><li>Khi học trong Trường Tiếng Việt Của Em bằng tài khoản, điểm của các trò chơi được ghi vào <b>Góc học tập của em</b>. Học thử thì không ghi gì.</li><li>Bé học lại bài bất cứ lúc nào; sao đã có vẫn giữ nguyên.</li></ul><p>Tiếng mõ, tiếng trống trong góc học phát sau khi bé chạm nút. Trên iPad, nhớ bật tiếng và tắt chế độ im lặng nhé. Khi chưa có giọng đọc của trường, nút Nghe tạm dùng giọng đọc tiếng Việt của máy.</p>",
    "en": "<p><b>Each session</b></p><ul><li><b>Short and regular</b>: 10–15 minutes a day beats one long session a week.</li><li><b>One piece over 2–3 days</b>: day one Listen and Understand; next day Remember and Play to remember; last day Play together and perform it for the family.</li><li><b>Listen a lot before memorising</b>: chant along to the beat a few times; no rush to learn it by heart.</li><li><b>Follow the order within each part</b>; the three parts can be mixed.</li></ul><p><b>Learning alongside</b></p><ul><li><b>Praise first, correct later.</b> If a tone is wrong, wait until the end, then read that line again together.</li><li><b>Clap and stamp to the beat.</b> Moving while chanting helps the words stick.</li><li><b>Make it part of daily life</b>: chant in the car, at bath time, sing a lullaby at bedtime.</li><li><b>Share old stories</b>: grandparents and parents tell where and with whom they played this game as children.</li><li><b>Different versions are normal.</b> If your family knows another version, say it too: “This is how we said it in our hometown”.</li></ul><p><b>For teachers</b></p><ul><li>Use a <b>3-minute</b> chant to open a lesson or switch activities.</li><li>Show the <b>Listen &amp; chant along</b> step on screen and have the class clap along to the woodblock.</li><li>Let the class play the lesson's folk game at break time or during class activities.</li><li>The <b>“Tips for parents &amp; teachers, lesson by lesson”</b> section at the end of this card has ways to guide and extension questions for each step.</li></ul><p><b>Stars and data</b></p><ul><li>Each lesson has <b>5 stars</b>, one per step.</li><li>Stars are saved on the device being used. This corner <b>does not record audio or collect voices</b>.</li><li>When learning in Trường Tiếng Việt Của Em with an account, game scores are saved to <b>My learning corner</b> (Góc học tập của em). Nothing is saved in trial mode.</li><li>Lessons can be repeated any time; stars already earned are kept.</li></ul><p>The woodblock and drum sounds play after you tap a button. On iPad, turn the sound on and switch off silent mode. Until the school's recordings are ready, the Listen button uses the device's Vietnamese voice.</p>"
   }
  }
 ],
 "khobau": [
  {
   "khoa": "tong-quan",
   "tieuDe": {
    "vi": "",
    "en": ""
   },
   "html": {
    "vi": "<p>Thành ngữ, tục ngữ, ca dao là những lời hay ý đẹp ông bà để lại. Các bạn cùng Trâu Con đọc, hiểu nghĩa và chơi để sưu tầm đủ 60 viên ngọc nhé!</p>",
    "en": "<p>Vietnamese idioms (thành ngữ), proverbs (tục ngữ) and folk poems (ca dao) are wise and beautiful words passed down by our grandparents. Read them with Trâu Con, learn what they mean and play games to collect all 60 gems!</p>"
   }
  },
  {
   "khoa": "dong-hanh",
   "tieuDe": {
    "vi": "",
    "en": ""
   },
   "html": {
    "vi": "<p>Chào các bạn! Mình là Trâu Con. Mình cùng khám phá lời ông bà nhé!</p>",
    "en": "<p>Hello everyone! I am Trâu Con. Let’s explore our grandparents’ sayings together!</p>"
   }
  },
  {
   "khoa": "khac",
   "tieuDe": {
    "vi": "Bảy trò chơi",
    "en": "Seven games"
   },
   "html": {
    "vi": "<p>Mỗi trò có 8 đến 12 câu. Trả lời đúng ngay lần đầu được tính điểm. Hết lượt, các bạn nhận tới 3 ngôi sao.</p><ul><li><b>Điền từ</b>: Chọn tiếng còn thiếu để câu đúng như lời ông bà.</li><li><b>Xếp chữ</b>: Bấm các tiếng theo đúng thứ tự để xếp lại câu.</li><li><b>Nối câu</b>: Bấm nửa đầu bên trái, rồi bấm nửa sau bên phải.</li><li><b>Thám tử tình huống</b>: Đọc câu chuyện nhỏ rồi chọn câu hợp nhất.</li><li><b>Phân loại</b>: Câu này là thành ngữ, tục ngữ hay ca dao?</li><li><b>Tìm vần</b>: Tìm tiếng có vần giống tiếng được tô màu trong thơ lục bát.</li><li><b>Lật thẻ</b>: Lật hai thẻ một lượt, ghép tranh với câu.</li><li><b>Sổ sưu tầm</b>: Xem các viên ngọc, ngôi sao và huy hiệu các bạn đã có.</li></ul>",
    "en": "<p>Each game has 8 to 12 questions. Answers that are right the first time score a point. At the end of a round you earn up to 3 stars.</p><ul><li><b>Fill the gap</b>: Choose the missing word so the saying is complete.</li><li><b>Word order</b>: Tap the words in the right order to rebuild the saying.</li><li><b>Match the halves</b>: Tap a first half on the left, then its second half on the right.</li><li><b>Story detective</b>: Read a short story, then choose the saying that fits it best.</li><li><b>Sort it out</b>: Is it an idiom (thành ngữ), a proverb (tục ngữ) or a folk poem (ca dao)?</li><li><b>Find the rhyme</b>: Find the word that rhymes with the highlighted word in the lục bát poem.</li><li><b>Memory cards</b>: Flip two cards at a time and match each picture with its saying.</li><li><b>Collection book</b>: See the gems, stars and badges you have collected.</li></ul>"
   }
  }
 ],
 "luyennoi": [
  {
   "khoa": "khac",
   "tieuDe": {
    "vi": "Nói theo mẫu, nghe phân biệt, tự luyện và chủ đề theo bậc",
    "en": "Repeat the model, listen and choose, practising on your own, topics by level"
   },
   "html": {
    "vi": "<ul><li><b>Nói theo mẫu, nhận sao</b>: ở Luyện từ, Luyện câu: nghe mẫu → bấm 🎤 nói theo → nhận 1–3 sao (3 sao: khớp hẳn; 2 sao: gần đúng; 1 sao: có cố gắng). Ở Hội thoại: Trâu Con nói lượt của mình, các bạn nghe câu mẫu, bấm ghi âm và nói, nghe lại giọng mình (bản ghi chỉ ở trên máy, không lưu, không gửi đi), nhận sao, rồi Trâu Con nói tiếp.</li><li><b>Micro</b>: trình duyệt gửi giọng nói tới Google hoặc Apple để đổi thành chữ; CVCEC không nhận, không lưu âm thanh. Người học cần cha mẹ đồng ý theo nơi ở (dưới 13 tuổi; dưới 14 ở Canada; dưới 16 ở EU, EEA và Anh) chỉ dùng micro khi cha mẹ bật “Cho dùng micro ở Luyện nói” trong trang Hồ sơ; tắt lại bất cứ lúc nào.</li><li><b>Nghe phân biệt</b>: Trâu Con đọc một tiếng, các bạn chạm đúng tiếng trong nhóm dễ lẫn (dấu thanh, âm đầu, vần). Mỗi lượt 5 câu, không cần micro.</li><li><b>Tự luyện không micro</b>: khi chưa đăng nhập, khi người học cần cha mẹ đồng ý nhưng cha mẹ chưa bật micro, hoặc trình duyệt không nghe được: nghe mẫu, nói theo, nghe mẫu chậm rồi tự chọn mặt cười. Không ghi âm, không gửi gì đi.</li><li><b>Chủ đề người lớn theo Bậc 0–2</b>: vào Luyện nói từ Học theo bậc thì Luyện từ, Luyện câu và Hội thoại xếp theo Bậc 0, 1, 2, câu xưng “tôi”. Vào từ Chơi và học thì theo Mức 1, 2, 3, 4.</li></ul>",
    "en": "<ul><li><b>Repeat the model, earn stars</b>: in Words and Sentences: listen to the model → press 🎤 and say it → get 1–3 stars (3: an exact match; 2: close; 1: a good try). In Conversation: Trâu Con says its line, you hear the model line, press record and say it, play back your own voice (the recording stays on your device, is not saved and is not sent), get stars, then Trâu Con replies.</li><li><b>Microphone</b>: the browser sends your voice to Google or Apple to turn it into text; CVCEC does not receive or store audio. Learners who need parental consent where they live (under 13; under 14 in Canada; under 16 in the EU, EEA and UK) use the microphone only when a parent turns on “Allow the microphone in Speaking practice” on the Profile page; it can be turned off at any time.</li><li><b>Listen and choose</b>: Trâu Con says a syllable and you tap it in a group that is easy to mix up (tones, initials, rhymes). 5 questions per round, no microphone needed.</li><li><b>Practise without a microphone</b>: when you are not signed in, when the learner needs parental consent and the parent has not turned the microphone on, or the browser cannot listen: listen to the model, repeat, listen slowly, then pick a face. Nothing is recorded or sent.</li><li><b>Adult topics by Level 0–2</b>: when you open Speaking from Learn by level, Words, Sentences and Conversation are arranged by Level 0, 1 and 2, with sentences using “tôi”. From Play and learn, they follow Level 1, 2, 3, 4.</li></ul>"
   }
  }
 ],
 "nguphap": [
  {
   "khoa": "dong-hanh",
   "tieuDe": {
    "vi": "Chào các bạn! Mình là Trâu Con.",
    "en": "Hello, everyone! I’m Trâu Con."
   },
   "html": {
    "vi": "<p>Các bạn có biết vì sao <b>“Bà gọi cháu”</b> và <b>“Cháu gọi bà”</b> chỉ đổi chỗ hai tiếng mà nghĩa khác hẳn không? Ở góc Ngữ pháp, mình cùng các bạn tìm hiểu cách tiếng Việt ghép <b>tiếng</b> thành <b>từ</b>, từ thành <b>cụm từ</b>, cụm từ thành <b>câu</b>, và cách nói sao cho người nghe hiểu đúng ý mình nhé!</p><ul><li><b>37</b> bài học</li><li><b>3</b> phần</li><li><b>8</b> chủ đề</li><li><b>5</b> bước, 5 sao mỗi bài</li></ul>",
    "en": "<p>Vietnamese Grammar is an advanced corner for children who can already read short sentences. In 37 short lessons, learners discover how Vietnamese builds words, phrases and sentences – through word order and small helper words, not by changing word endings – and how to speak clearly and politely to different people. Every lesson has 5 steps: Warm-up, Discover, Games, Practise and Apply – and Trâu Con checks your writing.</p><ul><li><b>37</b> lessons</li><li><b>3</b> parts</li><li><b>8</b> topics</li><li><b>5</b> steps, 5 stars per lesson</li></ul>"
   }
  },
  {
   "khoa": "muc-tieu",
   "tieuDe": {
    "vi": "Mục tiêu học tập",
    "en": "Learning goals"
   },
   "html": {
    "vi": "<p><b>Góc học này dành cho ai?</b></p><p>Dành cho các bạn <b>đã đọc được câu ngắn</b> bằng tiếng Việt và muốn nói, viết chắc tay hơn. Bạn nào mới bắt đầu thì học Tiếng Việt cơ bản (Bài 1–80) trước nhé.</p><p><b>Góc học giúp các bạn</b></p><ul><li><b>Hiểu tiếng Việt “xếp hình” thế nào</b>: tiếng → từ → cụm từ → câu. Từ tiếng Việt không đổi hình dạng (“một quyển sách”, “hai quyển sách”); ý nghĩa ngữ pháp nằm ở <b>trật tự từ</b>, ở những <b>từ nhỏ đi kèm</b> như <em>đang, sẽ, các, những</em> và ở <b>ngữ điệu</b>.</li><li><b>Nói và viết câu đúng, rõ, đủ ý</b>; biết nối các ý bằng <em>và, nhưng, vì, nếu</em>…</li><li><b>Nói năng hợp với người nghe</b>: xưng hô đúng với ông bà, cha mẹ, thầy cô, bạn bè; nói lễ phép, nhờ vả lịch sự.</li><li><b>Hiểu đúng ý người khác</b> trong hội thoại: điều được nói ra, điều được ngầm gửi gắm, và biết hỏi lại khi chưa chắc.</li><li><b>Gọi tên các khái niệm ngữ pháp cơ bản</b> bằng tiếng Việt (danh từ, động từ, chủ ngữ, vị ngữ, câu ghép…) để học tiếp ở các lớp cao hơn.</li></ul>",
    "en": "<p><b>Who is this corner for?</b></p><p>For learners who <b>can already read short sentences</b> in Vietnamese and want to speak and write with more confidence. If you are just starting, learn Basic Vietnamese (Lessons 1–80) first.</p><p><b>This corner helps you</b></p><ul><li><b>Understand how Vietnamese “fits together”</b>: syllable → word → phrase → sentence. Vietnamese words never change form (“<em>một quyển sách</em>”, “<em>hai quyển sách</em>”); grammar lives in <b>word order</b>, in <b>small helper words</b> such as <em>đang, sẽ, các, những</em>, and in <b>intonation</b>.</li><li><b>Say and write sentences that are correct, clear and complete</b>; link ideas with <em>và, nhưng, vì, nếu</em>…</li><li><b>Speak in a way that suits the listener</b>: address grandparents, parents, teachers and friends correctly; speak politely and ask for help courteously.</li><li><b>Understand what others mean</b> in conversation: what is said, what is implied, and how to check when you are not sure.</li><li><b>Name basic grammar ideas</b> in Vietnamese (<em>danh từ, động từ, chủ ngữ, vị ngữ, câu ghép</em>…) so you can keep learning at higher levels.</li></ul>"
   }
  },
  {
   "khoa": "hoc-xong",
   "tieuDe": {
    "vi": "Học xong, các bạn có thể",
    "en": "After this corner, you can"
   },
   "html": {
    "vi": "<p><b>Tập 1</b></p><p>Từ và từ loại · Bài 1–16</p><ul><li>Giải thích vì sao <b>đổi trật tự từ thì đổi nghĩa</b> (“Bà gọi cháu” – “Cháu gọi bà”).</li><li>Phân biệt <b>tiếng, từ, cụm từ, câu</b>; nhận ra từ đơn, từ ghép, từ láy, từ vay mượn.</li><li>Dùng <b>từ láy</b> để tả sinh động: mưa rơi <em>tí tách</em>, đèn <em>lung linh</em>.</li><li>Nhận ra <b>danh từ, động từ, tính từ, số từ, đại từ</b>; dùng đúng từ chỉ đơn vị: ba <em>quyển</em> vở, hai <em>con</em> mèo.</li><li>Dùng <em>đang, sẽ, chưa</em> để nói về thời gian, <em>rất, hơi</em> để nói mức độ.</li><li>Nối ý bằng <em>và, nhưng, hoặc, vì, nếu, tuy</em>; dùng <em>ạ, nhé</em> để nói lễ phép, thân mật.</li></ul><p><b>Tập 2</b></p><p>Cụm từ và câu · Bài 17–34</p><ul><li><b>Mở rộng một từ thành cụm từ</b> để nói rõ hơn: <em>đọc</em> → <em>đang đọc truyện cho em</em>; <em>lạnh</em> → <em>lạnh hơn hôm qua</em>.</li><li>Tìm <b>chủ ngữ, vị ngữ</b>; thêm phần chỉ thời gian, nơi chốn vào câu.</li><li>Hiểu và dùng đúng lúc <b>câu bị động, câu rút gọn, câu đặc biệt</b>.</li><li>Viết <b>câu ghép</b> với <em>nếu … thì …</em>, <em>vì … nên …</em>, giữ đúng quan hệ giữa các vế.</li><li>Biết khi nào dùng <b>câu kể, câu hỏi, lời đề nghị, câu cảm thán</b>; phân biệt <em>không</em> và <em>chưa</em>.</li></ul><p><b>Phần bổ sung</b></p><p>Hiểu ý trong hội thoại · Bài 35–37</p><ul><li>Nghe ra điều câu nói <b>cho biết chắc chắn</b> và điều còn <b>để ngỏ</b>.</li><li><b>Đoán ý người nói</b> qua tình huống (“Ở đây lạnh quá!”) và <b>hỏi lại</b> khi chưa chắc.</li><li>Giữ nguyên điều muốn nói nhưng <b>đổi cách xưng hô, cách nhờ</b> cho hợp với bạn bè, thầy cô, ông bà.</li></ul><p><b>Cuối Tập 2 (Bài 34)</b>, các bạn tự soạn được một cuộc gọi 5–6 lượt lời với ông bà, có câu kể, câu hỏi, câu ghép và câu phủ định.</p>",
    "en": "<p><b>Part 1</b></p><p>Words and word classes · Lessons 1–16</p><ul><li>Explain why <b>changing word order changes the meaning</b> (“<em>Bà gọi cháu</em>” – “<em>Cháu gọi bà</em>”).</li><li>Tell apart <b>syllables, words, phrases and sentences</b>; recognise simple, compound, reduplicative and borrowed words.</li><li>Use <b>reduplicative words</b> for vivid description: <em>mưa rơi tí tách</em>, <em>đèn lung linh</em>.</li><li>Recognise <b>nouns, verbs, adjectives, numbers and pronouns</b>; use the right classifier: <em>ba quyển vở</em>, <em>hai con mèo</em>.</li><li>Use <em>đang, sẽ, chưa</em> to talk about time, and <em>rất, hơi</em> to show degree.</li><li>Link ideas with <em>và, nhưng, hoặc, vì, nếu, tuy</em>; use <em>ạ, nhé</em> to sound polite or friendly.</li></ul><p><b>Part 2</b></p><p>Phrases and sentences · Lessons 17–34</p><ul><li><b>Expand a word into a phrase</b> to say more: <em>đọc</em> → <em>đang đọc truyện cho em</em>; <em>lạnh</em> → <em>lạnh hơn hôm qua</em>.</li><li>Find the <b>subject and predicate</b>; add time and place to a sentence.</li><li>Understand and use <b>passive, shortened and special sentences</b> at the right moment.</li><li>Write <b>compound sentences</b> with <em>nếu … thì …</em>, <em>vì … nên …</em>, keeping the clauses correctly related.</li><li>Know when to use <b>statements, questions, requests and exclamations</b>; tell <em>không</em> and <em>chưa</em> apart.</li></ul><p><b>Extra part</b></p><p>Understanding conversation · Lessons 35–37</p><ul><li>Hear what a sentence <b>says for certain</b> and what it <b>leaves open</b>.</li><li><b>Guess what the speaker means</b> from the situation (“<em>Ở đây lạnh quá!</em>”) and <b>check</b> when you are not sure.</li><li>Keep the same message but <b>change forms of address and how you ask</b> to suit friends, teachers or grandparents.</li></ul><p><b>By the end of Part 2 (Lesson 34)</b>, you can write a 5–6-turn phone call with your grandparents, including statements, questions, compound sentences and a negative sentence.</p>"
   }
  },
  {
   "khoa": "tong-quan",
   "tieuDe": {
    "vi": "Tổng quan nội dung",
    "en": "Course overview"
   },
   "html": {
    "vi": "<p><b>37 bài, chia thành 3 phần và 8 chủ đề</b></p><p><b>Tập 1 · Từ và từ loại Bài 1–16</b></p><p><b>Mở đầu</b> Bài 1–2 · 2 bài <b>Cấu tạo từ</b> Bài 3–6 · 4 bài <b>Từ loại</b> Bài 7–16 · 10 bài</p><p><b>Tập 2 · Cụm từ và câu Bài 17–34</b></p><p><b>Cụm từ</b> Bài 17–21 · 5 bài <b>Câu đơn và câu trong văn bản</b> Bài 22–27 · 6 bài <b>Câu ghép</b> Bài 28–30 · 3 bài <b>Mục đích nói và phủ định</b> Bài 31–34 · 4 bài</p><p><b>Phần bổ sung · Hiểu ý trong hội thoại Bài 35–37</b></p><p><b>Hiểu ý trong hội thoại</b> Bài 35–37 · 3 bài</p><p><b>Mỗi bài học có 5 bước</b></p><ul><li><b>Khởi động</b> Một câu hỏi vui và bức tranh để bắt đầu nghĩ</li><li><b>Khám phá</b> 4 thẻ ví dụ, mỗi thẻ một điều mới</li><li><b>Trò chơi</b> Chọn tranh, xếp thẻ, chạm từ, xếp vào giỏ</li><li><b>Luyện tập</b> 3 câu hỏi: tự trả lời rồi đối chiếu gợi ý</li><li><b>Vận dụng</b> Viết về cuộc sống của em, Trâu Con chấm bài</li><li><b>Nhận sao</b> Xong mỗi bước được 1 sao, đủ 5 sao là xong bài</li></ul><p>Ví dụ trong bài gần gũi với các bạn nhỏ người Việt ở nước ngoài: gọi video với ông bà, tuyết rơi ngoài cửa sổ, mâm cơm gia đình, đêm Trung thu…</p>",
    "en": "<p><b>37 lessons in 3 parts and 8 topics</b></p><p><b>Part 1 · Words and word classes Lessons 1–16</b></p><p><b>Getting started</b> Lessons 1–2 · 2 lessons <b>How words are built</b> Lessons 3–6 · 4 lessons <b>Word classes</b> Lessons 7–16 · 10 lessons</p><p><b>Part 2 · Phrases and sentences Lessons 17–34</b></p><p><b>Phrases</b> Lessons 17–21 · 5 lessons <b>Simple sentences and sentences in a text</b> Lessons 22–27 · 6 lessons <b>Compound sentences</b> Lessons 28–30 · 3 lessons <b>Speech purposes and negation</b> Lessons 31–34 · 4 lessons</p><p><b>Extra · Understanding conversation Lessons 35–37</b></p><p><b>Understanding meaning in conversation</b> Lessons 35–37 · 3 lessons</p><p><b>Each lesson has 5 steps</b></p><ul><li><b>Warm-up</b> A fun question and a picture to get you thinking</li><li><b>Discover</b> 4 example cards, each with something new</li><li><b>Games</b> Pick a picture, order cards, tap words, sort into baskets</li><li><b>Practise</b> 3 questions: answer, then compare with the hint</li><li><b>Apply</b> Write about your own life; Trâu Con checks it</li><li><b>Earn stars</b> 1 star for each step; 5 stars completes the lesson</li></ul><p>Examples are close to the lives of Vietnamese families abroad: video calls with grandparents, snow outside the window, family meals, the Mid-Autumn Festival…</p>"
   }
  },
  {
   "khoa": "cha-me",
   "tieuDe": {
    "vi": "Hướng dẫn cho cha mẹ & thầy cô",
    "en": "Guide for parents & teachers"
   },
   "html": {
    "vi": "<p><b>Mỗi buổi học</b></p><ul><li><b>Mỗi lần một bài</b>, khoảng 25–35 phút. Bé mệt thì chia hai lần: Khởi động và Khám phá hôm trước, Luyện tập và Vận dụng hôm sau.</li><li><b>Hai bài một tuần</b> là vừa: xong Tập 1 trong khoảng 2 tháng, cả góc học trong khoảng 4–5 tháng.</li><li><b>Học theo thứ tự bài</b>: bài sau dùng lại điều bài trước đã học.</li><li><b>Đi đủ 5 bước, đừng bỏ Vận dụng</b>: đây là lúc bé dùng điều vừa học để nói về chuyện của mình.</li></ul><p><b>Đồng hành cùng bé</b></p><ul><li><b>Nói trước, viết sau.</b> Bé nghe nói giỏi hơn đọc viết thì cho bé trả lời miệng trước, rồi mới gõ hoặc viết.</li><li><b>Đáp án chỉ là gợi ý.</b> Với câu hỏi mở, bé nói cách khác mà đúng ý thì vẫn đúng. Hãy hỏi bé: “Vì sao con chọn cách nói này?”</li><li><b>Không bắt bé học thuộc định nghĩa.</b> Tên gọi như “danh từ”, “chủ ngữ” giúp gọi tên; quan trọng hơn là bé dùng đúng trong câu.</li><li><b>Đưa bài học vào đời sống</b>: nhắn tin, gọi video với ông bà, kể chuyện ở trường, ở nhà.</li><li><b>Xưng hô theo cách của nhà mình</b>: có nhà cháu xưng “cháu”, có nhà xưng “con” với ông bà. Cha mẹ nhắc bé cách gọi quen thuộc trong gia đình.</li></ul><p><b>Với thầy cô</b></p><ul><li>Bài giảng gốc soạn cho <b>lớp trực tuyến 35–45 phút</b>: Khởi động 5 phút, 4 thẻ Khám phá (4–5 phút mỗi thẻ), Luyện tập 7 phút, chữa bài 4 phút, Vận dụng 5–8 phút.</li><li>Mục <b>“Gợi ý cho cha mẹ &amp; thầy cô theo từng bài”</b> ở cuối thẻ này: cách dẫn dắt, câu hỏi gợi mở và nội dung mở rộng cho từng bước.</li><li>Có thể chiếu trang bài khi dạy, cho học sinh trả lời miệng hoặc trong ô chat; phần Vận dụng giao về nhà.</li></ul><p><b>Sao và dữ liệu</b></p><ul><li>Mỗi bài có <b>5 sao</b>: xong Khởi động, xem hết 4 thẻ Khám phá, chơi xong các trò chơi, tự chấm đủ 3 câu Luyện tập, làm xong Vận dụng.</li><li><b>Trâu Con chấm bài viết</b> ở bước Vận dụng: tự kiểm tra số câu, chữ hoa đầu câu, dấu câu và từ bài yêu cầu, chỉ rõ câu nào cần sửa. Ý câu và chính tả, cha mẹ / thầy cô đọc và đánh dấu thêm.</li><li>Sao lưu trên máy đang học. Chữ bé viết trong ô trả lời <b>không được lưu</b> và không gửi đi đâu.</li><li>Bé học lại một bài bất cứ lúc nào; sao đã có vẫn giữ nguyên.</li></ul><p>Bé chưa đọc thông câu ngắn? Hãy cho bé học Tiếng Việt cơ bản trước, rồi quay lại góc Ngữ pháp.</p>",
    "en": "<p><b>Each session</b></p><ul><li><b>One lesson at a time</b>, about 25–35 minutes. If it feels long, split it in two: Warm-up and Discover one day, Practise and Apply the next.</li><li><b>Two lessons a week</b> works well: Part 1 takes about 2 months, the whole corner about 4–5 months.</li><li><b>Follow the lesson order</b>: each lesson builds on the ones before.</li><li><b>Do all 5 steps – don’t skip Apply</b>: this is where learners use what they just learned to talk about their own life.</li></ul><p><b>Learning together</b></p><ul><li><b>Speak first, write later.</b> If listening and speaking are stronger than reading and writing, let the learner answer aloud first, then type or write.</li><li><b>Answers are only suggestions.</b> For open questions, a different wording with the right meaning is still correct. Ask: “Why did you choose to say it this way?”</li><li><b>No need to memorise definitions.</b> Terms like “<em>danh từ</em>” (noun) or “<em>chủ ngữ</em>” (subject) help name things; using them correctly in sentences matters more.</li><li><b>Bring lessons into daily life</b>: text messages, video calls with grandparents, stories from school and home.</li><li><b>Use your family’s own forms of address</b>: some families say “<em>cháu</em>”, others “<em>con</em>” to grandparents. Remind the learner of the forms your family uses.</li></ul><p><b>For teachers</b></p><ul><li>The original lessons were written for a <b>35–45-minute online class</b>: Warm-up 5 minutes, 4 Discover cards (4–5 minutes each), Practise 7 minutes, review 4 minutes, Apply 5–8 minutes.</li><li>The <b>“Tips for parents &amp; teachers, lesson by lesson”</b> section at the end of this card has ways to lead in, open questions and extension ideas for each step (in Vietnamese).</li><li>You can project the lesson page while teaching and have students answer aloud or in the chat; Apply works well as homework.</li></ul><p><b>Stars and data</b></p><ul><li>Each lesson has <b>5 stars</b>: finish Warm-up, see all 4 Discover cards, finish the games, self-check all 3 Practise questions, and complete Apply.</li><li><b>Trâu Con checks the writing</b> in Apply: it checks the number of sentences, capital letters, end punctuation and the required words, and points out which sentence needs fixing. Meaning and spelling are for a parent or teacher to read and tick.</li><li>Stars are saved on the device you are using. What learners type in the answer boxes is <b>not saved</b> and is not sent anywhere.</li><li>Learners can redo a lesson at any time; stars already earned are kept.</li></ul><p>Can’t read short sentences fluently yet? Start with Basic Vietnamese, then come back to the Grammar corner.</p>"
   }
  }
 ],
 "vanhoa": [
  {
   "khoa": "dong-hanh",
   "tieuDe": {
    "vi": "",
    "en": ""
   },
   "html": {
    "vi": "<p>Chào các bạn! Mình là Trâu Con. Các bạn chọn một bài để cùng mình học và chơi nhé!</p>",
    "en": "<p>Hello! I'm Trâu Con, the little buffalo. Choose a lesson to learn and play with me!</p>"
   }
  },
  {
   "khoa": "tong-quan",
   "tieuDe": {
    "vi": "",
    "en": ""
   },
   "html": {
    "vi": "<p>Bài 81–145: lễ Tết, phong tục và đời sống Việt qua bài đọc và trò chơi.</p>",
    "en": "<p>Lessons 81–145: festivals, customs and everyday Vietnamese life through readings and games.</p>"
   }
  }
 ],
 "venhaem": [
  {
   "khoa": "tong-quan",
   "tieuDe": {
    "vi": "",
    "en": ""
   },
   "html": {
    "vi": "<p>Cùng Trâu Con nghe tên món, học từ, rồi vào bếp nấu từng bước. Tám món ngon từ khắp Việt Nam đang chờ các bạn!</p>",
    "en": "<p>Hear each dish's name, learn its words, then cook step by step with Trâu Con. Eight tasty dishes from all over Vietnam are waiting for you!</p>"
   }
  },
  {
   "khoa": "hoc-xong",
   "tieuDe": {
    "vi": "",
    "en": "By the end, you can"
   },
   "html": {
    "vi": "",
    "en": "<ul><li>Name the ingredients you'll see at the market and in the kitchen.</li><li>Follow, and say, simple cooking steps in Vietnamese.</li><li>Hear the six tones and read our pronunciation guide.</li></ul>"
   }
  },
  {
   "khoa": "tong-quan",
   "tieuDe": {
    "vi": "",
    "en": "Vào Bếp Nhà Em"
   },
   "html": {
    "vi": "",
    "en": "<p>Cook, listen and speak your way through eight Vietnamese home dishes. Every lesson is explained in English, with Vietnamese steps you can hear, read and say.</p>"
   }
  },
  {
   "khoa": "khac",
   "tieuDe": {
    "vi": "",
    "en": "Each lesson · Listen, learn, cook, play"
   },
   "html": {
    "vi": "",
    "en": "<ul><li><b>Listen</b> Hear how to make the dish in English, then the steps read aloud in Vietnamese.</li><li><b>Learn the words</b> Key ingredients and verbs. Tap each word to hear it.</li><li><b>Follow the steps</b> Short Vietnamese steps you can hear, with a plain English line.</li><li><b>Play</b> Three games: put the steps in order, listen and choose, say it aloud. Up to 9 stars per dish.</li></ul>"
   }
  },
  {
   "khoa": "khac",
   "tieuDe": {
    "vi": "",
    "en": "Each session"
   },
   "html": {
    "vi": "",
    "en": "<ul><li><b>Short and regular:</b> 20–30 minutes, two or three times a week. One dish a week is a good pace.</li><li><b>Sound on:</b> tap any Vietnamese word to hear it, then say it out loud. Speaking matters more than tapping the right answer.</li></ul>"
   }
  },
  {
   "khoa": "khac",
   "tieuDe": {
    "vi": "",
    "en": "Good to know"
   },
   "html": {
    "vi": "",
    "en": "<ul><li>The grey line under each Vietnamese word is its IPA (Hanoi pronunciation), written in the International Phonetic Alphabet. The marks after each syllable show the tone.</li><li>The “say it aloud” game uses your microphone if your browser allows it. If not, you listen and check yourself.</li></ul>"
   }
  }
 ],
 "vietnam": [
  {
   "khoa": "tong-quan",
   "tieuDe": {
    "vi": "Hành trình có gì?",
    "en": "What is on the journey?"
   },
   "html": {
    "vi": "<p>31 trạm dọc dải đất chữ S, chia thành 6 chặng:</p><ul><li>⛰️ <b>Núi rừng phía Bắc</b> (7 trạm): Lũng Cú, Bản Giốc, Ba Bể, Sa Pa, A Pa Chải, Mộc Châu, Đền Hùng</li><li>🌾 <b>Đồng bằng Bắc Bộ</b> (4): Hồ Gươm, Văn Miếu, Hạ Long, Tràng An</li><li>🧱 <b>Bắc Trung Bộ</b> (3): Thành nhà Hồ, Phong Nha – Kẻ Bàng, Cố đô Huế</li><li>🌊 <b>Duyên hải miền Trung &amp; biển đảo</b> (8): Đà Nẵng, Hội An, Mỹ Sơn, Lý Sơn, <b>Hoàng Sa</b>, Ghềnh Đá Đĩa, Mũi Đôi, <b>Trường Sa</b></li><li>☕ <b>Tây Nguyên &amp; Nam Trung Bộ</b> (3): Buôn Ma Thuột, Đà Lạt, Mũi Né</li><li>🛶 <b>Nam Bộ &amp; Đất Mũi</b> (6): TP. Hồ Chí Minh, Côn Đảo, Bến Tre, Cái Răng, Phú Quốc, Đất Mũi Cà Mau</li></ul>",
    "en": "<p>31 stops along the S-shaped country, in 6 legs:</p><ul><li>⛰️ <b>Northern mountains</b> (7 stops): Lũng Cú, Bản Giốc, Ba Bể, Sa Pa, A Pa Chải, Mộc Châu, Đền Hùng</li><li>🌾 <b>Red River Delta</b> (4): Hồ Gươm, Văn Miếu, Hạ Long, Tràng An</li><li>🧱 <b>North Central Coast</b> (3): Thành nhà Hồ, Phong Nha – Kẻ Bàng, Cố đô Huế</li><li>🌊 <b>Central coast &amp; islands</b> (8): Đà Nẵng, Hội An, Mỹ Sơn, Lý Sơn, <b>Hoàng Sa</b>, Ghềnh Đá Đĩa, Mũi Đôi, <b>Trường Sa</b></li><li>☕ <b>Central Highlands &amp; South Central Coast</b> (3): Buôn Ma Thuột, Đà Lạt, Mũi Né</li><li>🛶 <b>Southern region &amp; Cà Mau Cape</b> (6): TP. Hồ Chí Minh, Côn Đảo, Bến Tre, Cái Răng, Phú Quốc, Đất Mũi Cà Mau</li></ul>"
   }
  },
  {
   "khoa": "tong-quan",
   "tieuDe": {
    "vi": "Mỗi trạm có 7 bước",
    "en": "Each stop has 7 steps"
   },
   "html": {
    "vi": "<p>🎬 Phim → 🔑 Ghi nhớ → 🃏 Thẻ từ → 🎮 Trò chơi → 🍜 Ăn gì, có gì → ❓ Đố vui → ⭐ Nhận sao</p>",
    "en": "<p>🎬 Video → 🔑 Remember → 🃏 Word cards → 🎮 Game → 🍜 Food &amp; more → ❓ Quiz → ⭐ Get star</p>"
   }
  },
  {
   "khoa": "hoc-xong",
   "tieuDe": {
    "vi": "Học xong hành trình, các bạn có thể",
    "en": "After the journey, you will be able to"
   },
   "html": {
    "vi": "<ul><li><b>Biết hình dáng đất nước</b>: tìm 31 địa danh trên bản đồ chữ S, 6 vùng miền, 4 điểm cực Bắc – Tây – Đông – Nam, và biết quần đảo <b>Hoàng Sa, Trường Sa</b> là của Việt Nam.</li><li><b>Có thêm 124 từ mới</b> (4 từ mỗi trạm), mỗi từ kèm câu ví dụ và nghĩa tiếng Anh.</li><li><b>Kể ngắn về một địa danh</b> bằng tiếng Việt: ở đâu, có gì đặc biệt, nhờ phần Ghi nhớ và Đố vui.</li><li><b>Biết món ăn, phong tục</b> của từng vùng: mèn mén, cà phê Buôn Ma Thuột, chợ nổi…</li><li><b>Tự hào và gắn bó</b> với quê hương, qua hộ chiếu, huy hiệu và bằng khen cuối hành trình.</li></ul>",
    "en": "<ul><li><b>Know the shape of the country</b>: find 31 places on the S-shaped map, 6 regions, the 4 extreme points (north, west, east, south), and know that the <b>Hoàng Sa and Trường Sa</b> archipelagos belong to Vietnam.</li><li><b>Learn 124 new words</b> (4 per stop), each with an example sentence and an English meaning.</li><li><b>Talk briefly about a place</b> in Vietnamese: where it is and what is special about it, using “Remember” and the quiz.</li><li><b>Know the food and customs</b> of each region: mèn mén, Buôn Ma Thuột coffee, floating markets…</li><li><b>Feel proud of and close to</b> Vietnam, with a passport, badges and a certificate at the end of the journey.</li></ul>"
   }
  },
  {
   "khoa": "cha-me",
   "tieuDe": {
    "vi": "🧭 Hướng dẫn cho cha mẹ & thầy cô",
    "en": "🧭 Tips for parents & teachers"
   },
   "html": {
    "vi": "<ul><li><b>Mỗi lần 1 trạm</b>, khoảng 10–15 phút, 2–3 lần một tuần. Đi hết 31 trạm trong khoảng 3 tháng.</li><li><b>Xem phim cùng bé</b>, cho bé đọc to từ mới theo Trâu Con.</li><li><b>Đố vui cần đúng 2/3 câu.</b> Nếu bé chưa đạt, bấm 💡 Gợi ý rồi làm lại.</li><li>Nút <b>EN · Explain in English</b> giải thích ngắn bằng tiếng Anh cho bé còn yếu tiếng Việt.</li><li><b>Hộ chiếu và huy hiệu</b>: mỗi chặng xong được một huy hiệu, cùng 3 huy hiệu đặc biệt (4 điểm cực, Biển đảo quê hương, Nguồn cội giáo dục).</li><li><b>Với thầy cô:</b> có thể dạy theo chặng, mỗi tuần một chặng ngắn, rồi cho cả lớp tìm các trạm trên bản đồ.</li></ul><p>Tiến trình và sao vàng được lưu trên trình duyệt của máy này. Đổi máy thì bố mẹ dùng nút \"Mở khoá\" để bé học tiếp.</p>",
    "en": "<ul><li><b>One stop at a time</b>, about 10–15 minutes, 2–3 times a week. All 31 stops take about 3 months.</li><li><b>Watch the video together</b> and read the new words aloud with Trâu Con.</li><li><b>The quiz needs 2 of 3 correct answers.</b> If not yet, tap 💡 Hint and try again.</li><li>In English mode, short English explanations are shown under each part. The words to learn stay in Vietnamese, and Trâu Con speaks Vietnamese.</li><li><b>Passport and badges</b>: finish each leg to get a badge, plus 3 special badges (4 extreme points, Our seas and islands, Roots of learning).</li><li><b>For teachers:</b> you can teach one short leg per week, then ask the class to find the stops on the map.</li></ul><p>Progress and gold stars are saved in this device’s browser. On a new device, parents can use “Unlock” to continue.</p>"
   }
  }
 ],
 "vuihoc": [
  {
   "khoa": "tong-quan",
   "tieuDe": {
    "vi": "Tổng quan & Mục tiêu khoá học",
    "en": "Overview & course goals"
   },
   "html": {
    "vi": "<p><b>Cuốn sách này có gì?</b></p> <p><b>Vui học tiếng Việt – Quyển 1</b> là bước đầu tiên để các bạn nhỏ <b>nghe hiểu, nói được và nhận ra mặt chữ</b> tiếng Việt. Cuốn sách đi từ những điều gần gũi nhất quanh bé:</p> <ul> <li>🏠<b>Gia đình</b> (Bài 1–5): <em>Đây là ai?</em> · <em>Con chào mẹ ạ.</em> · <em>Em làm gì đó?</em> · <em>Bố mẹ em thế nào?</em></li> <li>🌳<b>Thiên nhiên</b> (Bài 6–10): <em>Kia là con gì?</em> · <em>Cây cam có mấy quả?</em> · <em>Con hổ đang làm gì?</em></li> <li>🏫<b>Trường lớp</b> (Bài 11–15): <em>Em có biết vẽ không?</em> · <em>Hình này là hình gì?</em> · <em>Hôm nay là thứ mấy?</em></li> <li>🏘️<b>Cộng đồng</b> (Bài 16–20): <em>Cô ấy làm nghề gì?</em> · <em>Trường em ở đâu?</em> · <em>Xe nào nhanh hơn?</em></li> </ul> <p>Tổng cộng <b>20 bài</b>: 16 bài học mới và 4 bài ôn tập, mỗi chủ đề khép lại bằng một bài ôn.</p> <p><b>Mỗi bài học gồm</b></p> <ul> <li><b>Từ ngữ</b>: nhìn tranh, nghe và nhắc lại.</li> <li><b>Hội thoại</b>: nghe các bạn trong sách nói chuyện, rồi đóng vai hỏi – đáp.</li> <li><b>Tiếng Việt vui</b>: trò chơi, bài hát.</li> <li><b>Học chữ</b>: nghe tên chữ, nhắc lại, tìm và tô màu chữ.</li> </ul> <p><b>Học xong Quyển 1, bé có thể</b></p> <ul> <li><b>Nghe hiểu</b> các câu nói hằng ngày về gia đình, con vật, đồ vật, trường lớp và nghề nghiệp.</li> <li><b>Nói</b> câu ngắn để giới thiệu (“Đây là mẹ tôi.”), chào hỏi lễ phép (“Con chào mẹ ạ.”) và hỏi – đáp (“Kia là con gì?”).</li> <li><b>Dùng đúng từ xưng hô</b> trong họ nội, họ ngoại, và biết rằng có nơi gọi “bố, mẹ”, có nơi gọi “ba, má”.</li> <li><b>Nhận ra toàn bộ bảng chữ cái</b> và các chữ ghép như ch, gh, gi, kh, ng, ngh, nh, qu, th, tr, từ a, ă, â đến s, x, v.</li> <li><b>Nói về thời gian, màu sắc, hình dạng và số lượng</b> đơn giản.</li> <li><b>Tự tin và yêu thích tiếng Việt</b>: đây là nền tảng để sang Quyển 2 bắt đầu đọc và viết.</li> </ul> <p>💡Mỗi bài xây trên bài trước. Học <b>trọn 20 bài theo thứ tự</b> thì bé có đủ vốn từ và đủ mặt chữ để bước sang Quyển 2 một cách nhẹ nhàng.</p>",
    "en": "<p><b>What is in this book?</b></p> <p><b lang=\"vi\">Vui học tiếng Việt – Quyển 1</b> (Book 1) is the first step towards <b>understanding, speaking and recognising written</b> Vietnamese. The book starts from the things closest to the learner:</p> <ul> <li>🏠<b>Family</b> (Lessons 1–5): <em lang=\"vi\">Đây là ai?</em> · <em lang=\"vi\">Con chào mẹ ạ.</em> · <em lang=\"vi\">Em làm gì đó?</em> · <em lang=\"vi\">Bố mẹ em thế nào?</em></li> <li>🌳<b>Nature</b> (Lessons 6–10): <em lang=\"vi\">Kia là con gì?</em> · <em lang=\"vi\">Cây cam có mấy quả?</em> · <em lang=\"vi\">Con hổ đang làm gì?</em></li> <li>🏫<b>School</b> (Lessons 11–15): <em lang=\"vi\">Em có biết vẽ không?</em> · <em lang=\"vi\">Hình này là hình gì?</em> · <em lang=\"vi\">Hôm nay là thứ mấy?</em></li> <li>🏘️<b>Community</b> (Lessons 16–20): <em lang=\"vi\">Cô ấy làm nghề gì?</em> · <em lang=\"vi\">Trường em ở đâu?</em> · <em lang=\"vi\">Xe nào nhanh hơn?</em></li> </ul> <p>There are <b>20 lessons</b> in all: 16 new lessons and 4 review lessons; each topic ends with a review.</p> <p><b>Each lesson has</b></p> <ul> <li><b>Words</b>: look at the pictures, listen and repeat.</li> <li><b>Dialogue</b>: listen to the characters talking, then role-play the questions and answers.</li> <li><b>Fun with Vietnamese</b>: games and songs.</li> <li><b>Letters</b>: hear the letter names, repeat them, then find and colour the letters.</li> </ul> <p><b>After Book 1, learners can</b></p> <ul> <li><b>Understand</b> everyday sentences about family, animals, things, school and jobs.</li> <li><b>Say</b> short sentences to introduce people (“Đây là mẹ tôi.”), greet politely (“Con chào mẹ ạ.”) and ask and answer (“Kia là con gì?”).</li> <li><b>Use the right family words</b> for the father’s and mother’s sides, and know that some families say “bố, mẹ” and others “ba, má”.</li> <li><b>Recognise the whole alphabet</b> and letter combinations such as ch, gh, gi, kh, ng, ngh, nh, qu, th, tr, from a, ă, â to s, x, v.</li> <li><b>Talk simply about time, colours, shapes and numbers</b>.</li> <li><b>Feel confident and enjoy Vietnamese</b>: the foundation for starting to read and write in Book 2.</li> </ul> <p>💡Each lesson builds on the one before. Studying <b>all 20 lessons in order</b> gives enough words and letters to move on to Book 2 smoothly.</p>"
   }
  },
  {
   "khoa": "dong-hanh",
   "tieuDe": {
    "vi": "Bạn đồng hành trong sách",
    "en": "Friends in the book"
   },
   "html": {
    "vi": "<img src=\"https://mau.cvcec.org/assets/trau-wave.png\" alt=\"\" width=\"84\" height=\"84\" loading=\"lazy\"> <p>Các bạn ơi, trong sách có nhiều bạn nhỏ sẽ cùng học, cùng chơi với các bạn đấy. Mình giới thiệu nhé!— Trâu Con</p> <ul> <li><img src=\"https://vuihoctiengviet.cvcec.org/quyen-1/bai-03/img/av-nam.webp\" alt=\"Nam\" width=\"80\" height=\"80\" loading=\"lazy\"><b>Nam</b><p>Cậu bạn hay hỏi, hay kể chuyện. Nhà Nam có <b>bố, mẹ</b> và <b>chị Liên</b>. Nam còn dẫn các bạn đi thăm họ nội, họ ngoại của mình.</p></li> <li><img src=\"https://vuihoctiengviet.cvcec.org/quyen-1/bai-03/img/av-mai.webp\" alt=\"Mai\" width=\"80\" height=\"80\" loading=\"lazy\"><b>Mai</b><p>Cô bạn vui vẻ, thân thiện. Nhà Mai có <b>ba, má, anh Dũng</b> và em nhỏ. Các bạn sẽ được dự sinh nhật Mai cùng cả lớp.</p></li> <li><img src=\"https://vuihoctiengviet.cvcec.org/quyen-1/bai-03/img/av-dung.webp\" alt=\"Anh Dũng\" width=\"80\" height=\"80\" loading=\"lazy\"><b>Anh Dũng</b><p>Anh trai của Mai, hay dẫn hai em đi chơi, đi vườn thú.</p></li> <li>🧑‍🏫<b>Các bạn cùng lớp và cô giáo</b><p>Lan, Tùng, Hương… cùng cô giáo sẽ gặp các bạn ở trường, ở sân chơi.</p></li> </ul> <p>🗣️Nam gọi “bố, mẹ”, Mai gọi “ba, má”. Nhờ hai bạn, bé biết được cả hai cách gọi của người Việt.</p>",
    "en": "<img src=\"https://mau.cvcec.org/assets/trau-wave.png\" alt=\"\" width=\"84\" height=\"84\" loading=\"lazy\"> <p>Hello everyone! In the book there are many friends who will learn and play with you. Let me introduce them!— Trâu Con</p> <ul> <li><img src=\"https://vuihoctiengviet.cvcec.org/quyen-1/bai-03/img/av-nam.webp\" alt=\"Nam\" width=\"80\" height=\"80\" loading=\"lazy\"><b>Nam</b><p>A boy who loves asking questions and telling stories. Nam’s family has his <b>dad, mum</b> and his older sister <b lang=\"vi\">Liên</b>. Nam also takes you to visit his relatives on both sides of the family.</p></li> <li><img src=\"https://vuihoctiengviet.cvcec.org/quyen-1/bai-03/img/av-mai.webp\" alt=\"Mai\" width=\"80\" height=\"80\" loading=\"lazy\"><b>Mai</b><p>A cheerful, friendly girl. Mai’s family has her <b>dad, mum, older brother Dũng</b> and a little sibling. You will go to Mai’s birthday party with the whole class.</p></li> <li><img src=\"https://vuihoctiengviet.cvcec.org/quyen-1/bai-03/img/av-dung.webp\" alt=\"Dũng\" width=\"80\" height=\"80\" loading=\"lazy\"><b lang=\"vi\">Dũng</b><p>Mai’s older brother, who often takes the two younger children out to play and to the zoo.</p></li> <li>🧑‍🏫<b>Classmates and the teacher</b><p>Lan, Tùng, Hương… and the teacher will meet you at school and in the playground.</p></li> </ul> <p>🗣️Nam says “bố, mẹ”, Mai says “ba, má”. Thanks to them, you learn both ways Vietnamese people say “dad” and “mum”.</p>"
   }
  },
  {
   "khoa": "cha-me",
   "tieuDe": {
    "vi": "Hướng dẫn cho Cha mẹ & Giáo viên",
    "en": "Guide for parents & teachers"
   },
   "html": {
    "vi": "<p><b>Mỗi buổi học</b></p> <ul> <li><b>Ngắn và đều</b>: 15–20 phút mỗi lần, 3–4 lần một tuần, tốt hơn học dồn một buổi dài.</li> <li><b>Ngồi cùng bé</b>, nhất là với các bé 5–7 tuổi. Bé cần người cùng hỏi – đáp.</li> <li><b>Theo thứ tự trong bài</b>: Từ ngữ → Hội thoại → Tiếng Việt vui → Học chữ.</li> <li><b>Bật âm thanh</b>: bé nghe giọng đọc chuẩn rồi nhắc lại thành tiếng. Nói to quan trọng hơn bấm đúng.</li> </ul> <p><b>Đồng hành hiệu quả</b></p> <ul> <li><b>Đóng vai cùng bé</b>: cha mẹ làm Nam, bé làm Mai, rồi đổi vai.</li> <li><b>Đưa bài học vào đời sống</b>: học xong bài gia đình thì chỉ ảnh nhà mình và hỏi “Đây là ai?”.</li> <li><b>Khen nỗ lực, không chỉ khen kết quả</b>: “Con nói to và rõ quá!”</li> <li><b>Bé làm sai thì gợi ý nhẹ nhàng</b>, rồi cho bé thử lại. Không làm thay bé.</li> <li><b>Đừng bỏ bài Ôn tập</b>: đây là lúc bé ghép các phần đã học lại với nhau.</li> </ul> <p><b>Với giáo viên</b></p> <ul> <li>Mỗi chủ đề (5 bài) có thể dạy trong <b>khoảng 3–5 tuần</b>, tuỳ nhịp lớp.</li> <li>Dùng phần <b>Hội thoại</b> để luyện nói theo cặp trên lớp, còn <b>Học chữ</b> và <b>Tiếng Việt vui</b> giao cho bé làm ở nhà.</li> </ul> <p><b>Sao, khoá bài và dữ liệu</b></p> <ul> <li>Xong mỗi bài tập, bé được một ngôi sao. Bé cần <b>đủ sao</b> ở một bài thì bài tiếp theo mới mở. Nếu đổi máy, hoặc thầy cô muốn cho học trước, người lớn bấm vào bài đang khoá và trả lời một phép tính nhỏ để mở.</li> <li>Nút ghi âm giúp bé nghe lại giọng mình để so với giọng mẫu. Bản ghi âm và ảnh gia đình chỉ nằm trên máy của bạn, không được gửi lên mạng.</li> <li>Nếu có sách giấy, bạn có thể bấm “Xem trang sách” trong mỗi bài để đối chiếu.</li> </ul>",
    "en": "<p><b>Each session</b></p> <ul> <li><b>Short and regular</b>: 15–20 minutes at a time, 3–4 times a week works better than one long session.</li> <li><b>Sit with young children</b>, especially ages 5–7. They need someone to ask and answer with.</li> <li><b>Follow the lesson order</b>: Words → Dialogue → Fun with Vietnamese → Letters.</li> <li><b>Turn the sound on</b>: listen to the model voice and repeat aloud. Speaking aloud matters more than tapping the right answer.</li> </ul> <p><b>Learning together</b></p> <ul> <li><b>Role-play together</b>: one person plays Nam, the other Mai, then swap.</li> <li><b>Bring the lesson into daily life</b>: after the family lesson, point to a family photo and ask “Đây là ai?”.</li> <li><b>Praise effort, not only results</b>: “Con nói to và rõ quá!” (You spoke so loudly and clearly!)</li> <li><b>When there is a mistake, give a gentle hint</b> and let the learner try again. Don’t do it for them.</li> <li><b>Don’t skip the Review lessons</b>: this is where the parts come together.</li> </ul> <p><b>For teachers</b></p> <ul> <li>Each topic (5 lessons) can take <b>about 3–5 weeks</b>, depending on the class.</li> <li>Use <b>Dialogue</b> for pair speaking practice in class, and set <b>Letters</b> and <b>Fun with Vietnamese</b> for home.</li> </ul> <p><b>Stars, locked lessons and data</b></p> <ul> <li>Each finished activity earns a star. A lesson needs <b>all its stars</b> before the next one opens. If you change devices, or a teacher wants to open lessons early, an adult can tap a locked lesson and solve a small sum to unlock it.</li> <li>The record button lets learners hear their own voice and compare it with the model. Recordings and family photos stay only on your device; they are never sent online.</li> <li>If you have the printed book, tap “See the book page” in each lesson to compare.</li> </ul>"
   }
  },
  {
   "khoa": "khac",
   "tieuDe": {
    "vi": "Nâng cao",
    "en": "Advanced"
   },
   "html": {
    "vi": "<p>Vui học nâng cao dành cho người học từ 15 tuổi đã học xong Quyển 1–2: luyện nghe, đọc hiểu, ngữ pháp, viết văn và làm thơ, vè, tham chiếu Bậc 3–5 của Khung năng lực tiếng Việt. Bài do Trường Tiếng Việt Của Em biên soạn.</p>",
    "en": "<p>The Advanced course is for learners aged 15+ who have finished Books 1–2: listening, reading comprehension, grammar, writing, and composing poems and folk verse, with reference to Levels 3–5 of the Vietnamese Language Proficiency Framework. Lessons are written by Trường Tiếng Việt Của Em.</p>"
   }
  }
 ]
};
