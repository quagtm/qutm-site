---
title: Đọc biểu đồ nến Nhật từ con số 0
category: phan-tich-ky-thuat
order: 1
level: Cơ bản
date: 2026-12-01
excerpt: Mỗi cây nến kể lại cuộc giằng co giữa người mua và người bán trong một phiên. Hiểu được 4 mức giá và hình dáng thân, bóng nến là bước đầu tiên của phân tích kỹ thuật.
keywords: [nen nhat, candlestick, than nen, bong nen, doji, hammer]
---

Biểu đồ nến Nhật là loại biểu đồ phổ biến nhất trên các ứng dụng giao dịch. So với biểu đồ đường, nến cho bạn thấy nhiều thông tin hơn trong cùng một khoảng không: giá mở cửa, cao nhất, thấp nhất, đóng cửa, và quan trọng hơn là **ai đang thắng thế** trong phiên đó.

## Cấu tạo một cây nến

Mỗi cây nến được tạo từ 4 mức giá của một khung thời gian (1 ngày, 1 tuần, 15 phút...):

- **Giá mở cửa (Open)** và **giá đóng cửa (Close)** tạo thành **thân nến**.
- **Giá cao nhất (High)** và **giá thấp nhất (Low)** tạo thành **bóng nến** (râu nến) phía trên và phía dưới.

<figure>
<svg viewBox="0 0 520 220" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro, sans-serif" font-size="13">
<line x1="130" y1="20" x2="130" y2="200" stroke="#2f855a" stroke-width="2"/>
<rect x="105" y="60" width="50" height="100" fill="#2f855a" rx="3"/>
<text x="165" y="24" fill="#2C2A28">Cao nhất</text><text x="165" y="64" fill="#2C2A28">Đóng cửa</text>
<text x="165" y="160" fill="#2C2A28">Mở cửa</text><text x="165" y="204" fill="#2C2A28">Thấp nhất</text>
<text x="88" y="215" fill="#6B5A4D" font-weight="700">NẾN TĂNG</text>
<line x1="390" y1="20" x2="390" y2="200" stroke="#c53030" stroke-width="2"/>
<rect x="365" y="60" width="50" height="100" fill="#c53030" rx="3"/>
<text x="425" y="24" fill="#2C2A28">Cao nhất</text><text x="425" y="64" fill="#2C2A28">Mở cửa</text>
<text x="425" y="160" fill="#2C2A28">Đóng cửa</text><text x="425" y="204" fill="#2C2A28">Thấp nhất</text>
<text x="350" y="215" fill="#6B5A4D" font-weight="700">NẾN GIẢM</text>
</svg>
<figcaption>Nến tăng: đóng cửa cao hơn mở cửa. Nến giảm: đóng cửa thấp hơn mở cửa.</figcaption>
</figure>

Trên đa số ứng dụng tại Việt Nam, nến tăng có màu xanh và nến giảm có màu đỏ. Một số nền tảng quốc tế dùng màu ngược lại, nên bạn hãy kiểm tra cài đặt trước khi đọc.

## Thân nến nói gì

- **Thân dài**: một phe áp đảo rõ ràng. Nến xanh thân dài sau một vùng tích lũy thường là dấu hiệu dòng tiền vào mạnh.
- **Thân ngắn**: hai phe cân bằng, thị trường đang lưỡng lự.
- **Không có thân (Doji)**: giá đóng cửa gần như bằng giá mở cửa. Doji xuất hiện sau một chuỗi tăng hoặc giảm dài là tín hiệu cảnh báo động lực đang yếu đi.

## Bóng nến nói gì

Bóng nến cho biết giá đã đi đến đâu nhưng **không giữ được**.

- **Bóng dưới dài**: trong phiên giá bị bán mạnh, nhưng lực mua kéo giá trở lại. Đây là dấu hiệu có người mua đỡ giá ở vùng thấp.
- **Bóng trên dài**: giá từng tăng cao nhưng bị bán ngược xuống, cho thấy áp lực chốt lời hoặc cung lớn ở vùng giá cao.

## Ba mẫu nến đơn nên biết đầu tiên

| Mẫu nến | Hình dạng | Ý nghĩa thường gặp |
|---|---|---|
| Búa (Hammer) | Thân nhỏ ở trên, bóng dưới dài gấp 2 lần thân trở lên | Xuất hiện cuối xu hướng giảm, gợi ý lực mua quay lại |
| Sao băng (Shooting Star) | Thân nhỏ ở dưới, bóng trên dài | Xuất hiện cuối xu hướng tăng, cảnh báo áp lực bán |
| Nhấn chìm (Engulfing) | Nến sau có thân bao trùm toàn bộ thân nến trước | Tín hiệu đảo chiều khi đi kèm khối lượng lớn |

## Sai lầm hay gặp khi đọc nến

1. **Đọc một cây nến tách rời bối cảnh.** Một cây búa giữa xu hướng tăng không có nhiều ý nghĩa. Mẫu nến chỉ có giá trị khi xuất hiện ở vùng hỗ trợ, kháng cự hoặc sau một xu hướng rõ ràng.
2. **Bỏ qua khối lượng.** Nến đảo chiều với khối lượng thấp hơn trung bình thường dễ thất bại.
3. **Hành động trước khi nến đóng cửa.** Trong phiên, một cây búa có thể biến thành nến giảm thân dài vào phiên ATC. Hãy chờ nến hoàn thành.

> Nguyên tắc thực chiến: mẫu nến là **tín hiệu cần xác nhận**, không phải lệnh mua bán. Hãy kết hợp với vùng giá và khối lượng trước khi ra quyết định.
