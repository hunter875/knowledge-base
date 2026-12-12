---
title: "SEC-08 — Điều tra thay đổi ngoài lịch (Local Lab)"
category: "projects/aws-security-lab"
tags: ["aws", "security", "cloudtrail", "incident-response", "sec-08", "powershell"]
updated: "2026-12-12"
summary: "Hướng dẫn thực hành, lệnh PowerShell kiểm tra SHA-256, phân tích 3.000 dòng log mô phỏng events.jsonl và đáp án đối chiếu cho phiếu SEC-08."
---

# SEC-08 — Điều tra thay đổi ngoài lịch

> [!NOTE] Liên quan
> - [Tổng quan & Đánh giá Tình hình](./tong-quan-va-danh-gia.md)
> - [Thiết kế hệ thống (`Design.md`)](./thiet-ke-he-thong.md)

## 1. Bối cảnh & Yêu cầu bài lab
- **Nguồn dữ liệu local:** `D:\remoteEX\AWS-Security-Lab\SEC-08\events.jsonl` (3.000 dòng JSON, chuẩn hóa theo quy ước lab với các trường `eventID`, `eventTime`, `eventName`, `actor`, `account`, `result`, `change`).
- **Lịch thay đổi duy nhất được duyệt:** `CHG-42` cho phép `release-stage` cập nhật dịch vụ trên môi trường **Stage** từ `09:00` đến trước `09:15 UTC` (ngày `12/12/2026`).
- **Không có phê duyệt nào cho Prod** trong lịch mẫu.
- **Nguyên tắc điều tra:** Tách bản gốc và bản làm việc, kiểm tra SHA-256 trước, loại trùng theo `eventID`, sắp xếp theo `eventTime`, phân biệt yêu cầu bị từ chối (`Denied`) với thay đổi thành công (`OK`), và **không mặc định hành động ngoài lịch là xâm nhập hay gây mất dữ liệu**.

---

## 2. Lệnh thực hành trên Windows PowerShell

Chạy tại thư mục `D:\remoteEX\AWS-Security-Lab\`:

```powershell
# 1. Đối chiếu SHA-256 (bảo toàn bản gốc)
Get-FileHash .\SEC-08\events.jsonl -Algorithm SHA256
Get-Content .\SEC-08\SHA256.txt

# 2. Tạo bản sao làm việc
Copy-Item .\SEC-08\events.jsonl .\work.jsonl

# 3. Đọc JSON, đếm tổng dòng & lọc trùng theo eventID
$events = Get-Content .\work.jsonl | ForEach-Object { ConvertFrom-Json -InputObject $_ }
$events.Count

$grouped = $events | Group-Object eventID
"Unique events: $($grouped.Count)"
"Duplicates:"
$grouped | Where-Object { $_.Count -gt 1 } | Select-Object Name, Count

# 4. Lọc các sự kiện không phải lượt đọc định kỳ của monitor và sắp xếp theo thời gian
$events |
  Where-Object { $_.actor -ne 'monitor' } |
  Sort-Object eventTime -Unique |
  Format-Table eventID, eventTime, actor, account, eventName, change, result -AutoSize
```

---

## 3. Kết quả kiểm chứng & Đáp án đối chiếu

<details>
<summary>Mở xem kết quả đã xác minh từ events.jsonl & đối chiếu answer.md</summary>

- **SHA-256:** Khớp hoàn toàn (`d10aa064c9f5f6784ddc68eb3701eb36e00fcc6ab5cdee6858535ce826c7104f`).
- **Tổng số dòng:** `3.000` dòng → **`2.997` sự kiện duy nhất**, **`3` dòng lặp** (`evt-0100`, `evt-1500`, `evt-1800`).
- **Lượt đọc định kỳ:** `2.994` sự kiện `DescribeServices` của `monitor`.
- **3 yêu cầu cập nhật ngày `12/12/2026 UTC`:**

| Thời gian (UTC) | Event ID | Actor | Account | Mã thay đổi | Kết quả | Nhận định |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `09:05:00Z` | `evt-1200` | `release-stage` | `Stage` | `CHG-42` | `OK` | Hợp lệ, đúng cửa sổ `CHG-42`. |
| `09:10:00Z` | `evt-1500` | `release-stage` | `Prod` | `CHG-42` | `Denied` | `CHG-42` chỉ duyệt Stage. Cần kiểm tra cấu hình chọn môi trường của pipeline. |
| `09:15:00Z` | `evt-1800` | `ops-duty` | `Prod` | *(trống)* | `OK` | Ngoài lịch, thiếu mã thay đổi. Cần đối chiếu lịch trực, phiếu khẩn cấp, phiên và bản phát hành trước khi kết luận. |

- **Bằng chứng còn thiếu (theo Cổng duyệt 04):** Chưa có bằng chứng hai yêu cầu ở Prod cùng nguồn hay có ảnh hưởng tồn kho (`PO-143`). Cần đối chiếu thêm log ứng dụng và kết quả kiểm tra cơ sở dữ liệu.

</details>
