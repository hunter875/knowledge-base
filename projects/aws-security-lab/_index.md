---
title: "AWS Security Lab — Mục lục Bộ Tài liệu Kỹ thuật (Enterprise TDD)"
category: "projects/aws-security-lab"
tags: ["aws", "security", "tdd", "architecture", "devsecops", "index"]
updated: "2026-12-12"
summary: "Mục lục bộ tài liệu kỹ thuật chuẩn doanh nghiệp (Enterprise TDD) cho dự án AWS Security Architecture for Multi-Tenant Warehouse SaaS."
---

# AWS Security Lab — Bộ Tài liệu Kỹ thuật (Enterprise TDD)

Bộ tài liệu được tái cấu trúc theo chuẩn **Information Architecture + Pyramid Principle** (bản nguồn đồng bộ tại `D:\remoteEX\AWS-Security-Lab\docs\`).

## Mục lục theo đối tượng đọc

| STT | Tài liệu | Đối tượng đọc chính | Nội dung cốt lõi |
| :--- | :--- | :--- | :--- |
| **00** | [00-project-overview.md](./00-project-overview.md) | CTO, PM, Tất cả | Document Control, Executive Summary, Objectives, Scope & Reading Guide |
| **01** | [01-requirements.md](./01-requirements.md) | PM, Tech Lead | Functional & Non-Functional Requirements, Ma trận RACI, Giả định |
| **02A** | [02-architecture/high-level-design.md](./02-architecture/high-level-design.md) | CTO, Tech Lead | Kiến trúc tổng thể & **6 sơ đồ chuẩn** (Org, Network, IAM JIT, CI/CD OIDC, Logging, IR) |
| **02B** | [02-architecture/low-level-design.md](./02-architecture/low-level-design.md) | Platform, Security | Hợp đồng mạng, Multi-Tenant, Ma trận 50 nhân sự, Đồng hồ JIT, OIDC, RDS Rotation |
| **03A** | [03-decisions/ADR-001-multi-account.md](./03-decisions/ADR-001-multi-account.md) | CTO, Architect | Quyết định & đánh đổi: Mô hình 6 tài khoản AWS Organizations |
| **03B** | [03-decisions/ADR-002-identity-management.md](./03-decisions/ADR-002-identity-management.md) | Architect, Security | Quyết định & đánh đổi: IAM Identity Center + JIT 60 phút & GitHub OIDC |
| **04** | [04-implementation/implementation-plan.md](./04-implementation/implementation-plan.md) | Platform, PM | Lộ trình 3 đợt (A/B/C), đồ thị phụ thuộc, 5 cổng duyệt & 12 phiếu `SEC-01..12` |
| **05** | [05-testing/test-strategy.md](./05-testing/test-strategy.md) | QA, Security | Quy tắc chấm PASS/FAIL/BLOCKED, tiêu chí nghiệm thu 12 phiếu & chuẩn hồ sơ |
| **06** | [06-operations/runbook.md](./06-operations/runbook.md) | SRE, DBA, On-call | Rollback Playbook, quy trình ứng cứu sự cố, DR PostgreSQL (`RTO/RPO`) & Go/No-Go |
| **07** | [07-risk-and-cost/risk-and-cost.md](./07-risk-and-cost/risk-and-cost.md) | CTO, Budget Owner | Sổ rủi ro (`R1`–`R4`), kiểm soát trần ngân sách `B`, Open Questions & References |
| **08** | [08-evidence/SEC-08-report.md](./08-evidence/SEC-08-report.md) | Security, Auditor | Biên bản kiểm chứng `SEC-08` (PASS trên 3.000 dòng log mẫu) |
