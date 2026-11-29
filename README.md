# Knowledge Base

Kho lưu trữ tri thức Markdown (`.md`) & PDF cá nhân — thu thập nhanh bằng phím tắt, làm sạch & phân loại tự động từ nguồn AI, đọc offline trên điện thoại qua GitHub + Obsidian.

- Bản đồ tra cứu toàn kho: **[INDEX.md](./INDEX.md)**
- Đặc tả kiến trúc 2 tầng & xử lý biên: **[WORKFLOW.md](./WORKFLOW.md)**

---

## Cấu trúc Thư mục

| Đường dẫn | Vai trò |
| :--- | :--- |
| `inbox/` | Phễu hứng nháp (`dump.md` + PDF thô). Đã chặn bởi `.gitignore`, tự động làm sạch sau mỗi lần xử lý. |
| `topics/` | **Kiến thức chung** tái sử dụng cho mọi dự án (tự sinh `_index.md` khi nhánh đạt `>= 5` bài). |
| `projects/` | **Kiến thức gắn với dự án cụ thể** (VD: `projects/edumatch/`), có link tham chiếu sang `topics/`. |
| `notes/` | Ghi chú ngắn độc lập hoặc mảnh chờ phân loại (`cho-phan-loai.md`). |
| `assets/pdfs/` | Toàn bộ file PDF gốc (`< 95MB`) đẩy lên GitHub kèm bản tóm tắt `.md`. |
| `scripts/` | Bộ script kiểm soát cứng: Hotkey `Ctrl+Alt+S`, quét bản đồ kho, ẩn Secret, kiểm tra link 404 & đồng bộ Git. |

---

## Cách Sử dụng Hàng ngày

### Bước 1 — Trong lúc đi Research (Thu thập không đứt mạch)
- **Cách A (Phím tắt ngầm — khuyên dùng):** Chạy 1 lần file `Bat-Phim-Tat-CtrlAltS.vbs` (có biểu tượng dưới khay hệ thống). Đang đọc web/chat AI thấy đoạn hay: bấm `Ctrl + C` ➔ bấm **`Ctrl + Alt + S`**.
- **Cách B (Dán dồn):** Mở `inbox/dump.md` và `Ctrl + V` liên tiếp các đoạn hội thoại dài.
- **Cách C (File PDF / Ảnh):** Kéo thả thẳng file vào thư mục `inbox/`.

### Bước 2 — Cuối buổi Research (Xử lý & Đẩy lên Git tự động A–Z)
Ở bất kỳ cửa sổ chat Antigravity nào trên máy, chỉ cần nhắn:
> **"dọn inbox"** *(hoặc dán thẳng đoạn chat kèm câu **"lưu kho"**)*

Hệ thống sẽ tự động chạy trọn gói từ lọc nhiễu, xé chủ đề, ghép code, gộp bài, tóm tắt PDF, kiểm tra Secret + đứt link và `git push` thẳng lên GitHub để điện thoại đồng bộ đọc offline.
