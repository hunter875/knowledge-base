# PART A & B — PRODUCT REQUIREMENTS & USER EXPERIENCE (Mục 1 – 6)

> [← Mục lục](./README.md) | [Tiếp theo: PART C — Learning Activity Types →](./02-PART-C-LEARNING-ACTIVITIES.md)

---

## 1. Project Context

- **Repository:** https://github.com/hunter875/knowledge-base
- **Local repository:** `D:\knowledge-base`
- **Phạm vi triển khai:** `topics/japanese/`

Hệ thống hiện tại đã có (baseline tham khảo — phải khảo sát repository hiện tại để xác nhận số liệu thực tế trước khi triển khai):

- Lộ trình tiếng Nhật từ số 0 đến N3 trong 12 tháng.
- 153 bài Daily Lessons.
- 3.526 mục từ vựng.
- 612 Kanji chính.
- 848 SVG thứ tự nét KanjiVG.
- 1.385 audio bản ngữ Irodori.
- 15 đề thi thử.
- Tài liệu PDF, ngữ pháp, hội thoại và bài tập.
- Flashcard Anki.
- Hệ thống kiểm tra tích lũy.
- Quy tắc Adaptive Pacing.
- Tài nguyên offline trong `assets/` và `local_oversized/`.

Giáo trình hiện tại chủ yếu được trình bày dưới dạng Markdown. Người học phải tự mở bài, cuộn tài liệu, tìm audio, thực hiện từng nhiệm vụ và ghi nhận tiến độ.

Mục tiêu của nhiệm vụ này là chuyển trải nghiệm đó thành một hệ thống học có hướng dẫn từng bước, lấy cảm hứng từ Duolingo nhưng sử dụng toàn bộ giáo trình hiện tại.

---

# PART A — PRODUCT REQUIREMENTS

## 2. Product Vision

Xây dựng một hệ thống có thể đảm nhiệm phần lớn công việc điều phối của giáo viên:

- Xác định hôm nay cần học gì.
- Hướng dẫn từng hoạt động.
- Hiển thị đúng tài liệu vào đúng thời điểm.
- Kiểm tra khả năng hiểu và ghi nhớ.
- Phát hiện kiến thức yếu.
- Giao bài củng cố.
- Lưu tiến độ.
- Quyết định nội dung cần học tiếp theo.

Trải nghiệm mong muốn:

`Mở Obsidian → Bắt đầu học → Thực hiện hoạt động → Tiếp theo → Kiểm tra → Sửa lỗi → Hoàn thành → Tự chuẩn bị buổi học tiếp theo.`

Người học không cần:

- Tự tìm bài học trong thư mục.
- Tự tìm file audio.
- Tự tìm trang PDF.
- Tự quyết định thứ tự hoạt động.
- Tự ghi nhớ đang học đến đâu.
- Tự tính toán tiến độ.
- Chỉnh sửa YAML hoặc JSON thủ công.
- Sử dụng terminal trong quá trình học.

Hệ thống phải hoạt động hoàn toàn offline sau khi đã cài đặt và chuẩn bị tài nguyên.

## 3. User Profile

Thiết kế cho người Việt Nam tự học tiếng Nhật với các điều kiện:

- Bắt đầu từ số 0.
- Mục tiêu cuối cùng: JLPT N3 và giao tiếp thực tế.
- Thời gian mặc định: 4 giờ/ngày, bao gồm thời gian nghỉ.
- Có thể học trên Windows hoặc Android.
- Có thể không có Internet trong thời gian dài.
- Có thể học gián đoạn nhiều ngày hoặc nhiều tuần.
- Không có giáo viên trực tiếp hỗ trợ thường xuyên.

Thứ tự ưu tiên:

1. Dễ sử dụng.
2. Chất lượng học tập.
3. Khả năng duy trì lâu dài.
4. Khả năng học offline.
5. Tính ổn định.
6. Khả năng bảo trì.
7. Giao diện trực quan.

---

# PART B — USER EXPERIENCE

## 4. Learning Dashboard

Tạo một trang trung tâm tự động hiển thị khi mở Obsidian hoặc khi kích hoạt lệnh mở hệ thống học.

### 4.1. Today's Learning

- Cấp độ hiện tại.
- Bài học hoặc phiên học hôm nay.
- Chủ đề.
- Mục tiêu Can-do.
- Thời gian dự kiến.
- Số hoạt động.
- Số hoạt động đã hoàn thành.
- Nội dung cần ôn tập.
- Nút Bắt đầu học hoặc Tiếp tục học.

Nếu có phiên học chưa hoàn thành, ưu tiên hiển thị phiên đó.

Không tự chuyển bài chỉ vì ngày trên lịch đã thay đổi.

