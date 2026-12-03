# PART H — DELIVERY AND ACCEPTANCE (Mục 47 – 51)

> [← PART G](./06-PART-G-QUALITY-ASSURANCE.md) | [Mục lục](./README.md)

---

## 47. Deliverables

Cung cấp:

- Guided Learning Session Player hoạt động.
- Learning Dashboard.
- Learning Path.
- Progress Management.
- Interactive Activity Renderers.
- Quiz và Mock Exam integration.
- Review Queue.
- Adaptive Learning Rules.
- Cơ chế backup/restore.
- Hướng dẫn cài đặt và sử dụng.
- Test suite.
- Báo cáo kiểm thử.

Nếu sử dụng custom plugin, cung cấp các thành phần build cần thiết để cài đặt và chạy offline trên Obsidian. Không yêu cầu người dùng thực hiện quy trình build trong mỗi lần học.

---

## 48. Acceptance Criteria

Chỉ nghiệm thu luồng học chính khi người dùng có thể:

1. Mở Obsidian.
2. Nhìn thấy nội dung cần học hôm nay.
3. Nhấn Bắt đầu học.
4. Học từng nội dung theo thứ tự.
5. Nghe audio trực tiếp.
6. Xem hình ảnh Kanji.
7. Mở đúng tài liệu PDF.
8. Trả lời câu hỏi.
9. Nhấn Tiếp theo.
10. Tạm dừng và tiếp tục.
11. Xem kết quả.
12. Ôn lại nội dung sai.
13. Hoàn thành buổi học.
14. Khôi phục tiến độ sau khi mở lại ứng dụng.

Toàn bộ luồng chính phải hoạt động mà không cần Internet. Không được yêu cầu người dùng tự tìm bài học, tự quản lý file hoặc tự tính tiến độ trong quá trình sử dụng thông thường.

---

## 49. Execution Constraints

- Không sửa ngoài phạm vi cần thiết.
- Không xóa hoặc thay thế giáo trình hiện có một cách tùy tiện.
- Không ghi đè thay đổi chưa commit của người dùng.
- Kiểm tra Git status trước khi thực hiện.
- Giữ các thay đổi có thể review và rollback.
- Không tạo thêm agent, framework hoặc dependency nếu không cần thiết.
- Không nạp toàn bộ repository vào một context.
- Xử lý theo từng phase và nhóm dữ liệu.
- Tái sử dụng kết quả kiểm định hợp lệ.
- Giới hạn số lần sửa lại cùng một lỗi.
- Không sử dụng báo cáo của agent thực thi làm bằng chứng duy nhất.
- Chỉ sử dụng reviewer độc lập khi có thay đổi quan trọng hoặc rủi ro chưa được giải quyết.
- Không tự push dữ liệu học tập cá nhân hoặc bản ghi âm.
- Không tuyên bố PASS nếu chưa thực hiện test.

---

## 50. Final Report

Báo cáo theo bảng:

| Module | Requirement | Implementation | Test Evidence | Status |
| :--- | :--- | :--- | :--- | :---: |

Thống kê thêm:

- Số bài học được hỗ trợ.
- Số hoạt động được nhận diện.
- Số hoạt động có tương tác chuyên biệt.
- Số hoạt động dùng Markdown fallback.
- Số câu hỏi được chấm tự động.
- Số đề thi được tích hợp.
- Số hoạt động chưa được hỗ trợ.
- Các giới hạn Android.
- Các giới hạn offline.
- Kết quả kiểm thử.
- Những vấn đề còn tồn tại.

Trạng thái cuối cùng: `PASS` / `PARTIAL` / `BLOCKED`.

---

## 51. Final Execution Instruction

Tự chủ động khảo sát, lựa chọn kiến trúc, triển khai và kiểm thử.

Không chỉ đưa ra phương án thiết kế hoặc mockup giao diện.

Không dừng lại ở việc tạo Dashboard.

Ưu tiên cao nhất là xây dựng Guided Learning Session Player thực sự sử dụng được.

Nếu phạm vi quá lớn, hoàn thành từng phase có thể nghiệm thu độc lập. Không mở rộng sang toàn bộ giáo trình khi luồng học cơ bản còn lỗi.

Khi phải lựa chọn giữa nhiều tính năng, ưu tiên trải nghiệm cốt lõi:

`MỞ OBSIDIAN → BẮT ĐẦU HỌC → HỌC TỪNG BƯỚC → NHẤN TIẾP THEO → KIỂM TRA → LƯU TIẾN ĐỘ.`

Mọi thành phần khác phải phục vụ trải nghiệm này.
