# 02A — High-Level Architecture Design

> Tham chiếu: [00-project-overview.md](../00-project-overview.md) | Chi tiết kỹ thuật: [low-level-design.md](./low-level-design.md) | Quyết định kiến trúc: [ADR-001](../03-decisions/ADR-001-multi-account.md), [ADR-002](../03-decisions/ADR-002-identity-management.md)

Tài liệu này trình bày kiến trúc tổng thể của hệ thống qua **6 góc nhìn cốt lõi**: tổ chức tài khoản, phân đoạn mạng, cơ chế định danh & cấp quyền tạm (JIT), chuỗi phát hành CI/CD (OIDC), kiến trúc nhật ký tập trung và quy trình ứng cứu sự cố.

---

## 1. AWS Organization Architecture

Mô hình đích sử dụng **6 tài khoản độc lập** dưới AWS Organizations để tách biệt ranh giới quản trị, kiểm toán và môi trường chạy tải. Quan hệ cây OU chỉ dùng để áp dụng chính sách (SCP), không tự động mở kết nối mạng hay quyền truy cập giữa các tài khoản.

```mermaid
flowchart TD
    ORG["AWS Organizations Root"]
    MGMT["Management Account\n(Billing, Org & SCP Governance)"]

    subgraph OU_SEC["OU: Security"]
        AUDIT["Security Audit Account\n(Read-Only Investigation & Alerting)"]
        LOG["Log Archive Account\n(Immutable S3 Logs & CloudTrail)"]
    end

    subgraph OU_WORK["OU: Workloads"]
        DEV["Dev Account\n(VPC, KMS, State riêng)"]
        STAGE["Stage Account\n(VPC, KMS, State riêng)"]
        PROD["Prod Account\n(VPC, KMS, State riêng)"]
    end

    ORG --> MGMT
    ORG --> OU_SEC
    ORG --> OU_WORK
```
*Figure 1 — Cấu trúc phân tách 6 tài khoản AWS Organizations (theo chuẩn AWS SRA).*

---

## 2. Network Architecture (3-Tier Isolation)

Mỗi môi trường (`Dev`, `Stage`, `Prod`) triển khai trên 1 AWS Region với tối thiểu **2 Availability Zones**. Lớp ứng dụng (ECS Fargate) và lớp dữ liệu (RDS PostgreSQL) nằm hoàn toàn trong subnet riêng, không có Public IP và không có tuyến trực tiếp ra Internet.

```mermaid
flowchart LR
    USER["Client / Browser"]

    subgraph VPC["Environment VPC (2 AZs)"]
        subgraph PUB["Public Subnets (IGW Route)"]
            ALB["Application Load Balancer\n(HTTPS 443)"]
        end

        subgraph PRIV_APP["Private App Subnets (No Public IP)"]
            ECS["ECS Fargate Tasks\n(Warehouse API - HTTPS 8443)"]
        end

        subgraph PRIV_DATA["Private Data Subnets (No Default Internet Route)"]
            RDS[("RDS PostgreSQL Multi-AZ\n(TLS 5432)")]
        end

        subgraph VPCE["VPC Endpoints"]
            GW_S3["Gateway Endpoint\n(S3 Tenant Exports & ECR Layers)"]
            IF_EP["Interface Endpoints (443)\n(ECR API/DKR, Logs, Secrets Manager)"]
        end
    end

    USER -- "HTTPS 443" --> ALB
    ALB -- "HTTPS 8443 (SG-restricted)" --> ECS
    ECS -- "TLS 5432 (SG-restricted)" --> RDS
    ECS -- "Private DNS" --> GW_S3
    ECS -- "HTTPS 443" --> IF_EP
```
*Figure 2 — Kiến trúc mạng 3 tầng và đường đi giao dịch đơn nhập kho (`PO-143`).*

---

## 3. IAM & JIT Trust Relationship

Nhân sự dùng IAM Identity Center + MFA cho quyền cơ sở. Mọi truy cập chẩn đoán trên Production đều phải đi qua luồng phê duyệt độc lập, gắn điều kiện thời gian tuyệt đối `T0 + 60 phút` UTC và cấm gia hạn tự động.

```mermaid
sequenceDiagram
    autonumber
    participant Eng as Backend Engineer (MFA)
    participant JIT as Internal JIT Approval Service
    participant EM as Engineering Manager (Approver)
    participant AWS as AWS IAM / STS (Prod)
    participant Audit as CloudTrail & Audit Account

    Eng->>JIT: Gửi yêu cầu chẩn đoán (ACC-17: lý do, phạm vi)
    JIT->>EM: Chuyển duyệt độc lập (chặn tự duyệt)
    EM-->>JIT: Phê duyệt lúc T0 (09:00 UTC) -> Hạn cứng T0 + 60p (10:00 UTC)
    Eng->>JIT: Kích hoạt phiên lúc 09:12 UTC
    JIT->>AWS: Cấp phiên giới hạn (thời lượng <= 48p, aws:CurrentTime < 10:00Z)
    AWS-->>Eng: Temporary Credentials (Single Session)
    Eng->>AWS: Truy vấn log đã lọc lúc 09:59 UTC
    AWS-->>Eng: 200 OK
    Eng->>AWS: Truy vấn lại lúc 10:00 UTC (Quá hạn)
    AWS-->>Eng: 403 AccessDenied
    AWS->>Audit: Ghi nhật ký quyết định & phiên để đối soát
```
*Figure 3 — Trình tự cấp quyền Production có thời hạn (JIT 60 phút) và kiểm chứng hết hạn tuyệt đối.*

