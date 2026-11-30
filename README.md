# Sài Gòn ăn gì, đi đâu

Vòng quay giúp chọn món ăn, chỗ đi chơi hoặc việc để làm ở TP.HCM.
Ba tab: **Ăn gì** (món ăn), **Đi đâu** (địa điểm, kèm gợi ý làm gì ở đó), **Làm gì** (hoạt động không cần địa điểm cụ thể).

Web: https://myou10.github.io/saigon-an-gi-di-dau/

## Cấu trúc thư mục

Trang chạy hoàn toàn trên trình duyệt, không có server. Thứ gần với "backend" nhất là
thư mục `js/data` (dữ liệu) và `js/core` (logic xử lý), tách riêng khỏi phần giao diện `js/ui`.

```
index.html              Khung HTML của trang, không chứa CSS hay JS
styles/
  theme.css             Bảng màu, font, nền trời, viền sticker (đổi màu: sửa biến trong :root)
  layout.css            Bố cục: đầu trang, bộ lọc, 1 khung chính (vòng quay | kết quả), số liệu, lịch sử
  components.css        Kiểu cho từng thành phần: khung, tab, chip, vòng quay, bé thỏ, danh sách chỗ, nút...
js/
  main.js               Điểm khởi động, nối các phần lại với nhau
  data/                 DỮ LIỆU (chỉ chứa dữ liệu, không có logic)
    foods.js            Danh sách món ăn
    places.js           Danh sách địa điểm: gợi ý "làm gì ở đây" (todo), toạ độ (geo) để tính khoảng cách
    activities.js       Danh sách hoạt động cho tab Làm gì; spots = địa điểm cụ thể nên đến, nearby = từ khoá tìm trên Maps
    labels.js           Nhãn cho mã giá, bữa, kiểu, khu vực, nhóm hoạt động, đi với ai
    texts.js            Câu chữ theo tab, lời chào, câu bé thỏ nói
  core/                 LOGIC (không đụng tới giao diện)
    state.js            Trạng thái chung: tab, bộ lọc, thích, loại, lịch sử
    storage.js          Đọc/ghi localStorage, xoá hết khi bấm nút 🔄 Làm mới dữ liệu
    catalog.js          Gộp dữ liệu + món tự thêm, lọc theo bộ lọc
    picker.js           Chọn ngẫu nhiên có trọng số
    history.js          Ghi lịch sử kết quả, đếm số lần đã chốt
  ui/                   GIAO DIỆN (mỗi khu trên màn hình một file)
    filters.js          Hàng chip bộ lọc
    wheel.js            Vẽ và quay vòng quay
    mascot.js           Bé thỏ linh vật: câu nói và nhún nhảy theo tình huống
    stats.js            3 thẻ số liệu, số chạy dần lên
    listDialog.js       Khung "Xem toàn bộ danh sách": tìm kiếm, xem cả món đã loại
    result.js           Vé kết quả và các nút Maps, Thích, Loại, Sao chép
    trio.js             Bốc 3 lựa chọn
    lists.js            Lịch sử, thêm món riêng, trả lại món đã loại
    toast.js            Thông báo nhỏ
  utils/
    dom.js              Hàm tiện ích: lấy phần tử, thoát ký tự HTML
    maps.js             Tạo link Google Maps: theo tên, quanh bạn (~10 km), quanh một địa điểm
    location.js         Xin vị trí khi người dùng bấm "Dùng vị trí của tôi" (chỉ giữ trong lúc mở trang)
    geo.js              Tính khoảng cách (km) giữa người dùng và một địa điểm
```

## Muốn sửa gì thì mở file nào

| Muốn | Mở file |
|---|---|
| Thêm / sửa / xoá món ăn | `js/data/foods.js` |
| Thêm / sửa / xoá địa điểm, sửa gợi ý "làm gì ở đây" | `js/data/places.js` |
| Thêm / sửa / xoá hoạt động, đổi danh sách "Làm ở đâu" (`spots`, ghi đúng tên trong places.js) hay từ khoá tìm trên Maps (`nearby`) | `js/data/activities.js` |
| Sửa toạ độ một địa điểm (`geo: [vĩ độ, kinh độ]`, lấy từ Google Maps: bấm chuột phải vào điểm) | `js/data/places.js` |
| Đổi bán kính liệt kê "Làm ở đâu" (mặc định 10 km) | `MAX_KM` trong `js/ui/result.js` |
| Đổi các loại quán ăn gợi ý quanh địa điểm (Việt, Hàn, Thái...) | `FOOD_NEAR` trong `js/data/labels.js` |
| Thêm khu vực, kiểu địa điểm, nhóm hoạt động, mức giá | `js/data/labels.js` |
| Đổi tiêu đề, câu chữ theo tab, câu bé thỏ nói | `js/data/texts.js` |
| Đổi màu, độ dày viền, font | `styles/theme.css` |
| Sửa hình bé thỏ | khối `<svg class="mascot">` trong `index.html` |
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
