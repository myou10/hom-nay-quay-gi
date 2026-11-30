// Danh sách địa điểm cho tab "Đi đâu".
//
// Mỗi địa điểm gồm:
//   name    – tên
//   types   – danh sách kiểu (xem PLACE_TYPE trong labels.js)
//   price   – mức giá: 1 | 2 | 3 (xem PRICE trong labels.js)
//   area    – mã khu vực (xem AREA trong labels.js); để "" nếu có ở nhiều quận
//   query   – (không bắt buộc) từ khoá tìm trên Google Maps, dùng cho hoạt động
//             có ở nhiều nơi như karaoke, bowling; Maps sẽ tìm chỗ gần bạn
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

  // ----- Văn hoá, lịch sử -----
  { name: "Nhà thờ Đức Bà", types: ["vh"], price: 1, area: "tt", indoor: false, desc: "Biểu tượng Sài Gòn. Đang trùng tu, chủ yếu ngắm và chụp ảnh bên ngoài." },
  { name: "Nhà thờ Tân Định", types: ["vh"], price: 1, area: "tt", indoor: false, desc: "Nhà thờ màu hồng nổi tiếng trên đường Hai Bà Trưng." },
  { name: "Bến Nhà Rồng", types: ["vh"], price: 1, area: "cl", indoor: true, desc: "Bảo tàng Hồ Chí Minh bên bờ sông, kiến trúc Pháp cổ." },
  { name: "Bảo tàng TP.HCM (Dinh Gia Long)", types: ["vh"], price: 1, area: "tt", indoor: true, desc: "Toà nhà cổ rất đẹp, chỗ chụp ảnh quen thuộc." },
  { name: "Bảo tàng Áo dài", types: ["vh"], price: 1, area: "td", indoor: true, desc: "Khuôn viên xanh mát, tìm hiểu lịch sử áo dài." },
  { name: "Chùa Vĩnh Nghiêm", types: ["vh"], price: 1, area: "tt", indoor: true, desc: "Ngôi chùa lớn kiến trúc Bắc Bộ, có tháp cao." },
  { name: "Chùa Bửu Long", types: ["vh"], price: 1, area: "td", indoor: false, desc: "Kiến trúc kiểu Thái, cảnh đẹp ven sông." },
  { name: "Lăng Ông Bà Chiểu", types: ["vh"], price: 1, area: "bt", indoor: false, desc: "Lăng Tả quân Lê Văn Duyệt, kiến trúc cổ giữa Bình Thạnh." },
  { name: "Đền Bến Dược", types: ["vh", "xa"], price: 1, area: "nt", indoor: false, desc: "Hợp đi chung với Địa đạo Củ Chi trong một ngày." },
  { name: "Phố Hải Thượng Lãn Ông", types: ["vh"], price: 1, area: "cl", indoor: false, desc: "Phố thuốc Bắc của người Hoa, thơm mùi thảo dược." },
  { name: "Xem múa rối nước", types: ["vh", "dem"], price: 2, area: "tt", indoor: true, desc: "Nghệ thuật truyền thống, hợp đi cùng gia đình. Nhớ xem lịch diễn." },
  { name: "Nhà văn hoá Thanh Niên", types: ["vh", "chill"], price: 1, area: "tt", indoor: true, desc: "Hay có triển lãm, hội chợ, sân khấu nhỏ." },

  // ----- Ngoài trời, công viên -----
  { name: "Công viên Tao Đàn", types: ["ngoai"], price: 1, area: "tt", indoor: false, desc: "Cây cổ thụ rợp mát, sáng sớm có cà phê chim." },
  { name: "Công viên Lê Văn Tám", types: ["ngoai"], price: 1, area: "tt", indoor: false, desc: "Yên tĩnh giữa Q1, chiều tối nhiều người tập thể dục." },
  { name: "Công viên 23/9", types: ["ngoai", "dem"], price: 1, area: "tt", indoor: false, desc: "Gần chợ Bến Thành, tối nhộn nhịp, ngồi hóng gió." },
  { name: "Công viên bến Bạch Đằng", types: ["ngoai", "dem"], price: 1, area: "tt", indoor: false, desc: "Ven sông Sài Gòn, tối ngắm cầu và đèn thành phố." },
  { name: "Công viên bờ sông Thủ Thiêm", types: ["ngoai"], price: 1, area: "td", indoor: false, desc: "Bãi cỏ rộng ven sông, nhìn sang trung tâm Q1." },
  { name: "Công viên Hoàng Văn Thụ", types: ["ngoai"], price: 1, area: "tb", indoor: false, desc: "Gần sân bay, rộng và mát, hợp chạy bộ." },
  { name: "Hồ Kỳ Hoà", types: ["ngoai"], price: 1, area: "tb", indoor: false, desc: "Đạp vịt, câu cá, ăn uống ven hồ." },
  { name: "Khu du lịch Bình Quới", types: ["ngoai"], price: 2, area: "bt", indoor: false, desc: "Ven sông Sài Gòn, không gian miệt vườn." },

  // ----- Vui chơi -----
  { name: "Công viên Đầm Sen", types: ["ngoai"], price: 2, area: "tb", indoor: false, desc: "Công viên giải trí lâu đời, nhiều trò cho cả nhà." },
  { name: "Khu du lịch Suối Tiên", types: ["ngoai"], price: 2, area: "td", indoor: false, desc: "Công viên chủ đề lớn, đi Metro số 1 tới thẳng." },
  { name: "Saigon Skydeck (Bitexco)", types: ["chill", "dem"], price: 3, area: "tt", indoor: true, desc: "Ngắm toàn cảnh trung tâm từ trên cao." },
  { name: "Khu Phú Mỹ Hưng", types: ["chill", "ngoai"], price: 1, area: "q7", indoor: false, desc: "Phố sạch đẹp, nhiều quán Hàn, Nhật, dạo bộ buổi tối." },
  { name: "Crescent Mall", types: ["chill"], price: 2, area: "q7", indoor: true, desc: "Trung tâm thương mại cạnh Hồ Bán Nguyệt." },

  // ----- Chợ, phố ăn vặt -----
  { name: "Chợ Tân Định", types: ["vh"], price: 1, area: "tt", indoor: true, desc: "Chợ vải và đồ ăn vặt nổi tiếng." },
  { name: "Chợ Bàn Cờ", types: ["vh"], price: 1, area: "tt", indoor: true, desc: "Chợ ăn vặt quen thuộc của dân Q3." },
  { name: "Chợ Xóm Chiếu", types: ["vh"], price: 1, area: "cl", indoor: true, desc: "Chợ Q4 nhiều đồ ăn bình dân." },
  { name: "Chợ An Đông", types: ["vh"], price: 1, area: "cl", indoor: true, desc: "Chợ sỉ lớn ở Q5, quanh chợ nhiều quán ăn người Hoa." },
  { name: "Chợ Bà Chiểu", types: ["vh"], price: 1, area: "bt", indoor: true, desc: "Chợ lâu đời ở Bình Thạnh, cạnh Lăng Ông." },
  { name: "Phố Nhật Lê Thánh Tôn", types: ["dem"], price: 2, area: "tt", indoor: false, desc: "Hẻm Nhật với izakaya, ramen, đèn lồng." },
  { name: "Phố ăn vặt Phan Xích Long", types: ["dem"], price: 1, area: "bt", indoor: false, desc: "Phố ăn uống sôi động ở Phú Nhuận về tối." },
  { name: "Du thuyền ăn tối trên sông Sài Gòn", types: ["dem"], price: 3, area: "tt", indoor: true, desc: "Ăn tối, nghe nhạc, ngắm thành phố từ sông. Nên đặt trước." },

  // ----- Hoạt động có ở nhiều quận (area: "" + query để tìm quán gần bạn) -----
  { name: "Karaoke với nhóm bạn", types: ["dem", "chill"], price: 2, area: "", indoor: true, query: "karaoke", desc: "Đông người càng vui, hợp trời mưa." },
  { name: "Bowling, bida", types: ["chill"], price: 2, area: "", indoor: true, query: "bowling", desc: "Vận động nhẹ, thi đấu với bạn bè." },
  { name: "Khu trò chơi điện tử", types: ["chill"], price: 2, area: "", indoor: true, query: "khu trò chơi điện tử", desc: "Gắp thú, đua xe, nhảy, thường nằm trong trung tâm thương mại." },
  { name: "Workshop làm gốm, nến, vẽ", types: ["chill"], price: 2, area: "", indoor: true, query: "workshop làm gốm", desc: "Tự tay làm món đồ mang về, hợp hẹn hò." },
  { name: "Gội đầu dưỡng sinh, spa", types: ["chill"], price: 2, area: "", indoor: true, query: "gội đầu dưỡng sinh", desc: "Thư giãn sau một tuần mệt mỏi." },
  { name: "Leo núi trong nhà", types: ["chill"], price: 2, area: "", indoor: true, query: "leo núi trong nhà", desc: "Thử thách vui, không cần kinh nghiệm." },
  { name: "Đi bơi", types: ["ngoai"], price: 1, area: "", indoor: false, query: "hồ bơi", desc: "Giải nhiệt những ngày nắng gắt." },

  // ----- Đi xa trong ngày -----
  { name: "Biển Cần Giờ (bãi 30/4)", types: ["xa", "ngoai"], price: 2, area: "nt", indoor: false, desc: "Biển gần Sài Gòn nhất, ăn hải sản, đi về trong ngày." },
  { name: "Cồn Thạnh An", types: ["xa"], price: 2, area: "nt", indoor: false, desc: "Đi phà ra cồn, làng chài yên bình ở Cần Giờ." },
];
