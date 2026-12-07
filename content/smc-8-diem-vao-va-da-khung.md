---
title: "SMC bài 8: Ba kiểu điểm vào lệnh và quy trình đa khung thời gian"
category: smart-money
order: 8
level: Nâng cao
date: 2026-12-07
excerpt: Điểm vào thông thường, rủi ro và thận trọng - ưu nhược điểm của từng kiểu. Kết hợp với bộ khung tuần, ngày, giờ thành quy trình giao dịch SMC hoàn chỉnh cho cổ phiếu Việt Nam.
keywords: [diem vao lenh, entry, da khung thoi gian, multi timeframe, rr, quy trinh smc]
---

Bài cuối của chuỗi ghép tất cả các mảnh lại thành một quy trình: chọn khung thời gian, xác định cấu trúc, tìm order block và chọn kiểu vào lệnh phù hợp với tính cách của bạn.

## Ba kiểu điểm vào lệnh

| Kiểu | Cách vào | Ưu điểm | Nhược điểm |
|---|---|---|---|
| Thông thường | Đặt lệnh chờ tại cạnh của order block | Dễ khớp lệnh | Tỷ lệ lợi nhuận trên rủi ro thấp hơn, giá dễ quay lại chạm cắt lỗ |
| Rủi ro | Đặt lệnh tại mức 50% của order block | Tỷ lệ lợi nhuận trên rủi ro cao hơn rõ rệt | Hay bị lỡ tín hiệu vì giá đảo chiều trước khi chạm 50% |
| Thận trọng | Chờ giá vào order block, tạo một BOS rõ ràng trên khung nhỏ, rồi vào tại order block mới | Lọc bỏ nhiều giao dịch xấu | Có thể bỏ lỡ một số cơ hội tốt |

### Điểm vào thông thường

Đơn giản nhất: xác định order block, đặt lệnh mua tại cạnh trên của vùng, cắt lỗ dưới cạnh dưới. Phù hợp người mới, nhưng nên đặt kỳ vọng lợi nhuận vừa phải (khoảng 2-3 lần rủi ro).

### Điểm vào rủi ro

Đặt lệnh tại giữa order block. Khoảng cắt lỗ ngắn đi một nửa, nên cùng một mục tiêu chốt lời, tỷ lệ lợi nhuận trên rủi ro tăng gấp đôi. Đổi lại, nhiều lần giá chỉ chạm cạnh trên rồi tăng luôn mà không khớp lệnh. Cần kiểm chứng trên dữ liệu quá khứ trước khi dùng.

### Điểm vào thận trọng

Khi giá chạm order block trên khung giờ, chưa mua ngay. Chờ một cú **phá vỡ cấu trúc lên rõ ràng** trên khung giờ, với hai điều kiện:

1. Cây nến phá vỡ có **thân lớn**.
2. **Không có bóng dài** ngược chiều tại thời điểm phá vỡ. Bóng dài cho thấy lực phản công vẫn còn, cú phá vỡ chưa chắc chắn.

Sau đó xác định order block mới tạo ra cú phá vỡ đó và đặt lệnh tại đây. Kiểu này phù hợp nhất với cổ phiếu Việt Nam, vì T+2 khiến bạn không thể thoát nhanh nếu vào sai.

## Chọn bộ khung thời gian

| Phong cách | Khung xu hướng | Khung xác nhận | Khung vào lệnh |
|---|---|---|---|
| Đầu tư trung hạn (vài tuần đến vài tháng) | Tháng | Tuần | Ngày |
| Swing cổ phiếu (vài ngày đến vài tuần) | Tuần | Ngày | Giờ |
| Phái sinh VN30 trong ngày | 4 giờ | 1 giờ | 15 phút |

Hai khung lớn dùng để xác định xu hướng, cấu trúc và động lượng. Khung nhỏ nhất chỉ dùng để tìm điểm vào.

## Quy trình SMC hoàn chỉnh (ví dụ swing cổ phiếu)

**Bước 1. Khung tuần:** xác định cấu trúc. Chỉ tìm điểm mua khi cấu trúc tuần đang tăng, hoặc vừa có phá vỡ cấu trúc chuyển sang tăng. Đánh dấu các vùng thanh khoản lớn và bối cảnh Wyckoff nếu có.

**Bước 2. Khung ngày:** xác nhận cấu trúc cùng chiều. Đánh dấu đỉnh đáy theo quy tắc bài 3, chờ một BOS lên bằng thân nến. Quan sát động lượng: nến tăng thân dài, nến có bóng dưới dài tại vùng hỗ trợ là dấu hiệu lực mua tốt.

**Bước 3. Khung giờ:** tìm order block tạo ra cú BOS trên khung ngày, ưu tiên vùng trùng với vùng mất cân bằng. Chọn một trong ba kiểu vào lệnh.

**Bước 4. Đặt kế hoạch:**

- Cắt lỗ dưới order block hoặc dưới đáy cấu trúc gần nhất.
- Chốt lời tại đỉnh gần nhất trên khung ngày hoặc vùng đỉnh bằng phía trên.
- Chỉ vào lệnh khi tỷ lệ lợi nhuận trên rủi ro từ 3 lần trở lên.
- Tính khối lượng mua theo quy tắc rủi ro 1-2% tài khoản.

**Bước 5. Quản lý lệnh:** khi giá đạt khoảng 1,5-2 lần rủi ro, có thể chốt một phần và dời cắt lỗ về hòa vốn. Phần còn lại để chạy tới mục tiêu.

## Lời kết cho chuỗi SMC

SMC giúp bạn nhìn biểu đồ bằng con mắt của người có vốn lớn: họ cần thanh khoản, họ để lại dấu chân, và họ bảo vệ vùng giá đã vào lệnh. Nhưng không có phương pháp nào thắng mọi lệnh. Hãy:

1. Luyện đánh dấu cấu trúc trên dữ liệu quá khứ ít nhất 50 lần trước khi dùng tiền thật.
2. Ghi nhật ký từng giao dịch: khung thời gian, order block, kiểu vào lệnh, kết quả.
3. Giữ kỷ luật cắt lỗ. Một hệ thống có tỷ lệ lợi nhuận trên rủi ro 1:3 chỉ cần thắng khoảng 30% số lệnh là đã có lãi, nhưng chỉ khi mỗi lệnh thua được cắt đúng kế hoạch.

> Bạn muốn áp dụng SMC vào danh mục đang nắm giữ? Gửi danh mục qua Zalo, tôi sẽ cùng bạn đánh dấu cấu trúc và vùng giá đáng chú ý cho từng mã.
