# ADR-001 — Mô hình 6 Tài khoản AWS Organizations

| Thuộc tính | Giá trị |
| :--- | :--- |
| **Mã quyết định** | `ADR-001` |
| **Trạng thái** | `Proposed (Pending Sandbox/Org Approval)` |
| **Ngày** | `2026-12-12` |
| **Người đề xuất** | Security Lead |

## 1. Bối cảnh (Context)
Hệ thống cần vận hành 3 môi trường (`Dev`, `Stage`, `Prod`) cho 50 nhân sự, đồng thời đảm bảo nhật ký kiểm toán không thể bị nhóm vận hành ứng dụng chỉnh sửa hay xóa bỏ.

## 2. Quyết định (Decision)
Áp dụng mô hình **6 tài khoản AWS Organizations**:
- `Management` (quản trị tổ chức và thanh toán).
- `OU Security`: `Security Audit` (điều tra quyền đọc) và `Log Archive` (lưu gốc bất biến).
- `OU Workloads`: `Dev`, `Stage`, `Prod` tách biệt hoàn toàn VPC, IAM Role, KMS Key và Terraform State.

## 3. Phương án thay thế & Đánh đổi (Alternatives & Trade-offs)

| Tiêu chí | Phương án A: 1 tài khoản dùng chung (tách bằng VPC/Prefix) | Phương án B: 6 tài khoản AWS Organizations *(Đã chọn)* |
| :--- | :--- | :--- |
| **Blast Radius** | Cao — lỗi IAM/SCP hoặc lộ quyền ở Dev dễ ảnh hưởng Prod | Thấp — ranh giới tài khoản là biên bảo mật cứng của AWS |
| **Tính bất biến của Log** | Yếu — Admin/DevOps cùng tài khoản có nguy cơ sửa/xóa log | Mạnh — `Log Archive` tách biệt hoàn toàn khỏi quyền vận hành app |
| **Độ phức tạp vận hành** | Thấp, mở sandbox nhanh | Trung bình — cần quản lý Organizations, cross-account roles, Org Trail |
| **Chi phí cố định** | Thấp nhất | Tăng nhẹ chi phí thành phần nền tảng lặp lại (VPC Endpoints/ALB theo env) |

## 4. Hệ quả (Consequences)
- **Tích cực:** Đạt chuẩn AWS Security Reference Architecture (SRA); đáp ứng yêu cầu kiểm toán độc lập.
- **Ràng buộc:** Khi chạy lab bằng sandbox 1 tài khoản để tiết kiệm chi phí, **không được phép kết luận đã chứng minh phân tách tài khoản** — bắt buộc giữ phiếu `SEC-07` ở trạng thái `BLOCKED` (Rủi ro `R1`) cho đến khi đo trên mô hình đa tài khoản.
