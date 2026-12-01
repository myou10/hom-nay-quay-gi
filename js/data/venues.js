// Các chỗ cụ thể để làm hoạt động ở tab "Làm gì" (TTTM, hồ bơi, xưởng gốm, karaoke...).
// Chỉ dùng cho danh sách "📍 Làm ở đâu", không lên vòng quay tab "Đi đâu".
//
// Mỗi chỗ gồm:
//   name  – tên hiện trong danh sách (cũng là từ khoá tìm trên Google Maps)
//   addr  – địa chỉ (theo quận cũ cho dễ nhận ra)
//   area  – mã khu vực (xem AREA trong labels.js)
//   geo   – toạ độ [vĩ độ, kinh độ] để xếp theo khoảng cách. Tra qua OpenStreetMap (12/2026);
//           chỗ nào OpenStreetMap chỉ có tên đường thì toạ độ là gần đúng
//
// Ghi chú riêng cho từng hoạt động (ví dụ "Timezone, tầng 4") nằm ở trường spots của activities.js.
// Địa chỉ, tầng, giờ mở cửa lấy từ các trang tổng hợp nên có thể đã đổi; web nhắc người dùng kiểm tra trước.

export const VENUES = [
  // ----- Trung tâm thương mại -----
  { name: "Vincom Center Đồng Khởi", addr: "72 Lê Thánh Tôn, Q1", area: "tt", geo: [10.77816, 106.70189] },
  { name: "Diamond Plaza", addr: "34 Lê Duẩn, Q1", area: "tt", geo: [10.78076, 106.69882] },
  { name: "Vạn Hạnh Mall", addr: "11 Sư Vạn Hạnh, Q10", area: "tb", geo: [10.77048, 106.66956] },
  { name: "Pandora City", addr: "1/1 Trường Chinh, Tân Phú", area: "tb", geo: [10.80661, 106.63428] },
  { name: "AEON Mall Tân Phú", addr: "30 Bờ Bao Tân Thắng, Tân Phú", area: "tb", geo: [10.80141, 106.61716] },
  { name: "Garden Mall", addr: "190 Hồng Bàng, Q5", area: "cl", geo: [10.75452, 106.6563] },
  { name: "Parc Mall", addr: "547–549 Tạ Quang Bửu, Q8", area: "cl", geo: [10.74074, 106.67915] },
  { name: "SC VivoCity", addr: "1058 Nguyễn Văn Linh, Q7", area: "q7", geo: [10.72994, 106.70339] },
  { name: "Crescent Mall", addr: "101 Tôn Dật Tiên, Q7", area: "q7", geo: [10.729, 106.71892] },
  { name: "Vincom Plaza Gò Vấp", addr: "12 Phan Văn Trị, Gò Vấp", area: "bt", geo: [10.82695, 106.68924] },
  { name: "Estella Place", addr: "88 Song Hành, An Phú, Thủ Đức", area: "td", geo: [10.80176, 106.74857] },
  { name: "Gigamall", addr: "240–242 Phạm Văn Đồng, Thủ Đức", area: "td", geo: [10.82795, 106.72193] },
  { name: "Vincom Plaza Thủ Đức", addr: "216 Võ Văn Ngân, Thủ Đức", area: "td", geo: [10.84987, 106.76518] },

  // ----- Leo núi trong nhà -----
  { name: "The Challenge Rock Climbing", addr: "Đường số 18, KĐT Vạn Phúc, Hiệp Bình Phước, Thủ Đức", area: "td", geo: [10.84382, 106.70785] },
  { name: "Vertical Academy", addr: "Phường Bình An (Q2 cũ), Thủ Đức", area: "td" },

  // ----- Xưởng gốm -----
  { name: "Meow Pottery Workshop", addr: "100 Trần Quốc Toản, Q3", area: "tt", geo: [10.787, 106.68806] },
  { name: "Hey Camel Ceramics", addr: "331/8A Lê Văn Sỹ, Q3", area: "tt", geo: [10.79855, 106.66253] },
  { name: "Gốm Sài Gòn", addr: "362/9 Ung Văn Khiêm, Bình Thạnh", area: "bt", geo: [10.79996, 106.72271] },
  { name: "Clover Pottery Studio", addr: "193 Lê Quang Định, Bình Thạnh", area: "bt", geo: [10.82043, 106.68958] },

  // ----- Hồ bơi -----
  { name: "Hồ bơi Kỳ Đồng", addr: "Đường Kỳ Đồng, Q3", area: "tt", geo: [10.78089, 106.68128] },
  { name: "Hồ bơi Rạch Miễu", addr: "1 Hoa Phượng, Phú Nhuận", area: "bt", geo: [10.79584, 106.68784] },
  { name: "Hồ bơi Phú Thọ", addr: "215A Lý Thường Kiệt, Q11", area: "tb", geo: [10.76463, 106.65856] },

  // ----- Karaoke -----
  { name: "Karaoke ICOOL Mạc Đĩnh Chi", addr: "90–92 Mạc Đĩnh Chi, Q1", area: "tt", geo: [10.78599, 106.69817] },
  { name: "Karaoke ICOOL Thành Thái", addr: "120 Thành Thái, Q10", area: "tb", geo: [10.77448, 106.66443] },
  { name: "Karaoke ICOOL Xô Viết Nghệ Tĩnh", addr: "693 Xô Viết Nghệ Tĩnh, Bình Thạnh", area: "bt", geo: [10.79707, 106.71059] },
];
