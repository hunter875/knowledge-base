---
name: kb-ingest
description: >-
  Tự động xử lý, làm sạch, tách chủ đề, gộp bài, phân loại PDF và push lên GitHub cho kho tri thức cá nhân tại D:\knowledge-base.
  Kích hoạt ngay khi người dùng nói "dọn inbox", "xử lý inbox", "lưu kho", "lưu vào kho tài liệu", "đưa vào knowledge-base", hoặc dán đoạn chat research / gửi file PDF yêu cầu lưu trữ tài liệu.
---

# Quy trình Tự động Nạp & Quản trị Kho Tri thức (`D:\knowledge-base`)

Xem hướng dẫn chi tiết kiến trúc tại `WORKFLOW.md` ở gốc repo.

## Các bước thực thi bắt buộc (Tự động A–Z)

1. **Quét kho & ẩn Secret đầu vào:**
   - Chạy `powershell -NoProfile -ExecutionPolicy Bypass -File "D:\knowledge-base\scripts\scan-catalog.ps1"`
   - Chạy `powershell -NoProfile -ExecutionPolicy Bypass -File "D:\knowledge-base\scripts\redact-secrets.ps1" -IncludeInbox`
2. **Đọc dữ liệu thô:** Đọc `D:\knowledge-base\inbox\dump.md`, các file lẻ/PDF trong `inbox/` và nội dung người dùng dán trong chat.
3. **Biên tập & Xử lý 7 Trường hợp Biên:**
   - Xóa sạch văn phong hỏi–đáp, câu xã giao AI.
   - Ghép code đứt đoạn thành block liền mạch; giữ bẫy kỹ thuật quan trọng trong `> [!WARNING]`; lập bảng so sánh cho Trade-offs; gắn `*(chưa kiểm chứng thực tế)*` cho khẳng định lý thuyết chưa test; đóng gói kiến thức phiên bản cũ vào `<details>` khi nâng cấp bài cũ.
   - Xé nhỏ đa chủ đề: kiến thức dùng chung vào `topics/<linh-vuc>/`, quyết định riêng của dự án vào `projects/<ten-du-an>/` (kèm cross-link).
   - File PDF `< 95MB` đưa vào `assets/pdfs/` kèm tóm tắt và link tương đối trong bài `.md`.
4. **Cập nhật Index đa tầng:** Cập nhật `INDEX.md` và tạo/cập nhật `_index.md` cho mọi thư mục đạt `>= 5` bài viết.
5. **Kiểm định Link 404, Dọn `inbox/` & Push GitHub:**
   - Chạy `powershell -NoProfile -ExecutionPolicy Bypass -File "D:\knowledge-base\scripts\validate-and-sync.ps1" -CleanInbox -Message "docs: <tom tat>"`
   - Sửa ngay nếu validator báo đứt link hoặc thiếu `_index.md`, sau đó báo cáo kết quả ngắn gọn cho người dùng.
