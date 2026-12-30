---
title: "Khung Phân tích Hành vi — 5 Tầng, 15 Nhóm, 45 Khía cạnh"
category: "projects/behavioral-profiles"
tags: [behavioral-modeling, personality-psychology, framework, decision-making, caps, com-b, big-five, 5p, abc, brier-score]
updated: 2026-12-30
summary: "Khung thực hành mô hình hóa hành vi gồm 5 tầng, 15 nhóm và 45 khía cạnh kèm hướng dẫn đánh giá, các khung tâm lý bổ trợ (Big Five, 5P, ABC, CAPS, COM-B), 5 vòng kiểm chứng cách hiểu, Top 10 biến, ID 21 và khung chấm dự đoán Brier Score."
---

# Khung Phân tích Hành vi — 5 Tầng, 15 Nhóm, 45 Khía cạnh

> [!NOTE]
> Đây là **khung tổng hợp thực hành** lấy cảm hứng từ **Behavioral Modeling** (mô hình hóa hành vi) và **Personality Psychology** (tâm lý học nhân cách). Khoa học hiện chưa có một con số cố định cho toàn bộ các khía cạnh tâm lý con người. Tài liệu này dùng cho mục đích quan sát, tự nghiên cứu và đối chiếu giả thuyết, **không phải** công cụ chẩn đoán tâm lý lâm sàng.

### Cơ sở tham chiếu khoa học & Các khung tâm lý bổ trợ

| Khung / Nghiên cứu | Câu hỏi phù hợp | Cách áp dụng trong tự quan sát |
|---|---|---|
| **Big Five (BFI-2)** | Muốn mô tả những chiều tính cách tổng quát nào? | Tham khảo 5 chiều: hướng ngoại, hòa hợp, tận tâm, cảm xúc tiêu cực và cởi mở. Muốn có điểm số chuẩn hóa cần dùng công cụ thích hợp. |
| **5P Formulation (NHS)** | Một khó khăn xuất hiện, kéo dài và giảm đi trong điều kiện nào? | Tổ chức giả thuyết theo 5 nhóm: *Presenting* (hiện tại), *Predisposing* (nền), *Precipitating* (khởi phát), *Perpetuating* (duy trì) và *Protective* (nguồn lực bảo vệ). |
| **ABC Model (IRIS Center)** | Chuyện gì xảy ra ngay trước, trong và sau một hành vi? | Ghi trình tự *Antecedent → Behavior → Consequence*. Chữ **C** chỉ hệ quả thực tế của hành động, **chưa chứng minh** đó là mục đích ban đầu. |
| **CAPS** *(Mischel & Shoda, 1995)* | Khi hoàn cảnh đổi, phản ứng của cùng một người đổi thế nào? | Ghi cặp *điều kiện → phản ứng* (nếu tình huống A thì phản ứng X; nếu tình huống B thì phản ứng Y). |
| **COM-B** *(Michie et al., 2011)* | Họ có đủ năng lực, cơ hội và động lực để làm việc đó không? | Trước khi kết luận một người "thiếu thiện chí", kiểm tra xem họ có biết cách làm (*Capability*) và có điều kiện thực hiện (*Opportunity*) không. |
| **Thói quen & Hành vi quá khứ** *(Ouellette & Wood, 1998)* | Điều nào lặp lại ổn định, điều nào chỉ xuất hiện một lần? | Hành vi quá khứ dự đoán tốt nhất cho hành vi lặp lại trong bối cảnh ổn định; luôn giữ ngày và nguồn để so sánh cả ngoại lệ. |
| **Giới hạn dự đoán thực nghiệm** *(Salganik et al., 2020)* | Có thể dự đoán kết quả đời sống chính xác đến đâu? | 160 nhóm dự đoán 6 kết quả cuộc sống trên bộ dữ liệu rất giàu thông tin nhưng mô hình tốt nhất vẫn chỉ vượt mô hình cơ sở một khoảng nhỏ. |

#### Bốn câu hỏi tách riêng về thấu cảm *(chống gán nhãn sai)*
Không khóc khi xem phim, ít biểu lộ cảm xúc hay thích giữ riêng tư **không đủ** để suy ra một chẩn đoán. Khi quan sát về sự thấu cảm, tách rõ 4 lớp độc lập:
1. **Nhận thức góc nhìn:** Tôi hiểu người kia đang trải qua điều gì? Căn cứ ở lời họ nói hay suy đoán của tôi?
2. **Cộng hưởng cảm xúc:** Tôi có cảm xúc gì khi nghe họ kể?
3. **Hành động hỗ trợ:** Tôi muốn giúp theo cách nào, và họ có thực sự cần cách giúp đó không?
4. **Trách nhiệm & sửa sai:** Nếu việc tôi làm gây tổn thương, tôi có thể nhận trách nhiệm và sửa điều gì?

> [!NOTE]
> Nếu cảm giác tê lì, mất hứng thú hoặc bất an kéo dài và gây khó khăn cho sinh hoạt, có thể mang ghi chép cụ thể đến trao đổi với chuyên gia. Không dùng khung 45 mục này để tự chẩn đoán hay gán bệnh cho mình hoặc người khác.

---

## 1. Sơ đồ tổng thể (5 Tầng — 15 Nhóm)

