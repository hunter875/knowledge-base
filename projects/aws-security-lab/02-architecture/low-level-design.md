# 02B — Low-Level Technical Design

> Tham chiếu kiến trúc tổng thể: [high-level-design.md](./high-level-design.md)

## 1. Network Connection Contract (Hợp đồng kết nối)

| Luồng | Nguồn | Đích | Giao thức / Cổng | Kiểm soát bảo mật |
| :--- | :--- | :--- | :--- | :--- |
| **NET-01** | Trình duyệt / Client | ALB (Public Subnets) | HTTPS / `443` | Chỉ Public Subnets có tuyến trực tiếp ra Internet Gateway |
| **NET-02** | ALB Security Group | ECS Fargate (Private App Subnets) | HTTPS / `8443` | SG ứng dụng chỉ nhận từ SG của ALB; không gán Public IP cho Task |
| **NET-03** | ECS App Security Group | RDS PostgreSQL (Private Data Subnets) | TLS / `5432` | Data Subnets không có tuyến mặc định ra Internet; Prod dùng Multi-AZ |
| **NET-04** | Restore Task SG (tạm thời) | RDS PostgreSQL (Isolated) | TLS / `5432` | Dùng Security Group riêng có hạn sử dụng trong diễn tập DR (`SEC-11`) |
| **NET-05** | ECS Fargate | S3 (Tenant Exports & ECR Layers) | HTTPS / `443` | Đi qua S3 Gateway Endpoint; xác minh quyền tải ảnh trước khi khóa egress khác |
| **NET-06** | ECS Fargate | ECR API/DKR, CloudWatch Logs, Secrets Manager | HTTPS / `443` | Đi qua Interface VPC Endpoints với Private DNS |

### Đường mạng bắt buộc bị chặn (Negative Controls)
- `Dev` → `Prod` (mọi giao thức).
- `Internet` → `RDS PostgreSQL`.
- `ALB` → `RDS PostgreSQL` trực tiếp (bỏ qua lớp ứng dụng).

---

## 2. Data Protection & Multi-Tenant Controls

| Lớp kiểm soát | Thiết kế chi tiết |
| :--- | :--- |
| **Tenant Isolation** | API xác thực người dùng, trích xuất `tenant_id` từ danh tính đã xác minh (không tin payload client), ép lọc truy vấn DB theo `tenant_id` và phân tách prefix S3 export theo từng tenant. |
| **Idempotency** | Đơn nhập kho (`PO-143`) kiểm tra khóa `request_id` ở tầng ứng dụng/DB; gửi lại cùng `request_id` không được tạo bản ghi thứ hai. |
| **Encryption at Rest** | Mã hóa RDS, S3 và CloudWatch/CloudTrail Logs bằng KMS key riêng theo miền dữ liệu; tách quyền **Key Administrator** khỏi **Key User/Reader**. |
| **Log Sanitization** | Log ứng dụng chỉ được ghi: `request_id`, `tenant_id` (mã giả), `action`, `result`. Cấm ghi thông tin chi tiết đơn hàng/PII. |

---

## 3. Baseline IAM Matrix (50 Nhân sự)

Tách hoàn toàn **vai trò con người** (IAM Identity Center) khỏi **vai trò máy** (ECS Task Role, ECS Execution Role, CI/CD Deploy Role).

| Nhóm nhân sự | Quy mô | Dev | Stage | Prod | Ngoại lệ / Ràng buộc |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **Backend** | 30 | Ghi tài nguyên ứng dụng | Đọc log đã lọc | Không có quyền thường trực | Xin quyền chẩn đoán Prod theo dịch vụ qua JIT (`SEC-03`) |
| **Frontend** | 10 | Phát hành bản xem trước | Không ghi hạ tầng | Chỉ đọc số liệu giao diện tổng hợp | Không truy cập DB / S3 raw |
| **DevOps** | 5 | Vận hành pipeline & rollback | Vận hành pipeline & rollback | Triển khai bản đã duyệt | Thay đổi IAM Policy nằm ngoài vai trò triển khai |
| **Security** | 3 | Đọc kiểm toán | Đọc kiểm toán | Đọc bằng chứng tại Audit Account | Thay đổi chính sách phải qua người duyệt độc lập |
| **Engineering Manager** | 2 | Xem trạng thái | Xem trạng thái | Phê duyệt yêu cầu JIT theo nhóm | Quyền duyệt không kèm quyền đọc dữ liệu kho |

