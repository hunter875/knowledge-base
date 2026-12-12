---
title: "Bảo mật AWS cho SaaS quản lý kho (Design.md)"
category: "projects/aws-security-lab"
tags: ["aws", "security", "architecture", "terraform", "iam", "rds", "cloudtrail"]
updated: "2026-12-12"
summary: "Tài liệu thiết kế đầy đủ cho AWS Security Lab (Bản 1.0): cấu trúc 6 tài khoản AWS Organizations, luồng đơn hàng PO-143, quyền sản xuất có thời hạn, CI/CD OIDC và 12 phiếu triển khai SEC-01 đến SEC-12."
---

> [!NOTE] Liên quan
> - [Tổng quan & Đánh giá Tình hình](./tong-quan-va-danh-gia.md)
> - [SEC-08 — Điều tra thay đổi ngoài lịch](./sec-08-dieu-tra-thay-doi-ngoai-lich.md)
# Bảo mật AWS cho SaaS quản lý kho

Một đơn vị vận hành nhiều kho cần giữ luồng nhập hàng hoạt động trong lúc thay đổi quyền, triển khai phần mềm và khôi phục dữ liệu. Đội dự án phải chứng minh từng thay đổi bằng kết quả kiểm thử có thể lặp lại.

## Phạm vi và trạng thái

Bản 1.0  •  12/12/2026  •  Chờ thẩm định  •  Dữ liệu giả lập

Security Lead sở hữu thiết kế. Platform Lead duyệt khả năng vận hành. Product Owner duyệt mức gián đoạn và mất dữ liệu chấp nhận được. Mọi chỉ tiêu dưới đây là đề xuất cho lab. Chưa có kết quả đo trên AWS.

## Bản đồ tài liệu

02   /   Cấu trúc tổ chức, ranh giới quản trị và trách nhiệm

03   /   Luồng đơn hàng, mạng và dữ liệu khách hàng

04   /   Quyền sản xuất, phê duyệt và truy cập khẩn cấp

05   /   Phát hành phiên bản, nhật ký và xử lý sự cố

06–11   /   Mười hai phiếu triển khai SEC-01 đến SEC-12

12   /   Kịch bản nghiệm thu, hồ sơ bằng chứng và bàn giao

13   /   Rủi ro, chi phí và nguồn kỹ thuật

## Cách bắt đầu

Chạy bàn giấy với hai khách hàng giả A và B cùng một đơn nhập PO-143. Theo dõi đơn từ API tới cơ sở dữ liệu, đối chiếu vai trò được phép xem và xác định cách phục hồi nếu lần phát hành sau làm sai tồn kho.

> Chỉ mở sandbox sau khi duyệt tài khoản đích, ngân sách và người chịu trách nhiệm dọn tài nguyên. Dự án không xử lý dữ liệu khách hàng thật, không di chuyển production và chưa bao gồm phục hồi đa vùng.

# Ranh giới giữa các tài khoản

Mô hình đích dùng sáu tài khoản. AWS Organizations quản lý cấu trúc bên dưới. OU là nhóm tài khoản áp dụng chính sách chung. Các nhánh thể hiện quan hệ tổ chức, không cấp đường mạng hay quyền truy cập. [1]


```mermaid
flowchart TD
  N0["AWS Organizations"]
  N0 --> N1
  N1["Quản trị • Management"]
  N0 --> N2
  N2["OU Security • Audit + Log Archive"]
  N0 --> N3
  N3["OU Workloads • Dev, Stage, Prod"]
```

## Phân tách nhiệm vụ

Management quản lý tổ chức và thanh toán. Security Audit tổng hợp cảnh báo, điều tra bằng quyền đọc. Log Archive giữ bản gốc. Nhóm vận hành ứng dụng không có quyền xóa bản ghi ở đây.

