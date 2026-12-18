# Hôm Nay Quay Gì

Vòng quay giúp chọn món ăn, chỗ đi chơi hoặc việc để làm ở TP.HCM và các thành phố lớn (Hà Nội, Đà Nẵng, Huế, Hải Phòng, Cần Thơ, Nha Trang, Đà Lạt).
Ba tab: **Ăn gì** (món ăn), **Đi đâu** (địa điểm, kèm gợi ý làm gì ở đó), **Làm gì** (hoạt động không cần địa điểm cụ thể).

Web:
- https://hom-nay-quay-gi.vercel.app (Vercel)
- https://myou10.github.io/hom-nay-quay-gi/ (GitHub Pages)

Cả hai lấy code từ nhánh `main`: mỗi lần push lên `main` là cả hai tự cập nhật (Vercel vài giây, GitHub Pages vài phút).

Google: đã đăng ký Google Search Console cho bản Vercel (địa chỉ chính, xem thẻ canonical trong `index.html`), đã nộp `sitemap.xml`. **Không xóa** `googleae90804a041f3839.html` – đó là file xác minh, xóa đi là mất quyền quản lý trong Search Console. Thêm trang mới thì cập nhật `sitemap.xml`.

## Cấu trúc thư mục

Sơ đồ kiến trúc 2 cấp (hệ thống nói chuyện với ai, các khối bên trong nối nhau thế nào): `docs/ARCHITECTURE.md`.

Trang chạy hoàn toàn trên trình duyệt, không có server. Thứ gần với "backend" nhất là
thư mục `js/data` (dữ liệu) và `js/core` (logic xử lý), tách riêng khỏi phần giao diện `js/ui`.