```mermaid
flowchart TD
    A["Hệ thống hành vi con người"]

    A --> B["Tầng 1 — Nền tảng"]
    A --> C["Tầng 2 — Nhận thức"]
    A --> D["Tầng 3 — Động lực"]
    A --> E["Tầng 4 — Xã hội"]
    A --> F["Tầng 5 — Trạng thái hiện tại"]

    B --> B1["Tính cách (01-03)"]
    B --> B2["Kinh nghiệm (04-06)"]
    B --> B3["Giá trị sống (07-09)"]

    C --> C1["Tư duy (10-12)"]
    C --> C2["Niềm tin (13-15)"]
    C --> C3["Thiên kiến (16-18)"]

    D --> D1["Mục tiêu (19-21)"]
    D --> D2["Nhu cầu (22-24)"]
    D --> D3["Cảm xúc (25-27)"]

    E --> E1["Quan hệ (28-30)"]
    E --> E2["Vai trò xã hội (31-33)"]
    E --> E3["Giao tiếp (34-36)"]

    F --> F1["Thể chất (37-39)"]
    F --> F2["Hoàn cảnh (40-42)"]
    F --> F3["Lựa chọn khả dụng (43-45)"]

    style A fill:#334155,color:#fff
    style B fill:#2563eb,color:#fff
    style C fill:#9333ea,color:#fff
    style D fill:#b45309,color:#fff
    style E fill:#059669,color:#fff
    style F fill:#be123c,color:#fff
```

---

## 2. Chi tiết 45 khía cạnh & Hướng dẫn đánh giá từng mục

> [!TIP]
> **Nguyên tắc chấm mỗi mục:**
> 1. Ghi rõ **[Dữ kiện]** (hành vi/lời nói cụ thể đã xảy ra) tách biệt với **[Suy luận]** và **[Giả thuyết]**.
> 2. Ưu tiên quan sát **lựa chọn thực tế khi có chi phí/đánh đổi**, thay vì chỉ tin vào lời tự mô tả.
> 3. Nếu chưa có dữ kiện, để trống hoặc gắn ⚪ **Thấp** — không điền cho đủ bảng.

### Tầng 1 — Nền tảng tương đối ổn định (Core Personality)
*Đặc trưng: Biến đổi chậm theo năm tháng; tạo nền xu hướng chung nhưng không quyết định đơn lẻ một hành vi cụ thể.*

| ID | Nhóm | Khía cạnh | Hướng dẫn đánh giá & Dấu hiệu quan sát |
|---:|---|---|---|
| **01** | Tính cách | Hướng nội / hướng ngoại | Quan sát cách nạp năng lượng (ở một mình hay gặp gỡ đông người), tần suất chủ động mở rộng quan hệ, mức độ mệt mỏi sau tương tác kéo dài. Phân biệt giữa *hướng nội* và *chọn lọc vì lý do riêng tư*. |
| **02** | Tính cách | Mức độ cởi mở với trải nghiệm mới | Đánh giá tần suất thử lĩnh vực, công cụ, ý tưởng hoặc môi trường chưa quen; phản ứng trước điều bất định (hứng thú khám phá hay né tránh giữ nguyên hiện trạng). |
| **03** | Tính cách | Tính kỷ luật và tự kiểm soát | Đối chiếu giữa kế hoạch đã đặt ra và tỷ lệ thực hiện lặp lại khi hết hứng thú ban đầu. Tách riêng **kỷ luật công việc** với **tự kiểm soát cảm xúc** (xem thêm ID 26). |
| **04** | Kinh nghiệm | Trải nghiệm thành công | Ghi nhận các thành tựu đối tượng từng tự tay hoàn thành và cách họ giải thích nguyên nhân thành công (do năng lực, hệ thống, hay may mắn). Trải nghiệm này định hình mức tự tin trong bối cảnh tương tự. |
| **05** | Kinh nghiệm | Trải nghiệm thất bại | Quan sát loại sai lầm nào khiến đối tượng day dứt hoặc nhớ lâu nhất (do bất cẩn, bị lừa, thiếu chuẩn bị, hay vượt kiểm soát) và phản ứng sau thất bại (né tránh hay phân tích sửa lỗi). |
| **06** | Kinh nghiệm | Những bài học hình thành từ quá khứ | Xác định các "quy tắc ngầm" đối tượng rút ra sau biến cố cũ (ví dụ: cơ chế phòng ngừa, tiêu chí chọn người/chọn việc). Kiểm tra xem bài học đó còn phù hợp hay đã trở thành phản xạ quá mức. |
| **07** | Giá trị sống | Nguyên tắc đạo đức | Tìm các **giới hạn đỏ** mà đối tượng không vượt qua ngay cả khi không bị giám sát hoặc khi vượt qua có lợi. Phân biệt nguyên tắc nội tại với việc chỉ tuân thủ vì sợ bị phạt. |
| **08** | Giá trị sống | Quan niệm về công bằng | Quan sát cách định nghĩa "công bằng" (theo đóng góp, theo luật chơi, hay theo nhu cầu) và phản ứng khi chứng kiến bất công — đặc biệt xem họ có sẵn sàng chịu thiệt để người sai chịu hậu quả hay không. |
| **09** | Giá trị sống | Thứ tự ưu tiên trong cuộc sống | Sắp xếp thứ bậc thực tế giữa tiền bạc, tự do, an toàn, danh dự, tình cảm, năng lực, trải nghiệm. **Chỉ có giá trị cao khi được kiểm chứng qua tình huống xung đột** (liên kết chặt với ID 21). |

### Tầng 2 — Cách xử lý thông tin (Cognitive Profile)
*Đặc trưng: Quy định cách đối tượng tiếp nhận, lọc, diễn giải sự kiện và ước lượng rủi ro trước khi chọn hành động.*

