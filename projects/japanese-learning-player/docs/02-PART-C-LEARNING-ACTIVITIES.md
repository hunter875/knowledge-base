# PART C — LEARNING ACTIVITY TYPES (Mục 7 – 20)

> [← PART A & B](./01-PART-A-B-PRODUCT-AND-UX.md) | [Mục lục](./README.md) | [Tiếp theo: PART D — Progress & Adaptive →](./03-PART-D-PROGRESS-AND-ADAPTIVE.md)

---

## 7. Activity Architecture

Khảo sát toàn bộ cấu trúc Daily Lessons và xác định các loại hoạt động thực tế.

Ưu tiên hỗ trợ:

- `REVIEW`
- `VOCABULARY`
- `KANJI`
- `KANA`
- `GRAMMAR`
- `EXAMPLE`
- `DRILL`
- `LISTENING`
- `READING`
- `SPEAKING`
- `WRITING`
- `ROLEPLAY`
- `QUIZ`
- `MOCK_EXAM`
- `PDF_STUDY`
- `ANKI_REVIEW`
- `BREAK`
- `SUMMARY`
- `MARKDOWN_CONTENT`

Cho phép mở rộng thêm loại hoạt động khi thực sự cần thiết. Không bắt buộc mọi bài học phải sử dụng tất cả loại hoạt động.

Nếu một nội dung chưa có renderer chuyên biệt, sử dụng Markdown renderer gốc của Obsidian làm fallback. Không được làm mất nội dung giáo trình.

---

## 8. Vocabulary Player

Khi học từ vựng, không chỉ hiển thị một bảng dài. Tạo trải nghiệm học theo từng từ hoặc nhóm nhỏ.

### 8.1. Learning mode

Hiển thị:

- Từ tiếng Nhật.
- Kana.
- Nghĩa tiếng Việt.
- Từ loại.
- Audio nếu có.
- Câu ví dụ.
- Ngữ cảnh sử dụng.
- Lưu ý cần thiết.

Không tự tạo nghĩa hoặc câu ví dụ không có căn cứ. Ưu tiên sử dụng dữ liệu hiện có trong CSV và Word List.

### 8.2. Recall mode

Các chế độ:

- Nhật → Việt.
- Việt → Nhật.
- Kanji → Kana.
- Nghe audio → nhận diện từ.
- Điền từ trong ngữ cảnh.
- Tự nói nghĩa hoặc từ trước khi lật thẻ.

Cho phép:

- Lật thẻ.
- Nghe lại.
- Đánh dấu nhớ.
- Đánh dấu chưa chắc chắn.
- Đánh dấu quên.

Từ trả lời sai được đưa vào danh sách củng cố cuối hoạt động. Không cho phép lật thẻ rồi tự động tính là đã ghi nhớ.

### 8.3. Anki integration

Không xây dựng lại toàn bộ hệ thống SRS của Anki. Khảo sát khả năng tích hợp Anki Desktop và AnkiDroid. Ưu tiên sử dụng Anki làm nguồn quản lý ôn tập dài hạn.

Nếu không thể đồng bộ dữ liệu Anki một cách ổn định trên Windows và Android:

- Cho phép mở Anki để thực hiện ôn tập.
- Hiển thị hướng dẫn quay lại phiên học.
- Cho phép xác nhận kết quả hoặc nhập thống kê thủ công.
- Không giả lập số lượng thẻ đến hạn.

Vocabulary Player chủ yếu phục vụ tiếp nhận, luyện tập và kiểm tra trong buổi học.

---

## 9. Kanji Player

Mỗi chữ Kanji cần hiển thị riêng:

- Kanji.
- Nghĩa.
- Âm Hán Việt.
- Cách đọc ưu tiên.
- Hình thứ tự nét KanjiVG.
- Từ vựng ứng dụng.
- Ví dụ.

Hỗ trợ chế độ kiểm tra:

- Nhìn Kanji đoán nghĩa.
- Nhìn Kanji nhớ cách đọc.
- Nhìn nghĩa nhớ Kanji.
- Nhìn từ ghép xác định cách đọc.
- Tự viết ra giấy rồi đối chiếu thứ tự nét.

Nếu có khả năng hiển thị từng nét hoặc hoạt ảnh từ SVG hiện có, khảo sát phương án tái sử dụng. Không tự xây dựng hệ thống nhận dạng chữ viết tay nếu không cần thiết. Không bắt buộc ghi nhớ toàn bộ On-reading và Kun-reading của một chữ trong cùng một buổi.

---

## 10. Kana Player

Đối với những bài đầu N5:

- Hiển thị từng Hiragana hoặc Katakana.
- Phát âm thanh tương ứng nếu tài nguyên có sẵn.
- Hiển thị hình hướng dẫn nét viết.
- Cho phép luyện nhận diện ký tự.
- Luyện phân biệt các chữ dễ nhầm.
- Luyện ghép âm.
- Kiểm tra âm đục, âm ghép, trường âm và âm ngắt.

Sử dụng nội dung giảng dạy phù hợp với người chưa biết tiếng Nhật. Không hiển thị đồng thời quá nhiều ký tự mới.

