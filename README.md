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
