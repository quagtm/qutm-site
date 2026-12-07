---
title: "SMC bài 6: Order block, breaker block và vùng mất cân bằng"
category: smart-money
order: 6
level: Nâng cao
date: 2026-12-07
excerpt: Order block là vùng giá tổ chức đã đặt lệnh lớn trước cú phá vỡ cấu trúc. Cách nhận diện order block thường, breaker block và ba mẹo chọn vùng có xác suất cao.
keywords: [order block, ob, breaker block, fvg, imbalance, vung mat can bang, vung cung cau]
---

Order block (khối lệnh) là vùng giá mà tổ chức đã đặt lệnh lớn ngay trước một cú phá vỡ cấu trúc. Vì không thể khớp hết khối lượng trong một lần, họ thường để lại một phần lệnh chờ ở đó. Khi giá quay lại vùng này, lực mua (hoặc bán) còn lại sẽ đẩy giá đi tiếp. Đây là nơi SMC tìm điểm vào lệnh.

## Order block thông thường

<figure>
<svg viewBox="0 0 560 220" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro, sans-serif" font-size="12">
<g stroke-width="2">
<line x1="60" y1="80" x2="60" y2="120" stroke="#c53030"/><rect x="53" y="86" width="14" height="22" fill="#c53030"/>
<line x1="90" y1="100" x2="90" y2="150" stroke="#c53030"/><rect x="83" y="106" width="14" height="34" fill="#c53030"/>
<line x1="120" y1="55" x2="120" y2="150" stroke="#2f855a"/><rect x="113" y="62" width="14" height="78" fill="#2f855a"/>
<line x1="150" y1="30" x2="150" y2="70" stroke="#2f855a"/><rect x="143" y="36" width="14" height="28" fill="#2f855a"/>
</g>
<rect x="78" y="106" width="300" height="34" fill="#B87333" fill-opacity=".18" stroke="#B87333"/>
<line x1="78" y1="123" x2="378" y2="123" stroke="#B87333" stroke-dasharray="4 4"/>
<polyline points="160,40 220,60 260,100 300,118 340,70 380,30" fill="none" stroke="#2C2A28" stroke-width="2"/>
<text x="390" y="112" fill="#2C2A28" font-weight="700">Order block tăng</text>
<text x="390" y="127" fill="#6B5A4D">Nến giảm cuối cùng trước</text>
<text x="390" y="142" fill="#6B5A4D">cú tăng mạnh phá cấu trúc</text>
<text x="390" y="160" fill="#B87333">Đường đứt: mức 50%</text>
<text x="40" y="200" fill="#6B5A4D">Giá quay về vùng order block rồi tiếp tục tăng</text>
</svg>
<figcaption>Order block tăng: vùng của cây nến giảm cuối cùng, ngay trước cây nến tăng mạnh nuốt trọn nó.</figcaption>
</figure>

**Order block tăng** gồm hai nến: một nến giảm, theo sau là một nến tăng mạnh có thân **lớn hơn** nến giảm. Vùng order block là phạm vi của cây nến giảm đó. Cú tăng mạnh phía sau thường dẫn tới phá vỡ cấu trúc.

**Order block giảm** ngược lại: nến tăng cuối cùng trước một nến giảm mạnh có thân lớn hơn.

## Breaker block

Breaker block hình thành sau một cú **quét thanh khoản** (bài 5):

- **Breaker block tăng:** giá tạo đáy thấp hơn để quét thanh khoản phía dưới, sau đó tăng mạnh vượt qua đỉnh gần nhất. Vùng đỉnh vừa bị vượt qua (vốn là kháng cự) trở thành vùng hỗ trợ. Khi giá quay lại kiểm tra vùng này, đó là cơ hội mua.
- **Breaker block giảm:** giá tạo đỉnh cao hơn để quét thanh khoản phía trên, rồi giảm mạnh thủng đáy gần nhất. Vùng đáy vừa thủng trở thành kháng cự.

Breaker block thường đáng tin hơn order block thông thường vì nó xác nhận rằng tổ chức đã gom xong thanh khoản và đảo chiều.

## Ba mẹo chọn order block chất lượng

### Mẹo 1: Chỉ giao dịch order block thuận cấu trúc

Order block tăng chỉ có giá trị khi cấu trúc trên khung lớn đang tăng hoặc vừa chuyển sang tăng (có BOS lên). Order block tăng xuất hiện giữa một cấu trúc giảm rất dễ bị xuyên thủng. Khi cấu trúc vừa bị phá, hãy chờ cấu trúc mới xác nhận (một đỉnh cao hơn) rồi mới tìm điểm mua.

### Mẹo 2: Chọn order block gắn với điểm phá vỡ cấu trúc

Xác định điểm BOS trên khung trung gian (ví dụ khung ngày), sau đó xuống khung nhỏ hơn (khung giờ) để tìm order block nằm **ngay dưới điểm BOS** nếu đang tìm điểm mua. Order block trực tiếp tạo ra cú phá vỡ là vùng có xác suất cao nhất.

### Mẹo 3: Dùng vùng mất cân bằng để xác nhận

Khi giá chạy rất mạnh qua ba cây nến liên tiếp, giữa giá cao nhất của nến thứ nhất và giá thấp nhất của nến thứ ba có thể xuất hiện một **khoảng trống** không có giao dịch qua lại. Đây là vùng **mất cân bằng** (imbalance, hay FVG - Fair Value Gap). Giá thường có xu hướng quay lại lấp vùng này. Order block nằm sát hoặc chồng lên vùng mất cân bằng là vùng vào lệnh đặc biệt mạnh.

## Đặt lệnh tại order block

- **Điểm vào:** cạnh trên của order block, hoặc mức 50% của vùng để có tỷ lệ lợi nhuận trên rủi ro tốt hơn (xem bài 8).
- **Cắt lỗ:** dưới cạnh dưới của order block hoặc dưới đáy cấu trúc gần nhất, kèm một khoảng đệm nhỏ.
- **Chốt lời:** đỉnh gần nhất hoặc vùng thanh khoản phía trên (đỉnh bằng).

> Order block càng "mới" (chưa bị giá quay lại kiểm tra) càng mạnh. Một vùng đã bị chạm nhiều lần thường đã cạn lệnh chờ.