```
index.html              Khung HTML của trang, không chứa CSS hay JS (có meta mô tả, Open Graph, favicon, manifest)
manifest.json           Cho phép "Thêm vào màn hình chính" trên điện thoại (PWA cơ bản)
icon.svg, icon-*.png    Biểu tượng web (favicon, icon khi cài lên điện thoại)
og-image.png            Ảnh 1200×630 hiện khi chia sẻ link (Facebook, Zalo); vẽ bằng tools/og-image.py
styles/
  theme.css             Bảng màu, font, nền trời, viền sticker (đổi màu: sửa biến trong :root)
  layout.css            Bố cục: đầu trang, bộ lọc, 1 khung chính (vòng quay | kết quả), số liệu, lịch sử
  components.css        Kiểu cho từng thành phần: khung, tab, chip, vòng quay, bé thỏ, danh sách chỗ, nút...
js/
  main.js               Điểm khởi động, nối các phần lại với nhau
  data/                 DỮ LIỆU (chỉ chứa dữ liệu, không có logic)
    foods.js            Danh sách món ăn: kind (kiểu), special (đặc sản của vùng nào), img (ảnh Openverse / Wikimedia Commons)
    places.js           Danh sách địa điểm: city (thành phố), ticket (giá vé), img (ảnh), todo, geo (toạ độ)
    activities.js       Danh sách hoạt động cho tab Làm gì; spots = chỗ cụ thể nên đến (tên, hoặc [tên, ghi chú]), nearby = từ khoá tìm trên Maps
    venues.js           Chỗ cụ thể cho "Làm ở đâu" (TTTM, hồ bơi, xưởng gốm, karaoke...): địa chỉ, khu vực, toạ độ
    foodSearch.js       Từ khoá tìm quán bán từng món trên OpenStreetMap (tab Ăn gì)
    famous.js           Quán nổi tiếng theo thành phố + món (Michelin / báo chí) và chuỗi toàn quốc (CHAINS)
    labels.js           Nhãn: thành phố (CITY, kèm tâm), quận ở TP.HCM (AREA), bữa, kiểu, nhóm hoạt động, đi với ai
    texts.js            Câu chữ theo tab, lời chào, câu linh vật nói
  core/                 LOGIC (không đụng tới giao diện)
    data.js             Nạp dữ liệu theo nhu cầu: lúc mở trang chỉ tải foods.js; places / activities / venues /
                        famous / osm tải khi mở tab Đi đâu, Làm gì hoặc khi cần, rồi tải nền khi trang đã ổn định
    state.js            Trạng thái chung: tab, bộ lọc, thích, loại, lịch sử (riêng từng tab)
    storage.js          Đọc/ghi localStorage, xoá hết khi bấm nút 🔄 Làm mới dữ liệu
    catalog.js          Gộp dữ liệu + món tự thêm, lọc theo bộ lọc
    picker.js           Chọn ngẫu nhiên có trọng số
    history.js          Ghi lịch sử kết quả theo tab, đếm số lần đã chốt, chuyển lịch sử bản cũ về đúng tab
    custom.js           Mục người dùng tự thêm: thêm (một hoặc nhiều dòng), xoá, kiểm tra trùng tên dùng chung
    share.js            Link chia sẻ "Danh sách của tôi" (#tab=...&ds=...) và đọc link bạn bè gửi
    nearSights.js       Tab Đi đâu, Gần tôi: lấy thêm chỗ đi chơi thật quanh người dùng từ OpenStreetMap, trộn vào vòng quay
  ui/                   GIAO DIỆN (mỗi khu trên màn hình một file)
    filters.js          Hàng chip bộ lọc (Khu vực = 📍 Gần tôi / 🎲 Khác) + khung hỏi vị trí
    addressSuggest.js   Gợi ý địa chỉ khi gõ vào ô vị trí (giống Google Maps), chọn là có toạ độ chính xác
    wheel.js            Vẽ và quay vòng quay, "🎲 Đổi đĩa", kim rung theo nhịp từng ô
    mascot.js           Cô bé linh vật: câu nói và nhún nhảy theo tình huống
    stats.js            3 thẻ số liệu, số chạy dần lên
    listDialog.js       Khung "Danh sách": chọn nguồn vòng quay, thêm (dán nhiều dòng) / xoá mục tự nhập, tìm kiếm,
                        Thích / Loại trên từng dòng, 🔗 Chia sẻ danh sách
    result.js           Vé kết quả, danh sách quán gần bạn / chỗ làm, các nút Maps, Thích, Loại, Sao chép, 📸 Lưu ảnh vé
    ticketImage.js      Vẽ "Vé chốt kèo" thành ảnh PNG bằng <canvas> (khung Myou - Cam, ghi nguồn ảnh)
    combo.js            "✨ Combo 1 buổi": 1 món ăn + 1 chỗ đi chơi (hoặc 1 hoạt động)
    confetti.js         Giấy màu pastel khi ra kết quả (tắt khi bật "giảm chuyển động")
    seasonFx.js         Hiệu ứng mùa: tuyết (01/11–31/12) / hoa mai đào (01/01 → hết Mùng 5 Tết âm) / pháo hoa (Mùng 1 Tết dương + âm);
                        bảng ngày Tết âm lịch VN trong file (hết năm 2036 thì thêm). Xem thử ngày khác: ?fxdate=2027-02-06
    seasonGround.js     Cuối trang theo mùa: dải tuyết + cây thông + người tuyết / bãi cỏ + cây mai, cây đào
    blossomTree.js      Vẽ cây mai / cây đào bằng SVG (chung với CorkBoard)
    trio.js             Bốc 3 lựa chọn
    lists.js            Lịch sử theo tab (bấm để xem lại vé), thêm món riêng, trả lại món đã loại
    guide.js            Hướng dẫn sử dụng: chỉ hỏi lần đầu (nhớ ở sgq-guide-seen), nút "?" để xem lại
    toast.js            Thông báo nhỏ
    theme.js            Nút 🌙 / ☀️ chuyển chế độ sáng / tối (nhớ lựa chọn; chưa chọn thì theo máy)
  utils/
    dom.js              Hàm tiện ích: lấy phần tử, thoát ký tự HTML
    maps.js             Tạo link Google Maps: theo tên, quanh bạn (~10 km), quanh một địa điểm
    location.js         Vị trí người dùng (GPS hoặc địa chỉ gõ vào), chỉ giữ trong lúc mở trang
    osm.js              Gọi bản đồ mở: gợi ý địa chỉ khi gõ (Photon), đổi địa chỉ thành toạ độ (Nominatim), tìm quán gần đó (Photon + Overpass, dự phòng Nominatim)
    geo.js              Tính khoảng cách (km) giữa người dùng và một địa điểm
    sound.js            Tiếng "tạch" khi kim gạt qua ô và "ting!" khi chốt (Web Audio API, không dùng file mp3); nút 🔊 / 🔇
tools/
  set-version.mjs       Gắn số phiên bản ?v=... cho mọi file CSS/JS (cả import tĩnh lẫn import() động) trước khi đưa lên web
  og-image.py           Vẽ lại og-image.png (Pillow + font Be Vietnam Pro, OFL). Đổi ảnh thì tăng ?v= ở thẻ og:image
  wikimedia-thumbs.mjs  Đổi link ảnh gốc Wikimedia Commons sang ảnh thu nhỏ 960px (chỉ đổi link tải được)
```

