# Đặc tả Quy trình Xử lý & Đồng bộ Kho Tri thức (2 Tầng: Script + AI)

Tài liệu quy định kiến trúc xử lý dữ liệu thô từ `inbox/` (hoặc khung chat) lên GitHub cho `D:\knowledge-base`.

---

## 1. Thu thập Nháp Không Đứt Mạch (`inbox/`)
- **Phím tắt toàn cục `Ctrl + Alt + S`** (`Bat-Phim-Tat-CtrlAltS.vbs` / `scripts/hotkey-daemon.ps1`):
  - Tự động đọc nội dung Clipboard, tính mã băm `SHA256` để chặn bấm đúp trùng lặp.
  - Ghi nhận **Tiêu đề cửa sổ đang mở + Thời gian** (`<!-- === [CAPTURED: ... | SOURCE: ...] === -->`) nối vào `inbox/dump.md` để giữ trọn ngữ cảnh nguồn cho cả các đoạn code ngắn.
- **Sổ nháp dồn `inbox/dump.md`**: Cho phép mở sẵn và `Ctrl+V` liên tiếp nhiều đoạn trong suốt buổi research.
- **File rời (`.pdf`, ảnh, `.md`, `.txt`)**: Quăng trực tiếp vào `inbox/`.

---

## 2. Kiến trúc Phân ngăn (`topics/` vs `projects/`)
- **`topics/<linh-vuc>/`**: Kiến thức nền tảng, công nghệ, thuật toán, mẫu thiết kế **tái sử dụng được cho mọi dự án** (VD: `topics/database/`, `topics/backend/`, `topics/ai-engineering/`, `topics/devops/`).
- **`projects/<ten-du-an>/`**: Thiết kế kiến trúc riêng, business rule, schema, quyết định kỹ thuật gắn chặt với **1 dự án cụ thể** (VD: `projects/edumatch/`), kèm liên kết tham chiếu sang lý thuyết nền ở `topics/`.
- **`notes/`**: Mảnh ghi chú ngắn độc lập (hoặc `notes/cho-phan-loai.md` cho các mảnh quá cụt mất hoàn toàn ngữ cảnh).
- **`assets/pdfs/` & `assets/images/`**: Chứa toàn bộ file `.pdf` gốc (`< 95MB`) và hình ảnh minh họa.
- **Index đa tầng (`_index.md`)**: Bất kỳ thư mục con nào trong `topics/` hoặc `projects/` đạt **>= 5 bài viết** bắt buộc có file `_index.md` tóm tắt danh sách bài của nhánh đó.

---

## 3. Quy tắc Xử lý 7 Trường hợp Biên (Edge Cases)

1. **Biên 1 — Khúc thử sai (Pitfalls):** Xóa toàn bộ văn phong hỏi–đáp và quá trình debug loay hoay; chỉ giữ lại lỗi có nguyên nhân kỹ thuật thực sự dưới dạng khối cảnh báo ngắn `> [!WARNING] Bẫy thường gặp`.
2. **Biên 2 — Code đứt đoạn:** Ghép ngược các mảnh sửa lẻ ở tin nhắn sau vào khung code gốc ở tin nhắn đầu thành **1 block code liền mạch, đủ ngữ cảnh**, xóa sạch các dòng kiểu `// ... giữ nguyên phần cũ`.
3. **Biên 3 — Trade-offs (Chưa có 1 đáp án duy nhất):** Trình bày thành bảng so sánh quyết định (`Tiêu chí | Giải pháp A | Giải pháp B | Khi nào chọn`).
4. **Biên 4 — Xung đột với bài cũ đã có trong kho:**
   - Bài cũ **sai kỹ thuật**: Ghi đè bản đúng trên mặt bài + ghi rõ lý do trong Git commit (`fix: ...`).
   - Thay đổi do **phiên bản mới / kiến trúc mới**: Đưa cách mới lên chính diện; đóng gói cách cũ vào thẻ thu gọn `<details><summary>Cách tiếp cận cũ (trước YYYY-MM)</summary>...</details>`.
5. **Biên 5 — Thông tin AI chưa kiểm chứng:** Các thông số giới hạn ngầm, benchmark, flag lạ mà trong đoạn chat chưa xác nhận chạy thực tế phải gắn nhãn `*(chưa kiểm chứng thực tế)*` hoặc khối `> [!CAUTION]`.
6. **Biên 6 — Lộ Secret (API Key, Token, DB URI, Password):** Quét tự động 2 lớp bằng script `scripts/redact-secrets.ps1` thay thế bằng `<REDACTED_...>`.
7. **Biên 7 — Copy đúp & Mảnh cụt:** Lọc trùng `SHA256` ngay lúc bấm phím tắt; dùng nhãn `SOURCE` + mốc giờ để gom nhóm phiên research; nếu vẫn không đủ ngữ cảnh thì đưa vào `notes/cho-phan-loai.md`.

---

## 4. Chuẩn Trình bày Bài viết `.md` & Xử lý PDF
- Tên file & thư mục: **kebab-case không dấu** (`toi-uu-postgres-index.md`).
- Đầu mỗi bài `.md` luôn có YAML Frontmatter:
  ```yaml
  ---
  title: "Tiêu đề rõ ràng bằng tiếng Việt"
  category: "topics/database"
  tags: [postgresql, indexing, performance]
  updated: YYYY-MM-DD
  summary: "Tóm tắt 1 câu nội dung cốt lõi phục vụ tìm kiếm"
  ---
  ```
- **Với file PDF:** Đổi tên chuẩn kebab-case, đưa vào `assets/pdfs/<ten-file>.pdf` (nếu `< 95MB`), trích xuất tóm tắt nội dung cốt lõi + từ khóa vào bài `.md` tương ứng và gắn link tương đối trỏ thẳng tới file PDF.
- **Kiểm định cuối (`scripts/validate-and-sync.ps1`):** Tự động quét Secret, chặn file `>= 95MB`, kiểm tra 100% đường dẫn tương đối không bị lỗi 404, kiểm tra ngưỡng `_index.md >= 5 bài`, dọn sạch `inbox/` và `git push` lên GitHub.