---

## 4. JIT Access Clock & Break-Glass Policy (`SEC-03`)

- **Đồng hồ cấp quyền:** Ghi `T0` tại thời điểm phê duyệt và hạn cứng `T0 + 60 phút` (UTC). Ví dụ: duyệt lúc `09:00 UTC`, kích hoạt lúc `09:12 UTC` → phiên tối đa còn `48 phút` (hết hạn đúng `10:00 UTC`).
- **Ràng buộc kỹ thuật:**
  - Chỉ cấp **01 phiên duy nhất** cho đúng danh tính đã duyệt.
  - Từ chối nếu phần thời gian còn lại nhỏ hơn thời lượng phiên tối thiểu của STS.
  - Cấm gia hạn tự động.
  - Bắt buộc gắn điều kiện thời gian tuyệt đối (`aws:CurrentTime`) để cả phiên đang mở lẫn yêu cầu mới đều bị từ chối sau `10:00 UTC` (gỡ phân công đơn thuần không đủ bằng chứng).
- **Kênh khẩn cấp (Break-Glass):** Khi dịch vụ JIT gặp sự cố, dừng luồng cấp thông thường; kích hoạt kênh khẩn cấp yêu cầu **2 người trực xác nhận độc lập**, MFA riêng, gắn mã sự cố, giữ nguyên giới hạn 60 phút, thông báo ngay Security và hậu kiểm trong vòng **24 giờ**.

---

## 5. CI/CD OIDC & RDS Credential Rotation

### GitHub Actions OIDC (`SEC-05`)
- Mỗi môi trường (`Dev`, `Stage`, `Prod`) có một IAM Role riêng biệt.
- Trust Policy ràng buộc chặt `aud = sts.amazonaws.com` và `sub` theo đúng `repo:<org>/<repo>:environment:<env_name>`.
- Khóa nhánh phát hành và bật Required Reviewers trong GitHub Environment.
- Chỉ job cần trao đổi danh tính mới được cấp `permissions: { id-token: write }`.
- Khóa phiên bản Terraform/provider, commit SHA và Docker image digest; nếu commit, state hoặc plan thay đổi sau khi duyệt thì bắt buộc `plan` và duyệt lại từ đầu.

### RDS Alternating-User Rotation (`SEC-06`)
- Dùng AWS Secrets Manager với chiến lược **2 người dùng luân phiên** có quyền nghiệp vụ tương đương.
- Tách bí mật quản trị dùng cho Lambda rotation khỏi bí mật chỉ đọc của ứng dụng.
- Ứng dụng phải hỗ trợ mở kết nối mới nhận phiên bản secret hiện hành mà không làm gián đoạn giao dịch (`300 giao dịch / 5 phút`, `0 lỗi xác thực`).

---

## 6. Terraform Repository Layout (`SEC-01`)

```text
infra/
├── envs/
│   ├── dev/
│   ├── stage/
│   └── prod/
└── modules/
    ├── network/
    ├── app/
    └── data/
```

- Mỗi môi trường dùng remote state backend riêng biệt, bật mã hóa, versioning, state locking (chống ghi đồng thời) và giới hạn quyền đọc state.
- Quy trình kiểm tra cục bộ: `terraform fmt -check` → `terraform init -backend=false` → `terraform validate` trước khi lập `plan` có kết nối AWS.
