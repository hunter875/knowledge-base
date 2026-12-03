# PART F — IMPLEMENTATION ROADMAP (Mục 36 – 41)

> [← PART E](./04-PART-E-TECHNICAL-ARCHITECTURE.md) | [Mục lục](./README.md) | [Tiếp theo: PART G — Quality Assurance →](./06-PART-G-QUALITY-ASSURANCE.md)

---

## 36. Phase 0 — Discovery

Khảo sát repository hiện tại.

Xác định:

- Cấu trúc từng loại bài học.
- Các loại hoạt động.
- Plugin hiện có.
- Dữ liệu tiến độ hiện có.
- Các định dạng câu hỏi.
- Các trường hợp Markdown không đồng nhất.
- Tài nguyên media.
- Cơ chế kiểm thử có thể sử dụng.

Báo cáo ngắn:

- Có thể reuse phần nào?
- Phần nào cần cấu hình?
- Phần nào cần code?
- Vì sao cần custom plugin nếu lựa chọn phương án này?

Không dừng lại sau Discovery.

---

## 37. Phase 1 — Minimum Viable Learning Player

Triển khai luồng tối thiểu:

`Dashboard → Bắt đầu học → Hiển thị hoạt động → Tiếp theo → Quay lại → Lưu trạng thái → Hoàn thành.`

Hỗ trợ ban đầu:

- Markdown content.
- Audio.
- Image.
- PDF.
- Tạm dừng và tiếp tục.
- Tiến độ.

Sử dụng ba bài đại diện:

- N5 buổi 01.
- N5 buổi 07.
- N5 buổi 18.

Kiểm thử trên dữ liệu thật. Mục tiêu là chứng minh người dùng có thể học từng bước mà không phải tự tìm file.

---

## 38. Phase 2 — Interactive Learning

Bổ sung:

- Vocabulary Player.
- Kanji Player.
- Grammar Player.
- Listening Player.
- Reading Player.
- Quiz Player.
- Speaking và Writing self-assessment.

Tận dụng dữ liệu hiện tại trước. Chỉ bổ sung metadata hoặc sửa nội dung ở những chỗ parser không thể xử lý đáng tin cậy.

---

## 39. Phase 3 — Assessment and Mock Exam

Tích hợp:

- Bài kiểm tra cuối buổi.
- Bài kiểm tra tích lũy.
- Đề thi thử.
- Chấm điểm.
- Giải thích.
- Error Queue.
- Review Queue.

Đảm bảo đáp án không hiển thị trước thời điểm cần thiết.

---

## 40. Phase 4 — Adaptive Learning

Triển khai:

- Tự giao bài.
- Lập lịch ôn.
- Học bù.
- Phiên học rút gọn.
- Giao bài củng cố.
- Thống kê.
- Learning Path.

Chỉ triển khai sau khi tiến độ và assessment đã hoạt động ổn định.

---

## 41. Phase 5 — Curriculum Rollout

Mở rộng theo thứ tự:

1. N5.
2. N4.
3. N3.

Không chỉ chạy script hàng loạt rồi tuyên bố toàn bộ 153 bài tương thích.

Phải báo cáo:

- Số bài parser xử lý được.
- Số hoạt động nhận diện đúng.
- Số câu hỏi hỗ trợ tương tác.
- Số hoạt động dùng Markdown fallback.
- Số trường hợp cần chỉnh sửa.
- Số tài nguyên thiếu.
- Các cấu trúc chưa được hỗ trợ.

Giữ khả năng mở và học Markdown gốc trong suốt quá trình triển khai.