Mỗi môi trường có VPC, vai trò triển khai, khóa mã hóa và Terraform state riêng. Sandbox một tài khoản dùng dữ liệu mẫu và quy ước tên riêng. Chỉ xác nhận phân tách tài khoản sau khi đo trên mô hình đích.

## Ma trận trách nhiệm

Thiết kế quyền và ngoại lệ  /  Security Engineer soạn, Security Lead duyệt, trưởng nhóm ứng dụng xác nhận nhu cầu.

Hạ tầng và phát hành  /  Platform thực hiện, Platform Lead duyệt, Security kiểm tra thay đổi về quyền. Người viết không tự duyệt.

Sự cố  /  Trực vận hành điều phối, Security giữ bằng chứng, chủ ứng dụng xác nhận dịch vụ hoạt động trở lại.

Khôi phục  /  DBA thực hiện, Product Owner duyệt chuyển lưu lượng sau khi đối soát số lượng và giá trị hàng.

> Mốc duyệt đầu tiên cần danh mục tài khoản, chủ sở hữu, email trực nội bộ, hạn mức chi phí và xác nhận độc lập rằng tài khoản lab không chứa dữ liệu thật.

# Đường đi của một đơn nhập

Mỗi môi trường triển khai tại một vùng AWS. Phân bổ lớp tiếp nhận, ứng dụng và dữ liệu trên hai vùng sẵn sàng (AZ). Sơ đồ thể hiện đường đi logic của giao dịch, không thể hiện số bản sao.


```mermaid
flowchart LR
  N0["Trình duyệt"]
  N0 --> N1
  N1["ALB công khai"]
  N1 --> N2
  N2["ECS riêng"]
  N2 --> N3
  N3["RDS riêng"]
```

## Hợp đồng kết nối

01   /   Trình duyệt gửi HTTPS 443 đến Application Load Balancer (ALB). Chỉ các subnet công khai của ALB có tuyến trực tiếp tới Internet Gateway.

02   /   ALB chuyển HTTPS 8443 đến tác vụ ECS Fargate trong subnet riêng. Security group của ứng dụng chỉ nhận cổng này từ nhóm ALB. Không gán địa chỉ IP công khai cho tác vụ.

03   /   PostgreSQL nhận TLS 5432 từ nhóm ứng dụng. Tác vụ khôi phục dùng nhóm riêng có hạn dùng. Subnet dữ liệu không có tuyến mặc định ra Internet. Production dự kiến dùng RDS Multi-AZ.

04   /   ECS truy cập S3 qua gateway endpoint. Dùng interface endpoint cho ECR API, ECR DKR, Logs và Secrets Manager qua 443. Kiểm tra DNS riêng và quyền tải lớp ảnh từ S3 trước khi loại bỏ đường ra khác.

## Dữ liệu và giới hạn tin cậy

API xác thực người dùng, lấy tenant từ danh tính đã xác minh và giới hạn truy vấn theo tenant. Tệp xuất nằm trong S3 theo từng tenant. Lớp ứng dụng chịu trách nhiệm kiểm soát tenant khi dùng chung một vai trò AWS.

Mã hóa RDS, S3 và nhật ký bằng khóa theo miền dữ liệu. Tách người quản trị khóa khỏi người đọc. Chỉ ghi mã yêu cầu, mã tenant giả, hành động và kết quả vào log ứng dụng.

> Đơn PO-143 của A phải tạo đúng một lần khi gửi lại cùng mã yêu cầu. B không được xem đơn. Kiểm tra cả API và tệp xuất để chứng minh hai luồng thực thi cùng quy tắc.

# Quyền sản xuất có thời hạn

IAM Identity Center quản lý quyền cơ sở qua nhóm và MFA. Một dịch vụ nội bộ tiếp nhận yêu cầu và cấp quyền tạm theo quyết định đã lưu. Đây là thiết kế tùy chỉnh cần kiểm chứng trong sandbox. [2]


```mermaid
flowchart LR
  N0["Yêu cầu"]
  N0 --> N1
  N1["Duyệt độc lập"]
  N1 --> N2
  N2["Phiên giới hạn"]
  N2 --> N3
  N3["Đối soát log"]
```

