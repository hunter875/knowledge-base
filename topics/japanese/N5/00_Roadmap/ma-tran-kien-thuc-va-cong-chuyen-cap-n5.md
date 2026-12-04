# Ma trận Kiến thức N5 & Cổng Chuyển cấp N5 → N4 (JLPT Readiness Gate)

> **Phạm vi & Nguyên tắc:**
> - **Phân biệt mục tiêu nội bộ vs chuẩn chính thức JLPT:** Ma trận này đối chiếu giáo trình N5 hiện có với *Minna no Nihongo I (25 bài)*, *Tango N5*, *Irodori Starter*, *JLPT Official Sample Questions* và *JLPT Official Practice Workbook N5*. Các ngưỡng `%` là **chuẩn đánh giá năng lực nội bộ** để đảm bảo nền tảng vững trước khi lên N4 — **không quy đổi tuyến tính thành điểm IRT của JLPT chính thức**.
> - **Quy tắc phân loại trạng thái:** `MISSING` (Chưa có) · `REFERENCE_ONLY` (Chỉ có bảng tra cứu) · `TAUGHT` (Đã có giảng giải & ví dụ) · `PRACTICED` (Đã có bài tập vận dụng) · `ASSESSED` (Đã có bài kiểm tra) · `VERIFIED` (Nội dung & đáp án đã kiểm định độc lập).

---

## 1. Ma trận Truy xuất Kiến thức N5 (Traceability Matrix)

