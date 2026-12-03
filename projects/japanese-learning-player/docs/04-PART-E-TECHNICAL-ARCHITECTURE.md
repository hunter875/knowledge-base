# PART E — TECHNICAL ARCHITECTURE (Mục 26 – 35)

> [← PART D](./03-PART-D-PROGRESS-AND-ADAPTIVE.md) | [Mục lục](./README.md) | [Tiếp theo: PART F — Implementation Roadmap →](./05-PART-F-IMPLEMENTATION-ROADMAP.md)

---

## 26. Reuse-First Engineering

Thực hiện theo thứ tự: `Reuse → Configure → Extend → Integrate → Build.`

Trước khi viết code:

- Khảo sát `.obsidian/`.
- Khảo sát plugin đã cài đặt.
- Khảo sát cấu trúc Markdown.
- Khảo sát frontmatter hiện có.
- Khảo sát script kiểm định và script tạo dữ liệu.
- Khảo sát Bases, Dataview, Meta Bind, Tasks và các plugin phù hợp khác.
- Kiểm tra tài liệu API Obsidian chính thức.

Không cài nhiều plugin chỉ vì chúng có thể cung cấp một phần chức năng.

Đánh giá:

- Khả năng đáp ứng yêu cầu.
- Hỗ trợ Android.
- Offline.
- Tính ổn định.
- Chi phí bảo trì.
- Khả năng tương thích giữa các plugin.

Nếu giải pháp cấu hình có sẵn đáp ứng được Guided Session Player, ưu tiên sử dụng. Nếu không, triển khai một plugin Obsidian nhỏ và tập trung.

Không xây dựng:

- Website độc lập.
- Backend server.
- Database server.
- Microservices.
- Hệ thống AI agent mới.
- Framework giao diện không cần thiết.
- Hệ thống SRS thay thế Anki.

---

## 27. Architecture Responsibilities

Các trách nhiệm logic cần có:

- **Curriculum Reader:** Đọc giáo trình Markdown và các tài nguyên hiện tại.
- **Lesson Parser:** Xác định cấu trúc Lesson, Activity và Learning Item.
- **Session Controller:** Điều khiển thứ tự học, trạng thái và điều hướng.
- **Activity Renderer:** Hiển thị nội dung phù hợp với từng loại hoạt động.
- **Assessment Logic:** Chấm các câu hỏi có đáp án xác định.
- **Progress Store:** Lưu và khôi phục tiến độ.
- **Review Scheduler:** Quản lý nội dung cần ôn.
- **Dashboard:** Tổng hợp trạng thái học tập.

Đây là phân chia trách nhiệm, không phải yêu cầu tạo một file, class hoặc service riêng cho mỗi thành phần. Chỉ tách module khi cần thiết để tăng khả năng bảo trì và kiểm thử.

---

## 28. Obsidian Integration

Nếu phát triển custom plugin:

- Tận dụng API Obsidian chính thức.
- Khảo sát `ItemView`, `MarkdownRenderer`, `Workspace` và API Vault phù hợp.
- Tận dụng cơ chế mở file và tài nguyên của Obsidian.
- Tận dụng CSS variables của Obsidian.
- Hỗ trợ desktop và mobile.
- Đăng ký và giải phóng event listener đúng cách.
- Giải phóng audio player và tài nguyên khi đóng view.

Không sử dụng API nội bộ không được công bố nếu có phương án chính thức phù hợp.

Không phụ thuộc Electron hoặc Node.js trong chức năng bắt buộc chạy trên Android.

Không yêu cầu Internet để tải thư viện JavaScript hoặc CSS trong runtime.

Không thực thi code block tùy ý trong Markdown như mã JavaScript của hệ thống học.

---

## 29. Curriculum Parsing

Markdown hiện tại phải tiếp tục là nguồn nội dung chính. Không chuyển toàn bộ 153 bài sang hàng nghìn file mới. Không sao chép nội dung giáo trình sang một database riêng.

Parser cần hỗ trợ:

- Heading.
- Markdown table.
- List.
- Checklist.
- Code block.
- Blockquote.
- Callout.
- Details/Summary.
- Markdown link.
- Wikilink.
- Audio embed.
- Image embed.
- PDF embed.
- Frontmatter nếu có.

Khảo sát sự khác biệt cấu trúc giữa N5, N4 và N3. Không sử dụng một regex đơn giản rồi giả định toàn bộ bài học đều có cùng cấu trúc.

Phải tránh:

- Chia sai heading bên trong code block.
- Cắt ngang bảng Markdown.
- Tách câu hỏi khỏi đoạn đọc.
- Tách audio khỏi câu hỏi tương ứng.
- Làm mất đáp án hoặc giải thích.
- Hiển thị đáp án trước thời điểm phù hợp.

Nếu cần metadata bổ sung, sử dụng lượng metadata tối thiểu. Có thể sử dụng ID hoặc annotation nhẹ trong Markdown để xác định những hoạt động không thể suy ra an toàn. Không tự động phân loại nội dung không rõ ràng thành một câu hỏi có thể chấm điểm. Fallback phải giữ khả năng hiển thị nội dung gốc.

---

## 30. Media Handling

Tái sử dụng: `assets/audio/`, `assets/images/`, `local_oversized/`, PDF hiện có.