## Ma trận quyền cơ sở cho 50 nhân sự

Backend  ·  30 người  /  Ghi tài nguyên ứng dụng ở Dev, đọc log đã lọc ở Stage. Có thể xin quyền chẩn đoán Prod theo dịch vụ.

Frontend  ·  10 người  /  Phát hành bản xem trước ở Dev. Chỉ đọc số liệu giao diện đã tổng hợp ở Prod.

DevOps  ·  5 người  /  Vận hành pipeline và rollback theo bản phát hành đã duyệt. Thay đổi quyền nằm ngoài vai trò triển khai.

Security  ·  3 người  /  Đọc bằng chứng trong Audit. Thay đổi chính sách phải qua người duyệt độc lập.

Engineering Manager  ·  2 người  /  Duyệt lý do và phạm vi theo nhóm phụ trách. Quyền phê duyệt không kèm quyền đọc dữ liệu kho.

## Đồng hồ cấp quyền

Dịch vụ ghi T0 khi duyệt và hạn cuối T0 + 60 phút theo UTC. Chỉ cấp một phiên cho danh tính đã duyệt. Thời lượng không vượt phần còn lại. Nếu không đáp ứng được thời lượng tối thiểu thì từ chối. Cấm gia hạn tự động.

Áp dụng điều kiện thời gian tuyệt đối cho quyền tạm. Kiểm tra cả phiên đã mở và yêu cầu mới sau hạn. Việc gỡ phân công đơn thuần chưa đủ bằng chứng rằng phiên đang mở đã hết hiệu lực.

> Nếu hệ thống duyệt lỗi, dừng cấp thông thường. Hai người trực xác nhận kênh khẩn cấp độc lập, dùng MFA riêng, ghi mã sự cố, giới hạn cùng thời hạn, báo Security và hậu kiểm trong 24 giờ.

# Từ bản phát hành đến bằng chứng

Hai luồng liên kết bằng mã thay đổi, mã phiên, tài khoản và thời gian UTC. Lưu ánh xạ commit với phiên triển khai trong nhật ký pipeline để đối chiếu với CloudTrail. [3, 4]


```mermaid
flowchart LR
  N0["Pull request"]
  N0 --> N1
  N1["Plan đã duyệt"]
  N1 --> N2
  N2["OIDC + role"]
  N2 --> N3
  N3["AWS đích"]
```

## Phát hành

Tách quyền lập kế hoạch khỏi quyền triển khai. Khóa phiên bản công cụ, mã nguồn và digest ảnh. Nếu commit, state hoặc kế hoạch thay đổi sau khi duyệt, lập kế hoạch và duyệt lại. Tuần tự hóa triển khai theo môi trường.


```mermaid
flowchart LR
  N0["CloudTrail"]
  N0 --> N1
  N1["S3 lưu gốc"]
  N1 --> N2
  N2["Audit đọc"]
  N2 --> N3
  N3["Hồ sơ sự cố"]
```

## Thu thập và phản ứng

Dùng trail cấp tổ chức đa vùng cho sự kiện quản trị. Chọn thêm sự kiện dữ liệu cho vùng lưu tệp xuất cần kiểm toán. Giữ bản gốc trong Log Archive, bật kiểm tra tính toàn vẹn và giới hạn đọc qua vai trò kiểm toán.

CloudWatch thu log ứng dụng riêng. EventBridge chuyển sự kiện quản trị được chọn đến nhóm trực. Kiểm tra độc lập độ trễ thông báo và việc tệp gốc đã đến S3. CloudTrail không thể thay nhật ký nghiệp vụ.

## Khi có dấu hiệu ảnh hưởng khách hàng

Người trực mở hồ sơ, giữ bản gốc, ghi mốc UTC và báo chỉ huy sự cố trong 15 phút theo mục tiêu lab. Tạm dừng thay đổi liên quan theo thẩm quyền, xác định đơn bị ảnh hưởng rồi giao chủ ứng dụng kiểm tra phục hồi.