## Muốn sửa gì thì mở file nào

| Muốn | Mở file |
|---|---|
| Thêm / sửa / xoá món ăn | `js/data/foods.js` |
| Thêm / sửa / xoá địa điểm, sửa gợi ý "làm gì ở đây" | `js/data/places.js` |
| Thêm / sửa / xoá hoạt động, đổi danh sách "Làm ở đâu" (`spots`, ghi đúng tên trong places.js) hay từ khoá tìm trên Maps (`nearby`) | `js/data/activities.js` |
| Sửa toạ độ một địa điểm (`geo: [vĩ độ, kinh độ]`, lấy từ Google Maps: bấm chuột phải vào điểm) | `js/data/places.js` |
| Đổi bán kính liệt kê "Làm ở đâu" (mặc định 10 km) | `MAX_KM` trong `js/ui/result.js` |
| Thêm chỗ cụ thể cho "Làm ở đâu" | `js/data/venues.js`, rồi ghi tên vào `spots` trong `activities.js` |
| Món ăn tìm ra ít / sai quán gần bạn: sửa từ khoá tìm | `js/data/foodSearch.js` |
| Đổi số quán, bán kính tìm quán gần bạn | `MAX_RESULTS`, `RADII` trong `js/utils/osm.js` |
| Đổi bán kính "📍 Gần tôi" ở tab Đi đâu (mặc định 10 km, áp cho cả chỗ soạn sẵn lẫn chỗ lấy từ bản đồ) | `NEAR_KM` trong `js/data/labels.js` |
| Đổi loại chỗ lấy từ bản đồ cho "📍 Gần tôi" (công viên, bảo tàng, TTTM...), nhãn và gợi ý "làm gì" của từng loại | `SIGHT_TAGS` trong `js/utils/osm.js`, `KIND` trong `js/core/nearSights.js` |
| Đổi cách chọn điểm ngẫu nhiên khi chọn "🎲 Khác" ở tab Ăn gì | `randomCenter` trong `js/ui/result.js` |
| Đánh dấu món đặc sản (chip "⭐ Món đặc sản") | trường `special: "<tỉnh / vùng>"` trong `js/data/foods.js` |
| Thêm khu vực, kiểu địa điểm, nhóm hoạt động, mức giá | `js/data/labels.js` |
| Đổi tiêu đề, câu chữ theo tab, câu bé thỏ nói | `js/data/texts.js` |
| Đổi màu, độ dày viền, font (mỗi màu ghi 2 giá trị: chế độ sáng, chế độ tối) | `styles/theme.css` |
| Thêm / sửa tỉnh sáp nhập 2025 dùng cho nhãn đặc sản ("Nam Định cũ (nay thuộc Ninh Bình)") | `MERGED_INTO`, `PLACE_PROVINCE` trong `js/data/labels.js` |
| Sửa hình linh vật (cô bé) | khối `<svg class="mascot">` trong `index.html` |
| Thêm / sửa câu cô bé nói (chọn ngẫu nhiên) | `mascotIdle`, `mascotPicked`, `MASCOT_TEXT` trong `js/data/texts.js` |
| Thêm thành phố mới | `CITY` trong `js/data/labels.js`, rồi thêm địa điểm có `city: "<mã>"` trong `places.js` |
| Thêm quán nổi tiếng cho một món ở một thành phố | `js/data/famous.js` (ghi đúng tên món như foods.js) |
| Thêm chuỗi quán (KFC, Phúc Long...) cho một món | `CHAINS` trong `js/data/famous.js`; tên hãng để tìm quán: `brands` trong `js/data/foodSearch.js` |
| Đổi kiểu món (Việt, Hàn, Thái...) | `FOOD_KIND` trong `js/data/labels.js` và trường `kind` trong `foods.js` |
| Đánh dấu địa điểm hợp đi với ai (bộ lọc "Đi với" ở Đi đâu) | trường `who` trong `js/data/places.js` (không ghi = hợp mọi kiểu) |
| Thêm / đổi ảnh | trường `img` trong `foods.js` / `places.js`: ảnh chụp thật (không dùng ảnh AI), giấy phép CC0 / CC BY / CC BY-SA trên Openverse hoặc Wikimedia Commons, giữ nguyên `credit` + `page` |
| Đổi cách ưu tiên món thích / món trời mưa | `js/core/picker.js` |
| Đổi cách lọc | `js/core/catalog.js` |
| Đổi số ô, tốc độ quay | `js/ui/wheel.js` (nhớ sửa cả thời gian `transition` của `#w` trong `styles/components.css`) |
| Đổi tiếng "tạch" / "ting!" (cao độ, độ to) | `tick`, `ting` trong `js/utils/sound.js` |
| Đổi màu / số lượng giấy màu khi ra kết quả | `COLORS`, `COUNT` trong `js/ui/confetti.js` |
| Đổi màu tuyết / hoa / pháo hoa | `palette` ở chỗ gọi `startSeasonFx` trong `js/main.js` |
| Thêm năm Tết âm lịch (sau 2036) | bảng `TET` trong `js/ui/seasonFx.js` (tính theo lịch VN, UTC+7) |
| Đổi bố cục ảnh "Vé chốt kèo" | `drawTicket` trong `js/ui/ticketImage.js` |
| Thêm file dữ liệu lớn mới mà không muốn tải lúc mở trang | thêm vào `LOADERS` trong `js/core/data.js`, gọi `need("tên")` trước khi dùng |
| Ảnh mới thêm là link gốc Wikimedia (không có `/thumb/`) | chạy `node tools/wikimedia-thumbs.mjs` (xem ghi chú đầu file) |

