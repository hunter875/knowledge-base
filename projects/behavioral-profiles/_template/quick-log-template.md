---
title: "Mẫu Ghi nhanh 5 Dòng & Quy trình Cập nhật Hồ sơ (Quick Log)"
category: "projects/behavioral-profiles"
tags: [behavioral-profiles, template, quick-log, workflow]
updated: 2026-12-30
summary: "Mẫu ghi chép tối giản 5 dòng ngay sau một tương tác ngắn, kèm quy trình 5 bước cập nhật thủ công và bảng phân tầng giữ ngữ cảnh không cần phần mềm riêng."
---

# Mẫu Ghi nhanh 5 Dòng & Quy trình Cập nhật Hồ sơ

> [!TIP]
> Dùng mẫu này khi bạn chỉ có **1–2 phút** ngay sau một tương tác ngắn (chat, cuộc họp, ván game). Nếu sự kiện phức tạp hoặc có đặt **dự đoán trước**, dùng bản đầy đủ tại [observation-template.md](./observation-template.md).

---

## 1. Mẫu ghi nhanh (Copy–Paste)

```markdown
### [YYYY-MM-DD] · [Tên ngắn của sự kiện]

- **Bối cảnh & vai trò của mình:**
- **Một câu mình đã nói hoặc một việc mình đã làm:**
- **Phản hồi thật của người kia:**
- **Điều mình còn chưa rõ:**
- **Lần sau mình muốn thử:**
```

---

## 2. Quy trình 5 bước bảo trì hồ sơ (Không cần phần mềm riêng)

1. **Tiếp nhận:** Dán đoạn cần thiết dưới một mã sự kiện mới trong `subject-XX/observations/`. Nếu đã có ghi chép cùng sự kiện/ván đấu, bổ sung vào mã cũ — **không tính hai bản sao thành hai quan sát độc lập**.
2. **Giữ ngữ cảnh:** Ghi vai trò, thời điểm, hành động của chính mình, điều biết trước, lời kể sau sự kiện và kết quả thực tế. Lược bỏ thông tin liên hệ, bí mật hoặc chi tiết người khác không đồng ý cho lưu.
3. **Đối chiếu:** Chọn 2–5 ID có liên quan, đối chiếu với một sự kiện tương tự và một ngoại lệ. Giữ nguyên đoạn trích hợp lệ; ghi phần sửa cách hiểu bên cạnh thay vì xóa dấu vết cũ.
4. **Cập nhật:** Thêm ngoại lệ vào `profile.md` trước khi đổi nhận định chung, và nối 1 dòng vào `timeline.md`. Mạnh dạn đánh dấu *"chưa rõ"* hoặc *"chỉ đúng trong bối cảnh X"* — đừng biến tâm trạng hôm qua thành tính cách lâu dài.
5. **Đọc lại định kỳ:** Tự hỏi sau 6 tháng mình có lần được từ nhận định trên `profile.md` về đúng sự kiện gốc trong `observations/` không. Nếu chưa, bổ sung 1–2 dòng ngữ cảnh.

---

## 3. Phân tầng giữ ngữ cảnh khi số ghi chép tăng lên

| Loại thông tin | Thứ nên giữ | Lúc cần đọc lại |
|---|---|---|
| **Đoạn gốc được phép lưu** | Câu nói liên quan + vài lượt trước/sau (ẩn danh, bỏ liên hệ/ảnh riêng) | Khi cần kiểm tra lại cách hiểu |
| **Sự kiện (`observations/`)** | Vai trò, diễn biến, lựa chọn (`ID 43`) và kết quả | Khi gặp tình huống tương tự |
| **Hồ sơ (`profile.md`)** | Nhận định hiện tại kèm mã sự kiện đỡ phía dưới và ngoại lệ | Khi muốn nhìn lại cả quá trình |
| **Việc đang theo dõi** | 1 điều chưa rõ + 1 kỹ năng muốn thử ở lần tới | Ngay trước lần tương tác tiếp theo |

---

## Liên quan
- [Biểu mẫu Ghi nhận Quan sát đầy đủ](./observation-template.md)
- [Biểu mẫu Hồ sơ 45 khía cạnh](./profile-template.md)
- [Mục lục & Quy ước dự án](../_index.md)
