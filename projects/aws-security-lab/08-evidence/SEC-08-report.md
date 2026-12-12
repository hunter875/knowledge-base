# 08 — Evidence Report: SEC-08 (Điều tra thay đổi ngoài lịch)

| Thuộc tính | Giá trị |
| :--- | :--- |
| **Mã phiếu** | `SEC-08` |
| **Trạng thái** | `PASS (Local Synthetic Dataset)` |
| **Thời điểm thực hiện (UTC)** | `2026-12-12` |
| **Môi trường / Nguồn dữ liệu** | Local (`SEC-08/events.jsonl` — 3.000 dòng JSON chuẩn hóa) |
| **Lịch thay đổi được duyệt** | `CHG-42`: cho phép `release-stage` cập nhật `Stage` từ `09:00` đến trước `09:15 UTC` ngày `12/12/2026`. Không có lịch duyệt cho `Prod`. |

---

## 1. Integrity & Deduplication Verification (Toàn vẹn & Khử trùng)

| Chỉ tiêu | Giá trị đo được | Kỳ vọng | Kết quả |
| :--- | :--- | :--- | :---: |
| **SHA-256 (`events.jsonl`)** | `d10aa064c9f5f6784ddc68eb3701eb36e00fcc6ab5cdee6858535ce826c7104f` | Khớp `SHA256.txt` | **PASS** |
| **Tổng số dòng gốc** | `3.000` | `3.000` | **PASS** |
| **Sự kiện duy nhất (`eventID`)** | `2.997` | `2.997` | **PASS** |
| **Số dòng trùng lặp** | `3` (`evt-0100`, `evt-1500`, `evt-1800`) | Loại trùng trước phân tích | **PASS** |
| **Lượt đọc định kỳ (`monitor`)** | `2.994` (`DescribeServices`) | Lọc tách khỏi thay đổi | **PASS** |

---

## 2. Change Timeline Analysis (Chuỗi sự kiện thay đổi — 2026-12-12 UTC)

| Thời gian (UTC) | Event ID | Actor | Account | Mã thay đổi | Kết quả | Phân loại & Hành động tiếp theo |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| `09:05:00Z` | `evt-1200` | `release-stage` | `Stage` | `CHG-42` | `OK` | **Hợp lệ** — đúng actor, đúng môi trường và trong cửa sổ `09:00–09:15 UTC`. |
| `09:10:00Z` | `evt-1500` | `release-stage` | `Prod` | `CHG-42` | `Denied` | **Bị chặn** — `CHG-42` chỉ duyệt `Stage`. Cần rà soát cấu hình chọn môi trường đích của pipeline CI/CD. |
| `09:15:00Z` | `evt-1800` | `ops-duty` | `Prod` | *(trống)* | `OK` | **Ngoài lịch, cần xác minh** — thiếu mã thay đổi. Cần đối chiếu lịch trực, phiếu khẩn cấp (Break-Glass), phiên thao tác và bản phát hành trước khi kết luận. |

---

## 3. Missing Evidence & Guardrail Assessment (Cổng duyệt 04)

- **Không suy diễn quá bằng chứng:** Hiện **chưa có bằng chứng** cho thấy `evt-1500` và `evt-1800` có cùng nguồn gốc, cũng chưa có bằng chứng đây là hành vi xâm nhập hay gây sai lệch tồn kho.
- **Bằng chứng cần bổ sung trước khi kết luận về `PO-143`:**
  1. Lịch trực và phiếu phê duyệt khẩn cấp (nếu có) cho `ops-duty` tại `09:15 UTC`.
  2. Log ứng dụng (CloudWatch) tại khoảng thời gian `09:10–09:20 UTC`.
  3. Kết quả đối soát cơ sở dữ liệu PostgreSQL đối với đơn `PO-143` và tổng tồn kho.
- **Hoàn nguyên bản làm việc:** Bản gốc `SEC-08/events.jsonl` không bị chỉnh sửa; toàn bộ phân tích thực hiện ở chế độ chỉ đọc / bản sao tách biệt.
