# Website chứng khoán QuangWdautu

Website kiến thức chứng khoán (PTKT, PTCB, nhập môn, quản trị vốn).

## Thêm bài viết
Tạo file `.md` mới trong `content/` với phần đầu:

```
---
title: Tiêu đề bài
category: phan-tich-ky-thuat   # hoặc phan-tich-co-ban, nhap-mon, quan-tri-von
order: 8
level: Cơ bản
date: 2026-12-10
excerpt: Mô tả ngắn 1-2 câu.
---
Nội dung bài viết (markdown)...
```

Đẩy lên GitHub, Vercel sẽ tự build và cập nhật.

## Sửa thông tin liên hệ
Sửa `site.config.json` (số điện thoại, Zalo, Facebook, TikTok, YouTube, link mở tài khoản).

## Chạy thử trên máy
`npm install && npm run build` rồi mở thư mục `public/`.

## Video phân tích cổ phiếu (YouTube)
Trong `site.config.json`:
- `stockVideoPlaylist`: dán ID playlist video phân tích cổ phiếu (phần sau `list=` trong link playlist), hoặc
- `stockVideos`: danh sách từng video, ví dụ `[{ "id": "abc123XYZ", "ticker": "FPT", "title": "Phân tích FPT 2026" }]`

Để trống cả hai thì web tự hiện video mới nhất của kênh.


## Bản tin PTKT hằng ngày

Mỗi bản tin gồm 2 file:

1. `content/ban-tin-YYYY-MM-DD.md` (ngày là phiên mà bản tin lập chiến lược), frontmatter:
   `title`, `category: ban-tin-ptkt`, `date` (ngày đăng), `session: Phiên dd/mm/yyyy`, `ticker`, `excerpt`, `keywords`.
   Nội dung: `## Thị trường phiên ...`, `## Chiến lược phiên ...`, `## Cổ phiếu tâm điểm: MÃ` rồi dòng `<!--card:YYYY-MM-DD-MÃ.json-->`.
2. `data/ban-tin/YYYY-MM-DD-MÃ.json` cho thẻ phân tích (vẽ bằng `card.mjs`):
   - `ticker`, `name`, `exchange` (HOSE/UPCOM; từ 28/12/2026 cổ phiếu niêm yết HNX đã chuyển sang HOSE), `sector`, `date` (dd/mm/yyyy phiên dữ liệu), `sessions` (số phiên hiển thị, 40-60)
   - `ohlcv`: `[[dd/mm/yyyy, open, high, low, close, volume], ...]` từ cũ đến mới, giá đồng, tối thiểu 70 phiên
   - `zones`: `[{type: "supply"|"demand", lo, hi, label, from: "dd/mm/yyyy"}]`
   - `marks`: `[{date, text, at: "high"|"low"}]` (ví dụ Đỉnh, Đáy, LH, HL), `choch`: `{date, level}`
   - `sections`: 3 ô `[{title, items: [html]}]` (Cấu trúc SMC, Price action, Đường QW); dùng `<span class="g">` xanh, `<span class="r">` đỏ, `<b>` đậm
   - `plan`: `{buy, t1, t2, stop, note}`
   MA20, MA50, đường QW, RSI14, KL TB20, tín hiệu QW, trần/sàn được tính tự động.

`scripts/bt_prepare.py <file SSI>` chuyển dữ liệu giá SSI sang mảng `ohlcv` và in tóm tắt chỉ báo.

Tô màu mã cổ phiếu trong bản tin (tự động khi build): viết mã kèm % thay đổi trong ngoặc, ví dụ `VPB (-4,3%)`, `VJC (+3,6%)`, `REE (0,0%)`. Tăng hiện màu xanh, giảm màu đỏ, đứng giá tham chiếu màu vàng cam. `MÃ tăng trần` thành xanh, `MÃ giảm sàn` thành đỏ, `MÃ đứng giá` thành vàng cam. Các lần nhắc lại cùng mã trong bài dùng chung màu.