| ID | Nhóm | Khía cạnh | Hướng dẫn đánh giá & Dấu hiệu quan sát |
|---:|---|---|---|
| **10** | Tư duy | Trực giác hay phân tích | Quan sát thời gian và quy trình ra quyết định: kiểm tra dữ liệu, tách biến, so sánh phương án hay quyết nhanh theo cảm giác. Lưu ý sự khác biệt giữa quyết định **kế hoạch lớn** và quyết định **tức thời**. |
| **11** | Tư duy | Khả năng phản biện | Quan sát cách đối tượng tiếp nhận tuyên bố mới: có hỏi nguồn, chất vấn giả định ẩn, tìm ngoại lệ và lỗ hổng logic không, hay dễ chấp nhận theo uy tín/số đông. |
| **12** | Tư duy | Cách đánh giá rủi ro | Đánh giá xem đối tượng có chủ động liệt kê kịch bản xấu, đo chi phí nếu sai và chuẩn bị đường lui không; đồng thời kiểm tra **độ chính xác khi ước lượng xác suất** (có phóng đại rủi ro hiếm gặp hay xem nhẹ rủi ro lớn không). |
| **13** | Niềm tin | Niềm tin vào bản thân | Quan sát mức độ tin vào đánh giá của chính mình khi đứng trước ý kiến trái chiều: tự tin có cơ sở kiểm chứng, nghi ngờ bản thân, hay cần xác nhận liên tục từ bên ngoài. |
| **14** | Niềm tin | Niềm tin vào người khác | Xác định mức tin tưởng mặc định với người mới (tin trước rồi rút lại, hay đề phòng trước rồi mới mở dần) và điều kiện cần để đối tượng giao phó thông tin, tiền bạc hoặc trách nhiệm. |
| **15** | Niềm tin | Quan điểm về thế giới | Quan sát khung nhìn mặc định về môi trường xã hội/kinh tế: coi đó là sân chơi hợp tác tổng dương, môi trường cạnh tranh lợi ích, công bằng theo luật, hay bất định khó kiểm soát. |
| **16** | Thiên kiến | Xu hướng tìm bằng chứng củng cố quan điểm | Kiểm tra khi đối tượng đã có niềm tin sẵn: họ có chủ động tìm bằng chứng phản bác chính mình không, hay chỉ phản biện giỏi với quan điểm của người khác còn bỏ qua điểm yếu trong niềm tin cá nhân. |
| **17** | Thiên kiến | Mức độ nhạy cảm với mất mát | Quan sát xem nỗi sợ mất thứ đang có (tiền, quyền chủ động, danh dự, thông tin riêng tư, cơ hội) có tác động mạnh hơn động lực đạt lợi ích tương đương hay không. |
| **18** | Thiên kiến | Khả năng thay đổi quan điểm khi có bằng chứng mới | Ghi nhận các trường hợp thực tế đối tượng từng **đổi ý** sau khi thấy dữ kiện trái ngược: họ cập nhật nhanh, trì hoãn, hay bảo vệ cái tôi bằng cách hợp lý hóa quan điểm cũ. |

### Tầng 3 — Động lực bên trong (Motivation & Emotion)
*Đặc trưng: Giải thích tại sao đối tượng muốn hành động theo hướng này thay vì hướng khác, và ngưỡng nào khiến lý trí bị cảm xúc lấn át.*

| ID | Nhóm | Khía cạnh | Hướng dẫn đánh giá & Dấu hiệu quan sát |
|---:|---|---|---|
| **19** | Mục tiêu | Mục tiêu ngắn hạn | Xác định thứ đối tượng đang ưu tiên đạt được trong vài tuần đến vài tháng tới (căn cứ vào nơi họ thực sự đổ thời gian và công sức, không chỉ lời nói). |
| **20** | Mục tiêu | Mục tiêu dài hạn | Xác định trạng thái sống/nghề nghiệp họ hướng tới trong nhiều năm (ví dụ: độc lập tài chính, năng lực chống chịu biến động, địa vị, gia đình) và mức độ nhất quán qua thời gian. |
| **21** | Mục tiêu | **Điều sẵn sàng đánh đổi** | **Biến trọng yếu.** Quan sát khi 2 giá trị đều quan trọng xung đột nhau: đối tượng thực sự chấp nhận mất gì (tiền, thời gian, quan hệ, danh dự, tiện nghi) để giữ lại thứ còn lại. |
| **22** | Nhu cầu | Nhu cầu tự chủ | Quan sát phản ứng khi bị áp đặt luật chơi, bị kiểm soát thông tin hoặc bị thu hẹp lựa chọn: họ thương lượng, né tránh, phản kháng, hay chấp nhận để đổi lấy sự ổn định. |
| **23** | Nhu cầu | Nhu cầu được công nhận | Xác định đối tượng muốn được ghi nhận ở khía cạnh nào (trí tuệ, thành tích, sự độc đáo, lòng tốt, địa vị) và mức độ hành vi thay đổi khi có hoặc không có người chứng kiến. |
| **24** | Nhu cầu | Nhu cầu gắn kết | Quan sát tần suất tìm kiếm kết nối thân mật, mức độ sẵn lòng mở lòng và phản ứng khi cô lập kéo dài. Phân biệt giữa *ít nhu cầu gắn kết* và *có nhu cầu nhưng chưa gặp người đủ an toàn/phù hợp*. |
| **25** | Cảm xúc | Mức độ nhạy cảm cảm xúc | Xác định loại kích thích nào dễ làm cảm xúc đối tượng dao động mạnh nhất (bị chê bai, bị coi thường, cạnh tranh, mất công bằng, nỗi buồn của người khác). |
| **26** | Cảm xúc | Khả năng điều tiết cảm xúc | Tách rõ 2 lớp: **kiểm soát biểu hiện bên ngoài** (giữ mặt lạnh, không bộc phát lời nói) và **điều chỉnh cảm xúc bên trong** (không để cảm xúc âm thầm bẻ lái quyết định sau đó). |
| **27** | Cảm xúc | Cách xử lý tức giận và thất vọng | Quan sát hành vi cụ thể khi bị khiêu khích, chơi xấu hoặc thất bại: đối đầu trực diện, trả đũa dù chịu thiệt, rút lui cắt liên lạc, im lặng tích tụ, hay phân tích tìm giải pháp. |

