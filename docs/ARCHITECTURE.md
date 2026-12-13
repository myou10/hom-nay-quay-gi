# Kiến trúc – Hôm Nay Quay Gì

> Bản 0.1 · 2026-12-13 · Vẽ lại từ code hiện tại (bản đang chạy trên web).
> Đọc theo 2 cấp: **Cấp 1** nhìn từ ngoài vào (hệ thống nói chuyện với ai), **Cấp 2** nhìn bên trong (gồm những khối nào, khối nào gọi khối nào).
> Sơ đồ viết bằng Mermaid: xem được trên GitHub, hoặc trong VS Code (bấm "Open Preview", Ctrl+Shift+V).

## Cấp 1 – Bối cảnh: hệ thống nói chuyện với ai

```mermaid
flowchart LR
    U["👤 Người dùng<br/>(điện thoại / máy tính)"]
    subgraph WEB["Web Hôm Nay Quay Gì<br/>(chạy hoàn toàn trong trình duyệt)"]
        APP["Vòng quay<br/>Ăn gì · Đi đâu · Làm gì"]
        LS[("localStorage<br/>trên máy người dùng")]
    end
    GH["GitHub Pages<br/>(host web tĩnh, miễn phí)"]
    OSM["OpenStreetMap<br/>Photon · Nominatim · Overpass"]
    WM["Wikimedia Commons<br/>(ảnh món, địa điểm)"]
    GM["Google Maps<br/>(chỉ mở link khi bấm)"]

    U -->|mở web| GH
    GH -->|tải 1 lần: HTML, CSS, JS, dữ liệu| APP
    APP <--> LS
    APP -->|"vị trí / địa chỉ → tìm quán, chỗ chơi gần"| OSM
    APP -->|tải ảnh| WM
    APP -->|mở link tìm đường| GM
```

**Đọc sơ đồ:**
- **Không có máy chủ riêng, không database, không đăng nhập.** GitHub Pages chỉ phát file tĩnh.
- Mọi thứ người dùng chọn (thích, loại, món tự thêm, lịch sử) nằm trong **localStorage** trên máy họ. Nút 🔄 xoá hết.
- Chỉ có **vị trí / địa chỉ** được gửi ra ngoài (tới OpenStreetMap) để tìm quán gần. Web không lưu lại vị trí.
- OpenStreetMap miễn phí nhưng hay quá tải → web chờ tối đa vài giây rồi chuyển máy chủ dự phòng, hoặc dùng dữ liệu lấy sẵn (`sightsVN.js`).
- Google Maps: không gọi API, chỉ mở link → không tốn phí, không cần khoá.

## Cấp 2 – Bên trong web: các khối và cách chúng nối với nhau

```mermaid
flowchart TB
    HTML["index.html + styles/<br/>khung trang, màu, bố cục"]
    MAIN["js/main.js<br/>khởi động, nối các phần"]

    subgraph UI["js/ui – GIAO DIỆN (mỗi khu màn hình 1 file)"]
        FIL["filters · addressSuggest<br/>bộ lọc, ô vị trí"]
        WHL["wheel · mascot · confetti · sound<br/>vòng quay, linh vật, hiệu ứng"]
        RES["result · ticketImage · combo · trio<br/>vé kết quả, ảnh vé, combo"]
        LST["listDialog · lists · stats · guide<br/>danh sách, lịch sử, số liệu, hướng dẫn"]
    end

    subgraph CORE["js/core – LOGIC (không đụng giao diện)"]
        ST["state · storage<br/>trạng thái + đọc/ghi localStorage"]
        CAT["catalog · picker<br/>gộp, lọc, chọn ngẫu nhiên có trọng số"]
        DAT["data<br/>nạp dữ liệu khi cần"]
        NEAR["nearSights<br/>chỗ chơi thật quanh bạn"]
        HIS["history · custom · share<br/>lịch sử, mục tự thêm, link chia sẻ"]
    end

    subgraph DATA["js/data – DỮ LIỆU (chỉ dữ liệu, không logic)"]
        D1["foods · places · activities · venues"]
        D2["famous · foodSearch · labels · texts"]
        D3["sightsVN (4.117 chỗ lấy sẵn)"]
    end

    subgraph UT["js/utils – TIỆN ÍCH"]
        OSMU["osm · location · geo<br/>gọi bản đồ, vị trí, khoảng cách"]
        MAPS["maps · dom<br/>link Google Maps, hàm DOM"]
    end

    LS[("localStorage")]
    EXT["OpenStreetMap"]

    HTML --> MAIN --> UI
    UI --> CORE
    CORE --> DATA
    DAT -->|"import() khi mở tab"| DATA
    ST <--> LS
    NEAR --> OSMU
    RES --> OSMU
    FIL --> OSMU
    OSMU --> EXT
    RES --> MAPS
```