---

## 11. Grammar Player

Mỗi điểm ngữ pháp cần được trình bày theo trình tự sư phạm:

### Stage 1 — Introduction
- Tình huống sử dụng.
- Câu mẫu.
- Ý nghĩa.
- Công thức.
- Giải thích từng thành phần.
- Điều kiện sử dụng.

### Stage 2 — Understanding
- Nhận diện cấu trúc.
- Phân biệt cách sử dụng đúng và sai.
- So sánh với cấu trúc dễ nhầm.
- Hiểu lỗi thường gặp.

### Stage 3 — Controlled Practice
- Điền trợ từ.
- Chọn dạng động từ.
- Thay thế thành phần.
- Sắp xếp câu.
- Chuyển thì.
- Chuyển sang phủ định hoặc câu hỏi.

### Stage 4 — Independent Production
- Chỉ hiển thị tình huống hoặc ý nghĩa cần diễn đạt.
- Yêu cầu người học tự tạo câu trước khi xem đáp án.

### Stage 5 — Application
- Áp dụng cấu trúc vào hội thoại hoặc ngữ cảnh mới.

Không chuyển thẳng từ lý thuyết sang bài nói dài nếu thiếu hoạt động trung gian. Chỉ sử dụng các stage phù hợp với mục tiêu bài học.

---

## 12. Listening Player

Mỗi bài nghe phải trở thành một hoạt động độc lập.

Giao diện gồm:
- Tiêu đề bài nghe.
- Mục tiêu nghe.
- Hướng dẫn.
- Trình phát audio.
- Các câu hỏi tương ứng.
- Transcript được ẩn.
- Đáp án được ẩn.

Quy trình:
1. Đọc yêu cầu.
2. Nghe lấy ý chính.
3. Trả lời câu hỏi tổng quát.
4. Nghe lấy chi tiết.
5. Trả lời câu hỏi chi tiết.
6. Xem transcript.
7. Đối chiếu và sửa lỗi.
8. Nghe lại hoặc shadowing nếu phù hợp.

Hỗ trợ:
- Play/Pause.
- Nghe lại.
- Tua đến vị trí phù hợp.
- Điều chỉnh tốc độ nếu nền tảng hỗ trợ.
- Hiển thị tiến độ phát.

Phân biệt rõ:
- Audio bản ngữ.
- Audio AI TTS.
- Audio luyện tập song song.
- Audio dùng để trả lời câu hỏi chính.

Không sử dụng audio Irodori về một chủ đề khác rồi yêu cầu người học trả lời câu hỏi không có trong audio. Nếu thiếu audio phù hợp, đánh dấu hoạt động chưa hoàn thiện thay vì tạo liên kết giả.

Không hiện transcript hoặc đáp án trước khi người học hoàn thành lần nghe đầu, trừ khi người học chủ động bật chế độ hỗ trợ.

---

## 13. Reading Player

Hiển thị:
- Đoạn văn.
- Câu hỏi.
- Từ vựng hỗ trợ nếu cần.
- Gợi ý có thể mở.
- Đáp án và giải thích sau khi làm.

Cho phép:
- Đọc toàn bộ đoạn.
- Trả lời từng câu hỏi.
- Quay lại đoạn văn.
- Đánh dấu từ chưa biết.
- Xem nghĩa hoặc furigana nếu có dữ liệu phù hợp.

Không tự động dịch toàn bộ bài đọc trước khi học viên thực hiện. Phân biệt chế độ học có hỗ trợ và chế độ kiểm tra độc lập.

---

## 14. Speaking Player

Phát triển năng lực nói theo từng bước:
1. Nghe câu mẫu.
2. Bắt chước.
3. Thay đổi thông tin.
4. Tự tạo câu.
5. Kết nối nhiều câu.
6. Phát triển ý.
7. Hội thoại.

Hỗ trợ:
- Hiển thị tình huống.
- Hiển thị câu hỏi.
- Gợi ý từ khóa.
- Gợi ý cấu trúc.
- Đếm thời gian nói.
- Hiện câu trả lời tham khảo.
- Rubric tự đánh giá.

Nếu nền tảng cho phép, tận dụng chức năng ghi âm hiện có để người học nghe lại. Không tuyên bố tự động chấm phát âm chính xác nếu chưa có công cụ được kiểm chứng. Không gửi bản ghi âm hoặc dữ liệu học tập ra ngoài khi sử dụng chế độ offline.

### Guided Speaking
Dạy người học cách phát triển câu trả lời:
- Trả lời trực tiếp.
- Bổ sung thời gian, địa điểm hoặc đối tượng.
- Giải thích lý do.
- Đưa ví dụ.
- Kể trải nghiệm.
- Hỏi lại đối phương.

Không chỉ yêu cầu nói trong 90 giây hoặc 2 phút mà không cung cấp phương pháp triển khai ý.

---

## 15. Roleplay Player

Hiển thị tình huống giao tiếp theo từng lượt.