### 4.2. Learning Progress

Hiển thị riêng:

- Tiến độ N5.
- Tiến độ N4.
- Tiến độ N3.
- Tiến độ bài hiện tại.
- Số bài đã hoàn thành.
- Số bài cần củng cố.
- Số bài đã chứng minh được mức độ thành thạo theo tiêu chí nội bộ.
- Tổng thời gian học thực tế.

Không đánh đồng hoàn thành nội dung với thành thạo kiến thức.

### 4.3. Daily Summary

Ví dụ:

- Ôn tập: 15 phút.
- Từ vựng và Kanji: 20 phút.
- Ngữ pháp: 45 phút.
- Luyện phản xạ: 30 phút.
- Nghe, nói, đọc, viết: 75 phút.
- Kiểm tra: 15 phút.
- Nghỉ: 40 phút.

Đây chỉ là ví dụ. Phải đọc kế hoạch học thực tế của bài hiện tại và hỗ trợ cấu trúc khác nhau giữa bài học thông thường, bài Kana, bài tổng ôn và bài thi thử.

## 5. Learning Path

Hiển thị lộ trình dưới dạng các bài học tuần tự.

Mỗi bài cần có trạng thái:

- `NOT_STARTED`: Chưa học.
- `IN_PROGRESS`: Đang học.
- `REVIEW_REQUIRED`: Cần củng cố.
- `COMPLETED`: Hoàn thành các hoạt động.
- `MASTERED`: Đạt tiêu chí thành thạo nội bộ.

Cho phép:

- Mở bài hiện tại.
- Xem bài đã học.
- Học lại bài cũ.
- Xem trước bài tiếp theo.
- Truy cập tài liệu tham khảo.

Không khóa cứng tài liệu như một trò chơi.

Chỉ điều chỉnh thứ tự bài được đề xuất dựa trên năng lực và tiến độ.

Đối với N3, phải phân biệt rõ bài học theo tuần và phiên học từng ngày trong tuần.

Không coi một file tuần N3 là một phiên học duy nhất.

## 6. Guided Learning Session Player

Đây là chức năng cốt lõi và có mức ưu tiên cao nhất.

### 6.1. Nguyên tắc hiển thị

Mỗi màn hình chỉ hiển thị một đơn vị học phù hợp:

- Một nhóm từ vựng.
- Một chữ Kanji.
- Một điểm ngữ pháp.
- Một ví dụ.
- Một bài tập.
- Một câu hỏi.
- Một đoạn audio.
- Một đoạn hội thoại.
- Một tình huống giao tiếp.
- Một đoạn đọc hiểu.
- Một hoạt động nghỉ.

Không hiển thị đồng thời toàn bộ bài Markdown dài.

Không đơn giản chia mỗi heading lớn thành một trang nếu trang đó vẫn chứa quá nhiều nội dung.

Hỗ trợ phân cấp:

`Lesson → Activity → Learning Item → Interaction.`

Ví dụ:

- Buổi 18 → Từ vựng → Từ số 4 → Nhớ nghĩa.
- Buổi 28 → Luyện nghe → Audio số 2 → Câu hỏi số 1.

### 6.2. Điều hướng

Cung cấp:

- Tiếp theo.
- Quay lại.
- Tạm dừng.
- Tiếp tục.
- Đánh dấu cần học lại.
- Hiện gợi ý.
- Hiện đáp án.
- Thoát phiên học.
- Mở tài liệu gốc.

Hiển thị rõ:

- Bước hiện tại.
- Tổng số bước.
- Tên hoạt động.
- Tiến độ hoạt động.
- Tiến độ toàn buổi.

Nút Tiếp theo phải dễ tiếp cận trên điện thoại và máy tính.

Không yêu cầu người dùng cuộn xuống cuối một tài liệu dài chỉ để tìm nút.

Khi chuyển bước, tự cuộn về vị trí phù hợp và dừng audio của bước trước nếu cần.

### 6.3. Khôi phục phiên học

Ví dụ: Người dùng đang học `N5 → Buổi 18 → Luyện nghe → Audio số 2 → Câu hỏi số 3.`

Sau khi đóng Obsidian hoặc khởi động lại thiết bị, hệ thống phải khôi phục đúng trạng thái:

- Bài học.
- Hoạt động.
- Câu hỏi hiện tại.
- Câu trả lời đã nhập.
- Kết quả trước đó.
- Các hoạt động đã hoàn thành.
- Những nội dung được đánh dấu cần ôn lại.

Nếu khả thi, khôi phục cả vị trí phát audio. Nếu không, phải công khai giới hạn và khôi phục ít nhất đúng file audio đang học.

Không được yêu cầu học lại toàn bộ buổi chỉ vì ứng dụng bị đóng.
