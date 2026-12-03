# PART G — QUALITY ASSURANCE (Mục 42 – 46)

> [← PART F](./05-PART-F-IMPLEMENTATION-ROADMAP.md) | [Mục lục](./README.md) | [Tiếp theo: PART H — Delivery & Acceptance →](./07-PART-H-DELIVERY-AND-ACCEPTANCE.md)

---

## 42. Unit Testing

Kiểm tra tối thiểu:

- Lesson Parser.
- Heading extraction.
- Question extraction.
- Media resolution.
- ID stability.
- Answer evaluation.
- Progress calculation.
- Review scheduling.
- Adaptive decisions.
- Time tracking.
- Data migration.

Tận dụng test runner và công cụ hiện có. Không tạo framework kiểm thử mới nếu không cần.

---

## 43. Integration Testing

Kiểm tra:

- Curriculum Reader → Parser.
- Parser → Session Player.
- Session Player → Progress Store.
- Quiz → Assessment → Review Queue.
- Dashboard → Session Controller.
- Media → Obsidian Renderer.
- Curriculum Update → Progress Recovery.

Sử dụng các bài thật trong repository làm fixture khi phù hợp.

---

## 44. End-to-End Testing

Kiểm thử trực tiếp trên Obsidian thực tế. Không sử dụng trình duyệt render Markdown thay thế Obsidian để tuyên bố GUI PASS.

- **TC01 — First Launch:** Người dùng mới mở Obsidian. *Expected:* Dashboard hiển thị đúng bài đầu tiên và không có tiến độ giả.
- **TC02 — Guided Navigation:** Bắt đầu bài học. Nhấn Tiếp theo qua toàn bộ hoạt động. *Expected:* Nội dung xuất hiện đúng thứ tự, không bỏ sót hoạt động.
- **TC03 — Back Navigation:** Quay lại bước trước. *Expected:* Câu trả lời và trạng thái vẫn được giữ đúng.
- **TC04 — Resume Session:** Đóng ứng dụng giữa buổi. Mở lại. *Expected:* Khôi phục đúng bài, hoạt động và câu hỏi.
- **TC05 — Vocabulary:** Lật thẻ, đánh dấu nhớ và quên. *Expected:* Từ sai được đưa vào danh sách củng cố.
- **TC06 — Listening:** Phát audio. *Expected:* Audio thực sự phát, thời gian phát tăng và câu hỏi khớp tài nguyên.
- **TC07 — Kanji:** Mở Kanji Player. *Expected:* SVG đúng ký tự, rõ nét, không vỡ bố cục.
- **TC08 — PDF:** Mở tài liệu tại trang được yêu cầu. *Expected:* PDF mở đúng trang và có thể quay lại phiên học.
- **TC09 — Quiz:** Trả lời đúng và sai. *Expected:* Chấm điểm chính xác, giải thích và Review Queue được cập nhật.
- **TC10 — Exam Mode:** Làm đề thi. *Expected:* Không lộ đáp án trước khi nộp.
- **TC11 — Failed Assessment:** Không đạt tiêu chí. *Expected:* Giao bài củng cố, không tự đánh dấu `MASTERED`.
- **TC12 — Passed Assessment:** Đạt tiêu chí. *Expected:* Hoàn thành đúng trạng thái và đề xuất bài tiếp theo.
- **TC13 — Seven-day Absence:** Mô phỏng nghỉ học 7 ngày. *Expected:* Giữ bài chưa hoàn thành, ưu tiên ôn tập phù hợp.
- **TC14 — Thirty-day Absence:** Mô phỏng nghỉ học 30 ngày. *Expected:* Có bước kiểm tra kiến thức cũ và khôi phục tiến độ.
- **TC15 — Short Session:** Người dùng chỉ có 60 phút. *Expected:* Lập phiên rút gọn và giữ các hoạt động còn lại.
- **TC16 — Offline:** Ngắt Internet hoàn toàn. *Expected:* Toàn bộ chức năng học chính vẫn hoạt động.
- **TC17 — Missing Media:** Tạm thời làm thiếu một audio hoặc hình ảnh. *Expected:* Thông báo lỗi phù hợp, không crash toàn bộ ứng dụng.
- **TC18 — Curriculum Update:** Thay đổi hoặc thêm nội dung giáo trình. *Expected:* Không làm mất lịch sử hoặc gán nhầm tiến độ.
- **TC19 — Mobile Layout:** Kiểm tra Android hoặc môi trường Obsidian Mobile thực tế nếu có. *Expected:* Nội dung không tràn màn hình, nút dễ thao tác.
- **TC20 — Light and Dark Mode:** *Expected:* Chữ, bảng, SVG và nút hiển thị rõ.
- **TC21 — Data Recovery:** Mô phỏng dữ liệu lỗi hoặc ứng dụng đóng đột ngột. *Expected:* Có thể phục hồi hoặc báo lỗi an toàn, không âm thầm xóa lịch sử.
- **TC22 — Undo:** Đánh dấu nhầm hoạt động đã hoàn thành rồi hoàn tác. *Expected:* Tiến độ và thống kê được cập nhật nhất quán.
- **TC23 — Weekly Lessons:** Mở một tuần học N3. *Expected:* Có thể quản lý riêng từng phiên học trong tuần.
- **TC24 — Anki Workflow:** Thực hiện hoạt động Anki rồi quay lại Obsidian. *Expected:* Không mất phiên học và không tạo thống kê Anki không có bằng chứng.
- **TC25 — Learning History:** Học lại bài đã hoàn thành. *Expected:* Giữ lịch sử cũ, tạo lần học mới phù hợp, không tính trùng dữ liệu.

---

## 45. Mutation and Negative Testing

Kiểm tra khả năng phát hiện lỗi của test suite bằng một số lỗi giả có kiểm soát:

- Làm mất lưu trạng thái sau khi nhấn Tiếp theo.
- Gán sai đáp án.
- Bỏ qua một hoạt động.
- Tính sai tổng tiến độ.
- Resolve đường dẫn audio sai.
- Đánh dấu `MASTERED` khi không đạt.
- Làm mất lịch sử khi cập nhật giáo trình.

Thực hiện trong môi trường cô lập. Khôi phục code sau từng thử nghiệm. Không bắt buộc xây dựng hệ thống mutation testing lớn nếu các phép thử đơn giản đã đủ chứng minh các kiểm tra quan trọng hoạt động.

---

## 46. Test Evidence Contract

Mỗi nhóm test cần có:

- Test ID.
- Environment.
- Input.
- Expected result.
- Actual result.
- `PASS` / `FAIL` / `BLOCKED` / `UNVERIFIED`.
- Log hoặc ảnh chụp màn hình phù hợp.

Quy tắc bằng chứng bắt buộc:

- Không coi plan là bằng chứng.
- Không coi file tồn tại là bằng chứng audio phát được.
- Không coi Markdown render thành công là bằng chứng nội dung được phân chia đúng.
- Không coi test trên desktop là bằng chứng Android PASS.
- Không coi kiểm thử tự động là bằng chứng hiệu quả học tập đã được chứng minh trên người học thật.