| Knowledge ID | Kiến thức | Nguồn đối chiếu | Bài giảng | Bài luyện tập | Bài kiểm tra | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| `N5-KANA-01` | 46 Hiragana + 46 Katakana + Âm đục, âm ghép, trường âm, âm ngắt | *Irodori Starter* · *Minna I* | [bang-chu-cai-va-phat-am.md](../00_Kana_Pronunciation/bang-chu-cai-va-phat-am.md) · `buoi-01..05` | `buoi-01..05` | `buoi-06` (Tổng KT Tuần 1) | `VERIFIED` |
| `N5-VOC-01` | Bộ 1.073 Từ vựng N5 chuẩn hóa (đã sửa 153 lỗi, xóa 2 trùng, thêm 357 từ thiết yếu) | *Minna I (1–25)* · *Tango N5* · *Irodori Starter* | [full-tu-vung-n5.md](../01_Vocabulary/Word_List/full-tu-vung-n5.md) · [tu-vung-n5-cot-loi.md](../01_Vocabulary/Word_List/tu-vung-n5-cot-loi.md) | [jlpt-n5-full.csv](../01_Vocabulary/Flashcards/jlpt-n5-full.csv) (Anki) · `buoi-07..66` | `10_Mock_Exams` (150 câu Từ vựng/Kanji) | `VERIFIED` |
| `N5-VOC-02` | Lượng từ & Số đếm N5 (`つ・人・個・本・枚・台・冊・匹・杯・階・回・日・時間`) | *Minna I* · *JLPT N5* | [luong-tu-va-so-dem.md](../01_Vocabulary/Word_List/luong-tu-va-so-dem.md) | `buoi-08, 10, 14` · `luong-tu-va-so-dem.md` | `10_Mock_Exams` (Đề 01–05) | `VERIFIED` |
| `N5-KNJ-01` | 120 Kanji N5 hợp nhất (Unicode duy nhất, KanjiVG SVG offline, 2–4 từ/chữ) | *KANJIDIC* · *Minna I* · *JLPT N5* | [100-kanji-n5-cot-loi.md](../02_Kanji/100-kanji-n5-cot-loi.md) · [full-kanji-n5.md](../02_Kanji/full-kanji-n5.md) | `buoi-13..60` (KanjiVG) | `10_Mock_Exams` (90 câu 問題 1–2) | `VERIFIED` |
| `N5-GRM-01` | Hệ thống 15 Trợ từ cốt lõi (`は・が・を・に・で・へ・と・や・も・の・から・まで・より・か・ね・よ`) | *Minna I* · *JLPT N5* | [tro-tu-n5.md](../03_Grammar/Grammar_List/tro-tu-n5.md) | `tro-tu-n5.md` (Bài tập 3 cấp) · `buoi-07..30` | `10_Mock_Exams` (Câu 31–46) | `VERIFIED` |
| `N5-GRM-02` | Câu danh từ (`N1 は N2 です / じゃありません / でした`) | *Minna I Bài 1* | [mau-cau-n5-thuc-chien.md](../03_Grammar/Sentence_Patterns/mau-cau-n5-thuc-chien.md) (#1) | `buoi-07..08` | `bai-tap-tu-kiem-tra-n5.md` · Đề 01–05 | `VERIFIED` |
| `N5-GRM-03` | Đại từ chỉ định `こ・そ・あ・ど` (`これ/この/ここ/こちら`) | *Minna I Bài 2–3* | `mau-cau-n5-thuc-chien.md` (#2, #27) | `buoi-09..11` | `10_Mock_Exams` (Đề 01–05) | `VERIFIED` |
| `N5-GRM-04` | Từ nghi vấn & Bất định / Phủ định hoàn toàn (`〜か / 〜も〜ない`) | *Minna I Bài 1–11* | `mau-cau-n5-thuc-chien.md` (#28) | `buoi-09..16` | `10_Mock_Exams` (Đề 01–05) | `VERIFIED` |
| `N5-GRM-05` | Phân nhóm Động từ (I / II / III) & Chia 5 thể (`ます・辞書形・て・た・ない`) | *Minna I Bài 4–18* | `mau-cau-n5-thuc-chien.md` (#26) | `mau-cau-n5-thuc-chien.md` (Drill 3 cấp) · `buoi-25..42` | `10_Mock_Exams` (Đề 01–05) | `VERIFIED` |
| `N5-GRM-06` | Thể Lịch sự (`丁寧体`) vs Thể Thông thường (`普通体`) | *Minna I Bài 20* | `mau-cau-n5-thuc-chien.md` (#29) | `buoi-45..48` · `mau-cau-n5-thuc-chien.md` | `10_Mock_Exams` (Câu 31–56) | `VERIFIED` |
| `N5-GRM-07` | Tính từ đuôi `い` & đuôi `な` (4 thì + `〜くなる / 〜になる`) | *Minna I Bài 8, 12, 19* | `mau-cau-n5-thuc-chien.md` (#10, #33) | `buoi-17..20, 44` | `10_Mock_Exams` (Đề 01–05) | `VERIFIED` |
| `N5-GRM-08` | Tồn tại (`N1 に N2 が あります / います`) | *Minna I Bài 10* | `mau-cau-n5-thuc-chien.md` (#3) | `buoi-21..22` | `10_Mock_Exams` (Đề 01–05) | `VERIFIED` |
| `N5-GRM-09` | So sánh hơn & So sánh nhất (`より・どちらが・いちばん`) | *Minna I Bài 12* | `mau-cau-n5-thuc-chien.md` (#13) | `buoi-24..25` | `10_Mock_Exams` (Đề 01–05) | `VERIFIED` |
| `N5-GRM-10` | Trình tự hành động (`Vて V・Vてから・前に・あとで・たりたり`) | *Minna I Bài 16, 18, 19* | `mau-cau-n5-thuc-chien.md` (#18, #22, #30) | `buoi-36..44` · Drill 3 cấp | `10_Mock_Exams` (Đề 01–05) | `VERIFIED` |
| `N5-GRM-11` | Nguyên nhân (`〜から`) & Hành động song song (`〜ながら`) | *Minna I Bài 9, 28* | `mau-cau-n5-thuc-chien.md` (#12, #34) | `buoi-19..20, 52` | `10_Mock_Exams` (Đề 01–05) | `VERIFIED` |
| `N5-GRM-12` | Mong muốn (`ほしい・Vたい`) & Rủ rê (`Vませんか・Vましょう`) | *Minna I Bài 6, 13* | `mau-cau-n5-thuc-chien.md` (#8, #14) | `buoi-14, 26..27` | `10_Mock_Exams` (Đề 01–05) | `VERIFIED` |
| `N5-GRM-13` | Yêu cầu (`Vてください・Vないでください`) & Đang diễn ra (`Vています`) | *Minna I Bài 14, 15, 17* | `mau-cau-n5-thuc-chien.md` (#15, #16, #19) | `buoi-28..35` | `10_Mock_Exams` (Đề 01–05) | `VERIFIED` |
| `N5-GRM-14` | Xin phép, Cấm đoán & Nghĩa vụ (`てもいい・てはいけません・なければなりません・なくてもいい`) | *Minna I Bài 15, 17* | `mau-cau-n5-thuc-chien.md` (#17, #19, #31) | `buoi-31..39` · Drill 3 cấp | `10_Mock_Exams` (Đề 01–05) | `VERIFIED` |
| `N5-GRM-15` | Khả năng (`V辞書形 ことができます`) & Kinh nghiệm (`Vた ことがあります`) | *Minna I Bài 18, 19* | `mau-cau-n5-thuc-chien.md` (#20, #21) | `buoi-40..44` | `10_Mock_Exams` (Đề 01–05) | `VERIFIED` |
| `N5-GRM-16` | Mệnh đề bổ nghĩa danh từ (`[普通形] + N`) | *Minna I Bài 22* | `mau-cau-n5-thuc-chien.md` (#24) | `buoi-49..51` · Drill 3 cấp | `10_Mock_Exams` (Đề 01–05) | `VERIFIED` |
| `N5-GRM-17` | Cho & Nhận (`あげる・もらう・くれる` & `Vてあげる・もらう・くれる`) | *Minna I Bài 7, 24* | `mau-cau-n5-thuc-chien.md` (#9, #32) | `buoi-15, 53..55` · Drill 3 cấp | `10_Mock_Exams` (Đề 01–05) | `VERIFIED` |
| `N5-GRM-18` | Điều kiện cơ bản (`Vと・Vたら・Vても`) | *Minna I Bài 23, 25* | `mau-cau-n5-thuc-chien.md` (#25, #34) | `buoi-52, 56..58` · Drill 3 cấp | `10_Mock_Exams` (Đề 01–05) | `VERIFIED` |
| `N5-GRM-19` | Ý kiến, Trích dẫn & Phỏng đoán (`〜と思います・〜と言いました・〜でしょう`) | *Minna I Bài 21* | `mau-cau-n5-thuc-chien.md` (#23, #35) | `buoi-47..48` · Drill 3 cấp | `10_Mock_Exams` (Đề 01–05) | `VERIFIED` |
| `N5-READ-01` | Đọc hiểu đủ 8 dạng (133 đơn vị: Câu đơn, Đoạn ngắn/TB, Tin nhắn/Email, Thông báo, Lịch trình, Thực đơn, Tìm kiếm TT) | *JLPT N5* · *Irodori Starter* | [doc-hieu-n5-5-doan-ngan.md](../05_Reading/doc-hieu-n5-5-doan-ngan.md) · [ngan-hang-doc-hieu-n5-8-dang.md](../05_Reading/ngan-hang-doc-hieu-n5-8-dang.md) | 79 mục `Daily_Lessons` + 29 bài `05_Reading` | 25 bài (30 câu) trong `10_Mock_Exams` | `VERIFIED` |
| `N5-LST-01` | Nghe hiểu đủ 4 dạng JLPT N5 (M1: 35 · M2: 30 · M3: 35 · M4: 30 = 130 câu + 465 MP3 bản ngữ Irodori Starter) | *JLPT N5* · *Irodori Starter* | [lo-trinh-luyen-nghe-n5-n4.md](../06_Listening/lo-trinh-luyen-nghe-n5-n4.md) · [ngan-hang-nghe-hieu-n5-4-dang.md](../06_Listening/ngan-hang-nghe-hieu-n5-4-dang.md) | 131 audio nhúng trong `Daily_Lessons` + 10 câu M3 bổ sung | 120 câu (5 đề) đã kiểm định độc lập | `VERIFIED` |
| `N5-EXAM-01` | Bộ 5 Đề thi thử Full 14 dạng (430 câu đã giải mù độc lập & sửa 18 lỗi) | *JLPT Official Sample & Workbook N5* | [10_Mock_Exams/_index.md](../10_Mock_Exams/_index.md) | Đề 01–03 (Ngân hàng luyện tập) | Đề 04–05 (Đánh giá độc lập nội bộ) + *JLPT Official Workbook* | `VERIFIED` |

---

## 2. Cổng Chuyển cấp N5 → N4 (N5-to-N4 Readiness Gate)

> **Nguyên tắc cứng:** **KHÔNG** đánh dấu đủ nền tảng lên N4 chỉ vì đã học hết 66–72 ngày. Học viên phải vượt qua **tất cả 9 tiêu chí đầu ra** dưới đây. Nếu trượt bất kỳ kỹ năng nào, bắt buộc làm **bài củng cố mục tiêu** và **kiểm tra lại bằng nội dung mới** (chưa từng làm trước đó).

| # | Kỹ năng cốt lõi | Điều kiện ĐẠT (N5 → N4) | Công cụ kiểm tra | Nếu CHƯA ĐẠT → Bài củng cố & Kiểm tra lại |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **Bảng chữ cái (Kana)** | Đọc trôi chảy 100% Hiragana + Katakana (≤ 2 giây/chữ), không dùng Romaji, phân biệt đúng trường âm & âm ngắt | `Daily_Lessons/buoi-06.md` (40 câu, 25p) | Ôn [bang-chu-cai-va-phat-am.md](../00_Kana_Pronunciation/bang-chu-cai-va-phat-am.md) + chép chính tả 30 từ Katakana mới rồi thi lại |
| 2 | **Từ vựng (1.073 từ)** | Nhận diện đúng ≥ **85%** trong 50 từ rút ngẫu nhiên từ `jlpt-n5-full.csv` (Kana → Nghĩa Việt) | Anki Filtered Deck (50 thẻ ngẫu nhiên) | Đánh dấu thẻ sai vào `error-log.md`, ôn SRS 5 ngày rồi rút 50 thẻ **mới** kiểm tra lại |
| 3 | **Kanji (120 chữ)** | Đọc đúng ≥ **85%** (≥ 102/120 chữ) trong từ ghép thực tế, không cần thuộc âm hiếm | [full-kanji-n5.md](../02_Kanji/full-kanji-n5.md) (che cột Kana) | Viết lại thứ tự nét KanjiVG các chữ sai + luyện 2–4 từ ứng dụng/chữ, thi lại bộ từ ghép mới |
| 4 | **Trợ từ (15 trợ từ)** | Đạt ≥ **85%** bài tập phân biệt `は/が`, `に/で`, `を/に`, `まで/までに` | [tro-tu-n5.md](../03_Grammar/Grammar_List/tro-tu-n5.md) + Câu 31–46 Đề 04–05 | Ôn 4 cặp bẫy trợ từ + làm lại 15 câu trợ từ trong [bai-tap-tu-kiem-tra-n5.md](../09_Exercises/bai-tap-tu-kiem-tra-n5.md) |
| 5 | **Chia thể động từ** | Chia chính xác ≥ **90%** cả 5 thể (`ます・辞書形・て・た・ない`) + Thể thông thường (`普通体`) của 3 nhóm động từ trong ≤ 3 giây/động từ | [mau-cau-n5-thuc-chien.md](../03_Grammar/Sentence_Patterns/mau-cau-n5-thuc-chien.md) (#26, #29) | Chạy drill chia 20 động từ Nhóm I/II/III (đặc biệt ngoại lệ `帰る・行く・来る・起きる`) rồi kiểm tra 20 động từ mới |
| 6 | **Ngữ pháp (23 nhóm)** | Đạt ≥ **80%** phần Ngữ pháp (Câu 31–56) trên **Đề đánh giá độc lập** | Đề 04 hoặc Đề 05 (`10_Mock_Exams/`) | Học lại đúng nhóm sai trong `mau-cau-n5-thuc-chien.md` (3 cấp độ) rồi làm đề độc lập còn lại |
| 7 | **Đọc hiểu (8 dạng)** | Đạt ≥ **75%** bài đọc Bậc 3 (không Furigana ở Kanji N5) + đúng ≥ **4/6** câu Đọc hiểu đề độc lập | [ngan-hang-doc-hieu-n5-8-dang.md](../05_Reading/ngan-hang-doc-hieu-n5-8-dang.md) (Dạng 6–8) + Đề 04–05 | Luyện thêm 10 đơn vị dạng yếu (Thông báo / Lịch trình / Tìm kiếm TT) rồi kiểm tra bằng bài đọc đề còn lại |
| 8 | **Nghe hiểu (4 dạng)** | Đạt ≥ **70%** trên **24 câu Nghe hiểu** đề độc lập (không mở transcript trước) + nghe hiểu ≥ 80% hội thoại *Irodori Starter* Bài 13–18 | Đề 04–05 + *Irodori Starter* MP3 | Làm quy trình 5 bước (Gist → Detail → Dictation → Transcript → Repetition) trên 5 bài *Irodori Starter* rồi kiểm tra bằng đề còn lại |
| 9 | **Đề thi độc lập (Timed)** | Hoàn thành **Đề 04** hoặc **Đề 05** (bấm giờ 90 phút, không xem trước): **Tổng ≥ 80%**, phần Kiến thức NN+Đọc ≥ **75%**, phần Nghe ≥ **70%** *(khuyến nghị đối chiếu thêm bằng JLPT Official Practice Workbook N5)* | [Đề 04](../10_Mock_Exams/de-thi-thu-n5-so-04.md) · [Đề 05](../10_Mock_Exams/de-thi-thu-n5-so-05.md) | Nếu chưa đạt: ghi toàn bộ câu sai vào [error-log.md](../11_Error_Log/error-log.md), củng cố 7 ngày rồi thi lại bằng đề độc lập chưa từng mở |
