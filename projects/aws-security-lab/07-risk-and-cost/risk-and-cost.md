# 07 — Risk Register, Cost Governance & Open Questions

> Tham chiếu tổng quan: [00-project-overview.md](../00-project-overview.md)

## 1. Risk Register (Sổ rủi ro cần theo dõi)

| Mã | Rủi ro | Mức độ | Biện pháp giảm thiểu | Chủ sở hữu |
| :--- | :--- | :---: | :--- | :--- |
| **R1** | Dùng chung 1 tài khoản sandbox che khuất sai lệch phân quyền liên tài khoản | Cao | Giữ phiếu `SEC-07` ở trạng thái `BLOCKED` cho đến khi kiểm chứng trên mô hình đa tài khoản AWS Organizations | Security Lead |
| **R2** | Log ứng dụng vô tình ghi thông tin nhạy cảm của đơn hàng (PII/Order Details) | Cao | Backend lọc trường bắt buộc khi ghi log (chỉ giữ `request_id`, `tenant_id` giả, `action`, `result`); rà soát mẫu trước khi đưa vào gói nghiệm thu | Backend Lead |
| **R3** | Phục hồi cơ sở dữ liệu bị thiếu giao dịch (chênh lệch tồn kho) | Cao | DBA đối soát số lượng & giá trị theo từng tenant trước khi mở ghi; Product Owner quyết định xử lý phần chênh lệch | DBA & Product Owner |
| **R4** | Vượt ngân sách sandbox do quên dọn tài nguyên tính phí theo giờ (RDS, ALB, Interface Endpoints) | Trung bình | Duyệt trần ngân sách `B` trước buổi lab; bật cảnh báo `50% / 80% / 100%`; thực hiện checklist tháo dỡ cuối buổi | Platform Lead |

---

## 2. Sandbox Cost Governance (Quy tắc kiểm soát chi phí)

1. **Điều kiện mở sandbox:** Chủ ngân sách bắt buộc phê duyệt trước: (a) mức trần chi phí `B` (USD), (b) AWS Region triển khai, (c) số giờ tồn tại dự kiến, và (d) người chịu trách nhiệm tháo dỡ. **Chưa duyệt `B` thì chỉ thực hiện ở local.**
2. **Danh mục hạng mục cần ước tính trước:**
   - Tính phí theo giờ: `RDS PostgreSQL`, `Application Load Balancer`, `ECS Fargate`, `VPC Interface Endpoints` (nhân theo số AZ).
   - Tính phí theo dung lượng / lưu lượng: `CloudWatch Logs`, `CloudTrail Data Events (S3)`, `KMS Keys`, `RDS Snapshots / Backup`.
3. **Cảnh báo ngân sách:** Thiết lập AWS Budgets tại các mốc **`50%`, `80%`, `100%` của `B`**. Người trực dừng tạo tài nguyên mới ngay khi dự báo vượt `B`.
   - *Lưu ý kỹ thuật:* Cảnh báo chi phí AWS có độ trễ và **không tự động ngắt tài nguyên**; bắt buộc đối soát lại sau khi hóa đơn cập nhật.
4. **Checklist đóng buổi lab (Teardown):**
   - Thu hồi toàn bộ quyền tạm thời (JIT / Break-Glass).
   - Lưu bằng chứng, snapshot theo hạn duyệt và giữ lại KMS key cần thiết để đọc chúng.
   - Dọn sạch toàn bộ tài nguyên tính phí theo giờ; kiểm kê tài nguyên còn tồn tại và ghi rõ chủ sở hữu.

---

## 3. Open Questions (Các vấn đề cần chốt trước khi vào Sandbox)

| Mã | Câu hỏi mở | Người cần quyết định | Ảnh hưởng |
| :--- | :--- | :--- | :--- |
| **OQ-01** | Trần ngân sách `B` (USD) và AWS Region cụ thể cho đợt thí điểm sandbox là bao nhiêu? | CTO / Budget Owner | Chặn toàn bộ các phiếu cần AWS (`SEC-03` → `SEC-11`) |
| **OQ-02** | Đợt thí điểm đầu tiên chạy trên AWS Organizations 6 tài khoản hay 1 tài khoản sandbox? | Security Lead & Platform Lead | Quyết định trạng thái `SEC-07` (Rủi ro `R1`) |
| **OQ-03** | Dịch vụ duyệt JIT nội bộ (`SEC-03`) sẽ dùng giải pháp tự xây hay tái sử dụng khung có sẵn (ví dụ AWS TEAM)? | Security Lead | Ảnh hưởng khối lượng code và phạm vi kiểm thử `SEC-03` |

---

## 4. Technical References (Appendix)

1. [AWS Security Reference Architecture (SRA) — Account Structure](https://docs.aws.amazon.com/prescriptive-guidance/latest/security-reference-architecture/account-structure.html)
2. [AWS IAM Identity Center — Temporary Elevated Access](https://docs.aws.amazon.com/singlesignon/latest/userguide/temporary-elevated-access.html)
3. [AWS CloudTrail — Creating a Trail for an Organization](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/creating-trail-organization.html)
4. [GitHub Actions — Security Hardening with OIDC in AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws)
5. [AWS Secrets Manager — Alternating Users Rotation Strategy](https://docs.aws.amazon.com/secretsmanager/latest/userguide/tutorials_rotation-alternating.html)
6. [HashiCorp Terraform — Managing Resource Drift](https://developer.hashicorp.com/terraform/tutorials/state/resource-drift)
7. [Amazon RDS — Backing Up and Restoring Databases](https://docs.aws.amazon.com/AmazonRDS/latest/gettingstartedguide/managing-backup-restore.html)
