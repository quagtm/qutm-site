---
title: "SMC bài 3: Cách xác định đỉnh, đáy trong cấu trúc"
category: smart-money
order: 3
level: Trung cấp
date: 2026-12-07
excerpt: Đỉnh, đáy trong SMC không phải bất kỳ điểm cao thấp nào trên biểu đồ. Quy tắc hai điểm giúp bạn đánh dấu đỉnh đáy nhất quán, làm nền cho việc nhận diện phá vỡ cấu trúc.
keywords: [dinh day, swing high, swing low, cau truc, smc, xac dinh dinh day]
---

Trên biểu đồ có rất nhiều điểm cao thấp nhỏ. Nếu đánh dấu tất cả, bạn sẽ thấy cấu trúc bị phá vỡ liên tục và không biết tin vào đâu. SMC dùng một quy tắc nhất quán để chỉ chọn những đỉnh, đáy **có ý nghĩa cấu trúc**.

## Quy tắc trong xu hướng tăng

Khi giá đang tăng và tạo đỉnh mới, xác định hai điểm:

1. **Đáy mới (HL):** giá thấp nhất của **cây nến giảm gần nhất** trong nhịp tăng vừa tạo đỉnh cao hơn. Đây là nơi phe mua đã bảo vệ trước khi đẩy giá lên.
2. **Đỉnh mới (HH):** giá cao nhất của **cây nến cuối cùng** trước khi nhịp điều chỉnh bắt đầu.

Khi giá điều chỉnh xong và vượt đỉnh mới đó, lặp lại quy trình: tìm cây nến giảm gần nhất trong nhịp tăng mới để xác định đáy mới, và cây nến cuối trước nhịp điều chỉnh tiếp theo để xác định đỉnh mới.

<figure>
<svg viewBox="0 0 560 210" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro, sans-serif" font-size="12">
<g stroke-width="2">
<line x1="40" y1="150" x2="40" y2="185" stroke="#2f855a"/><rect x="33" y="155" width="14" height="22" fill="#2f855a"/>
<line x1="70" y1="125" x2="70" y2="165" stroke="#2f855a"/><rect x="63" y="130" width="14" height="28" fill="#2f855a"/>
<line x1="100" y1="128" x2="100" y2="160" stroke="#c53030"/><rect x="93" y="132" width="14" height="20" fill="#c53030"/>
<line x1="130" y1="90" x2="130" y2="150" stroke="#2f855a"/><rect x="123" y="98" width="14" height="44" fill="#2f855a"/>
<line x1="160" y1="60" x2="160" y2="105" stroke="#2f855a"/><rect x="153" y="66" width="14" height="32" fill="#2f855a"/>
<line x1="190" y1="70" x2="190" y2="110" stroke="#c53030"/><rect x="183" y="76" width="14" height="24" fill="#c53030"/>
<line x1="220" y1="92" x2="220" y2="128" stroke="#c53030"/><rect x="213" y="98" width="14" height="22" fill="#c53030"/>
</g>
<line x1="80" y1="160" x2="320" y2="160" stroke="#B87333" stroke-dasharray="5 4"/>
<line x1="150" y1="60" x2="320" y2="60" stroke="#B87333" stroke-dasharray="5 4"/>
<text x="330" y="64" fill="#2C2A28" font-weight="700">Đỉnh mới (HH)</text>
<text x="330" y="78" fill="#6B5A4D">Cao nhất của nến cuối trước điều chỉnh</text>
<text x="330" y="164" fill="#2C2A28" font-weight="700">Đáy mới (HL)</text>
<text x="330" y="178" fill="#6B5A4D">Thấp nhất của nến giảm gần nhất trong nhịp tăng</text>
</svg>
<figcaption>Quy tắc hai điểm trong xu hướng tăng.</figcaption>
</figure>

## Quy tắc trong xu hướng giảm

Đảo ngược hoàn toàn:

1. **Đỉnh mới (LH):** giá cao nhất của **cây nến tăng gần nhất** trong nhịp giảm vừa tạo đáy thấp hơn.
2. **Đáy mới (LL):** giá thấp nhất của **cây nến cuối cùng** trước khi nhịp hồi bắt đầu.

## Mẹo thực hành

- **Xuống khung nhỏ hơn để nhìn rõ.** Trên biểu đồ ngày, cây nến giảm gần nhất có thể khó thấy. Chuyển xuống khung giờ để xác định chính xác điểm thấp nhất.
- **Chỉ cập nhật khi cấu trúc bị phá.** Đỉnh, đáy chỉ được dời đi khi giá phá vỡ chúng theo đúng quy tắc ở bài 4. Một nhịp điều chỉnh không phá đáy thì đáy cũ vẫn giữ nguyên.
- **Phá vỡ giả không tạo đỉnh đáy mới.** Nếu giá vượt đỉnh trong thoáng chốc rồi quay lại, đỉnh cũ vẫn là đỉnh tham chiếu.
- **Luyện tập trên dữ liệu quá khứ.** Mở biểu đồ cổ phiếu bạn quen, che phần bên phải, kéo từng phiên và đánh dấu đỉnh đáy theo quy tắc. Sau 20-30 lần, mắt bạn sẽ tự nhận ra.

> Đánh dấu đỉnh đáy đúng là bước nhàm chán nhất nhưng quan trọng nhất của SMC. Toàn bộ việc xác định phá vỡ cấu trúc, vùng order block và điểm cắt lỗ đều dựa trên những đường kẻ này.
