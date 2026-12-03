# PROJECT: Japanese Adaptive Guided Learning System for Obsidian

Thư mục tài liệu đặc tả đầy đủ (giữ nguyên 100% chi tiết từ Mục 1 → Mục 51, chia theo từng PART để triển khai và nghiệm thu dần từng phase).

## Mục lục Tài liệu Đặc tả

| File | Phạm vi | Nội dung chính |
| :--- | :--- | :--- |
| [01-PART-A-B-PRODUCT-AND-UX.md](./01-PART-A-B-PRODUCT-AND-UX.md) | **Mục 1 – 6** | Project Context, Product Vision, User Profile, Learning Dashboard, Learning Path, Guided Learning Session Player |
| [02-PART-C-LEARNING-ACTIVITIES.md](./02-PART-C-LEARNING-ACTIVITIES.md) | **Mục 7 – 20** | Activity Architecture & chi tiết toàn bộ 14 Player chuyên biệt (Vocabulary, Kanji, Kana, Grammar 5 Stage, Listening, Reading, Speaking, Roleplay, Writing, Quiz, Mock Exam, PDF Study, Break) |
| [03-PART-D-PROGRESS-AND-ADAPTIVE.md](./03-PART-D-PROGRESS-AND-ADAPTIVE.md) | **Mục 21 – 25** | Progress Management, Adaptive Learning Engine (Scenario A–E), Review Scheduling, Error Management, Learning Analytics |
| [04-PART-E-TECHNICAL-ARCHITECTURE.md](./04-PART-E-TECHNICAL-ARCHITECTURE.md) | **Mục 26 – 35** | Reuse-First Engineering, Architecture Responsibilities, Obsidian Integration, Curriculum Parsing, Media Handling, Data Model, Persistence & Recovery, Offline, Performance, Visual Design |
| [05-PART-F-IMPLEMENTATION-ROADMAP.md](./05-PART-F-IMPLEMENTATION-ROADMAP.md) | **Mục 36 – 41** | Phase 0 (Discovery) → Phase 5 (Curriculum Rollout) + Thứ tự ưu tiên 9 giai đoạn |
| [06-PART-G-QUALITY-ASSURANCE.md](./06-PART-G-QUALITY-ASSURANCE.md) | **Mục 42 – 46** | Unit Testing, Integration Testing, 25 E2E Test Cases (`TC01–TC25`), Mutation & Negative Testing, Test Evidence Contract |
| [07-PART-H-DELIVERY-AND-ACCEPTANCE.md](./07-PART-H-DELIVERY-AND-ACCEPTANCE.md) | **Mục 47 – 51** | Deliverables, 14 Acceptance Criteria, Execution Constraints, Final Report & Execution Instruction |

---

## Kiến trúc Mong muốn Sau khi Triển khai

```text
Obsidian Desktop / Mobile (Nền tảng có sẵn)
└── Japanese Learning Plugin
    ├── UI: Dashboard · Learning Path · Session Player · Assessment
    ├── Session Controller (Điều phối toàn bộ hoạt động học)
    │   └── Parser · Assessment · Scheduler · Media · Progress · Analytics
    ├── Giáo trình hiện có: Markdown, CSV, MP3, SVG, PDF
    └── Tiến độ cá nhân: Session, Attempt, Review, History

Không cần backend · Không cần database server · Offline
```

## Thứ tự Ưu tiên Triển khai (Khóa cứng 4 Giai đoạn P0 Trước!)

| Giai đoạn | Chức năng | Ưu tiên |
| :---: | :--- | :---: |
| **1** | Hiển thị từng bước, Tiếp theo, Quay lại | **P0** |
| **2** | Lưu tiến độ và khôi phục phiên học | **P0** |
| **3** | Audio, ảnh, PDF | **P0** |
| **4** | Flashcard, Kanji, ngữ pháp tương tác | **P0** |
| **5** | Quiz, làm đề, chấm điểm | **P1** |
| **6** | Tự giao bài và ôn tập | **P1** |
| **7** | Adaptive Learning | **P1** |
| **8** | Dashboard thống kê | **P2** |
| **9** | Streak, heatmap, gamification | **P2** |

> **Nguyên tắc bắt buộc:** Phải hoàn thành **4 giai đoạn đầu (P0)** trước khi làm những thứ khác. Cái có giá trị nhất là **Session Player**, còn tất cả những thứ khác chỉ là chức năng hỗ trợ nó. Đặc tả này là yêu cầu triển khai, chưa phải kiến trúc đã được kiểm chứng trên Obsidian Desktop và Android.
