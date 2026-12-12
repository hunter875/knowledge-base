# 05 — Testing, Validation & Acceptance Criteria

> Tham chiếu lộ trình: [implementation-plan.md](../04-implementation/implementation-plan.md) | Bằng chứng đã chạy: [08-evidence/SEC-08-report.md](../08-evidence/SEC-08-report.md)

## 1. Status Classification Rules (Quy tắc chấm trạng thái)

| Trạng thái | Điều kiện áp dụng |
| :--- | :--- |
| **PASS** | Kết quả thực tế khớp 100% kỳ vọng, có đầy đủ bằng chứng đã ẩn thông tin nhạy cảm và kết quả rollback. |
| **FAIL** | Có bất kỳ sai lệch nào giữa thực tế và kỳ vọng, hoặc chưa chứng minh được rollback. |
| **BLOCKED** | Thiếu điều kiện tiền đề để chạy (ví dụ: chưa có tài khoản AWS Organizations cho `SEC-07`). |
| **NOT RUN** | Chưa bắt đầu thực thi. |

> **Nguyên tắc bằng chứng:** Kết quả chạy cục bộ (`Local`) chỉ có giá trị trên dữ liệu mô phỏng, **không thay thế** kết quả đo trên môi trường AWS đích.

---

## 2. Acceptance Matrix by Ticket (`SEC-01` → `SEC-12`)

| Phiếu | Kịch bản kiểm thử cốt lõi | Điều kiện Đạt (PASS) |
| :--- | :--- | :--- |
| **SEC-01** | Truy vết đơn `PO-143` qua từng lớp; chạy `terraform validate` & `plan` | Mỗi tài nguyên có đúng 1 chủ sở hữu và 1 nguồn quản lý; không có thay thế ngoài dự kiến. |
| **SEC-02** | 5 nhóm thử nghiệm × (1 ca được phép + 1 ca bị từ chối) | `10/10` ca khớp kỳ vọng; luồng nhập kho `PO-143` không bị ảnh hưởng. |
| **SEC-03** | Duyệt `ACC-17` lúc `09:00`, mở `09:12` (còn `48p`); thử `09:59` vs `10:00`, tự duyệt, phát lại, lỗi dịch vụ | Chỉ truy vấn hợp lệ trước `10:00 UTC` thành công; mọi ca quá hạn/tự duyệt/replay bị từ chối và truy được log. |
| **SEC-04** | 3 luồng hợp lệ (`ALB→ECS`, `ECS→RDS`, task mới khởi động) + 3 luồng cấm (`Dev→Prod`, `Internet→DB`, `ALB→DB`) | `6/6` ca khớp kỳ vọng; health check ổn định. |
| **SEC-05** | So sánh job hợp lệ vs job sai môi trường vs PR chưa duyệt | Chỉ job hợp lệ triển khai đúng digest và ánh xạ được `Session ID` về `Commit SHA`; không lộ giá trị secret. |
| **SEC-06** | Gửi `300` giao dịch trong `5 phút` bao quanh lúc xoay mật khẩu + ca rotation dừng giữa chừng | `0` lỗi xác thực, đủ `300` mã giao dịch duy nhất, kết nối mới dùng secret version hiện hành. |
| **SEC-07** | Đối chiếu sự kiện quản trị từ 6 tài khoản + sự kiện dữ liệu S3 export + mô phỏng chính sách xóa log | Có đủ bằng chứng `6/6` tài khoản, xác thực toàn vẹn tệp thành công, nhóm app bị `Deny` xóa (không xóa thật). |
| **SEC-08** | Kiểm tra SHA-256, khử trùng 3.000 dòng log mẫu, dựng timeline & đối chiếu lịch `CHG-42` | Khớp `2.997` sự kiện duy nhất (`3` dòng lặp), phân biệt đúng `OK` vs `Denied`, chỉ rõ bằng chứng còn thiếu. |
| **SEC-09** | `terraform plan -refresh-only` với drift `ECS 2→4` (`CHG-52`) và tag `WH→OPS` (không duyệt) | Mã nguồn giữ `4` tác vụ đã duyệt, thẻ trở lại `WH`, plan cuối không còn drift ngoài dự kiến. |
| **SEC-10** | Gửi trùng sự kiện 2 lần trên Dev opt-in + 1 tài nguyên Prod + 1 ca chủ sở hữu vừa sửa tay | Chỉ `1` lần ghi hợp lệ trên Dev; Prod nguyên vẹn; giá trị sửa tay được giữ lại; dừng ngay ở lỗi ghi đầu tiên. |
| **SEC-11** | Tạo giao dịch đánh dấu mỗi phút, ngừng ghi, khôi phục RDS sang instance cô lập & đối soát `PO-143` | `RTO <= 60 phút`, `RPO <= 15 phút`, tồn kho & đơn `PO-143` khớp 100%, không xóa nguồn gốc. |
| **SEC-12** | Demo trực tiếp 3 tình huống (phiên quá hạn, thay đổi ngoài lịch, đơn sau khôi phục) do người độc lập thực hiện | Toàn bộ phạm vi bàn giao có bằng chứng PASS; nếu còn lỗ hổng nghiêm trọng phải **HOÃN** bàn giao. |

---

## 3. Evidence Packaging Standard (Chuẩn lưu hồ sơ bằng chứng)

Mỗi lần chạy lưu theo quy ước:
`evidence/SEC-xx/<YYYY-MM-DD-UTC>/<run-id>/`

Bắt buộc ghi đủ các trường:
1. Phiên bản mã nguồn / tài liệu, người thực hiện, người duyệt, môi trường, mốc thời gian UTC.
2. Tiền điều kiện, giả định và nguồn dữ liệu.
3. Bảng kết quả từng ca (`Kỳ vọng` vs `Thực tế` vs `Trạng thái`).
4. Bằng chứng đã ẩn thông tin nhạy cảm và **kết quả kiểm tra sau hoàn nguyên (Rollback)**.
5. Quyết định cuối cùng, danh sách ngoại lệ (nếu có), người nhận rủi ro và ngày hết hạn.
