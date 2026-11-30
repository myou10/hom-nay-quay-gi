// Danh sách địa điểm cho tab "Đi đâu".
//
// Mỗi địa điểm gồm:
//   name    – tên
//   types   – danh sách kiểu (xem PLACE_TYPE trong labels.js)
//   price   – mức giá: 1 | 2 | 3 (xem PRICE trong labels.js)
//   area    – mã khu vực (xem AREA trong labels.js)
//   indoor  – true nếu trong nhà (vẫn ra khi bật "Trời đang mưa")
//   desc    – mô tả ngắn

export const PLACES = [
  { name: "Phố đi bộ Nguyễn Huệ", types: ["dem", "ngoai"], price: 1, area: "tt", indoor: false, desc: "Dạo bộ, xem nhạc đường phố, ngắm toà nhà về đêm." },
  { name: "Bưu điện Thành phố", types: ["vh"], price: 1, area: "tt", indoor: true, desc: "Kiến trúc Pháp, gửi bưu thiếp cho bạn bè." },
  { name: "Dinh Độc Lập", types: ["vh"], price: 1, area: "tt", indoor: true, desc: "Di tích lịch sử, có vé tham quan." },
  { name: "Bảo tàng Chứng tích Chiến tranh", types: ["vh"], price: 1, area: "tt", indoor: true, desc: "Nặng ký nhưng đáng đi một lần." },
  { name: "Bảo tàng Mỹ thuật TP.HCM", types: ["vh"], price: 1, area: "tt", indoor: true, desc: "Toà nhà cổ đẹp, chụp ảnh rất ổn." },
  { name: "Bảo tàng Lịch sử Việt Nam", types: ["vh"], price: 1, area: "tt", indoor: true, desc: "Nằm trong khuôn viên Thảo Cầm Viên." },
  { name: "Chợ Bến Thành", types: ["vh"], price: 1, area: "tt", indoor: true, desc: "Ăn vặt, mua quà, ngắm nhịp chợ." },
  { name: "Đường sách Nguyễn Văn Bình", types: ["chill"], price: 1, area: "tt", indoor: false, desc: "Đọc sách, cà phê, cạnh Bưu điện." },
  { name: "Chung cư 42 Nguyễn Huệ", types: ["cafe"], price: 2, area: "tt", indoor: true, desc: "Cả toà nhà là quán cà phê, view phố đi bộ." },
  { name: "Hẻm cà phê quận 3", types: ["cafe"], price: 1, area: "tt", indoor: true, desc: "Lang thang hẻm nhỏ, tìm một quán yên tĩnh." },
  { name: "Cà phê vợt", types: ["cafe"], price: 1, area: "bt", indoor: true, desc: "Cà phê kiểu xưa pha bằng vợt vải." },
  { name: "Quán board game, cà phê sách", types: ["cafe", "chill"], price: 2, area: "tt", indoor: true, desc: "Ngồi cả buổi chiều mưa không chán." },
  { name: "Landmark 81 SkyView", types: ["chill", "dem"], price: 3, area: "bt", indoor: true, desc: "Ngắm cả thành phố từ trên cao." },
  { name: "Rooftop bar ngắm thành phố", types: ["dem"], price: 3, area: "tt", indoor: true, desc: "Hẹn hò, ngắm đèn sông Sài Gòn." },
  { name: "Công viên Vinhomes Central Park", types: ["ngoai"], price: 1, area: "bt", indoor: false, desc: "Bãi cỏ ven sông, chạy bộ, picnic." },
  { name: "Thảo Cầm Viên", types: ["ngoai"], price: 1, area: "tt", indoor: false, desc: "Sở thú lâu đời, nhiều cây xanh." },
  { name: "Công viên Gia Định", types: ["ngoai"], price: 1, area: "bt", indoor: false, desc: "Rộng, mát, có hồ, gần sân bay." },
  { name: "Khu du lịch Văn Thánh", types: ["ngoai"], price: 1, area: "bt", indoor: false, desc: "Ven sông, ăn uống, câu cá." },
  { name: "Đi tàu buýt sông Waterbus", types: ["ngoai", "chill"], price: 1, area: "tt", indoor: false, desc: "Ngắm thành phố từ sông, vé rẻ. Bến Bạch Đằng." },
  { name: "Đi Metro số 1", types: ["chill"], price: 1, area: "td", indoor: true, desc: "Bến Thành đi Suối Tiên, ngắm thành phố từ trên cao." },
  { name: "Cầu Ánh Sao, Hồ Bán Nguyệt", types: ["dem", "ngoai"], price: 1, area: "q7", indoor: false, desc: "Đèn đổi màu về đêm, dạo bộ quanh hồ." },
  { name: "Hồ Con Rùa", types: ["dem", "chill"], price: 1, area: "tt", indoor: false, desc: "Ngồi vỉa hè, ăn vặt, tán gẫu buổi tối." },
  { name: "Phố Tây Bùi Viện", types: ["dem"], price: 2, area: "tt", indoor: false, desc: "Nhộn nhịp, nhạc lớn, đông nhất về đêm." },
  { name: "Phố ẩm thực Vĩnh Khánh", types: ["dem"], price: 2, area: "cl", indoor: false, desc: "Ốc, nướng, hải sản cả con phố." },
  { name: "Hẻm ăn vặt Hồ Thị Kỷ", types: ["dem"], price: 1, area: "tt", indoor: false, desc: "Hẻm đồ ăn vặt và chợ hoa nổi tiếng." },
  { name: "Chợ Bình Tây (Chợ Lớn)", types: ["vh"], price: 1, area: "cl", indoor: true, desc: "Chợ đầu mối người Hoa, kiến trúc đẹp." },
  { name: "Hội quán Thiên Hậu", types: ["vh"], price: 1, area: "cl", indoor: true, desc: "Đền cổ ở Chợ Lớn, nhang vòng treo trần." },
  { name: "Chùa Ngọc Hoàng", types: ["vh"], price: 1, area: "tt", indoor: true, desc: "Ngôi chùa cổ yên tĩnh giữa Đa Kao." },
  { name: "Nhà hát Thành phố", types: ["vh", "dem"], price: 3, area: "tt", indoor: true, desc: "Xem một buổi diễn, nhớ đặt vé trước." },
  { name: "Thư viện Khoa học Tổng hợp", types: ["chill"], price: 1, area: "tt", indoor: true, desc: "Yên tĩnh, máy lạnh, làm việc hay đọc sách." },
  { name: "Trung tâm thương mại", types: ["chill"], price: 2, area: "tt", indoor: true, desc: "Mát, đủ ăn uống, xem phim. Hợp trời mưa." },
  { name: "Rạp chiếu phim", types: ["chill", "dem"], price: 2, area: "tt", indoor: true, desc: "Chọn suất gần nhất, tiện cho trời mưa." },
  { name: "Rừng ngập mặn Cần Giờ", types: ["xa"], price: 2, area: "nt", indoor: false, desc: "Đi trong ngày, xem khỉ, rừng đước." },
  { name: "Địa đạo Củ Chi", types: ["xa", "vh"], price: 2, area: "nt", indoor: false, desc: "Đi trong ngày, nên đi sáng sớm." },
];