### Tầng 4 — Tương tác xã hội (Social Profile)
*Đặc trưng: Phản ánh cách hành vi thay đổi tùy theo người đối diện, vị thế trong nhóm và cấu trúc quan hệ.*

| ID | Nhóm | Khía cạnh | Hướng dẫn đánh giá & Dấu hiệu quan sát |
|---:|---|---|---|
| **28** | Quan hệ | Mức độ thân thiết | Đánh giá tốc độ thiết lập thiện cảm ban đầu tách biệt với khả năng **duy trì và đào sâu** quan hệ dài hạn; kiểm tra mức độ thân thiết thực tế với các bên liên quan trong tình huống cụ thể. |
| **29** | Quan hệ | Mức độ tin tưởng | Quan sát ngưỡng chia sẻ thông tin nhạy cảm, điểm yếu cá nhân hoặc tài nguyên với từng người cụ thể; chú ý lo ngại bị dùng thông tin chống lại mình trong tương lai. |
| **30** | Quan hệ | Lịch sử tương tác | Ghi nhận các tiền lệ cụ thể với cùng đối phương hoặc trong cùng loại tình huống: từng hợp tác tốt, từng mâu thuẫn, từng thử nghiệm phản ứng của nhau như thế nào. |
| **31** | Vai trò xã hội | Trách nhiệm đối với tập thể | Quan sát mức độ giữ cam kết chung khi lợi ích cá nhân lệch với lợi ích nhóm; phân biệt trách nhiệm về **chất lượng chuyên môn** với trách nhiệm **quan hệ/xung đột nhóm**. |
| **32** | Vai trò xã hội | Vị trí và quyền hạn | Xem đối tượng đang giữ vai trò dẫn dắt, ngang hàng hay phụ thuộc trong bối cảnh hiện tại, và họ thích vị thế nào khi làm việc chung. |
| **33** | Vai trò xã hội | Ảnh hưởng của chuẩn mực nhóm | Kiểm tra khi ý kiến cá nhân đi ngược số đông: đối tượng giữ lập trường độc lập, im lặng thuận theo, hay điều chỉnh hành vi trước áp lực tập thể. |
| **34** | Giao tiếp | Cách thể hiện mong muốn | Quan sát độ trực tiếp khi nêu nhu cầu/kỳ vọng (thẳng thắn, ẩn ý, vòng vo, thử phản ứng) và sự khác nhau giữa **giao tiếp kỹ thuật/công việc** với **giao tiếp cá nhân**. |
| **35** | Giao tiếp | Cách giải quyết xung đột | Quan sát cách ứng xử trong mâu thuẫn có hậu quả thật: tranh luận bằng lý lẽ, thỏa hiệp, né tránh, áp đặt, hay cắt đứt quan hệ. |
| **36** | Giao tiếp | Cách thiết lập ranh giới | Quan sát cách đối tượng bảo vệ thời gian, không gian và thông tin cá nhân (từ chối thẳng, né câu hỏi, dùng thông tin thay thế, hay tạo khoảng cách im lặng). |

### Tầng 5 — Trạng thái tại thời điểm hành động (Dynamic State)
*Đặc trưng: Thay đổi theo giờ/ngày/bối cảnh. **Không được lấy dữ kiện cũ nhiều tháng trước để mặc định cho hiện tại** — luôn chụp snapshot ngay trong từng file `observations/`.*

| ID | Nhóm | Khía cạnh | Hướng dẫn đánh giá & Dấu hiệu quan sát |
|---:|---|---|---|
| **37** | Thể chất | Mức độ mệt mỏi | Ghi nhận mức kiệt sức thể chất/tinh thần ngay trước quyết định (làm việc kéo dài, căng thẳng liên tục). Mệt mỏi làm giảm kiểm soát xung động và tăng xu hướng chọn phương án mặc định. |
| **38** | Thể chất | Tình trạng giấc ngủ | Ghi nhận chất lượng và thời lượng ngủ 24–72 giờ gần nhất (thiếu ngủ, khó ngủ, ngủ chập chờn). Thiếu ngủ làm tăng nhạy cảm cảm xúc và suy giảm đánh giá rủi ro. |
| **39** | Thể chất | Mức năng lượng | Đánh giá trạng thái tỉnh táo, vận động, ăn uống, sức khỏe hiện thời; năng lượng thấp dễ khiến đối tượng chọn phương án tốn ít nỗ lực nhất. |
| **40** | Hoàn cảnh | Áp lực thời gian | Ghi nhận mức độ gấp gáp (deadline, áp lực giai đoạn sống, thời gian quyết định tính bằng giây hay ngày). Áp lực thời gian đẩy tư duy từ phân tích (ID 10) sang trực giác/phản xạ. |
| **41** | Hoàn cảnh | Cảm xúc hiện tại | Ghi nhận trạng thái cảm xúc ngay tại thời điểm đó (tò mò, hưng phấn, bực bội, lo âu, chán nản, căng thẳng). Cảm xúc nhất thời có thể làm đổi mục tiêu dù đối tượng hiểu rõ hậu quả. |
| **42** | Hoàn cảnh | Mức độ quan trọng của sự việc | Xác định mức đặt cược (stakes): trò chơi giải trí, tiền bạc nhỏ, hay quyết định sự nghiệp/pháp lý/quan hệ lớn. Stakes cao thường kích hoạt kiểm chứng kỹ hơn và phòng vệ mạnh hơn. |
| **43** | Lựa chọn | **Những hành động có thể thực hiện** | **Bắt buộc xác định trước mọi phân tích.** Liệt kê tất cả lựa chọn khả dụng trong ràng buộc thực tế (nguồn lực, luật lệ, thời gian) — một người không thể chọn phương án không tồn tại hoặc họ không biết tồn tại. |
| **44** | Lựa chọn | Hậu quả dự kiến | Ghi nhận **những gì đối tượng tin** mình sẽ được và mất với từng lựa chọn (chú ý: quyết định dựa trên hậu quả *họ nhận thức*, không phải hậu quả khách quan sau này mới lộ ra). |
| **45** | Lựa chọn | Khả năng sửa sai sau hành động | Đánh giá xem quyết định là **có thể đảo ngược/rollback** (dễ thử nghiệm) hay **một chiều/khó sửa** (đòi hỏi biên an toàn cao hơn nhiều). |

