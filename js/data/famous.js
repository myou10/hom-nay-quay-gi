// Quán nổi tiếng theo thành phố và món (tab Ăn gì, khi chọn một thành phố cụ thể).
// Hiện trong kết quả dưới mục "⭐ Quán nổi tiếng"; bấm vào mở Google Maps tìm "tên quán, thành phố".
//
// Cấu trúc: FAMOUS[mã thành phố][tên món đúng như foods.js] = [{ name, note }]
//   name – tên quán (dùng để tìm trên Google Maps, nên ghi đúng tên quán)
//   note – vì sao nổi tiếng: "Michelin Bib Gourmand" hoặc "Được nhiều báo, trang du lịch nhắc tới"
//
// Nguồn (tra 12/2026):
//   - Danh sách Bib Gourmand chính thức của MICHELIN Guide Vietnam: guide.michelin.com
//     (TP.HCM 25 quán, Hà Nội 22 quán, Đà Nẵng 23 quán). Trang không ghi địa chỉ nên không ghi ở đây.
//   - Huế, Hải Phòng, Đà Lạt, Cần Thơ: tổng hợp từ các bài du lịch / báo (vinwonders, znews, toplist, mia.vn,
//     fptshop, vietnamairlines). Không có hệ thống chấm điểm chung nên chỉ chọn quán được nhiều nguồn cùng nhắc.
// Quán có thể đóng cửa hoặc chuyển địa điểm; web luôn nhắc người dùng kiểm tra trên Google Maps.

const MICHELIN = "Michelin Bib Gourmand";
const PRESS = "Được nhiều báo, trang du lịch nhắc tới";

export const FAMOUS = {
  hcm: {
    "Phở bò": [
      { name: "Phở Phượng", note: MICHELIN }, { name: "Phở Hương Bình", note: MICHELIN },
      { name: "Phở Lệ (An Đông)", note: MICHELIN }, { name: "Phở Chào", note: MICHELIN },
      { name: "Phở Minh (Sài Gòn)", note: MICHELIN }, { name: "Phở Hoàng (Nguyễn Tri Phương)", note: MICHELIN },
      { name: "Phở Miến Gà Kỳ Đồng", note: MICHELIN + " · phở gà" },
    ],
    "Cơm tấm sườn bì chả": [{ name: "Cơm Tấm Ba Ghiền", note: MICHELIN }],
    "Hủ tiếu Nam Vang": [{ name: "Hủ tiếu Nam Vang Hồng Phát (Bàn Cờ)", note: MICHELIN }],
    "Bún bò Huế": [{ name: "Bún Bò Huế 14B", note: MICHELIN }],
    "Bún riêu cua": [{ name: "Bún Riêu Yến", note: MICHELIN }],
    "Bánh canh cua": [{ name: "Bánh Canh Cua Bà Ba", note: MICHELIN }],
    "Bánh xèo": [{ name: "Bánh Xèo 46A", note: MICHELIN }],
    "Bánh cuốn": [{ name: "Bánh Cuốn Tây Hồ 127", note: MICHELIN }],
    "Bò kho bánh mì": [{ name: "Bò Kho Gánh", note: MICHELIN }],
    "Cơm chay": [{ name: "Chay Garden", note: MICHELIN }, { name: "Hum Garden", note: MICHELIN }],
  },
  hn: {
    "Phở bò": [
      { name: "Phở 10 Lý Quốc Sư", note: MICHELIN }, { name: "Phở Gia Truyền Bát Đàn", note: MICHELIN },
      { name: "Phở Khôi Hói", note: MICHELIN }, { name: "Phở Hà Hàng Hòm", note: MICHELIN },
      { name: "Phở Gà Nguyệt", note: MICHELIN + " · phở gà" },
    ],
    "Bún chả": [
      { name: "Bún Chả Ta (Nguyễn Hữu Huân)", note: MICHELIN }, { name: "Tuyết Bún Chả 34", note: MICHELIN },
      { name: "Bún Chả Chan", note: MICHELIN },
    ],
    "Bánh cuốn": [{ name: "Bánh Cuốn Gia Truyền Thanh Vân (Hàng Gà)", note: MICHELIN }],
    "Cơm chay": [{ name: "Ưu Đàm Chay", note: MICHELIN }],
  },
  dn: {
    "Bánh xèo": [{ name: "Bánh Xèo Tôm Nhảy Cô Ba", note: MICHELIN }, { name: "Bánh Xèo 76", note: MICHELIN }],
    "Bún bò Huế": [{ name: "Bún Bò Huế Bà Thương", note: MICHELIN }],
    "Bánh bèo, bánh bột lọc": [{ name: "Bánh Bèo - Bánh Đập (Đà Nẵng)", note: MICHELIN }],
    "Mì Quảng": [{ name: "Mỳ Quảng Sứa Hồng Vân", note: MICHELIN + " · mì Quảng sứa" }],
    "Cơm chay": [{ name: "Ngọc Chi Chay", note: MICHELIN }],
  },
  hue: {
    "Bún bò Huế": [
      { name: "Bún bò Mụ Rơi", note: PRESS }, { name: "Bún bò O Phụng", note: PRESS }, { name: "Bún bò Huế Bà Gái", note: PRESS },
    ],
  },
  hp: {
    "Bánh đa cua": [
      { name: "Bánh đa cua Bà Cụ", note: PRESS }, { name: "Bánh đa cua Kỳ Đồng", note: PRESS }, { name: "Bánh đa cua Cô Yến", note: PRESS },
    ],
  },
  dl: {
    "Lẩu gà lá é": [
      { name: "Lẩu gà lá é Tao Ngộ", note: PRESS }, { name: "Lẩu gà lá é 668", note: PRESS }, { name: "Quán Tư Béo", note: PRESS },
    ],
  },
  ct: {
    "Bánh xèo": [{ name: "Bánh Xèo 7 Tới", note: PRESS }],
  },
};