## Chạy thử trên máy

Trang dùng JavaScript module, nên **không mở trực tiếp file `index.html`** bằng cách bấm đúp
(trình duyệt sẽ chặn). Hãy chạy một server tĩnh trong thư mục này, ví dụ:

```
python -m http.server 8000
```

rồi mở http://localhost:8000

## Đưa lên web (GitHub Pages)

GitHub Pages cho trình duyệt giữ file khoảng 10 phút. Để người dùng thấy bản mới ngay,
mọi file CSS/JS đều có số phiên bản `?v=...` (trong `index.html` và trong từng dòng `import`).
**Trước mỗi lần đưa lên web**, chạy:

```
node tools/set-version.mjs
```

Lệnh này đổi số phiên bản ở tất cả các file cùng lúc (không sửa tay từng chỗ: số lệch nhau
sẽ làm trình duyệt nạp một file hai lần). Khi thêm file JS mới, cứ `import` bình thường
rồi chạy lại lệnh trên (lệnh cũng gắn số cho `import("...")` nạp theo nhu cầu trong `js/core/data.js`).
Sau đó commit và `git push` lên nhánh `main`.

## Phím tắt và dữ liệu lưu trong trình duyệt

- **Space**: quay (khi không đang gõ chữ, không mở khung Danh sách).
- localStorage (tiền tố `sgq-`): thích, loại, mục tự thêm, nguồn vòng quay, lịch sử theo tab (`sgq-hist-tabs`;
  lịch sử bản cũ `sgq-hist` được chuyển sang tự động), số lần chốt, chế độ sáng/tối, âm thanh (`sgq-sound`),
  đã xem hướng dẫn (`sgq-guide-seen`). Nút 🔄 xoá hết.
- Link chia sẻ danh sách chứa các mục tự thêm trong phần `#` của địa chỉ (không gửi lên máy chủ nào);
  người mở link phải bấm đồng ý thì mới thêm vào danh sách của họ.

## Dịch vụ bên ngoài

- **OpenStreetMap** (miễn phí, không cần khoá): Nominatim đổi địa chỉ thành toạ độ và tìm quán theo tên; Overpass tìm quán theo loại. Máy chủ miễn phí đôi khi quá tải nên web chờ tối đa 6 giây rồi chuyển sang Nominatim. Dữ liệu quán ở TP.HCM chưa đầy đủ.
- **Wikimedia Commons**: ảnh địa điểm và ảnh minh hoạ món ăn (giấy phép CC / public domain), luôn ghi tác giả + link trang ảnh dưới ảnh.
- **Google Maps**: chỉ mở link tìm kiếm khi người dùng bấm, không gọi API.
- Vị trí / địa chỉ người dùng không lưu lại, chỉ gửi tới OpenStreetMap để tìm quán.