---

## 3. Quy ước phân biệt Dữ kiện – Tự thuật – Suy luận – Giả thuyết & Kiểm chứng cách hiểu

### A. Phân cấp thông tin & mức chắc chắn

| Nhãn | Mục tiêu & Câu hỏi kiểm tra | Nguyên tắc ghi chép |
|---|---|---|
| **[Dữ kiện]** *(Ghi nhận trực tiếp)* | Có thể chỉ đúng câu chữ hoặc hành động nào? | Cụ thể, trung tính, không gán động cơ bên trong; gắn mốc thời gian và ngữ cảnh. |
| **[Tự thuật]** | Người trong cuộc nói gì về trải nghiệm/cảm giác của họ? | Bằng chứng tốt cho *trải nghiệm chủ quan*; khi bàn về việc người khác thực sự đã làm gì, cần đối chiếu thêm hành vi cụ thể. |
| **[Suy luận]** *(Có dấu hiệu lặp lại)* | Mình hiểu sự việc này thế nào? | Chỉ viết sau khi chỉ ra dữ kiện đỡ phía dưới; ghi rõ các lần **độc lập**, điều kiện giống nhau và ngoại lệ. |
| **[Giả thuyết]** *(Tạm suy đoán)* | Điều gì có thể lặp lại, trong điều kiện nào? | Bắt buộc viết ít nhất **1 cách giải thích thay thế** và điều kiện có thể bác bỏ. |
| **Chưa rõ** | Dữ kiện nào còn thiếu? | Nêu đúng thông tin còn thiếu, **để trống kết luận** — không coi ô trống là điểm 0. |

- 🟢 **Cao** — Đối tượng trực tiếp xác nhận hoặc thể hiện lặp lại nhất quán qua nhiều lần độc lập.
- 🟡 **Trung bình** — Có dữ kiện hỗ trợ nhưng còn cách giải thích khác hoặc phạm vi hẹp.
- ⚪ **Thấp** — Giả thuyết cần kiểm chứng hoặc đang thiếu thông tin.

> [!TIP]
> **Quy tắc đếm nguồn độc lập:** Đoạn chat gốc, bản tóm tắt của AI và bản phân tích lại cùng một đoạn chat chỉ có **một nguồn duy nhất**. Nhắc lại cùng một sự kiện ở nhiều mục trong hồ sơ vẫn chỉ tính là **1 lần quan sát**.

### B. Năm vòng tự kiểm tra một cách hiểu

```mermaid
flowchart TD
  A["Ghi sự kiện và lời nói"] --> B["Tách điều biết trước và sau"]
  B --> C["Viết ít nhất hai cách giải thích"]
  C --> D["Tìm trường hợp tương tự và ngoại lệ"]
  D --> E{"Dữ kiện có phân biệt được hai cách hiểu?"}
  E -->|Có| F["Cập nhật nhận định kèm phạm vi"]
  E -->|Chưa| G["Giữ câu hỏi mở"]
  F --> H["Ghi lần sửa và lý do vào timeline.md"]
  G --> H
```

1. **Logic:** Kết luận có mạnh hơn dữ kiện không? *(Ví dụ: chưa thấy một người làm lộ bí mật không chứng minh họ luôn giữ kín, cũng không suy ngược rằng họ có ý định gây hại.)*
2. **Phản biện:** Tìm ít nhất một trường hợp thật mà cách giải thích hiện tại không dự đoán được (*"Có lần nào khác hẳn không?"*).
3. **Nguồn độc lập:** Đối chiếu xem các mảnh bằng chứng có thực sự độc lập hay chỉ là các bản kể lại của cùng một sự kiện.
4. **Đối chiếu trước–sau:** Muốn dự đoán phải ghi **trước** sự kiện tiếp theo; đã biết kết quả rồi chỉ gọi là hồi tưởng.
5. **Hiệu chỉnh:** Giữ nguyên cả các dự đoán sai để phân tích nguyên nhân (thiếu bối cảnh, hiểu nhầm mong muốn, bỏ sót `ID 43`, hay quá tự tin).

### C. Chống câu hỏi dẫn dắt & Ranh giới đạo đức quan sát

