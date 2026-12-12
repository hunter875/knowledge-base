---
title: "AWS Security Lab — Tổng quan & Đánh giá Tình hình"
category: "projects/aws-security-lab"
tags: ["aws", "security", "lab", "saas", "warehouse", "overview"]
updated: "2026-12-12"
summary: "Tổng quan bộ hồ sơ AWS Security Lab (SaaS quản lý kho), đánh giá tình hình thực tế, bảng theo dõi 12 phiếu SEC-01 đến SEC-12 và lộ trình thực hành."
---

# AWS Security Lab — Tổng quan & Đánh giá Tình hình

> [!INFO] Nguồn gốc & Vị trí file gốc
> - Bộ lab gốc được giải nén tại `D:\remoteEX\AWS-Security-Lab\`.
> - Đây là **hồ sơ thiết kế & bài tập thực hành** (Bản 1.0, dữ liệu giả lập, trạng thái *Chờ thẩm định*). Chưa có code Terraform hay ứng dụng mẫu đi kèm — hạ tầng do học viên tự triển khai.

## 1. Tài liệu trong nhánh này
- [Thiết kế hệ thống & 12 phiếu triển khai (`Design.md`)](./thiet-ke-he-thong.md) — Kiến trúc 6 tài khoản AWS, mạng 3 tầng, IAM JIT, CI/CD OIDC, 12 phiếu `SEC-01` → `SEC-12` và quy tắc chi phí sandbox.
- [SEC-08 — Điều tra thay đổi ngoài lịch](./sec-08-dieu-tra-thay-doi-ngoai-lich.md) — Bộ bài tập local duy nhất có sẵn dữ liệu log mẫu (`events.jsonl` 3.000 dòng) + hướng dẫn PowerShell + timeline đối chiếu.

---

## 2. Đánh giá nhanh tình hình

| Khía cạnh | Tình trạng thực tế |
| :--- | :--- |
| **Tiến độ biên bản** | **0 / 12 phiếu hoàn thành** (tất cả `evidence/SEC-01.md` → `SEC-12.md` mới là template trống `NOT RUN`). |
| **Chất lượng thiết kế** | Rất bài bản theo chuẩn AWS SRA: tách 6 tài khoản, mạng 3 tầng + VPC Endpoints, quyền Prod JIT 60 phút, GitHub Actions OIDC, Secrets Manager rotation, CloudTrail org trail, kiểm soát drift & diễn tập RTO/RPO. |
| **Dữ liệu sẵn có (Local)** | Chỉ có bộ log `SEC-08` (đã xác minh khớp SHA-256, 3.000 dòng → 2.997 sự kiện duy nhất). |
| **Điểm nghẽn** | Chưa có code Terraform, chưa có app mẫu (`PO-143`), chưa có tài khoản AWS Sandbox / AWS Organizations. |

> [!WARNING] Lưu ý trước khi mở AWS Sandbox
> Chưa duyệt mức trần ngân sách `B` (USD), vùng AWS, thời gian tồn tại và người chịu trách nhiệm dọn tài nguyên thì **chỉ làm các bước local**.

---

## 3. Bảng theo dõi 12 phiếu (`SEC-01` → `SEC-12`)

| Phiếu | Nội dung | Phụ thuộc | Môi trường | Làm ngay local? | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | Lập bản đồ hạ tầng & khung Terraform | Bắt đầu tại đây | Local → Sandbox | Có (inventory + `terraform validate`) | `NOT RUN` |
| **SEC-02** | Chuẩn hóa 5 nhóm quyền (50 nhân sự) | Sau `SEC-01` | Local & Sandbox | Có (phần ma trận 10 ca) | `NOT RUN` |
| **SEC-03** | Phiên chẩn đoán Prod có thời hạn (60p) | Sau `SEC-02`, `SEC-07` | Sandbox | Không (cần AWS) | `BLOCKED` |
| **SEC-04** | Phân đoạn mạng theo môi trường (ALB/ECS/RDS) | Sau `SEC-01` | Local & Sandbox | Có (phần ma trận 6 ca mạng) | `NOT RUN` |
| **SEC-05** | GitHub Actions triển khai qua OIDC | Sau `SEC-02`, `SEC-07` | Sandbox | Không (cần AWS + GitHub) | `BLOCKED` |
| **SEC-06** | Xoay vòng mật khẩu RDS (2 user luân phiên) | Sau `SEC-04`, `SEC-05` | Sandbox | Không (cần AWS RDS) | `BLOCKED` |
| **SEC-07** | Nhật ký tập trung đa tài khoản (CloudTrail) | Sau `SEC-02` | AWS Organizations | Không (cần 6 tài khoản — R1) | `BLOCKED` |
| **SEC-08** | Điều tra thay đổi ngoài lịch (`CHG-42`) | Local mẫu / Sau `SEC-07` | **Local** | **Có — làm hoàn chỉnh ngay** | `NOT RUN` |
| **SEC-09** | Đồng bộ Terraform drift (`CHG-52`, tag) | Sau `SEC-05` | Local & Sandbox | Một phần | `BLOCKED` |
| **SEC-10** | Tự động sửa thẻ CostCenter có giới hạn | Sau `SEC-07`, `SEC-09` | Sandbox Dev | Không | `BLOCKED` |
| **SEC-11** | Diễn tập khôi phục PostgreSQL (RTO 60p / RPO 15p) | Sau `SEC-04`, `06`, `07` | Sandbox | Không | `BLOCKED` |
| **SEC-12** | Demo & Quyết định bàn giao | Sau `SEC-01..11` | Tổng hợp | Không | `BLOCKED` |

## 4. Trình tự thực hành theo đợt
- **Đợt A:** `SEC-01` → `SEC-02` → `SEC-07` (song song làm `SEC-04` sau `SEC-01`; khi chưa có AWS Organizations thì làm `SEC-08` bằng bộ mẫu local và giữ `SEC-07` ở trạng thái chờ).
- **Đợt B:** Sau `SEC-07` làm `03`, `05`, `08`; sau `04 + 05` làm `06`; sau `05` làm `09`; sau `07 + 09` làm `10`.
- **Đợt C:** Sau `04 + 06 + 07` làm `11`, tổng hợp tất cả rồi chốt bàn giao ở `12`.
