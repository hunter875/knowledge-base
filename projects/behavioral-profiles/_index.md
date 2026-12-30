---
title: "Behavioral Profiles — Mục lục & Quy ước Dự án"
category: "projects/behavioral-profiles"
tags: [behavioral-profiles, psychology, behavioral-modeling, index]
updated: 2026-12-30
summary: "Khung nghiên cứu và ghi chép hồ sơ hành vi theo mô hình 5 tầng – 45 khía cạnh, ưu tiên đọc hiểu trên Obsidian và tách biệt dữ liệu cá nhân local-only."
---

# Behavioral Profiles

> [!IMPORTANT]
> **Nguyên tắc giai đoạn hiện tại:**
> - Ưu tiên **human-readable** trước, machine-readable sau; tương thích chuẩn Markdown của Obsidian.
> - Phân biệt rạch ròi giữa **Dữ kiện**, **Suy luận** và **Giả thuyết** trong mọi ghi chép.
> - Lưu tách biệt **lịch sử sự kiện** (`observations/` + `timeline.md`) và **lịch sử chỉnh sửa nhận định** (`timeline.md`).
> - **Chưa triển khai** AI Agent, automation hay prediction engine ở giai đoạn này.
> - Đây là hệ thống ghi chép hành vi thực hành, **không phải** công cụ chẩn đoán hay trắc nghiệm tâm lý lâm sàng.

---

## 1. Tài liệu cốt lõi (Đồng bộ lên GitHub Private)

| Tài liệu | Vai trò |
| :--- | :--- |
| [framework.md](./framework.md) | Khung lý thuyết đầy đủ: 5 tầng – 15 nhóm – 45 khía cạnh kèm hướng dẫn đánh giá, các khung bổ trợ (Big Five, 5P, ABC, CAPS, COM-B), 5 vòng kiểm chứng cách hiểu, Top 10 biến, ID 21, khung chấm dự đoán Brier Score và 12 nguồn học thuật. |
| [conversation-prompts.md](./conversation-prompts.md) | 10 kịch bản trò chuyện tự nhiên theo 10 biến ưu tiên (`ID 21, 30, 09, 19, 41, 44, 12, 26, 07, 22`) và bảng chọn nhánh câu hỏi khi nghe chuyện. |
| [_template/profile-template.md](./_template/profile-template.md) | Biểu mẫu chuẩn để tạo hồ sơ mới (`subject-XX/profile.md`) với đầy đủ 45 khía cạnh, vùng tách dữ kiện/suy luận/giả thuyết, điểm mù và dự đoán chờ kiểm chứng. |
| [_template/observation-template.md](./_template/observation-template.md) | Biểu mẫu đầy đủ ghi nhận từng sự kiện hoặc quan sát thực tế (`subject-XX/observations/YYYY-MM-DD-XX.md`). |
| [_template/quick-log-template.md](./_template/quick-log-template.md) | Mẫu ghi nhanh 5 dòng sau tương tác ngắn + quy trình 5 bước bảo trì hồ sơ không cần phần mềm riêng. |

---

## 2. Cấu trúc thư mục & Ranh giới riêng tư

```text
projects/behavioral-profiles/
├── _index.md                        # [Git] Trang mục lục & quy ước này
├── framework.md                     # [Git] Khung lý thuyết 45 khía cạnh, kiểm chứng & Brier Score
├── conversation-prompts.md          # [Git] 10 kịch bản trò chuyện tự nhiên theo ID
├── _template/                       # [Git] Biểu mẫu chuẩn cho hồ sơ & quan sát
│   ├── profile-template.md
│   ├── observation-template.md
│   └── quick-log-template.md
└── subject-XX/                      # [LOCAL ONLY — nằm trong .gitignore]
    ├── profile.md                   # Ảnh chụp nhận định mới nhất (45 khía cạnh)
    ├── timeline.md                  # Lịch sử sự kiện & lịch sử chỉnh sửa nhận định
    └── observations/                # Ghi chép rời từng tình huống (YYYY-MM-DD-XX.md)
```