> Chỉ đóng sự cố khi đã đối soát đơn hàng, xác nhận nhật ký tiếp tục đến và giao từng hành động phòng ngừa cho người có hạn hoàn thành cụ thể.

# Tiếp quản hệ thống và phân quyền

## SEC-01   /   Lập bản đồ hạ tầng

Platform phụ trách  •  Bắt đầu tại đây  •  Local, sau đó sandbox

Đầu vào gồm sơ đồ trang 2–3 và danh mục mẫu ở trang 12. Lập bảng cho từng tài nguyên với môi trường, chủ sở hữu, dữ liệu, nguồn Terraform, state và phụ thuộc. Đánh dấu rõ thành phần dự kiến và thành phần đã quan sát.

Tách thư mục infra/envs/{dev,stage,prod} và modules/{network,app,data}. Ghi quyết định về backend riêng, mã hóa, phiên bản, khóa ghi đồng thời và quyền đọc state. Kiểm tra định dạng, khởi tạo không kết nối backend để validate trước khi lập plan có kết nối.

Nghiệm thu khi truy được PO-143 qua từng lớp, mỗi tài nguyên có một chủ và một nguồn quản lý. Lưu sơ đồ, danh mục và bản tóm tắt plan đã ẩn dữ liệu. Dừng nếu tài khoản sai hoặc plan có thay thế ngoài dự kiến. Bước khảo sát không ghi lên AWS.

## SEC-02   /   Chuẩn hóa năm nhóm quyền

Security phụ trách  •  Sau SEC-01  •  Local và sandbox

Chuyển ma trận trang 4 thành bảng danh tính, hành động, tài nguyên, môi trường và quyết định mong đợi. Tách vai trò con người khỏi vai trò tác vụ ECS, vai trò khởi chạy tác vụ và vai trò pipeline.

Tạo một nhóm thử nghiệm cho mỗi vai trò. Đối chiếu tối thiểu một ca được phép và một ca bị từ chối cho từng nhóm. Ghi nhận các chính sách cấp tổ chức, tài nguyên và khóa có thể ảnh hưởng kết quả.

Nghiệm thu khi cả 10 ca khớp kỳ vọng và luồng nhập kho vẫn chạy. Nộp ma trận cùng kết quả thực tế đã ẩn danh. Nếu sai, dừng mở rộng và khôi phục phiên bản phân công đã duyệt gần nhất.

> Cổng duyệt 01   /   Security Lead đối chiếu ma trận với nhu cầu công việc. Thiếu dữ liệu kiểm thử phải ghi “chưa kiểm chứng”, kể cả khi cấu hình đã qua bước validate.

# Giới hạn thời gian và đường mạng

## SEC-03   /   Phiên chẩn đoán production

Security phụ trách  •  Sau SEC-02 và SEC-07  •  Sandbox

Yêu cầu mẫu ACC-17 dành cho Backend đọc log đã lọc của dịch vụ nhập hàng. Lưu danh tính, lý do, phạm vi, người duyệt và hạn UTC. Kiểm tra người duyệt khác người yêu cầu và thuộc nhóm có thẩm quyền.

Duyệt lúc 09:00, bắt đầu lúc 09:12. Còn tối đa 48 phút. Thử truy vấn hợp lệ lúc 09:59 và lặp lại bằng cùng phiên lúc 10:00. Kiểm tra thêm tự duyệt, phát lại phê duyệt cũ và hệ thống duyệt không phản hồi.

Đạt khi chỉ truy vấn hợp lệ trước hạn thành công và liên kết được từng quyết định với log. Lưu bảng thời gian và mã sự kiện. Nếu sai, ngừng cấp, áp dụng quy trình thu hồi phiên của vai trò lab và xác minh lại trước khi mở.