Đảm bảo đường dẫn media được resolve theo vị trí file Markdown gốc, không phải vị trí custom view.

Hỗ trợ:

- Đường dẫn tương đối.
- Ký tự Unicode.
- Khoảng trắng.
- URL encoding.
- `%5B` và `%5D`.
- PDF page anchors.
- Wikilink.

Không hardcode `D:\knowledge-base`. Không chuyển đổi hoặc sao chép media không cần thiết.

Khi thiếu tài nguyên:

- Hiển thị lỗi rõ ràng.
- Chỉ ra file cần thiết.
- Cho phép bỏ qua hoặc mở nội dung thay thế.
- Không làm toàn bộ Session Player ngừng hoạt động.

---

## 31. Data Model

Thiết kế data model tối thiểu, có khả năng mở rộng.

Các entity cần xem xét:

- `Curriculum`
- `Level`
- `Lesson`
- `Activity`
- `LearningItem`
- `Question`
- `Session`
- `Attempt`
- `Progress`
- `ReviewItem`

Mỗi entity cần ID ổn định nếu được sử dụng để lưu tiến độ dài hạn. Không chỉ dựa vào vị trí thứ tự của heading vì nội dung có thể được chỉnh sửa.

Khi giáo trình cập nhật:

- Giữ lịch sử bài đã học.
- Phát hiện hoạt động mới.
- Xử lý hoạt động bị di chuyển.
- Phát hiện hoạt động bị xóa.
- Không gán tiến độ cũ nhầm sang nội dung khác.

Sử dụng cơ chế versioning hoặc migration khi thực sự cần thiết. Không tạo một hệ thống cơ sở dữ liệu phức tạp cho một người dùng.

---

## 32. Persistence and Recovery

Dữ liệu tiến độ phải được tách khỏi giáo trình. Tận dụng cơ chế lưu dữ liệu của Obsidian hoặc file cục bộ phù hợp.

Yêu cầu:

- Tự lưu sau thay đổi quan trọng.
- Không mất dữ liệu khi đóng ứng dụng.
- Không mất câu trả lời đã làm khi chuyển bước.
- Không ghi đè lịch sử khi học lại bài.
- Có cơ chế sao lưu và phục hồi.
- Có thể export/import tiến độ.
- Có thể chuyển tiến độ sang thiết bị khác.

Xử lý:

- File dữ liệu chưa tồn tại.
- File dữ liệu bị hỏng.
- Phiên bản schema cũ.
- Ghi dữ liệu thất bại.
- Ứng dụng đóng đột ngột.
- Cập nhật repository.
- Dữ liệu tiến độ bị chỉnh sửa bên ngoài.

Ưu tiên cơ chế ghi dữ liệu an toàn, có backup hoặc khả năng phục hồi. Không commit dữ liệu học tập cá nhân lên repository công khai theo mặc định. Không commit bản ghi âm cá nhân.

---

## 33. Offline Requirements

Sau khi cài đặt, toàn bộ luồng học chính phải hoạt động không có Internet:

- Dashboard.
- Lesson Player.
- Flashcard nội bộ.
- Audio.
- Image.
- PDF.
- Quiz.
- Mock Exam.
- Chấm câu hỏi xác định.
- Lưu tiến độ.
- Review Queue.
- Analytics.

Không sử dụng CDN, remote API hoặc tài nguyên tải từ Internet trong luồng học bắt buộc. Các tính năng AI, tra cứu online và đồng bộ Anki nếu có phải được xem là tùy chọn. Không được làm cho toàn bộ hệ thống không hoạt động khi các tính năng tùy chọn mất kết nối.

---

## 34. Performance

Thiết kế cho thiết bị có tài nguyên hạn chế:

- Không nạp toàn bộ 153 bài vào bộ nhớ khi mở Dashboard.
- Không decode toàn bộ audio lúc khởi động.
- Không render hàng trăm SVG cùng lúc nếu không cần.
- Không đọc lại toàn bộ repository mỗi khi nhấn Tiếp theo.
- Chỉ tải nội dung cần thiết cho phiên học.
- Cache dữ liệu phù hợp và cập nhật khi file thay đổi.
- Giải phóng tài nguyên không còn sử dụng.

Đo thời gian khởi động, mở bài, chuyển bước và sử dụng bộ nhớ trong môi trường có thể kiểm thử. Không tự tạo số liệu hiệu năng.

---

## 35. Visual Design

Giao diện lấy cảm hứng từ Duolingo nhưng không sao chép thương hiệu.

Ưu tiên:

- Thanh tiến độ ở phía trên.
- Nội dung học ở trung tâm.
- Nút điều hướng ở phía dưới.
- Typography dễ đọc.
- Kanji có kích thước đủ lớn.
- Khoảng cách hợp lý.
- Ít thành phần gây nhiễu.
- Hỗ trợ bàn phím.
- Hỗ trợ màn hình cảm ứng.
- Light Mode.
- Dark Mode.

Mobile-first. Không hiển thị bảng rộng vượt quá màn hình điện thoại nếu có thể trình bày bằng thẻ. Các chức năng quan trọng không được phụ thuộc vào hover. Không sử dụng quá nhiều animation hoặc hiệu ứng trang trí.
