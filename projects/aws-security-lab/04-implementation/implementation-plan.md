# 04 — Implementation Plan & Dependency Roadmap

> Tham chiếu kiến trúc: [high-level-design.md](../02-architecture/high-level-design.md) | Chiến lược kiểm thử: [test-strategy.md](../05-testing/test-strategy.md)

## 1. Execution Sequence (Trình tự thực thi theo 3 đợt)

Chỉ thay đổi **một nhóm tài nguyên mỗi lần diễn tập** để dễ truy nguyên và hoàn nguyên.

```mermaid
flowchart LR
    subgraph WAVE_A["Đợt A: Nền tảng & Kiểm toán"]
        S01["SEC-01\nBản đồ hạ tầng"]
        S02["SEC-02\n5 nhóm quyền"]
        S04["SEC-04\nPhân đoạn mạng"]
        S07["SEC-07\nLog tập trung 6 acc"]
    end

    subgraph WAVE_B["Đợt B: Kiểm soát truy cập, CI/CD & Drift"]
        S03["SEC-03\nJIT Prod 60p"]
        S05["SEC-05\nGitHub OIDC"]
        S08["SEC-08\nĐiều tra log (Local OK)"]
        S06["SEC-06\nXoay vòng RDS"]
        S09["SEC-09\nTerraform Drift"]
        S10["SEC-10\nAuto-remediation Dev"]
    end

    subgraph WAVE_C["Đợt C: Khôi phục & Bàn giao"]
        S11["SEC-11\nDiễn tập DR RDS"]
        S12["SEC-12\nDemo & Bàn giao"]
    end

    S01 --> S02 --> S07
    S01 --> S04
    S07 --> S03
    S07 --> S05
    S07 --> S08
    S04 --> S06
    S05 --> S06
    S05 --> S09
    S07 --> S10
    S09 --> S10
    S04 --> S11
    S06 --> S11
    S07 --> S11
    S03 --> S12
    S08 --> S12
    S10 --> S12
    S11 --> S12
```
*Figure 7 — Đồ thị phụ thuộc triển khai 12 phiếu (`SEC-01` → `SEC-12`).*

> **Lưu ý khi chưa có AWS Organizations:** Thực hiện `SEC-08` trước bằng bộ log mẫu local (`3.000` dòng) và giữ `SEC-07` ở trạng thái `BLOCKED` cho đến khi có mô hình đa tài khoản.

---

## 2. Master Ticket Catalog (`SEC-01` → `SEC-12`)

| Mã phiếu | Nội dung | Phụ trách | Phụ thuộc | Môi trường | Cổng duyệt |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | Lập bản đồ hạ tầng & khung Terraform `infra/` | Platform | Bắt đầu tại đây | Local → Sandbox | Gate 01 |
| **SEC-02** | Chuẩn hóa 5 nhóm quyền (50 nhân sự, 10 ca thử) | Security | `SEC-01` | Local & Sandbox | Gate 01 |
| **SEC-03** | Phiên chẩn đoán Prod có thời hạn (`ACC-17`, 60p) | Security | `SEC-02`, `SEC-07` | Sandbox | Gate 02 |
| **SEC-04** | Phân đoạn mạng 3 tầng (6 ca kiểm tra luồng) | Platform | `SEC-01` | Local & Sandbox | Gate 02 |
| **SEC-05** | GitHub Actions triển khai qua OIDC | Platform | `SEC-02`, `SEC-07` | Sandbox | Gate 03 |
| **SEC-06** | Xoay vòng thông tin kết nối RDS (2 user luân phiên) | DBA & App | `SEC-04`, `SEC-05` | Sandbox | Gate 03 |
| **SEC-07** | Nhật ký tập trung đa tài khoản (CloudTrail Org Trail) | Security | `SEC-02` | AWS Organizations | Gate 04 |
| **SEC-08** | Điều tra thay đổi ngoài lịch (`CHG-42`, 3.000 dòng) | Security On-call | `SEC-07` hoặc Local | Local | Gate 04 |
| **SEC-09** | Đồng bộ Terraform drift (`CHG-52`, thẻ `CostCenter`) | Platform | `SEC-05` | Local & Sandbox | Gate 05 |
| **SEC-10** | Tự động sửa thẻ `CostCenter` có giới hạn (Dev opt-in) | Platform | `SEC-07`, `SEC-09` | Sandbox Dev | Gate 05 |
| **SEC-11** | Diễn tập khôi phục PostgreSQL (`RTO <= 60p`, `RPO <= 15p`) | DBA | `SEC-04`, `06`, `07` | Sandbox | Handover |
| **SEC-12** | Tổng hợp bằng chứng, Demo 3 kịch bản & Quyết định bàn giao | Security Lead | `SEC-01` → `SEC-11` | Tổng hợp | Final Sign-off |

---

## 3. Approval Gates (5 Cổng duyệt bắt buộc)

| Cổng | Vị trí | Điều kiện thông qua |
| :--- | :--- | :--- |
| **Gate 01** | Sau `SEC-01`, `SEC-02` | Security Lead đối chiếu ma trận quyền với nhu cầu thực tế. Thiếu dữ liệu kiểm thử phải ghi rõ `chưa kiểm chứng`, kể cả khi đã `terraform validate`. |
| **Gate 02** | Trước/sau `SEC-03`, `SEC-04` | Hai nhánh chạy độc lập được, nhưng **bắt buộc hoàn thành `SEC-07` trước khi cấp quyền JIT thật**. |
| **Gate 03** | Sau `SEC-05`, `SEC-06` | Phải đo lại việc **mở kết nối DB mới sau rollback** (connection pool cũ có thể che khuất lỗi xác thực). |
| **Gate 04** | Sau `SEC-07`, `SEC-08` | Cấm suy diễn mất dữ liệu từ một sự kiện quản trị đơn lẻ; kết luận về đơn `PO-143` bắt buộc có log ứng dụng và đối soát DB. |
| **Gate 05** | Sau `SEC-09`, `SEC-10` | **Cấm mở rộng auto-remediation** sang IAM, KMS key, route table hoặc xóa dữ liệu nếu chưa có đánh giá tác động và đợt thí điểm riêng. |

---

## 4. Initial Resource Inventory Seed (`SEC-01`)

Danh mục tài nguyên logic tối thiểu cần mở rộng cho cả `Dev`, `Stage`, `Prod` (bổ sung Terraform address, Account ID, Region, State location; ghi `"chưa có"` cho thành phần chưa triển khai):

| Môi trường | Tên logic | Chủ sở hữu | Vai trò | Nhóm module |
| :--- | :--- | :--- | :--- | :--- |
| `dev` | `wh-alb` | Platform | Tiếp nhận HTTPS `443` | `network` |
| `dev` | `wh-api` | Backend | Xử lý đơn nhập `PO-143` | `app` |
| `dev` | `wh-db` | DBA | Cơ sở dữ liệu PostgreSQL | `data` |
| `dev` | `wh-export` | Backend | Lưu tệp xuất S3 theo tenant | `data` |
| `archive` | `wh-trail` | Security | Lưu CloudTrail Audit Log gốc | `audit` |