- **Tránh câu hỏi nhồi giả định:** Câu hỏi dạng *"Bạn sợ bị bỏ rơi hay sợ bị kiểm soát?"* đã giả định sẵn có nỗi sợ. Đổi sang câu mở: *"Lúc đó bạn muốn làm gì tiếp?"* và *"Có yếu tố nào khác mình bỏ sót không?"*. Nếu dùng câu hỏi lựa chọn, luôn cho phép trả lời *"khác"*, *"cả hai"* hoặc *"chưa rõ"*.
- **Câu tự kiểm tra:** Nếu không đọc nhận định cũ, mình có rút ra đúng kết luận đó từ lời thoại gốc không? Nếu hai người diễn giải khác nhau, giữ cả hai cách hiểu cho đến khi có thêm dữ kiện.
- **Quyền riêng tư & nguyên tắc dừng:**
  - Phân biệt *khả năng*, *xác suất* và *mức thiệt hại* khi đánh giá rủi ro chia sẻ thông tin.
  - Khi ai đó nói **không**, không cần biết hết lý do để dừng.
  - Nếu bị ép quyết định ngay, bị cô lập hoặc bị buộc xác nhận thông tin riêng tư, tạm dừng và kiểm chứng qua kênh khác.
  - **Không** dùng thử lòng, tiết lộ bí mật hay cố gây xung đột để thu thập dữ kiện — phản ứng trong tình huống do mình dựng lên cũng phản ánh chính cách mình đối xử với họ.

---

## 4. Ưu tiên dự đoán: Top 10 biến, ID 21 & Mô hình tối giản

### A. Top 10 khía cạnh quan trọng nhất để dự đoán hành vi

*(Thứ tự ưu tiên đề xuất thực hành, chưa phải trọng số đã kiểm chứng bằng thực nghiệm.)*

> [!IMPORTANT]
> **ID 43 — Những lựa chọn khả dụng** luôn phải được xác định **trước tiên**. Dù muốn làm gì, con người vẫn bị giới hạn bởi tập lựa chọn có thật trong hoàn cảnh đó.

| Hạng | ID | Khía cạnh | Giá trị dự đoán |
|---:|---:|---|---|
| 1 | **21** | Điều sẵn sàng đánh đổi | Biết họ thực sự ưu tiên điều gì khi xảy ra xung đột |
| 2 | **30** | Lịch sử hành vi và tương tác | Biết họ từng hành động thế nào trong hoàn cảnh tương tự |
| 3 | **09** | Thứ tự ưu tiên | Biết họ đặt lợi ích, tình cảm, danh dự hay tự do lên trước |
| 4 | **19** | Mục tiêu hiện tại | Biết họ đang cố đạt được điều gì |
| 5 | **41** | Cảm xúc hiện tại | Giải thích những quyết định khác với thường ngày |
| 6 | **44** | Hậu quả dự kiến | Biết họ nghĩ mình sẽ được và mất gì |
| 7 | **12** | Cách đánh giá rủi ro | Dự đoán mức độ chấp nhận đánh cược |
| 8 | **26** | Khả năng điều tiết cảm xúc | Dự đoán phản ứng trước sự thôi thúc |
| 9 | **07** | Nguyên tắc đạo đức | Xác định những giới hạn họ có xu hướng không vượt qua |
| 10 | **22** | Nhu cầu tự chủ | Dự đoán phản ứng khi quyền lựa chọn bị hạn chế |

### B. Trọng tâm đặc biệt: ID 21 — Điều sẵn sàng đánh đổi

Tuyên bố giá trị đơn lẻ (*"coi trọng tiền bạc, tình bạn, danh dự, tự do"*) chưa đủ để dự đoán quyết định khi các giá trị xung đột. Chính những lựa chọn phải **trả giá thật giữa hai thứ đều có giá trị** mới bộc lộ thứ tự ưu tiên thực tế:

| Tình huống đánh đổi | Thông tin có thể thu được |
|---|---|
| Chấp nhận giảm lương để có nhiều tự do hơn | Tự do có thể quan trọng hơn thu nhập ở mức đánh đổi đó |
| Chấp nhận mất tiền để bảo vệ bạn | Tình bạn có thể được ưu tiên hơn khoản tiền ấy |
| Chấp nhận thua để đối thủ không thắng | Động cơ cạnh tranh/trả đũa có thể lấn át lợi ích trực tiếp |
| Từ chối cơ hội sinh lời vì trái nguyên tắc | Nguyên tắc có thể được ưu tiên hơn lợi nhuận |

> [!CAUTION]
> **Nguyên tắc đạo đức quan sát:** Luôn quan sát các lựa chọn tự nhiên xảy ra trong thực tế; **không cố tình tạo tình huống gây tổn thất** để thử người khác.

### C. Chọn tập biến theo hành vi muốn dự đoán

| Hành vi muốn dự đoán | ID ưu tiên |
|---|---|
| Có nghỉ việc hay không | `09, 20, 21, 22, 43` |
| Có giữ lời hứa hay không | `07, 21, 30, 31, 44` |
| Có chấp nhận rủi ro hay không | `12, 17, 21, 44, 45` |
| Có trả đũa hay không | `08, 26, 27, 30, 41` |
| Có duy trì một mối quan hệ hay không | `21, 24, 28, 29, 30` |
| Có thay đổi quan điểm hay không | `11, 13, 16, 18, 41` |
| Có hoàn thành dự án dài hạn hay không | `03, 19, 20, 21, 30` |
| Phản ứng khi bị chỉ trích | `13, 23, 25, 26, 35` |

### D. Phiên bản tối giản (5 câu hỏi nhanh)

Khi chỉ có thể thu thập tối đa 5 thông tin trong một tình huống thực tế:
1. **Người này đang muốn gì nhất?** *(ID 19)*
2. **Họ sẵn sàng mất gì để đạt được nó?** *(ID 21)*
3. **Họ từng làm gì trong tình huống tương tự?** *(ID 30)*
4. **Họ đang cảm thấy thế nào?** *(ID 41)*
5. **Họ tin rằng mỗi lựa chọn sẽ dẫn đến hậu quả gì?** *(ID 44)*

---

## 5. Cơ chế diễn giải hành vi, Dự đoán trước & Giới hạn thực tế

### A. Luồng xử lý từ sự kiện tới hành động