Ví dụ:
- Nhân viên: Xin chào, quý khách muốn mua gì?
- Người học tự trả lời.
- Hệ thống chuyển sang lượt tiếp theo.

Hỗ trợ:
- Hội thoại theo kịch bản.
- Nhiều nhánh tình huống định trước.
- Biến thể bất ngờ.
- Câu trả lời tham khảo.
- Rubric tự đánh giá.

Không yêu cầu AI hoặc Internet để thực hiện roleplay cơ bản. Nếu sử dụng nhánh hội thoại định trước, phải nói rõ đây là mô phỏng, không phải AI hiểu câu trả lời tự do.

---

## 16. Writing Player

Cho phép người học:
- Nhập câu tiếng Nhật.
- Nhập đoạn văn ngắn.
- Lưu câu trả lời.
- Xem đáp án tham khảo.
- So sánh và tự sửa.
- Ghi lại lỗi.

Phân biệt:
- Câu hỏi có đáp án xác định.
- Bài viết mở có nhiều cách diễn đạt đúng.

Không dùng so sánh chuỗi tuyệt đối để chấm sai mọi cách diễn đạt khác câu mẫu. Đối với bài viết mở, sử dụng rubric và tự đánh giá nếu không có công cụ chấm ngữ nghĩa đáng tin cậy.

---

## 17. Quiz Player

Hỗ trợ những dạng câu hỏi có thể chuyển đổi từ giáo trình hiện tại:
- Single choice.
- Multiple choice.
- True/False.
- Fill in the blank.
- Matching.
- Sentence ordering.
- Flashcard recall.
- Reading comprehension.
- Listening comprehension.

Mỗi câu hỏi cần có:
- ID ổn định.
- Nội dung.
- Đáp án hợp lệ.
- Giải thích.
- Kiến thức được kiểm tra.
- Cấp độ.
- Loại câu hỏi.

Chỉ tự động chấm khi đáp án có thể xác định đáng tin cậy.

Đối với câu điền từ:
- Xử lý khoảng trắng và Unicode phù hợp.
- Hỗ trợ nhiều đáp án hợp lệ nếu đã được xác minh.
- Không tự động xóa những ký tự có thể làm thay đổi nghĩa.
- Không coi Kana và Kanji luôn tương đương trong mọi dạng câu hỏi.

Cung cấp hai chế độ:

- **Practice Mode:** Chấm ngay sau khi trả lời · Hiển thị giải thích · Cho phép làm lại.
- **Exam Mode:** Không hiện đáp án trước khi nộp bài · Cho phép quay lại câu trước · Cho phép đánh dấu câu chưa chắc chắn · Tổng kết sau khi hoàn thành.

---

## 18. Mock Exam Player

Tích hợp 15 đề thi thử hiện có. Không yêu cầu người dùng đọc một file Markdown chứa hàng trăm câu hỏi và tự ghi đáp án ra ngoài.

Hiển thị:
- Thông tin đề.
- Hướng dẫn.
- Phần thi hiện tại.
- Thời gian.
- Câu hỏi hiện tại.
- Các phương án trả lời.
- Danh sách câu đã làm và chưa làm.
- Nút nộp bài.

Đối với bài nghe, duy trì quan hệ giữa audio, câu hỏi và nhóm câu hỏi. Không tự chia audio làm thay đổi nội dung bài thi nếu chưa kiểm chứng.

Khi nộp bài, hiển thị:
- Số câu đúng.
- Số câu sai.
- Số câu bỏ qua.
- Tỷ lệ chính xác từng phần.
- Thời gian làm bài.
- Các câu trả lời sai.
- Giải thích.
- Danh sách kiến thức cần củng cố.

Không quy đổi tỷ lệ câu đúng thành điểm JLPT chuẩn hóa một cách máy móc. Giữ nguyên sự phân biệt giữa đề thi nội bộ và JLPT chính thức. Không tự động chuyển đổi toàn bộ 1.430 câu nếu chưa kiểm tra khả năng phân tích cấu trúc và độ chính xác của đáp án.

---

## 19. PDF Study Player

Tận dụng các PDF hiện có.

Hiển thị:
- Tên tài liệu.
- Trang cần đọc.
- Mục tiêu đọc.
- Hướng dẫn thực hiện.
- Liên kết mở đúng trang.
- Nút quay lại phiên học.

Nếu khả thi, nhúng trang PDF vào giao diện học. Nếu Obsidian không hỗ trợ nhúng ổn định trong custom view, mở PDF bằng trình xem gốc và giữ nguyên trạng thái phiên học. Không yêu cầu người học tự tìm trang trong hàng trăm trang PDF.

---

## 20. Break Player

Tích hợp thời gian nghỉ vào phiên học.

Mặc định sử dụng khung:
- 200 phút thực học.
- 40 phút nghỉ.

Cho phép:
- Bắt đầu nghỉ.
- Hiển thị thời gian nghỉ còn lại.
- Bỏ qua.
- Tạm dừng.
- Tiếp tục học.

Không bắt buộc người học chờ hết thời gian nếu đã sẵn sàng. Thời gian nghỉ không được tính vào tổng thời gian học tập trung.
