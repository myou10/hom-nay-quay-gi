# Sài Gòn ăn gì, đi đâu

Vòng quay giúp chọn món ăn hoặc chỗ đi chơi ở TP.HCM.

Web: https://myou10.github.io/saigon-an-gi-di-dau/

## Cấu trúc thư mục

Trang chạy hoàn toàn trên trình duyệt, không có server. Thứ gần với "backend" nhất là
thư mục `js/data` (dữ liệu) và `js/core` (logic xử lý), tách riêng khỏi phần giao diện `js/ui`.

```
index.html              Khung HTML của trang, không chứa CSS hay JS
styles/
  theme.css             Màu sắc, font, kiểu nền chung (đổi màu: sửa biến trong :root)
  layout.css            Bố cục trang, chia cột, responsive
  components.css        Kiểu cho từng thành phần: tab, chip, vòng quay, vé, nút...
js/
  main.js               Điểm khởi động, nối các phần lại với nhau
  data/                 DỮ LIỆU (chỉ chứa dữ liệu, không có logic)
    foods.js            Danh sách món ăn
    places.js           Danh sách địa điểm
    labels.js           Nhãn cho mã giá, bữa, kiểu, khu vực
    texts.js            Câu chữ thay đổi theo tab
  core/                 LOGIC (không đụng tới giao diện)
    state.js            Trạng thái chung: tab, bộ lọc, thích, loại, lịch sử
    storage.js          Đọc/ghi localStorage
    catalog.js          Gộp dữ liệu + món tự thêm, lọc theo bộ lọc
    picker.js           Chọn ngẫu nhiên có trọng số
    history.js          Ghi lịch sử kết quả
  ui/                   GIAO DIỆN (mỗi khu trên màn hình một file)
    filters.js          Hàng chip bộ lọc
    wheel.js            Vẽ và quay vòng quay
    result.js           Vé kết quả và các nút Maps, Thích, Loại, Sao chép
    trio.js             Bốc 3 lựa chọn
    lists.js            Lịch sử, thêm món riêng, trả lại món đã loại
    toast.js            Thông báo nhỏ
  utils/
    dom.js              Hàm tiện ích: lấy phần tử, thoát ký tự HTML
```

## Muốn sửa gì thì mở file nào

| Muốn | Mở file |
|---|---|
| Thêm / sửa / xoá món ăn | `js/data/foods.js` |
| Thêm / sửa / xoá địa điểm | `js/data/places.js` |
| Thêm khu vực, kiểu địa điểm, mức giá | `js/data/labels.js` |
| Đổi tiêu đề, câu chữ theo tab | `js/data/texts.js` |
| Đổi màu, font | `styles/theme.css` |
| Đổi cách ưu tiên món thích / món trời mưa | `js/core/picker.js` |
| Đổi cách lọc | `js/core/catalog.js` |
| Đổi số ô, tốc độ quay | `js/ui/wheel.js` (nhớ sửa cả thời gian `transition` của `#w` trong `styles/components.css`) |

## Chạy thử trên máy

Trang dùng JavaScript module, nên **không mở trực tiếp file `index.html`** bằng cách bấm đúp
(trình duyệt sẽ chặn). Hãy chạy một server tĩnh trong thư mục này, ví dụ:

```
python -m http.server 8000
```

rồi mở http://localhost:8000