**Quy tắc 3 lớp (giữ đúng khi sửa code):**

| Lớp | Thư mục | Được làm | Không được làm |
|---|---|---|---|
| Giao diện | `js/ui/` | vẽ, bắt sự kiện bấm, gọi logic | tự lọc / tự chọn dữ liệu |
| Logic | `js/core/` | lọc, chọn, lưu trạng thái | đụng vào HTML |
| Dữ liệu | `js/data/` | chứa danh sách món, chỗ, câu chữ | chứa hàm xử lý |

Nhờ tách như vậy, khi nhờ AI sửa chỉ cần nói rõ **lớp nào, file nào**: thêm món → chỉ `js/data/foods.js`; đổi cách lọc → chỉ `js/core/catalog.js`. AI sẽ không đụng nhầm phần khác. Bảng "Muốn sửa gì thì mở file nào" trong `README.md` chỉ tới từng file.

### Luồng chính: bấm "Quay"

```mermaid
sequenceDiagram
    actor U as Người dùng
    participant W as ui/wheel
    participant C as core/catalog + picker
    participant R as ui/result
    participant O as utils/osm
    participant S as core/state + history

    U->>W: bấm Quay (hoặc Space)
    W->>C: lấy danh sách đã lọc
    C-->>W: chọn 1 mục (ưu tiên món thích)
    W->>R: hiện vé kết quả
    R->>O: tìm quán / chỗ gần (nếu có vị trí)
    O-->>R: danh sách gần, hoặc báo "bản đồ chậm"
    R->>S: ghi lịch sử, số lần chốt
    S->>S: lưu localStorage
```

### Công cụ ngoài web (`tools/`, chỉ chạy trên máy khi cập nhật)

```mermaid
flowchart LR
    G["File bản đồ Việt Nam<br/>(Geofabrik, tải tạm)"] --> X["tools/extract-osm.py"] --> B["tools/build-sights.mjs"] --> SV["js/data/sightsVN.js"]
    E["tools/extra-sights.json"] --> B
    V["tools/set-version.mjs<br/>gắn ?v=... trước khi đưa lên web"]
    T["tools/wikimedia-thumbs.mjs<br/>đổi ảnh gốc → ảnh thu nhỏ"]
```

## Rủi ro và điểm cần nhớ

| Điểm | Ghi chú |
|---|---|
| OpenStreetMap quá tải | Luôn có hẹn giờ + thông báo "đang chậm" + dữ liệu lấy sẵn. Không gọi Overpass hàng loạt. |
| Trình duyệt giữ file cũ ~10 phút | Chạy `node tools/set-version.mjs` trước mỗi lần đưa lên web. |
| GitHub Pages | Điều khoản không cho dùng cho sản phẩm kinh doanh. Nếu sau này kinh doanh → chuyển Cloudflare Pages. |
| Dữ liệu chỉ ở localStorage | Đổi máy / xoá dữ liệu trình duyệt là mất. Chấp nhận được vì không có dữ liệu quan trọng. |
