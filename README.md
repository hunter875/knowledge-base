# Knowledge Base

Kho lưu trữ tài liệu Markdown (`.md`) cá nhân, đồng bộ giữa máy tính và điện thoại qua GitHub.

## Cấu trúc thư mục

- `docs/` — Tài liệu kỹ thuật, hướng dẫn, tài liệu tham khảo dài hạn.
- `notes/` — Ghi chú nhanh, ý tưởng, nhật ký học tập/làm việc.
- `assets/` — Hình ảnh, sơ đồ hoặc tệp đính kèm chèn trong file `.md`.

## Cách sử dụng nhanh trên máy tính

1. Mở thư mục `D:\knowledge-base` bằng **Obsidian** (chọn *Open folder as vault*) hoặc **VS Code**.
2. Đẩy tài liệu mới lên GitHub:
   ```bash
   git add .
   git commit -m "Cap nhat tai lieu"
   git push
   ```
3. Kéo tài liệu mới nhất về máy:
   ```bash
   git pull
   ```

## Cách đọc và đồng bộ trên điện thoại

- **Chỉ đọc & tìm kiếm nhanh:** Cài app **GitHub Mobile** (iOS/Android), đăng nhập tài khoản `hunter875` và mở repo `knowledge-base`.
- **Đọc offline + sửa + tìm kiếm nâng cao:** Cài **Obsidian** kèm app đồng bộ Git (**GitSync** trên Android hoặc **Working Copy** trên iOS), hoặc bật plugin **Obsidian Git** để tự động pull/push với repo này.
