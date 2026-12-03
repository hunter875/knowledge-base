# PART D — PROGRESS AND ADAPTIVE LEARNING (Mục 21 – 25)

> [← PART C](./02-PART-C-LEARNING-ACTIVITIES.md) | [Mục lục](./README.md) | [Tiếp theo: PART E — Technical Architecture →](./04-PART-E-TECHNICAL-ARCHITECTURE.md)

---

## 21. Progress Management

Lưu dữ liệu ở nhiều cấp:

- Level.
- Lesson.
- Session.
- Activity.
- Learning Item.
- Question.
- Skill.

Dữ liệu tối thiểu:

- Trạng thái.
- Thời gian bắt đầu.
- Thời gian kết thúc.
- Thời gian học thực tế.
- Số lần thử.
- Câu trả lời.
- Kết quả.
- Nội dung cần ôn.
- Vị trí đang học.
- Ngày ôn tập tiếp theo.

Không dùng số lượng file đã mở để tính tiến độ.

Không coi thời gian ứng dụng mở là thời gian học thực tế.

Không tính hai lần cùng một khoảng thời gian khi mở nhiều cửa sổ hoặc khi khôi phục phiên học.

Cho phép sửa hoặc hoàn tác những thao tác hoàn thành nhập nhầm.

---

## 22. Adaptive Learning Engine

Tận dụng quy tắc Adaptive Pacing hiện có. Sử dụng quy tắc xác định, có thể giải thích và kiểm thử.

### Scenario A — Học tốt

Nếu hoàn thành bài và đạt tiêu chí nội bộ:

- Ghi nhận kết quả.
- Lập lịch ôn tập.
- Đề xuất bài tiếp theo.

### Scenario B — Học chưa đạt

Nếu làm sai nhiều:

- Xác định nhóm kiến thức yếu.
- Giao bài củng cố phù hợp.
- Kiểm tra lại bằng câu hỏi khác.
- Không bắt học lại toàn bộ bài nếu chỉ yếu một phần nhỏ.

### Scenario C — Gián đoạn học tập

Nếu nghỉ 7 ngày hoặc 30 ngày:

- Không tự bỏ qua các bài chưa học.
- Kiểm tra kiến thức cũ.
- Ưu tiên nội dung cần ôn.
- Giảm lượng kiến thức mới khi cần thiết.
- Khôi phục lộ trình dựa trên kết quả.

### Scenario D — Thiếu thời gian

Người dùng chỉ có:

- 30 phút.
- 60 phút.
- 120 phút.
- 240 phút.

Hệ thống lựa chọn hoạt động phù hợp, ưu tiên:

1. Kiến thức đến hạn ôn tập.
2. Kiến thức tiên quyết.
3. Hoạt động đang học dở.
4. Kiến thức mới.

Giữ lại hoạt động chưa hoàn thành cho phiên sau. Không đánh dấu hoàn thành cả buổi khi người dùng mới học một phần.

### Scenario E — Kỹ năng không cân bằng

Ví dụ:

- Từ vựng tốt nhưng nghe yếu.
- Đọc tốt nhưng nói yếu.
- Nhớ ngữ pháp nhưng không tạo được câu.

Điều chỉnh hoạt động dựa trên bằng chứng từ bài kiểm tra hoặc tự đánh giá đã ghi nhận. Không tạo phần trăm năng lực giả khi dữ liệu còn thiếu.

---

## 23. Review Scheduling

Quản lý các mốc ôn tập hiện có:

- Sau 24 giờ.
- Sau 7 ngày.
- Sau 30 ngày.
- Cuối tuần.
- Cuối tháng.
- Cuối cấp độ.

Tận dụng Anki cho từ vựng và Kanji.

Sử dụng hệ thống review nội bộ cho:

- Ngữ pháp.
- Câu hỏi trả lời sai.
- Bài nghe.
- Can-do.
- Kỹ năng giao tiếp.
- Kiến thức tích hợp.

Không xây dựng thuật toán SRS cạnh tranh với Anki nếu không cần thiết.

---

## 24. Error Management

Khi người học trả lời sai, ghi nhận nếu có thể:

- Từ vựng.
- Kanji.
- Trợ từ.
- Chia động từ.
- Trật tự câu.
- Nghe không nhận ra âm.
- Hiểu sai ý.
- Không nhớ cách sử dụng cấu trúc.

Không gán nguyên nhân sai một cách tùy tiện chỉ dựa trên đáp án người học chọn. Cho phép người học tự xác định nguyên nhân hoặc sử dụng phân loại đã được biên soạn cho câu hỏi.

Đưa lỗi vào danh sách Review Queue. Cuối buổi, cung cấp bài củng cố phù hợp.

---

## 25. Learning Analytics

Hiển thị:

- Tổng thời gian học.
- Số phiên hoàn thành.
- Số bài hoàn thành.
- Số bài cần củng cố.
- Streak.
- Heatmap.
- Kết quả kiểm tra theo thời gian.
- Điểm theo kỹ năng nếu đủ dữ liệu.
- Những lỗi thường gặp.
- Tiến độ từng cấp độ.
- Nội dung đến hạn ôn.

Phân biệt rõ dữ liệu đo được với dữ liệu người học tự đánh giá.

Không tạo số liệu giả lập trong phiên bản sử dụng thực tế.

Không dùng gamification để khuyến khích học đối phó hoặc duy trì streak bằng cách bấm Tiếp theo liên tục.