---

## 4. CI/CD Deployment Sequence (GitHub Actions OIDC)

Quyền lập kế hoạch (`plan`) tách biệt khỏi quyền triển khai (`apply`). Không lưu trữ khóa tĩnh (`AWS_ACCESS_KEY_ID`); GitHub Actions trao đổi JWT qua OIDC để giả định đúng vai trò của từng môi trường đích.

```mermaid
sequenceDiagram
    autonumber
    participant Dev as Platform / App Engineer
    participant GH as GitHub PR & Environment Gate
    participant STS as AWS STS (OIDC Federation)
    participant Target as Target AWS Account (Stage / Prod)
    participant CT as CloudTrail (Log Archive)

    Dev->>GH: Mở Pull Request (khóa version & image digest)
    GH->>STS: Request OIDC Token (Plan Role - Read Only)
    STS-->>GH: Short-lived Plan Credentials
    GH->>Target: Chạy terraform plan
    Note over GH: Reviewer độc lập duyệt Plan & Environment Gate
    GH->>STS: Request OIDC Token (Deploy Role - repo + env subject)
    STS-->>GH: Short-lived Deploy Credentials (Session ID)
    GH->>Target: Tuần tự triển khai bản đã duyệt (digest cố định)
    Target->>CT: Ghi nhận hành động triển khai (Session ID + UTC)
    Note over GH,CT: Ánh xạ Commit <-> Run ID <-> Session ID để đối soát
```
*Figure 4 — Luồng triển khai CI/CD không khóa tĩnh qua GitHub Actions OIDC.*

---

## 5. Centralized Logging Architecture

Tách biệt luồng nhật ký kiểm toán hạ tầng (CloudTrail) và nhật ký nghiệp vụ ứng dụng (CloudWatch). Nhóm vận hành ứng dụng không có quyền sửa hoặc xóa tệp gốc trong tài khoản Log Archive.

```mermaid
flowchart LR
    subgraph SOURCES["6 AWS Accounts (Mgmt, Audit, Log, Dev, Stage, Prod)"]
        CT_MGMT["CloudTrail Org Trail\n(Management Events + S3 Export Data Events)"]
        CW_APP["CloudWatch Logs\n(Filtered App Logs - No Order PII)"]
        EB["EventBridge Rules\n(High-Risk Admin Events)"]
    end

    subgraph LOG_ACC["Log Archive Account"]
        S3_RAW[("S3 Log Archive Bucket\n(KMS Encrypted + Integrity Validation\nRetention: 90d, Deny App Delete)")]
    end

    subgraph AUDIT_ACC["Security Audit Account"]
        SEC_READ["Security Audit Role\n(Read-Only Investigation)"]
        ONCALL["On-Call Alerting & Incident Dossier"]
    end

    CT_MGMT -- "Immutable Delivery" --> S3_RAW
    S3_RAW -- "Cross-Account Read" --> SEC_READ
    EB -- "Near Real-Time Alert" --> ONCALL
    CW_APP -. "App Troubleshooting (Tách biệt CloudTrail)" .-> ONCALL
```
*Figure 5 — Kiến trúc thu thập, bảo toàn và cảnh báo nhật ký tập trung đa tài khoản.*

---

## 6. Incident Response Workflow

Mọi sự kiện ngoài lịch đều được xử lý theo nguyên tắc **bảo toàn bằng chứng gốc trước, không suy diễn xâm nhập hoặc mất dữ liệu khi chưa đối chiếu đủ nguồn**.

```mermaid
flowchart TD
    DET["Phát hiện cảnh báo / thay đổi ngoài lịch"] --> OPEN["Mở hồ sơ sự cố & giữ bản gốc (SHA-256)"]
    OPEN --> NOTIFY["Ghi mốc UTC & báo Chỉ huy sự cố (<= 15 phút)"]
    NOTIFY --> CHECK{"Có dấu hiệu ảnh hưởng\nkhách hàng / Prod?"}
    CHECK -- "Có" --> FREEZE["Tạm dừng thay đổi liên quan theo thẩm quyền"]
    CHECK -- "Chưa rõ / Không" --> CORR["Đối chiếu lịch CHG, phiếu khẩn cấp, phiên & log ứng dụng"]
    FREEZE --> CORR
    CORR --> IMPACT{"Xác nhận sai lệch\ndữ liệu / tồn kho?"}
    IMPACT -- "Có" --> DR["Kích hoạt Rollback hoặc DR PostgreSQL (SEC-11)"]
    IMPACT -- "Không" --> VERIFY["Xác nhận dịch vụ & luồng log tiếp tục bình thường"]
    DR --> RECON["DBA & App Owner đối soát đơn hàng (PO-143)"]
    RECON --> VERIFY
    VERIFY --> CLOSE["Đóng sự cố & giao hành động phòng ngừa có hạn chót"]
```
*Figure 6 — Quy trình ứng cứu sự cố và điều kiện đóng hồ sơ.*