## SEC-04   /   Phân đoạn mạng theo môi trường

Platform phụ trách  •  Sau SEC-01  •  Local và sandbox

Lập ma trận nguồn, đích, giao thức và mục đích theo trang 3. Mỗi AZ có subnet tiếp nhận, ứng dụng và dữ liệu riêng. Gắn route table tường minh, kiểm tra DNS nội bộ và phụ thuộc tải ảnh trước khi chuyển dịch vụ.

Dùng phân tích đường mạng trên cấu hình lab kết hợp giao dịch ứng dụng mẫu. Xác nhận ALB tới ECS, ECS tới RDS và tác vụ khởi động mới. Dev tới Prod, Internet tới DB và ALB tới DB phải không có đường trực tiếp.

Lưu kết quả sáu ca, sơ đồ subnet và trạng thái health check. Nếu tác vụ mới không sẵn sàng, giữ bản cũ phục vụ, hoàn nguyên liên kết bảng định tuyến và nhóm bảo mật qua bản cấu hình đã duyệt.

> Cổng duyệt 02   /   Hai nhánh có thể chạy độc lập. Thực hiện SEC-07 trước ca cấp quyền thật. Số sprint chỉ gom chủ đề, thứ tự thực thi ở trang 12.

# Danh tính máy và vòng đời bí mật

## SEC-05   /   GitHub Actions qua OIDC

Platform phụ trách  •  Sau SEC-02 và SEC-07  •  Sandbox

Tạo vai trò riêng cho mỗi môi trường. Với GitHub Environment, giới hạn subject theo repo và tên environment đã chọn, audience theo AWS STS. Khóa nhánh phát hành và yêu cầu duyệt trong Environment. Chỉ job cần trao đổi danh tính mới có quyền id-token write. [4]

Chạy pipeline trong repo lab. So sánh bản phát hành được duyệt với job sai môi trường và pull request chưa duyệt. Kiểm tra danh sách bí mật cấu hình chỉ qua tên biến, không đưa giá trị vào hồ sơ.

Đạt khi chỉ job hợp lệ triển khai đúng digest và truy được mã phiên về commit. Nộp mã run, phê duyệt và log đã lọc. Nếu sai, tạm khóa job triển khai, khôi phục trust policy trước đó và triển khai lại digest ổn định qua kênh đã duyệt.

## SEC-06   /   Xoay vòng thông tin kết nối RDS

DBA và đội ứng dụng  •  Sau SEC-04, SEC-05  •  Sandbox

Dùng dữ liệu giả. Đề xuất Secrets Manager với hai người dùng luân phiên có quyền nghiệp vụ tương đương. Tách bí mật quản trị phục vụ rotation khỏi quyền đọc của ứng dụng. Kiểm tra hỗ trợ của engine và đường kết nối hàm rotation. [5]

Gửi 300 giao dịch trong 5 phút bao quanh thời điểm đổi phiên bản. Buộc một nhóm kết nối mở mới theo cơ chế ứng dụng, ghi lỗi xác thực và độ trễ. Thử tình huống rotation dừng trước bước hoàn tất.

Đạt khi không lỗi xác thực, đủ 300 mã giao dịch duy nhất và kết nối mới dùng phiên bản hiện hành. Lưu chỉ số và mã phiên bản. Nếu sai, dừng lịch, xác nhận phiên bản trước còn dùng được rồi khôi phục đồng bộ DB và Secrets Manager.

> Cổng duyệt 03   /   Đo lại việc mở kết nối sau rollback. Giữ nguyên pool cũ có thể che khuất lỗi xác thực của kết nối mới.

# Thu thập log và điều tra sự cố

## SEC-07   /   Nhật ký tập trung đa tài khoản

Security phụ trách  •  Sau SEC-02  •  Cần mô hình đa tài khoản