> [!WARNING]
> **Ranh giới bảo mật (`.gitignore`):**
> Mã định danh (`subject-00`, `subject-01`...) **không đủ để bảo đảm ẩn danh** vì tổ hợp bối cảnh, nghề nghiệp, sở thích và sự kiện vẫn có thể nhận diện ngược cá nhân.
> Vì vậy toàn bộ thư mục `subject-*/`, `raw-conversations/` và các file `raw-*.md` được loại trừ trong `.gitignore` ngay từ đầu — **chỉ lưu local trên máy**, không đẩy lên GitHub.

---

## 3. Quy ước phân loại nhận định & mức bằng chứng

### A. Ba cấp độ thông tin (Bắt buộc phân biệt)

| Nhãn | Định nghĩa | Ví dụ |
| :--- | :--- | :--- |
| **[Dữ kiện]** | Hành vi, lời nói, lựa chọn hoặc sự kiện đã quan sát/xác nhận trực tiếp, có thể đối chiếu lại nguồn và thời điểm. | *"Ngày 28/12 từ chối chia sẻ số điện thoại cá nhân với người mới quen."* |
| **[Suy luận]** | Nhận định rút ra từ nhiều dữ kiện lặp lại, vẫn có thể tồn tại cách giải thích khác. | *"Có xu hướng đặt ranh giới riêng tư cao khi chưa đủ tin tưởng."* |
| **[Giả thuyết]** | Nhận định mang tính tổng quát hoặc dự báo chưa được kiểm chứng trực tiếp; cần đối chiếu qua quan sát tương lai. | *"Động lực cốt lõi sâu hơn tiền bạc là duy trì quyền lựa chọn trong mọi hoàn cảnh."* |

### B. Ba mức độ bằng chứng

- 🟢 **Cao** — Đối tượng trực tiếp xác nhận hoặc thể hiện nhất quán qua nhiều lần, nhiều bối cảnh.
- 🟡 **Trung bình** — Có dữ kiện hỗ trợ nhưng còn cách giải thích khác hoặc mới xuất hiện trong phạm vi hẹp.
- ⚪ **Thấp** — Giả thuyết sơ bộ cần kiểm chứng, hoặc hiện đang thiếu dữ kiện.

---

## 4. Quy trình cập nhật hồ sơ cho một đối tượng

1. **Khởi tạo đối tượng mới (chỉ trên máy local):**
   - Tạo thư mục `subject-XX/` và `subject-XX/observations/`.
   - Sao chép `_template/profile-template.md` thành `subject-XX/profile.md`.
   - Tạo `subject-XX/timeline.md` gồm 2 phần: **Lịch sử sự kiện** và **Lịch sử chỉnh sửa nhận định**.
2. **Khi có tình huống mới:**
   - Tạo file `subject-XX/observations/YYYY-MM-DD-01.md` từ `_template/observation-template.md`.
   - Nếu muốn kiểm thử khả năng dự đoán: **ghi dự đoán trước khi hành động xảy ra**, không sửa lại sau khi biết kết quả.
3. **Khi cập nhật nhận định:**
   - Sửa `subject-XX/profile.md` để phản ánh trạng thái mới nhất.
   - Nối thêm 1 dòng vào mục **Lịch sử sự kiện** và **Lịch sử chỉnh sửa nhận định** trong `subject-XX/timeline.md` (không xóa lịch sử cũ để giữ nguyên dấu vết tiến hóa của mô hình).

> [!NOTE]
> Nếu sau này thư mục `subject-XX/observations/` có từ **5 file `.md` trở lên**, tạo thêm `subject-XX/observations/_index.md` để khớp quy tắc kiểm định thư mục của kho tri thức.

---

## Liên quan
- [Khung lý thuyết 45 khía cạnh & Kiểm chứng](./framework.md)
- [10 Kịch bản Trò chuyện Tự nhiên theo ID](./conversation-prompts.md)
- [Kỹ thuật Giao tiếp & Ứng biến](../../topics/communication/ky-thuat-giao-tiep-va-ung-bien.md)
- [Chương trình Thực hành Giao tiếp 20 Buổi](../../topics/communication/chuong-trinh-thuc-hanh-20-buoi.md)
- [Bản đồ Tổng Kho Tri thức](../../INDEX.md)
