# 06 — Operations, Rollback & Disaster Recovery Runbook

> Tham chiếu quy trình sự cố: [Figure 6 — Incident Response Workflow](../02-architecture/high-level-design.md#6-incident-response-workflow)

## 1. Rollback Playbook by Component (Quy trình hoàn nguyên)

Mọi thay đổi đều phải có phương án hoàn nguyên xác định trước khi triển khai.

| Thành phần | Điều kiện kích hoạt Rollback | Hành động hoàn nguyên | Kiểm tra bắt buộc sau hoàn nguyên |
| :--- | :--- | :--- | :--- |
| **IAM Permissions (`SEC-02`)** | Sai lệch quyền hoặc gián đoạn luồng `PO-143` | Dừng mở rộng; khôi phục phiên bản phân công đã duyệt gần nhất | Chạy lại luồng nhập kho & ca quyền lỗi |
| **JIT Session (`SEC-03`)** | Phiên còn hiệu lực sau `T0 + 60p` hoặc lỗi duyệt | Ngừng cấp mới; áp dụng quy trình thu hồi phiên (revoke) của vai trò lab | Xác nhận phiên cũ trả về `AccessDenied` |
| **Network / SG (`SEC-04`)** | Task ECS mới không healthy hoặc chặn nhầm luồng | Giữ bản task cũ phục vụ; hoàn nguyên Route Table & Security Group đã duyệt | Xác nhận ALB health check & `ALB→ECS→RDS` |
| **CI/CD OIDC (`SEC-05`)** | Job sai môi trường / PR chưa duyệt được cấp quyền | Tạm khóa job triển khai; khôi phục Trust Policy trước đó; deploy lại digest ổn định | Đối chiếu CloudTrail & Run ID |
| **RDS Rotation (`SEC-06`)** | Phát sinh lỗi xác thực hoặc rotation dừng giữa chừng | Dừng lịch xoay vòng; xác nhận phiên bản secret trước còn dùng được; đồng bộ lại DB & Secrets Manager | **Buộc mở kết nối mới** để kiểm chứng (không dựa vào pool cũ) |
| **CloudTrail (`SEC-07`)** | Phát hiện mất log giao về Log Archive | Khôi phục bucket/trail policy trước đó; duy trì nguồn cũ | Đánh dấu rõ khoảng thời gian thiếu log trong hồ sơ |
| **Terraform Drift (`SEC-09`)** | `apply` gây thay đổi ngoài dự kiến | Dừng `apply`; rà lại commit và lập `plan` **sửa tiến (roll-forward)** — **cấm ghi đè state cũ** | `terraform plan` sạch không còn diff |
| **Auto-Remediation (`SEC-10`)** | Lỗi ghi đầu tiên hoặc sửa nhầm tài nguyên | Tắt bộ xử lý ngay lập tức; chỉ khôi phục giá trị thẻ cũ **nếu giá trị hiện tại vẫn khớp giá trị bộ xử lý đã ghi** | Xác nhận giữ nguyên giá trị nếu chủ sở hữu vừa sửa tay |

---

## 2. Incident Response Procedure (Xử lý sự cố)

1. **Phát hiện & Mở hồ sơ (`<= 15 phút`):** Người trực mở hồ sơ sự cố, sao lưu bằng chứng gốc (tính SHA-256 trước khi phân tích), ghi mốc thời gian UTC và báo Chỉ huy sự cố.
2. **Khoanh vùng:** Tạm dừng các pipeline hoặc thay đổi liên quan theo thẩm quyền.
3. **Điều tra đa nguồn:** Đối chiếu song song CloudTrail, lịch thay đổi (`CHG`), phiếu khẩn cấp, log ứng dụng (CloudWatch) và dữ liệu DB. **Không kết luận xâm nhập hay mất tồn kho chỉ từ 1 sự kiện quản trị.**
4. **Khôi phục & Đối soát:** Giao Chủ ứng dụng và DBA kiểm tra số lượng/giá trị đơn hàng bị ảnh hưởng (bao gồm `PO-143`).
5. **Điều kiện đóng sự cố:** Chỉ đóng khi (a) đã đối soát đơn hàng khớp 100%, (b) xác nhận nhật ký kiểm toán tiếp tục về Log Archive bình thường, và (c) mọi hành động phòng ngừa đều có người phụ trách và hạn hoàn thành cụ thể.

---

## 3. PostgreSQL Disaster Recovery Runbook (`SEC-11`)

- **Mục tiêu:** `RTO <= 60 phút`, `RPO <= 15 phút`.
- **Các bước diễn tập / thực thi:**
  1. Kiểm tra cửa sổ backup trước khi bắt đầu; ghi nhận mốc gián đoạn `T0`.
  2. Ngừng ghi ứng dụng trong môi trường diễn tập; chọn thời điểm Point-in-Time nhất quán trước sự cố.
  3. Khôi phục RDS sang **instance mới trong mạng cô lập** (dùng Security Group khôi phục riêng có hạn dùng; **tuyệt đối không xóa instance nguồn** trong suốt buổi diễn tập).
  4. Kiểm tra quyền truy cập, KMS key, schema, tổng tồn kho, phát hiện đơn trùng và xác minh đơn `PO-143`.
  5. Product Owner phê duyệt chuyển cấu hình lưu lượng ứng dụng sang instance đã đối soát.
  6. **Hoàn nguyên khi có sự cố chuyển đổi:** Nếu chưa mở ghi → trỏ lại nguồn cũ hợp lệ. Nếu đã phát sinh ghi mới → đóng ghi và đối soát chênh lệch dữ liệu trước khi chuyển ngược.
- **Ví dụ tính toán mục tiêu (minh họa):** Gián đoạn `10:00 UTC`, giao dịch khôi phục mới nhất `09:52 UTC`, xác nhận phục hồi nghiệp vụ `10:47 UTC` → `RPO = 8 phút` (`<= 15p`), `RTO = 47 phút` (`<= 60p`).

---

## 4. Handover Go / No-Go Criteria (`SEC-12`)

- **Chỉ bàn giao phạm vi đã chứng minh bằng bằng chứng `PASS`.**
- **Bắt buộc HOÃN bàn giao (No-Go)** nếu tồn tại bất kỳ điều kiện nào sau đây:
  - Quyền tạm thời quá hạn (`T0 + 60p`) vẫn còn sử dụng được.
  - Mất nhật ký kiểm toán chưa giải trình được nguyên nhân.
  - Sai lệch tồn kho hoặc đơn hàng sau diễn tập khôi phục.
  - Thời gian phục hồi vượt mục tiêu `RTO / RPO` đã cam kết.
- Khi hoãn: duy trì bản ổn định, ghi rõ chủ xử lý và ngày kiểm tra lại.
