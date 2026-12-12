# 00 — Project Overview & Technical Design Summary

## 1. Document Control

| Thuộc tính | Giá trị |
| :--- | :--- |
| **Tên dự án** | AWS Security Architecture for Multi-Tenant Warehouse SaaS |
| **Mã tài liệu** | `TDD-WMS-SEC-001` |
| **Phiên bản** | `2.0` (Tái cấu trúc theo chuẩn Enterprise TDD) |
| **Ngày cập nhật** | `2026-12-12` |
| **Trạng thái** | `Draft — Pending Review` |
| **Chủ sở hữu thiết kế** | Security Lead |
| **Người phê duyệt** | Platform Lead (Vận hành), Product Owner (RTO/RPO & Nghiệp vụ), Security Lead (Bảo mật) |
| **Loại dữ liệu** | Dữ liệu giả lập (Synthetic Lab Data — không chứa dữ liệu khách hàng thật) |

### Bản đồ đối tượng đọc (Reading Guide)

| Đối tượng | Mục nên đọc trước | Quyết định cần đưa ra |
| :--- | :--- | :--- |
| **CTO / Engineering Director** | [Executive Summary](#2-executive-summary), [Risk & Cost](./07-risk-and-cost/risk-and-cost.md) | Duyệt mô hình 6 tài khoản, trần ngân sách sandbox `B` |
| **Product Owner / PM** | [Objectives & Scope](#4-objectives--success-metrics), [Requirements](./01-requirements.md) | Duyệt RTO/RPO (`60m / 15m`) và phạm vi nghiệm thu |
| **Tech Lead / Architect** | [High-Level Design](./02-architecture/high-level-design.md), [ADRs](./03-decisions/ADR-001-multi-account.md) | Duyệt kiến trúc mạng, IAM JIT và chiến lược OIDC |
| **Platform / Security Engineer** | [Low-Level Design](./02-architecture/low-level-design.md), [Implementation Plan](./04-implementation/implementation-plan.md) | Triển khai Terraform, CI/CD và 12 phiếu `SEC-01..12` |
| **QA / SRE / On-call** | [Test Strategy](./05-testing/test-strategy.md), [Operations & Rollback](./06-operations/runbook.md) | Nghiệm thu, xử lý sự cố và diễn tập khôi phục DB |

---

## 2. Executive Summary

**Kết luận đề xuất:** Xây dựng kiến trúc bảo mật nhiều lớp trên AWS cho nền tảng SaaS quản lý kho đa khách hàng (Multi-Tenant WMS) dựa trên **6 tài khoản AWS Organizations độc lập**, **mạng 3 tầng cô lập hoàn toàn DB**, **quyền sản xuất có thời hạn 60 phút (JIT)**, **triển khai CI/CD không khóa tĩnh (GitHub OIDC)** và **nhật ký kiểm toán tập trung bất biến**.

**Lý do cốt lõi:**
1. **Cách ly bán kính ảnh hưởng (Blast Radius):** Tách riêng Management, Audit, Log Archive và 3 môi trường Dev/Stage/Prod ngăn chặn lỗi cấu hình hoặc lộ quyền ở môi trường thấp lan sang Production.
2. **Bảo vệ tính liên tục của luồng nhập kho (`PO-143`):** Mọi thay đổi quyền, xoay vòng mật khẩu RDS và phát hành phiên bản đều phải chứng minh không gián đoạn giao dịch và có quy trình hoàn nguyên kiểm chứng được.
3. **Sẵn sàng kiểm toán và truy vết:** Liên kết xuyên suốt từ Commit → GitHub Run → OIDC Session → CloudTrail Log (lưu gốc tại Log Archive), cho phép điều tra thay đổi ngoài lịch trong vòng 15 phút.

**Trạng thái hiện tại:** Đã hoàn tất thiết kế và kiểm chứng cục bộ bài điều tra log `SEC-08` (3.000 sự kiện mẫu). Chưa triển khai hạ tầng AWS thật do chờ phê duyệt tài khoản đích và trần ngân sách `B`.

---

## 3. Background & Problem Statement

Một đơn vị vận hành nhiều kho hàng đang phát triển hệ thống SaaS quản lý kho cho nhiều khách hàng (multi-tenant, mô phỏng với Tenant A và Tenant B cùng đơn nhập hàng mẫu `PO-143`). Hệ thống cần đáp ứng đồng thời hai yêu cầu đối lập:
- **Tốc độ thay đổi:** 50 nhân sự (Backend, Frontend, DevOps, Security, Engineering Manager) cần phát triển, phát hành và chẩn đoán sự cố thường xuyên.
- **Kỷ luật an toàn dữ liệu:** Không được lộ đơn hàng giữa các tenant, không cấp quyền Production vĩnh viễn, không mất dấu vết thay đổi và phải khôi phục được dữ liệu tồn kho khi bản phát hành gây sai lệch.

---

## 4. Objectives & Success Metrics

| Mã | Mục tiêu | Chỉ số đo lường (KPI / Target) | Trạng thái |
| :--- | :--- | :--- | :--- |
| **OBJ-01** | Phân tách quyền theo nguyên tắc tối thiểu | `10/10` ca kiểm thử phân quyền cho 5 nhóm nhân sự khớp kỳ vọng (`SEC-02`) | `NOT RUN` |
| **OBJ-02** | Không tồn tại quyền Production thường trực | Phiên chẩn đoán JIT hết hạn tuyệt đối tại `T0 + 60 phút`, không gia hạn tự động (`SEC-03`) | `NOT RUN` |
| **OBJ-03** | Cách ly dữ liệu đa khách hàng | `0` trường hợp Tenant B đọc được đơn `PO-143` hoặc file export S3 của Tenant A | `NOT RUN` |
| **OBJ-04** | Phát hành không gián đoạn & không khóa tĩnh | `0` long-lived IAM Access Keys trong CI/CD (`SEC-05`); `300/300` giao dịch thành công khi xoay vòng mật khẩu RDS (`SEC-06`) | `NOT RUN` |
| **OBJ-05** | Truy vết và phản ứng sự cố kịp thời | Log hội tụ đủ `6/6` tài khoản (`SEC-07`); mở hồ sơ & báo chỉ huy sự cố trong `<= 15 phút` (`SEC-08`) | `SEC-08 VERIFIED LOCAL` |
| **OBJ-06** | Khôi phục dữ liệu trong ngưỡng chấp nhận | `RTO <= 60 phút`, `RPO <= 15 phút`, đối soát tồn kho khớp `100%` (`SEC-11`) | `NOT RUN` |

> **Giả định (Assumptions):** Mọi chỉ tiêu trên là mục tiêu thiết kế cho giai đoạn lab/thí điểm; chưa có số liệu đo thực tế trên AWS.

---

## 5. Scope

| Trong phạm vi (In Scope) | Ngoài phạm vi (Out of Scope) |
| :--- | :--- |
| Thiết kế & kiểm chứng 6 tài khoản AWS Organizations (hoặc sandbox mô phỏng có ghi rõ giới hạn R1) | Di chuyển hệ thống Production đang chạy thật |
| Kiến trúc mạng 3 tầng (ALB, ECS Fargate, RDS PostgreSQL Multi-AZ) trong 1 AWS Region / 2 AZ | Phục hồi thảm họa đa vùng (Multi-Region Active-Active / DR) |
| Phân quyền 50 nhân sự qua IAM Identity Center + dịch vụ cấp quyền tạm JIT | Xử lý dữ liệu khách hàng thật (PII / tài chính thật) |
| CI/CD qua GitHub Actions OIDC, Secrets Manager Rotation, CloudTrail Org Trail, Terraform Drift | Tự động hóa sửa đổi IAM, KMS keys, route table hoặc xóa dữ liệu |
| 12 phiếu kiểm chứng kỹ thuật (`SEC-01` → `SEC-12`) và hồ sơ bằng chứng | Ứng dụng nghiệp vụ hoàn chỉnh ngoài luồng kiểm thử đơn nhập `PO-143` |

---

## 6. Cấu trúc Bộ Tài liệu (`docs/`)

| Mục | Đường dẫn | Nội dung chính |
| :--- | :--- | :--- |
| **01** | [01-requirements.md](./01-requirements.md) | Yêu cầu chức năng, phi chức năng, ma trận trách nhiệm RACI và giả định |
| **02** | [02-architecture/high-level-design.md](./02-architecture/high-level-design.md) | Kiến trúc tổng thể và 6 sơ đồ chuẩn hệ thống |
| **02** | [02-architecture/low-level-design.md](./02-architecture/low-level-design.md) | Chi tiết mạng, dữ liệu, ma trận quyền 50 nhân sự, đồng hồ JIT, OIDC & Rotation |
| **03** | [03-decisions/ADR-001-multi-account.md](./03-decisions/ADR-001-multi-account.md) | Quyết định kiến trúc: Mô hình 6 tài khoản AWS Organizations |
| **03** | [03-decisions/ADR-002-identity-management.md](./03-decisions/ADR-002-identity-management.md) | Quyết định kiến trúc: IAM Identity Center + JIT 60 phút & GitHub OIDC |
| **04** | [04-implementation/implementation-plan.md](./04-implementation/implementation-plan.md) | Lộ trình 3 đợt (A/B/C), 5 cổng duyệt và danh mục 12 phiếu `SEC-01..12` |
| **05** | [05-testing/test-strategy.md](./05-testing/test-strategy.md) | Chiến lược kiểm thử, quy tắc chấm PASS/FAIL/BLOCKED và tiêu chí nghiệm thu |
| **06** | [06-operations/runbook.md](./06-operations/runbook.md) | Vận hành, phản ứng sự cố, hoàn nguyên (Rollback) và khôi phục thảm họa (DR) |
| **07** | [07-risk-and-cost/risk-and-cost.md](./07-risk-and-cost/risk-and-cost.md) | Sổ rủi ro (`R1`–`R3`), quy tắc ngân sách sandbox `B` và câu hỏi mở |
| **08** | [08-evidence/SEC-08-report.md](./08-evidence/SEC-08-report.md) | Hồ sơ bằng chứng đã xác minh (bắt đầu với kết quả điều tra `SEC-08`) |