Lập danh mục nguồn theo tài khoản và vùng. Thiết lập luồng trang 5, chính sách giao log, quyền khóa và chu kỳ lưu đề xuất 90 ngày. Kiểm tra cả dữ liệu quản trị và sự kiện trên tệp xuất giả trong vùng được chọn. [3]

Đối chiếu mã sự kiện mẫu từ từng tài khoản với tệp lưu gốc. Kiểm tra quyền đọc của Audit, quyền ghi của dịch vụ và quyết định từ chối xóa của nhóm ứng dụng qua mô phỏng chính sách. Không xóa log để thử.

Đạt khi có bằng chứng từ cả sáu tài khoản, sự kiện dữ liệu mẫu và kết quả xác thực tệp. Ghi độ trễ từng nguồn. Nếu mất log, khôi phục chính sách giao nhận trước đó, duy trì nguồn cũ và đánh dấu khoảng thời gian thiếu.

## SEC-08   /   Điều tra thay đổi ngoài lịch

Security trực  •  Sau SEC-07 hoặc dùng mẫu local  •  Local

Dùng bộ 3.000 dòng trong gói nguồn. Lịch CHG-42 cho phép release-stage cập nhật dịch vụ Stage từ 09:00 đến trước 09:15 UTC. Không có phê duyệt Prod trong lịch mẫu. Không mặc định hành động ngoài lịch là xâm nhập.

Tách bản gốc và bản làm việc. Kiểm tra SHA-256, loại trùng theo eventID, sắp xếp theo eventTime. Đối chiếu danh tính, môi trường, kết quả và mã thay đổi. Phân biệt yêu cầu bị từ chối với thay đổi thành công.

Nộp timeline, số dòng trùng, hành động cần xác minh và bằng chứng còn thiếu. Đối chiếu đáp án sau khi hoàn thành. Nếu xử lý sai, tạo lại bản làm việc từ bản gốc. Chỉ đề xuất can thiệp sau khi xác nhận ảnh hưởng.

> Cổng duyệt 04   /   Không suy diễn mất dữ liệu từ một sự kiện quản trị. Để kết luận về PO-143 cần thêm log ứng dụng và kết quả đối soát cơ sở dữ liệu.

# Sai lệch cấu hình và hoàn nguyên

## SEC-09   /   Đồng bộ Terraform với trạng thái thực

Platform phụ trách  •  Sau SEC-05  •  Local và sandbox

Tình huống mẫu gồm số tác vụ ECS tăng từ 2 lên 4 theo CHG-52 và thẻ CostCenter đổi từ WH sang OPS chưa có phê duyệt. Giả định dịch vụ này không bật tự động co giãn.

So sánh mã nguồn, state và cấu hình thực. Dùng terraform plan -refresh-only để xem sai lệch, sau đó lập plan thông thường để xem thay đổi do cấu hình đề xuất. Không tự động chấp nhận trạng thái quan sát vào state. [6]

Đạt khi mã nguồn giữ 4 tác vụ đã duyệt, thẻ trở lại WH và plan sau cùng không còn thay đổi ngoài dự kiến. Nộp hai bản diff và phiếu duyệt. Nếu sai, dừng apply, xem lại commit và lập plan sửa tiến thay vì ghi đè state cũ.

## SEC-10   /   Tự động sửa có giới hạn

Platform phụ trách  •  Sau SEC-07, SEC-09  •  Sandbox Dev

Chỉ sửa thẻ CostCenter trên tài nguyên Dev có nhãn opt-in và ánh xạ chủ sở hữu hợp lệ. Bắt đầu bằng chế độ chỉ báo cáo. Mọi tài nguyên ngoài danh sách hoặc đã thay đổi kể từ lúc đánh giá đều chuyển cho người trực.

Ghi giá trị trước sửa và mã sự kiện. Chạy thử một tài nguyên. Gửi lại cùng sự kiện hai lần, thêm một tài nguyên Prod và một ca chủ sở hữu vừa sửa tay. Dừng toàn bộ khi gặp lỗi ghi đầu tiên trong lab.