```mermaid
flowchart TD
    E["Sự kiện xảy ra"] --> I["Cá nhân diễn giải sự kiện"]
    P["Tính cách & Kinh nghiệm (Tầng 1)"] --> I
    B["Niềm tin & Giá trị (Tầng 1-2)"] --> I
    I --> EM["Phản ứng cảm xúc"]
    I --> G["Xác định mục tiêu hiện tại"]
    EM --> EV["Đánh giá các lựa chọn"]
    G --> EV
    S["Quan hệ xã hội (Tầng 4)"] --> EV
    C["Năng lực & Hoàn cảnh (Tầng 5)"] --> EV
    EV --> D["Ra quyết định"]
    D --> ACT["Hành động thực tế"]
    ACT --> FB["Hậu quả và phản hồi"]
    FB -.->|Cập nhật kinh nghiệm & quan hệ| P
    FB -.->|Cập nhật quan hệ| S

    style E fill:#334155,color:#fff
    style I fill:#2563eb,color:#fff
    style EV fill:#b45309,color:#fff
    style ACT fill:#059669,color:#fff
```

**Cùng một sự kiện đầu vào có thể sinh ra đầu ra hoàn toàn khác tùy cách diễn giải.** Ví dụ: *bị bạn bè trêu trước đám đông*:

| Cách diễn giải | Phản ứng có thể xảy ra |
|---|---|
| Bạn bè đang đùa vui | Cười và đùa lại |
| Mình đang bị coi thường | Phản ứng gay gắt |
| Mình không thích kiểu đùa này | Yêu cầu dừng lại |
| Chuyện không đáng quan tâm | Bỏ qua |
| Chưa hiểu ý đối phương | Hỏi lại |

### B. Vòng lặp kiểm chứng & Nguyên tắc chống ngụy biện hậu nghiệm

```mermaid
flowchart LR
    O["1. Quan sát"] --> H["2. Đặt giả thuyết"]
    H --> PR["3. Dự đoán trước"]
    PR --> R["4. Ghi nhận kết quả"]
    R --> ER["5. Đo sai số & Cập nhật"]
    ER --> H

    style PR fill:#b45309,color:#fff
    style ER fill:#059669,color:#fff
```

- **Điều kiện bắt buộc:** Phải ghi nhận dự đoán **trước khi hành động xảy ra**. Nếu biết kết quả rồi mới quay lại giải thích thì rất dễ rơi vào ảo giác hiểu rõ người khác hơn thực tế (*hindsight bias*).
- **Cấu trúc minh họa cho 1 dự đoán 3 hướng hành động** (ví dụ tình huống bị chơi xấu trong game — chỉ minh họa cấu trúc, không phải số liệu thực tế):
  - `A — Tiếp tục tối ưu chiến thắng` (45%)
  - `B — Trả đũa đối phương` (35%)
  - `C — Bỏ qua hoặc rời trận` (20%)

### C. Thang độ khó dự đoán (Từ hẹp lặp lại đến dài hạn mở)

Không tồn tại mức thu thập dữ liệu nào đảm bảo hiểu hoàn toàn một con người. Nên bắt đầu kiểm chứng từ các hành vi **hẹp, lặp lại, bối cảnh rõ** trước khi suy rộng:

| Mục tiêu dự đoán | Độ khó tương đối |
|---|---|
| Người đó thường chơi game giờ nào | Thấp |
| Phản ứng khi được mời chơi | Thấp – trung bình |
| Hành vi khi bị bỏ phiếu oan | Trung bình |
| Quyết định khi lợi ích và tình bạn xung đột | Cao |
| Có phản bội bạn bè trong tương lai không | Rất cao |
| Người đó sẽ trở thành ai sau 10 năm | Cực cao |

---

## 6. Khung kiểm tra dự đoán (Tùy chọn — Để sau khi đủ dữ liệu)

> [!NOTE]
> Chưa cần xây hệ thống AI để dùng bộ hồ sơ. Mục này lưu chuẩn đánh giá định lượng để đối chiếu sau khi đã tích lũy đủ các quan sát độc lập.

### A. Câu hỏi nghiên cứu & 5 nhóm đối chứng (Baselines)

Khi cùng có thông tin về tình huống, việc đọc thêm hồ sơ có giúp dự đoán hành động sắp tới tốt hơn việc chỉ đọc tình huống, tự dự đoán hay dùng tần suất quá khứ không? Nên bắt đầu từ một hành vi **hẹp, lặp lại, đối tượng tự nguyện ghi về mình** (ví dụ cách trả lời một lời mời định kỳ), không dùng một quan sát nhỏ để dự đoán quyết định lớn ngoài đời.

| Phương pháp | Dữ liệu được dùng |
|---|---|
| **Chia đều (Uniform)** | Ba kết quả khả dĩ `A/B/C`, mỗi kết quả xác suất `1/3`. |
| **Tần suất gần đây** | Chỉ lấy các tình huống tương tự xảy ra **trước** lúc dự đoán; chưa đủ thì đánh dấu thiếu dữ liệu. |
| **Tự dự đoán** | Chính người trong cuộc ghi dự đoán trước khi xem các dự đoán khác. |
| **AI chỉ đọc bối cảnh** | Không mở hồ sơ hay lịch sử riêng (dùng phiên độc lập sạch ngữ cảnh). |
| **AI đọc thêm hồ sơ** | Cùng bối cảnh + đúng phiên bản hồ sơ chụp lại tại thời điểm dự đoán. |

### B. Cách chấm bằng Brier Score đa lớp

