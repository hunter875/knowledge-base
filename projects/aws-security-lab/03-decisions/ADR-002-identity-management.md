# ADR-002 — IAM Identity Center + JIT 60 phút & GitHub Actions OIDC

| Thuộc tính | Giá trị |
| :--- | :--- |
| **Mã quyết định** | `ADR-002` |
| **Trạng thái** | `Proposed (Pending Sandbox Verification)` |
| **Ngày** | `2026-12-12` |
| **Người đề xuất** | Security Lead & Platform Lead |

## 1. Bối cảnh (Context)
Đội ngũ 50 nhân sự cần truy cập linh hoạt vào Dev/Stage và thỉnh thoảng chẩn đoán sự cố trên Prod, trong khi hệ thống CI/CD cần triển khai hạ tầng/ứng dụng tự động mà không tạo rủi ro rò rỉ khóa truy cập dài hạn.

## 2. Quyết định (Decision)
1. **Định danh con người:** Sử dụng AWS IAM Identity Center + MFA cho quyền cơ sở; triển khai dịch vụ duyệt nội bộ cấp quyền chẩn đoán Prod tạm thời (**JIT**) với hạn cứng tuyệt đối `T0 + 60 phút` UTC và cơ chế Break-Glass 2 người.
2. **Định danh máy (CI/CD):** Sử dụng **GitHub Actions OIDC** để trao đổi token ngắn hạn theo từng môi trường, loại bỏ hoàn toàn IAM User Access Keys tĩnh.

## 3. Phương án thay thế & Đánh đổi (Alternatives & Trade-offs)

| Thành phần | Phương án cũ / thay thế | Phương án đã chọn | Lý do & Đánh đổi |
| :--- | :--- | :--- | :--- |
| **Truy cập Prod** | Cấp quyền Read-Only/Admin thường trực cho Senior Backend | **JIT 60 phút** có duyệt độc lập + điều kiện thời gian tuyệt đối | Giảm tối đa bề mặt tấn công; đánh đổi là phải xây & kiểm thử kỹ dịch vụ JIT tùy chỉnh (`SEC-03`) và quy trình Break-Glass |
| **CI/CD Auth** | Lưu `AWS_ACCESS_KEY_ID` / `SECRET` trong GitHub Secrets | **GitHub OIDC Federation** khóa chặt `repo` + `environment` | Loại bỏ rủi ro lộ khóa tĩnh & công xoay vòng thủ công; yêu cầu kiểm soát chặt nhánh bảo vệ và GitHub Environment Reviewers |
| **Xoay mật khẩu DB** | Mật khẩu tĩnh đổi thủ công định kỳ | **Secrets Manager 2 user luân phiên** (`SEC-06`) | Đổi mật khẩu không gián đoạn giao dịch; đánh đổi là ứng dụng phải xử lý làm mới connection pool đúng cách |

## 4. Hệ quả (Consequences)
- Mọi phiên thao tác trên Prod (cả con người lẫn CI/CD) đều có `Session ID` liên kết trực tiếp về phiếu duyệt (`ACC-xx`) hoặc `Commit SHA` trong CloudTrail.
- Cần chạy đầy đủ kiểm thử biên cho JIT (`09:59` thành công, `10:00` từ chối, chặn tự duyệt, chặn replay) trước khi vận hành thực tế.
