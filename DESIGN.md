# DESIGN – Hôm Nay Quay Gì

Thiết kế riêng của dự án này; không dùng chung với CorkBoard, Portfolio hay `03_MKT`.
Nguồn sự thật là `styles/theme.css` (biến trong `:root`). File này mô tả lại để đọc nhanh; khi đổi màu, sửa `theme.css` trước rồi cập nhật bảng dưới.

## Phong cách
"Cozy UI" kiểu sticker trên **cửa sổ máy tính / trình duyệt cổ** màu pastel:
- Viền tím mận dày, bóng đặc phía dưới như sticker dán.
- Nền trời lavender chuyển hồng, rải sao / trăng / tim pixel, phủ vân giấy mờ (tắt trên điện thoại và khi bật giảm chuyển động).
- Khung chính có thanh tiêu đề + 3 nút cửa sổ, dải sọc 4 màu; 3 tab Ăn gì / Đi đâu / Làm gì là tab trình duyệt.
- Ảnh minh hoạ nằm trong khung máy ảnh số ("Myou - Cam"), mỗi tab một màu thân máy.
- Linh vật: capybara vẽ SVG tự làm.
- Có chế độ sáng / tối (nút 🌙/☀️, mặc định theo máy). Mỗi màu dùng `light-dark(sáng, tối)`.

## Màu (sáng / tối)

| Vai trò | Biến | Sáng | Tối |
|---|---|---|---|
| Nền trời trên | `--sky-top` | #c9d0f3 | #2b2d4f |
| Nền trời giữa | `--sky-mid` | #f7d0da | #3d2c45 |
| Nền trang | `--bg` | #fff7ef | #1f1b26 |
| Chữ chính (tím mận) | `--ink` | #4f2f42 | #f6eae4 |
| Chữ phụ | `--soft` | #97707f | #c9b0bd |
| Thẻ | `--card` | #fffdf8 | #2b2533 |
| Kem | `--cream` | #fff6ec | #342c38 |
| Hồng | `--pink` / `--pink-soft` | #ffdce3 / #ffedf0 | #4a2f3b / #3c2a33 |
| Xanh cỏ | `--green` / `--green-soft` | #d5ecc2 / #e9f5df | #2e3d2c / #283325 |
| Xanh baby | `--sky` | #d6e4fb | #2a3350 |
| Đào | `--peach` | #ffe3d2 | #45302a |
| Bơ | `--butter` | #fff2bf | #403a26 |
| Viền sticker | `--outline` | #6e3a52 | #c9a3b6 |
| Đường kẻ | `--line` | #ecd6c7 | #4c3f45 |
| Thanh tiêu đề | `--win-bar` | #ffd3dc | #5a3346 |
| Sọc 1–4 | `--stripe-1..4` | #ffd3dc #cfe0fb #d5ecc2 #ffe0cc | #5a3346 #33405f #34482f #55392f |
| Máy ảnh Ăn gì / Đi đâu / Làm gì | `--cam-an/di/lam` | #fbe7a1 #cfe0fb #ffd3dc | #eadb9f #bccfee #f0c4d0 |

**Màu nhấn (nút chính, viền focus):** `--accent` #f29bb2 (hồng má), `--accent-dark` #c9657f, chữ trên nút `--on-accent` #4f2f42 (tím mận, không dùng chữ trắng trên hồng).

## Biểu tượng web
- `icon.svg` + `icon-192.png` / `icon-512.png`: vòng quay 4 màu pastel (hồng, xanh baby, đào, xanh cỏ), tâm hồng #f28aa6, kim vàng #ffd966 ở đỉnh, vành tím mận #6e3a52 dày, nền trong suốt (không khung vuông) để to và rõ ở 16px. Đổi icon thì tăng `?v=` ở 2 thẻ link trong `index.html`.

## Chữ
- **Be Vietnam Pro** (400–800, Google Fonts): chữ chính, 16px, dòng 1.55. Tiêu đề h1 800, `clamp(30px, 4.6vw, 44px)`. Nút, tab thường 700.
- **VT323** (`--pixel`): chữ pixel cho tên cửa sổ (30px), thanh địa chỉ, nút cửa sổ. Phải là font có dấu tiếng Việt (Pixelify Sans không có).
- Ô nhập luôn ≥16px để điện thoại không tự phóng to.

## Hình khối
- Bo góc: `--radius-lg` 32px (khung lớn), `--radius` 24px, `--radius-sm` 16px; nút vuông 12–14px; chip bo tròn 999px.
- Viền 2–2,5px màu `--outline`.
- Bóng sticker: `--shadow` (đặc 5px + mềm), `--shadow-hover` (đặc 8px). Nút icon: bóng đặc 3–4px, bấm xuống thì dịch 2px.
- Focus: viền 3px `--accent`, cách 3px.

## Chuyển động
- Đổi tab: nội dung hiện dần, trượt lên 8px, 0,3s.
- Tôn trọng "giảm chuyển động": tắt hiệu ứng trang trí (vân giấy, tim bay, sao xoay, hiệu ứng mùa).

## Hiệu ứng mùa (`js/ui/seasonFx.js`, `js/ui/snowGround.js`)
- Tuyết 01/11–31/12: hạt tròn trắng **không viền** + bông tuyết 6 cánh trắng **viền tím mận mờ** `rgba(110,58,82,.55)` như sticker.
- Cuối trang mùa tuyết: dải đụn tuyết (`--snow`, `--snow-shade`, viền `--outline`), 2 cây thông đội tuyết (`--pine`) bên trái, người tuyết quàng khăn `--accent`, mũi `--carrot` bên phải. Hình tĩnh, có bản sáng/tối.
- Người tuyết (mùa tuyết) có tay cành củi màu `--twig`, viền `--outline`.
- Cuối trang mùa hoa: bãi cỏ `--green` / `--green-soft` viền `--outline`, cây mai (trái) + cây đào (phải) thân nâu #9a6b4f, viền `--outline` (`js/ui/blossomTree.js`, chung với CorkBoard).
- Hoa mai (vàng #ffcf33) + hoa đào (hồng #ff9fbb, cánh khía chữ V) rơi, lật nhẹ: 01/01 → hết Mùng 5 Tết âm lịch. Viền tím mận mờ.
- Pháo hoa ~8 giây khi mở trang vào Mùng 1 Tết dương (01/01) và Mùng 1 Tết âm lịch, nổ ở phần trên trang; màu đậm: #ff3b5c #ffb000 #ff5fa2 #3f86f0 #2fbf64 #a35cf2.
- Nút ❄️/🌸 (icon-btn) cạnh nút sáng/tối; tắt thì mờ + gạch chéo, nhớ ở `sgq-season-fx`. Canvas z-index 45.
- Khổ 561–900px: hàng nút lên trên, 3 tab hàng dưới (trước đã tràn).

## Nguyên tắc khi sửa
- Thêm màu mới thì thêm biến vào `:root` với cả bản sáng và tối; không viết mã màu cứng trong `layout.css` / `components.css`.
- Thử cả 375px và màn rộng, sáng và tối.