Đạt khi chỉ có một lần ghi hợp lệ, Prod nguyên vẹn và sửa tay được giữ lại. Lưu nhật ký quyết định. Khi rollback, tắt bộ xử lý rồi chỉ phục hồi giá trị cũ nếu giá trị hiện tại vẫn khớp kết quả của bộ xử lý.

> Cổng duyệt 05   /   Không mở rộng tự động hóa sang IAM, khóa, tuyến mạng hoặc xóa dữ liệu. Mọi thay đổi phạm vi cần đánh giá tác động và một đợt thí điểm riêng.

# Khôi phục đơn hàng và bàn giao

## SEC-11   /   Diễn tập khôi phục PostgreSQL

DBA phụ trách  •  Sau SEC-04, SEC-06, SEC-07  •  Sandbox

Đề xuất RTO tối đa 60 phút từ khi gián đoạn đến khi nghiệp vụ được xác nhận. RPO tối đa 15 phút tính từ giao dịch mới nhất khôi phục được tới lúc gián đoạn. Tạo giao dịch đánh dấu mỗi phút, kiểm tra cửa sổ backup trước diễn tập.

Ghi T0, ngừng ghi trong lab và chọn thời điểm nhất quán trước sự cố. Khôi phục RDS sang instance mới trong mạng cô lập. Kiểm tra quyền, khóa, schema, tổng tồn, đơn trùng và PO-143 trước khi chuyển cấu hình ứng dụng. [7]

Lưu mốc giờ, ID bản phục hồi và kết quả đối soát. Nếu sai khi chưa mở ghi, trỏ lại nguồn còn hợp lệ. Sau khi có ghi mới, đóng ghi và đối soát chênh lệch trước khi chuyển ngược. Không xóa nguồn trong buổi diễn tập.

## SEC-12   /   Quyết định bàn giao

Security Lead điều phối  •  Sau SEC-01 đến SEC-11

Tập hợp kết quả từng ca theo môi trường. So sánh chi phí dự tính với số đo cùng kỳ và liệt kê tài nguyên còn chạy. Ghi rõ phụ thuộc chưa thử, người nhận rủi ro, ngày hết hạn và điều kiện mở lại ticket.

Tổ chức buổi demo với ba tình huống gồm phiên quá hạn, một thay đổi ngoài lịch và đơn hàng sau khôi phục. Người độc lập thực hiện lại từ tài liệu. Kiểm tra kênh trực và quyền của người tiếp quản.

Chỉ bàn giao phạm vi đã chứng minh. Hoãn nếu quyền quá hạn còn dùng được, mất log chưa giải trình, sai tồn hoặc vượt mục tiêu phục hồi. Khi hoãn, duy trì bản ổn định, ghi chủ xử lý và ngày kiểm tra lại.

> Ví dụ tính thử   /   Gián đoạn 10:00, giao dịch cuối 09:52, xác nhận phục hồi 10:47. RPO thực tế 8 phút và thời gian phục hồi 47 phút. Đây là số liệu minh họa.

# Kế hoạch thực hành và bằng chứng

## Trình tự theo phụ thuộc

Đợt A   /   01 > 02 > 07. Song song làm 04 sau 01. Khi chưa có tổ chức AWS, dùng bộ mẫu cho 08 và giữ 07 ở trạng thái chờ xác minh.

Đợt B   /   Sau 07, làm 03, 05 và 08. Sau 04 và 05, làm 06. Sau 05, làm 09. Sau 07 và 09, làm 10.

Đợt C   /   Sau 04, 06, 07, thực hiện 11. Tổng hợp cả 11 ticket trước khi quyết định ở 12. Chỉ thay đổi một nhóm tài nguyên mỗi lần diễn tập để dễ truy nguyên.

## Danh mục đầu vào cho SEC-01

dev / wh-alb / Platform / tiếp nhận HTTPS / network

dev / wh-api / Backend / xử lý đơn nhập / app

