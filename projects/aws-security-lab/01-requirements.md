# 01 — Requirements, Roles & Constraints

> Tham chiếu tổng quan: [00-project-overview.md](./00-project-overview.md)

## 1. Functional Requirements (Yêu cầu chức năng)

| Mã | Yêu cầu | Tiêu chí kiểm chứng | Phiếu liên quan |
| :--- | :--- | :--- | :--- |
| **FR-01** | Luồng nhập kho (`PO-143`) hỗ trợ tính lũy đẳng (Idempotency) | Gửi lại cùng `request_id` chỉ tạo đúng `1` đơn hàng trong PostgreSQL | `SEC-01`, `SEC-04` |
| **FR-02** | Cách ly dữ liệu đa khách hàng (Multi-Tenant Isolation) | API lấy `tenant_id` từ danh tính đã xác minh; Tenant B bị từ chối khi đọc đơn hoặc file S3 export của Tenant A | `SEC-01`, `SEC-02` |
| **FR-03** | Phân quyền cơ sở cho 50 nhân sự theo 5 nhóm chức năng | Mỗi nhóm có quyền tách biệt theo Dev / Stage / Prod; không gộp quyền triển khai với quyền sửa IAM | `SEC-02` |
| **FR-04** | Cấp quyền chẩn đoán Production tạm thời (JIT) | Có phê duyệt độc lập (khác người yêu cầu), giới hạn cứng `T0 + 60 phút` UTC, có kênh khẩn cấp 2 người (Break-Glass) | `SEC-03` |
| **FR-05** | Phát hành qua CI/CD không dùng khóa tĩnh | GitHub Actions trao đổi token OIDC lấy vai trò tạm theo đúng repo + environment đã khóa duyệt | `SEC-05` |
| **FR-06** | Xoay vòng mật khẩu RDS tự động | Secrets Manager luân phiên 2 tài khoản DB có quyền tương đương; không lỗi xác thực trên kết nối mới | `SEC-06` |
| **FR-07** | Thu thập nhật ký quản trị & dữ liệu tập trung | CloudTrail cấp tổ chức đa vùng ghi về Log Archive; có sự kiện dữ liệu cho S3 export | `SEC-07` |
| **FR-08** | Phát hiện sai lệch cấu hình và tự động sửa có giới hạn | Đồng bộ drift Terraform có kiểm soát; auto-remediation chỉ áp dụng cho thẻ `CostCenter` trên tài nguyên Dev opt-in | `SEC-09`, `SEC-10` |

---

## 2. Non-Functional Requirements (Yêu cầu phi chức năng)

| Nhóm | Mã | Yêu cầu cụ thể | Ngưỡng mục tiêu |
| :--- | :--- | :--- | :--- |
| **Availability** | **NFR-01** | Triển khai tối thiểu 2 Availability Zones (AZ) cho ALB, ECS và RDS Multi-AZ (Prod) | Không single-AZ point of failure |
| **Recovery** | **NFR-02** | Thời gian phục hồi dịch vụ sau sự cố dữ liệu | `RTO <= 60 phút` |
| **Recovery** | **NFR-03** | Mức mất dữ liệu tối đa chấp nhận được | `RPO <= 15 phút` |
| **Security** | **NFR-04** | Mã hóa dữ liệu khi lưu trữ (at-rest) và truyền tải (in-transit) | TLS 1.2+ (443, 8443, 5432); KMS riêng theo miền dữ liệu |
| **Security** | **NFR-05** | Bảo vệ quyền riêng tư trong log ứng dụng | Chỉ ghi `request_id`, `tenant_id` giả, `action`, `result`; không ghi chi tiết đơn hàng |
| **Auditability** | **NFR-06** | Tính toàn vẹn và thời gian lưu trữ nhật ký kiểm toán | Bật CloudTrail log file validation; lưu tối thiểu `90 ngày`; cấm nhóm ứng dụng xóa |
| **Incident SLA** | **NFR-07** | Thời gian mở hồ sơ và báo cáo sự cố có dấu hiệu ảnh hưởng khách hàng | `<= 15 phút` kể từ khi phát hiện |
| **Cost Control** | **NFR-08** | Kiểm soát chi phí môi trường sandbox | Bắt buộc duyệt trần ngân sách `B` (USD) và bật cảnh báo `50% / 80% / 100%` |

---

## 3. RACI Responsibility Matrix (Ma trận trách nhiệm)

| Hoạt động | Responsible (Thực hiện) | Accountable (Phê duyệt) | Consulted (Tham vấn) | Informed (Nhận tin) |
| :--- | :--- | :--- | :--- | :--- |
| **Thiết kế quyền & ngoại lệ IAM** | Security Engineer | Security Lead | App Team Lead | Platform Lead |
| **Hạ tầng IaC & Phát hành** | Platform Engineer | Platform Lead *(người viết không tự duyệt)* | Security Engineer *(khi đụng quyền)* | Product Owner |
| **Xử lý sự cố (Incident)** | On-call Operator | Incident Commander / App Owner *(xác nhận khôi phục)* | Security *(giữ bằng chứng)* | Engineering Manager |
| **Khôi phục cơ sở dữ liệu (DR)** | DBA | Product Owner *(duyệt chuyển lưu lượng sau đối soát)* | Platform & Backend | Security Lead |

---

## 4. Constraints & Assumptions (Ràng buộc và Giả định)

1. **Ràng buộc tách biệt vai trò:** Người viết mã hạ tầng / chính sách không được tự phê duyệt pull request hoặc yêu cầu cấp quyền của chính mình.
2. **Ràng buộc môi trường thử nghiệm:** Không mở sandbox trên AWS cho đến khi có phê duyệt tài khoản đích, mức trần chi phí `B`, thời gian tồn tại và người chịu trách nhiệm dọn tài nguyên.
3. **Giả định hạ tầng ban đầu:** Khi chưa có tổ chức AWS Organizations 6 tài khoản, chỉ thực hiện được các bước local (`SEC-01`, `SEC-02` design, `SEC-04` design, `SEC-08` log sample) và giữ `SEC-07` ở trạng thái `BLOCKED`.
4. **Giả định dịch vụ JIT:** Dịch vụ tiếp nhận và cấp quyền tạm thời (`SEC-03`) là thành phần tùy chỉnh, cần kiểm chứng đầy đủ các ca biên (hết hạn, tự duyệt, phát lại phê duyệt, lỗi dịch vụ) trong sandbox trước khi đưa vào vận hành.