Giả sử thống nhất trước 3 lớp loại trừ nhau `A / B / C` (tổng xác suất bằng `1`) và điều kiện đánh dấu *thiếu dữ liệu*. Với kết quả thực tế dạng vector one-hot $(y_A, y_B, y_C)$ — ví dụ kết quả là `B` tương ứng $(0, 1, 0)$ — **Brier Score đa lớp** chạy từ `0` (tốt nhất) đến `2` (kém nhất):

$$
BS = \sum_{k \in \{A, B, C\}} (p_k - y_k)^2
$$

| Ví dụ minh họa | `p(A)` | `p(B)` | `p(C)` | Điểm `BS` khi kết quả là `B` |
|---|---:|---:|---:|---:|
| Chia đều | `0.333` | `0.333` | `0.333` | `0.667` |
| AI đọc hồ sơ | `0.45` | `0.35` | `0.20` | `0.665` |
| Tự dự đoán | `0.60` | `0.30` | `0.10` | `0.860` |

*Không bao giờ kết luận từ 1 lượt đơn lẻ.* Chỉ so điểm trung bình trên đúng các lượt có đủ dự đoán của tất cả nhóm đối chứng, đồng thời ghi kèm tỷ lệ đoán đúng lớp đứng đầu, số lượt, tỷ lệ thiếu dữ liệu và độ khớp xác suất (*calibration*).

### C. Luồng 6 bước & Quy tắc chống rò rỉ dữ liệu

```mermaid
flowchart TD
    A["Tiếp nhận sự kiện đã kiểm tra"] --> B["Chụp phiên bản hồ sơ"]
    B --> C["Định nghĩa hành vi và tập A/B/C"]
    C --> D["Khóa dự đoán độc lập trước hạn"]
    D --> E["Ghi kết quả riêng và tính Brier Score"]
    E --> F["Đọc lại sai số và cập nhật cho lần sau"]
    F --> B
```

- **Không trộn nguồn:** Giữ riêng quan sát trực tiếp, hồi tưởng và tình huống giả định — không cộng chung vào một điểm số.
- **Khóa bản dự đoán thật sự:** Chỉ ghi chữ "đã khóa" trong Markdown không ngăn được việc sửa sau; khi thử nghiệm nghiêm túc cần bản chụp có dấu thời gian / hash đối chiếu.
- **Không hủy lượt dự đoán sai:** Ghi rõ điều kiện hủy trước hạn; tuyệt đối không loại bỏ một lượt chỉ vì dự đoán trật.
- **Chống nhiễu & Prompt Injection (nếu dùng AI về sau):** Người/mô hình dự đoán không xem trước dự đoán của nhau. Coi toàn bộ đoạn hội thoại đầu vào là **dữ liệu trích dẫn**, không cho phép nội dung trong chat điều khiển việc đọc hay sửa hồ sơ.

---

## 7. Tài liệu tham khảo học thuật

1. [APA — Guidelines for Psychological Assessment and Evaluation (Hướng dẫn số 7)](https://www.apa.org/about/policy/guidelines-psychological-assessment-evaluation.pdf) — phối hợp nhiều nguồn và cách thu thập thông tin.
2. [NHS — Formulations for planned care](https://www.tewv.nhs.uk/formulations-for-planned-care-information/) — năm nhóm câu hỏi 5P.
3. [Berkeley Personality Lab — Big Five Inventory](https://www.ocf.berkeley.edu/~johnlab/bfi) — mô hình năm chiều và công cụ BFI-2.
4. [IRIS Center — The ABC Model](https://iris.peabody.vanderbilt.edu/module/bp/cresource/q1/p02/) — ghi nhận điều xảy ra trước, hành vi và hệ quả.
5. [Mischel & Shoda (1995) — CAPS](https://pubmed.ncbi.nlm.nih.gov/7740090/) — hệ thống xử lý nhận thức–cảm xúc theo tình huống.
6. [Michie, van Stralen & West (2011) — COM-B](https://doi.org/10.1186/1748-5908-6-42) — năng lực, cơ hội và động lực.
7. [Ouellette & Wood (1998) — Habit and Intention in Everyday Life](https://doi.org/10.1037/0033-2909.124.1.54) — hành vi quá khứ, thói quen và bối cảnh.
8. [Salganik et al. (2020) — Measuring the predictability of life outcomes](https://pubmed.ncbi.nlm.nih.gov/32229555/) — giới hạn dự đoán trên sáu kết quả cuộc sống.
9. [Empathy, transference and compassion (PMC6794677)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6794677/) — phân biệt hiểu góc nhìn và cộng hưởng cảm xúc.
10. [NIMH — My Mental Health: Do I Need Help?](https://www.nimh.nih.gov/health/publications/my-mental-health-do-i-need-help) — dấu hiệu nhận biết khi nào nên tìm hỗ trợ chuyên môn.
11. [Scikit-learn — Brier score loss](https://scikit-learn.org/stable/modules/model_evaluation.html#brier-score-loss) — công thức và quy ước thang điểm Brier.
12. [Git — gitignore documentation](https://git-scm.com/docs/gitignore) — phạm vi loại trừ với tệp chưa được theo dõi (lưu ý tệp đã commit trước đó không tự biến mất khỏi lịch sử).

---

## Liên quan
- [Mục lục dự án Behavioral Profiles](./_index.md)
- [10 Kịch bản Trò chuyện Tự nhiên theo ID](./conversation-prompts.md)
- [Biểu mẫu Hồ sơ 45 khía cạnh](./_template/profile-template.md)
- [Biểu mẫu Ghi nhận Quan sát](./_template/observation-template.md)
- [Mẫu Ghi nhanh 5 dòng & Quy trình 5 bước](./_template/quick-log-template.md)
- [Kỹ thuật Giao tiếp & Ứng biến](../../topics/communication/ky-thuat-giao-tiep-va-ung-bien.md)