dev / wh-db / DBA / giao dịch PostgreSQL / data

dev / wh-export / Backend / xuất tệp theo tenant / data

archive / wh-trail / Security / lưu audit log / audit

Đây là tên logic. Tạo thêm bản đồ Stage và Prod trước khi triển khai. Với mỗi mục, bổ sung địa chỉ Terraform, tài khoản, vùng và nơi lưu state. Ghi “chưa có” cho mục chưa triển khai.

## Hồ sơ tối thiểu cho từng lần chạy

Lưu theo evidence/SEC-xx/ngày-UTC/mã-lần-chạy. Ghi phiên bản mã, người chạy, người duyệt, môi trường, tiền điều kiện, kết quả kỳ vọng và thực tế. Đính kèm bằng chứng đã ẩn thông tin nhạy cảm và kết quả rollback.

PASS khi kết quả khớp toàn bộ kỳ vọng và có bằng chứng. FAIL khi có sai lệch. BLOCKED khi thiếu điều kiện chạy. NOT RUN khi chưa bắt đầu. Kết quả local chỉ áp dụng cho dữ liệu mô phỏng.

> Phiếu quyết định   /   Ghi phạm vi được duyệt, danh sách ngoại lệ, hạn xử lý, người chịu trách nhiệm, người ký và thời điểm UTC. Tách riêng quyết định hoàn thành lab với quyết định phát hành thật.

# Rủi ro, chi phí và tài liệu gốc

## Quy tắc vận hành sandbox

Trước buổi lab, chủ ngân sách duyệt mức trần B theo USD, vùng và số giờ tồn tại. Ước tính riêng RDS, ALB, Fargate, endpoint theo AZ, dung lượng log, sự kiện dữ liệu, khóa và backup. Chưa duyệt B thì làm local.

Thiết lập cảnh báo dự kiến tại 50%, 80% và 100% B. Người trực dừng tạo mới khi dự báo vượt B. Cảnh báo có độ trễ và không tự chặn chi phí. Đối soát lại sau khi hóa đơn cập nhật.

Kết thúc buổi, kiểm tra tài khoản, nhãn lab và kế hoạch tháo dỡ. Giữ bằng chứng, snapshot theo hạn duyệt và khóa cần để đọc chúng. Thu hồi quyền tạm, dọn tài nguyên tính phí theo giờ, kiểm kê phần còn lại và ghi chủ sở hữu.

## Sổ rủi ro cần theo dõi

R1   /   Dùng chung tài khoản che khuất sai lệch phân quyền. Security giữ SEC-07 ở trạng thái BLOCKED tới khi đủ môi trường.

R2   /   Log chứa thông tin đơn hàng. Backend lọc trường khi ghi và rà mẫu trước khi đưa vào gói nghiệm thu.

R3   /   Phục hồi thiếu giao dịch. DBA đối soát theo tenant trước khi mở ghi. Product Owner quyết định xử lý phần chênh.

## Nguồn kỹ thuật có thể mở trực tiếp

1. [AWS SRA • Tổ chức tài khoản](https://docs.aws.amazon.com/prescriptive-guidance/latest/security-reference-architecture/account-structure.html)
2. [AWS IAM Identity Center • Quyền tạm thời](https://docs.aws.amazon.com/singlesignon/latest/userguide/temporary-elevated-access.html)
3. [AWS CloudTrail • Trail cấp tổ chức](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/creating-trail-organization.html)
4. [GitHub Actions • OIDC trên AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws)
5. [AWS Secrets Manager • Luân phiên người dùng](https://docs.aws.amazon.com/secretsmanager/latest/userguide/tutorials_rotation-alternating.html)
6. [HashiCorp • Terraform drift](https://developer.hashicorp.com/terraform/tutorials/state/resource-drift)
7. [AWS RDS • Sao lưu và khôi phục](https://docs.aws.amazon.com/AmazonRDS/latest/gettingstartedguide/managing-backup-restore.html)
