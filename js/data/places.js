// Danh sách địa điểm cho tab "Đi đâu".
// (Hoạt động không gắn với một địa điểm cụ thể, như karaoke, deeptalk, nằm ở activities.js)
//
// Mỗi địa điểm gồm:
//   name    – tên
//   types   – danh sách kiểu (xem PLACE_TYPE trong labels.js)
//   price   – mức giá: 1 | 2 | 3 (xem PRICE trong labels.js); không hiện ra nữa, giữ để lọc / sắp xếp sau này
//   ticket  – (không bắt buộc) giá vé hiện trong kết quả, vd "Khoảng 30.000đ" hoặc "Vào cửa miễn phí".
//             Giá tham khảo từ các trang du lịch (2024–2025), có thể đã đổi. Quán cà phê, bar không ghi.
//   area    – mã khu vực (xem AREA trong labels.js)
//   indoor  – true nếu trong nhà (vẫn ra khi bật "Trời đang mưa")
//   desc    – mô tả ngắn
//   geo     – (không bắt buộc) toạ độ [vĩ độ, kinh độ] để tính khoảng cách tới người dùng.
//             Tra một lần qua OpenStreetMap, vài chỗ sửa tay; mục chung chung (rạp phim, TTTM...) không có
//   todo    – 2–3 gợi ý "làm gì ở đây", hiện trong vé kết quả và khung danh sách

export const PLACES = [
  // ----- Trung tâm, văn hoá -----
  { name: "Phố đi bộ Nguyễn Huệ", ticket: "Đi dạo miễn phí", types: ["dem", "ngoai"], price: 1, area: "tt", indoor: false, geo: [10.77541, 106.70014], desc: "Dạo bộ, xem nhạc đường phố, ngắm toà nhà về đêm.",
    todo: ["Xem nhạc đường phố buổi tối", "Chụp ảnh với toà UBND lên đèn", "Ghé Chung cư 42 uống cà phê"] },
  { name: "Bưu điện Thành phố", ticket: "Vào cửa miễn phí", types: ["vh"], price: 1, area: "tt", indoor: true, geo: [10.77996, 106.69999], desc: "Kiến trúc Pháp, gửi bưu thiếp cho bạn bè.",
    todo: ["Gửi bưu thiếp cho bạn bè", "Ngắm mái vòm và bản đồ cổ", "Qua Đường sách ngay bên cạnh"] },
  { name: "Dinh Độc Lập", ticket: "Khoảng 40.000đ vé dinh; combo dinh + trưng bày + xe điện ~105.000đ", types: ["vh"], price: 1, area: "tt", indoor: true, geo: [10.77703, 106.69549], desc: "Di tích lịch sử, có vé tham quan.",
    todo: ["Tham quan phòng họp và hầm chỉ huy", "Chụp ảnh bãi cỏ phía trước", "Đi buổi sáng cho mát"] },
  { name: "Bảo tàng Chứng tích Chiến tranh", ticket: "Khoảng 30.000đ", types: ["vh"], price: 1, area: "tt", indoor: true, geo: [10.77936, 106.69228], desc: "Nặng ký nhưng đáng đi một lần.",
    todo: ["Xem khu trưng bày ảnh tư liệu", "Dành ít nhất 1,5 tiếng", "Ra công viên gần đó ngồi nghỉ"] },
  { name: "Bảo tàng Mỹ thuật TP.HCM", ticket: "Có bán vé, xem giá trước khi đi", types: ["vh"], price: 1, area: "tt", indoor: true, geo: [10.7696, 106.69927], desc: "Toà nhà cổ đẹp, chụp ảnh rất ổn.",
    todo: ["Xem tranh sơn mài, tranh lụa", "Chụp ảnh cầu thang và cửa kính màu", "Ghé chợ Bến Thành gần đó"] },
  { name: "Bảo tàng Lịch sử Việt Nam", ticket: "Khoảng 30.000đ", types: ["vh"], price: 1, area: "tt", indoor: true, geo: [10.78669, 106.70434], desc: "Nằm trong khuôn viên Thảo Cầm Viên.",
    todo: ["Xem cổ vật qua các thời kỳ", "Chụp ảnh kiến trúc mái ngói", "Dạo Thảo Cầm Viên luôn một thể"] },
  { name: "Chợ Bến Thành", ticket: "Vào cửa miễn phí", types: ["vh"], price: 1, area: "tt", indoor: true, geo: [10.77253, 106.69804], desc: "Ăn vặt, mua quà, ngắm nhịp chợ.",
    todo: ["Ăn vặt ở khu ẩm thực trong chợ", "Mua quà lưu niệm, cà phê", "Chụp ảnh cổng chợ và tháp đồng hồ"] },
  { name: "Đường sách Nguyễn Văn Bình", ticket: "Vào cửa miễn phí", types: ["chill"], price: 1, area: "tt", indoor: false, geo: [10.78057, 106.69969], desc: "Đọc sách, cà phê, cạnh Bưu điện.",
    todo: ["Săn sách cũ, sách giảm giá", "Ngồi quán cà phê sách", "Chụp ảnh với Bưu điện phía sau"] },
  { name: "Chung cư 42 Nguyễn Huệ", types: ["cafe"], price: 2, area: "tt", indoor: true, geo: [10.77409, 106.70426], desc: "Cả toà nhà là quán cà phê, view phố đi bộ.",
    todo: ["Leo cầu thang tìm quán ưng ý", "Ngồi ban công ngắm phố đi bộ", "Chụp ảnh lúc phố lên đèn"] },
  { name: "Hẻm cà phê quận 3", types: ["cafe"], price: 1, area: "tt", indoor: true, desc: "Lang thang hẻm nhỏ, tìm một quán yên tĩnh.",
    todo: ["Chọn quán trong nhà cổ", "Mang theo sách hoặc laptop", "Deeptalk với bạn"] },
  { name: "Cà phê vợt", types: ["cafe"], price: 1, area: "bt", indoor: true, desc: "Cà phê kiểu xưa pha bằng vợt vải.",
    todo: ["Uống cà phê pha vợt kiểu xưa", "Ngồi ghế đẩu ngắm phố", "Đi buổi sáng cho đúng không khí"] },
  { name: "Quán board game, cà phê sách", types: ["cafe", "chill"], price: 2, area: "tt", indoor: true, desc: "Ngồi cả buổi chiều mưa không chán.",
    todo: ["Chơi Ma sói, Mèo nổ", "Nhờ nhân viên chỉ game mới", "Đội thua bao nước"] },
  { name: "Landmark 81 SkyView", ticket: "Khoảng 400.000–440.000đ (giá bán online)", types: ["chill", "dem"], price: 3, area: "bt", indoor: true, geo: [10.79496, 106.72187], desc: "Ngắm cả thành phố từ trên cao.",
    todo: ["Ngắm thành phố lúc hoàng hôn", "Chụp ảnh qua kính", "Dạo Vinhomes Central Park bên dưới"] },
  { name: "Rooftop bar ngắm thành phố", types: ["dem"], price: 3, area: "tt", indoor: true, desc: "Hẹn hò, ngắm đèn sông Sài Gòn.",
    todo: ["Đến trước hoàng hôn", "Đặt bàn sát lan can", "Ăn mặc chỉn chu một chút"] },

  // ----- Công viên, ngoài trời -----
  { name: "Công viên Vinhomes Central Park", ticket: "Vào cửa miễn phí", types: ["ngoai"], price: 1, area: "bt", indoor: false, geo: [10.79353, 106.72286], desc: "Bãi cỏ ven sông, chạy bộ, picnic.",
    todo: ["Picnic trên bãi cỏ", "Chạy bộ dọc bờ sông", "Ngắm Landmark 81 lên đèn"] },
  { name: "Thảo Cầm Viên", ticket: "60.000đ (cao từ 1,3 m), 40.000đ (1–1,3 m), dưới 1 m miễn phí", types: ["ngoai"], price: 1, area: "tt", indoor: false, geo: [10.78961, 106.70459], desc: "Sở thú lâu đời, nhiều cây xanh.",
    todo: ["Ngắm hươu cao cổ, voi", "Picnic dưới tán cây cổ thụ", "Ghé Bảo tàng Lịch sử trong khuôn viên"] },
  { name: "Công viên Gia Định", ticket: "Vào cửa miễn phí", types: ["ngoai"], price: 1, area: "bt", indoor: false, geo: [10.81247, 106.67444], desc: "Rộng, mát, có hồ, gần sân bay.",
    todo: ["Đi dạo quanh hồ", "Chạy bộ buổi chiều", "Ngắm máy bay hạ cánh"] },
  { name: "Khu du lịch Văn Thánh", ticket: "Có bán vé, xem giá trước khi đi", types: ["ngoai"], price: 1, area: "bt", indoor: false, geo: [10.79761, 106.71562], desc: "Ven sông, ăn uống, câu cá.",
    todo: ["Ăn trưa ở nhà hàng ven sông", "Câu cá", "Ngắm hoàng hôn trên sông"] },
  { name: "Đi tàu buýt sông Waterbus", ticket: "15.000đ/lượt, khứ hồi 30.000đ", types: ["ngoai", "chill"], price: 1, area: "tt", indoor: false, geo: [10.7739, 106.70648], desc: "Ngắm thành phố từ sông, vé rẻ. Bến Bạch Đằng.",
    todo: ["Đi chuyến cuối chiều ngắm hoàng hôn", "Ngồi chỗ sát cửa sổ", "Đi tới bến cuối rồi quay về"] },
  { name: "Đi Metro số 1", ticket: "6.000–20.000đ/lượt tuỳ quãng; có vé ngày", types: ["chill"], price: 1, area: "td", indoor: true, geo: [10.77118, 106.69563], desc: "Bến Thành đi Suối Tiên, ngắm thành phố từ trên cao.",
    todo: ["Đi hết tuyến từ Bến Thành tới Suối Tiên", "Ngắm thành phố ở đoạn đi trên cao", "Xuống Thủ Đức ăn trưa rồi về"] },
  { name: "Cầu Ánh Sao, Hồ Bán Nguyệt", ticket: "Đi dạo miễn phí", types: ["dem", "ngoai"], price: 1, area: "q7", indoor: false, geo: [10.72473, 106.71852], desc: "Đèn đổi màu về đêm, dạo bộ quanh hồ.",
    todo: ["Đi dạo lúc cầu đổi màu đèn", "Ăn tối ở các quán quanh hồ", "Ghé Crescent Mall gần đó"] },
  { name: "Hồ Con Rùa", ticket: "Đi dạo miễn phí", types: ["dem", "chill"], price: 1, area: "tt", indoor: false, geo: [10.78261, 106.69593], desc: "Ngồi vỉa hè, ăn vặt, tán gẫu buổi tối.",
    todo: ["Ăn bánh tráng nướng, trứng cút", "Ngồi vỉa hè tán gẫu", "Deeptalk về khuya"] },

  // ----- Về đêm, ăn chơi -----
  { name: "Phố Tây Bùi Viện", ticket: "Đi dạo miễn phí", types: ["dem"], price: 2, area: "tt", indoor: false, geo: [10.76683, 106.69267], desc: "Nhộn nhịp, nhạc lớn, đông nhất về đêm.",
    todo: ["Ngồi ghế nhựa ngắm phố", "Thử quán có nhạc sống", "Đi tối cuối tuần cho đông vui"] },
  { name: "Phố ẩm thực Vĩnh Khánh", ticket: "Đi dạo miễn phí", types: ["dem"], price: 2, area: "cl", indoor: false, geo: [10.7599, 106.6963], desc: "Ốc, nướng, hải sản cả con phố.",
    todo: ["Ăn ốc, càng ghẹ rang muối", "Đi nhóm để gọi được nhiều món", "Đi sau 18 giờ là đông nhất"] },
  { name: "Hẻm ăn vặt Hồ Thị Kỷ", ticket: "Đi dạo miễn phí", types: ["dem"], price: 1, area: "tt", indoor: false, geo: [10.76477, 106.67716], desc: "Hẻm đồ ăn vặt và chợ hoa nổi tiếng.",
    todo: ["Ăn vặt: bánh tráng, xiên que, chè", "Ghé chợ hoa đầu hẻm", "Đi buổi tối cho nhộn nhịp"] },

  // ----- Chợ Lớn, chùa, nhà hát -----
  { name: "Chợ Bình Tây (Chợ Lớn)", ticket: "Vào cửa miễn phí", types: ["vh"], price: 1, area: "cl", indoor: true, geo: [10.7493, 106.65073], desc: "Chợ đầu mối người Hoa, kiến trúc đẹp.",
    todo: ["Ngắm kiến trúc sân trong", "Mua bánh kẹo, đồ khô", "Ăn sáng món người Hoa quanh chợ"] },
  { name: "Hội quán Thiên Hậu", ticket: "Vào cửa miễn phí", types: ["vh"], price: 1, area: "cl", indoor: true, geo: [10.75331, 106.66126], desc: "Đền cổ ở Chợ Lớn, nhang vòng treo trần.",
    todo: ["Ngắm nhang vòng treo trần", "Xem tượng gốm trên mái", "Đi nhẹ, nói khẽ"] },
  { name: "Chùa Ngọc Hoàng", ticket: "Vào cửa miễn phí", types: ["vh"], price: 1, area: "tt", indoor: true, geo: [10.79153, 106.69769], desc: "Ngôi chùa cổ yên tĩnh giữa Đa Kao.",
    todo: ["Ngắm tượng gỗ chạm khắc", "Xem hồ rùa trong sân chùa", "Ăn mặc lịch sự"] },
  { name: "Nhà hát Thành phố", ticket: "Giá vé tuỳ chương trình", types: ["vh", "dem"], price: 3, area: "tt", indoor: true, geo: [10.77674, 106.70325], desc: "Xem một buổi diễn, nhớ đặt vé trước.",
    todo: ["Xem lịch diễn và đặt vé trước", "Chụp ảnh mặt tiền lúc lên đèn", "Dạo đường Đồng Khởi sau buổi diễn"] },
  { name: "Thư viện Khoa học Tổng hợp", ticket: "Đọc tại chỗ thường miễn phí; làm thẻ có phí", types: ["chill"], price: 1, area: "tt", indoor: true, geo: [10.77551, 106.69882], desc: "Yên tĩnh, máy lạnh, làm việc hay đọc sách.",
    todo: ["Đọc sách tại chỗ", "Mang laptop làm việc", "Ra công viên gần đó lúc nghỉ"] },
  { name: "Trung tâm thương mại", ticket: "Vào cửa miễn phí", types: ["chill"], price: 2, area: "tt", indoor: true, desc: "Mát, đủ ăn uống, xem phim. Hợp trời mưa.",
    todo: ["Xem phim, ăn uống", "Chơi khu trò chơi", "Đi dạo cho mát khi trời nắng"] },
  { name: "Rạp chiếu phim", ticket: "Vé phim thường 60.000–150.000đ tuỳ rạp, suất", types: ["chill", "dem"], price: 2, area: "tt", indoor: true, desc: "Chọn suất gần nhất, tiện cho trời mưa.",
    todo: ["Chọn suất chiếu gần nhất", "Mua combo bắp nước", "Bàn luận phim sau khi xem"] },

  // ----- Đi xa trong ngày -----
  { name: "Rừng ngập mặn Cần Giờ", ticket: "Có bán vé (Vàm Sát, Rừng Sác), xem giá trước khi đi", types: ["xa"], price: 2, area: "nt", indoor: false, geo: [10.3939, 106.93269], desc: "Đi trong ngày, xem khỉ, rừng đước.",
    todo: ["Xem khỉ ở đảo Khỉ", "Đi xuồng trong rừng đước", "Ăn hải sản trước khi về"] },
  { name: "Địa đạo Củ Chi", ticket: "Có vé cổng (Bến Dược, Bến Đình giá khác nhau); chui hầm khoảng 20.000đ", types: ["xa", "vh"], price: 2, area: "nt", indoor: false, geo: [11.06304, 106.52912], desc: "Đi trong ngày, nên đi sáng sớm.",
    todo: ["Chui thử một đoạn địa đạo", "Ăn khoai mì chấm muối mè", "Đi sớm để tránh nắng"] },
  { name: "Biển Cần Giờ (bãi 30/4)", ticket: "Bãi biển công cộng, miễn phí", types: ["xa", "ngoai"], price: 2, area: "nt", indoor: false, geo: [10.3939, 106.93269], desc: "Biển gần Sài Gòn nhất, ăn hải sản, đi về trong ngày.",
    todo: ["Ăn hải sản, ốc", "Dạo bãi biển lúc chiều", "Kết hợp ghé đảo Khỉ"] },
  { name: "Cồn Thạnh An", ticket: "Không bán vé, chỉ tốn tiền phà / ca nô", types: ["xa"], price: 2, area: "nt", indoor: false, geo: [10.53, 106.97], desc: "Đi phà ra cồn, làng chài yên bình ở Cần Giờ.",
    todo: ["Đi phà từ Cần Giờ", "Ăn hải sản làng chài", "Chụp ảnh đường làng"] },

  // ----- Văn hoá, lịch sử -----
  { name: "Nhà thờ Đức Bà", ticket: "Vào cửa miễn phí", types: ["vh"], price: 1, area: "tt", indoor: false, geo: [10.77979, 106.69902], desc: "Biểu tượng Sài Gòn. Đang trùng tu, chủ yếu ngắm và chụp ảnh bên ngoài.",
    todo: ["Chụp ảnh từ công xã Paris", "Ghé Bưu điện và Đường sách bên cạnh"] },
  { name: "Nhà thờ Tân Định", ticket: "Vào cửa miễn phí", types: ["vh"], price: 1, area: "tt", indoor: false, geo: [10.78836, 106.69064], desc: "Nhà thờ màu hồng nổi tiếng trên đường Hai Bà Trưng.",
    todo: ["Chụp ảnh với bức tường hồng", "Đi buổi sáng cho ánh sáng đẹp", "Ăn vặt ở chợ Tân Định gần đó"] },
  { name: "Bến Nhà Rồng", ticket: "Có bán vé, xem giá trước khi đi", types: ["vh"], price: 1, area: "cl", indoor: true, geo: [10.76829, 106.70664], desc: "Bảo tàng Hồ Chí Minh bên bờ sông, kiến trúc Pháp cổ.",
    todo: ["Xem hiện vật trong bảo tàng", "Ngắm sông Sài Gòn từ sân", "Ăn ốc ở Q4 sau đó"] },
  { name: "Bảo tàng TP.HCM (Dinh Gia Long)", ticket: "Có bán vé, xem giá trước khi đi", types: ["vh"], price: 1, area: "tt", indoor: true, geo: [10.77591, 106.69962], desc: "Toà nhà cổ rất đẹp, chỗ chụp ảnh quen thuộc.",
    todo: ["Chụp ảnh cầu thang và hành lang", "Xem hiện vật về lịch sử thành phố", "Mặc áo dài đi chụp ảnh"] },
  { name: "Bảo tàng Áo dài", ticket: "Khoảng 50.000đ (người lớn, có thuyết minh)", types: ["vh"], price: 1, area: "td", indoor: true, geo: [10.80975, 106.84976], desc: "Khuôn viên xanh mát, tìm hiểu lịch sử áo dài.",
    todo: ["Xem bộ sưu tập áo dài xưa", "Dạo khuôn viên cây xanh", "Mặc áo dài chụp ảnh"] },
  { name: "Chùa Vĩnh Nghiêm", ticket: "Vào cửa miễn phí", types: ["vh"], price: 1, area: "tt", indoor: true, geo: [10.7904, 106.68238], desc: "Ngôi chùa lớn kiến trúc Bắc Bộ, có tháp cao.",
    todo: ["Ngắm tháp và kiến trúc Bắc Bộ", "Ăn chay quanh chùa", "Đi ngày rằm cho đông vui"] },
  { name: "Chùa Bửu Long", ticket: "Vào cửa miễn phí", types: ["vh"], price: 1, area: "td", indoor: false, geo: [10.8779, 106.8361], desc: "Kiến trúc kiểu Thái, cảnh đẹp ven sông.",
    todo: ["Chụp ảnh bảo tháp", "Ngắm hồ và cây xanh", "Đi sáng sớm cho mát"] },
  { name: "Lăng Ông Bà Chiểu", ticket: "Vào cửa miễn phí", types: ["vh"], price: 1, area: "bt", indoor: false, geo: [10.80183, 106.697], desc: "Lăng Tả quân Lê Văn Duyệt, kiến trúc cổ giữa Bình Thạnh.",
    todo: ["Xem kiến trúc cổ", "Ghé chợ Bà Chiểu bên cạnh", "Ăn sáng quanh chợ"] },
  { name: "Đền Bến Dược", ticket: "Nằm trong khu di tích Củ Chi, tính theo vé cổng", types: ["vh", "xa"], price: 1, area: "nt", indoor: false, geo: [11.14637, 106.4594], desc: "Hợp đi chung với Địa đạo Củ Chi trong một ngày.",
    todo: ["Kết hợp đi Địa đạo Củ Chi", "Thắp hương tưởng niệm", "Thuê xe đi cả nhóm cho tiện"] },
  { name: "Phố Hải Thượng Lãn Ông", ticket: "Đi dạo miễn phí", types: ["vh"], price: 1, area: "cl", indoor: false, geo: [10.75035, 106.66484], desc: "Phố thuốc Bắc của người Hoa, thơm mùi thảo dược.",
    todo: ["Dạo phố ngửi mùi thảo dược", "Mua trà, táo đỏ, kỷ tử", "Ăn sủi cảo, chè Hoa ở Q5"] },
  { name: "Xem múa rối nước", ticket: "Khoảng 75.000đ (rạp Rồng Vàng)", types: ["vh", "dem"], price: 2, area: "tt", indoor: true, desc: "Nghệ thuật truyền thống, hợp đi cùng gia đình. Nhớ xem lịch diễn.",
    todo: ["Xem lịch diễn, đặt vé trước", "Ngồi hàng đầu để xem rõ", "Mua con rối nhỏ làm quà"] },
  { name: "Nhà văn hoá Thanh Niên", ticket: "Vào cửa miễn phí", types: ["vh", "chill"], price: 1, area: "tt", indoor: true, geo: [10.78179, 106.69689], desc: "Hay có triển lãm, hội chợ, sân khấu nhỏ.",
    todo: ["Xem đang có triển lãm, hội chợ gì", "Ăn vặt ở sân trước", "Xem chương trình ca nhạc nếu có"] },

  // ----- Công viên, ngoài trời (thêm) -----
  { name: "Công viên Tao Đàn", ticket: "Vào cửa miễn phí", types: ["ngoai"], price: 1, area: "tt", indoor: false, geo: [10.77452, 106.6928], desc: "Cây cổ thụ rợp mát, sáng sớm có cà phê chim.",
    todo: ["Uống cà phê chim buổi sáng", "Đi dạo dưới cây cổ thụ", "Tập thể dục cùng người dân"] },
  { name: "Công viên Lê Văn Tám", ticket: "Vào cửa miễn phí", types: ["ngoai"], price: 1, area: "tt", indoor: false, geo: [10.78819, 106.69376], desc: "Yên tĩnh giữa Q1, chiều tối nhiều người tập thể dục.",
    todo: ["Đọc sách dưới gốc cây", "Xem người chơi đá cầu, cầu lông", "Ăn vặt quanh công viên"] },
  { name: "Công viên 23/9", ticket: "Vào cửa miễn phí", types: ["ngoai", "dem"], price: 1, area: "tt", indoor: false, geo: [10.76896, 106.69259], desc: "Gần chợ Bến Thành, tối nhộn nhịp, ngồi hóng gió.",
    todo: ["Ngồi ghế đá hóng gió", "Xem các nhóm nhảy, trượt patin", "Ăn vặt quanh khu Bến Thành"] },
  { name: "Công viên bến Bạch Đằng", ticket: "Vào cửa miễn phí", types: ["ngoai", "dem"], price: 1, area: "tt", indoor: false, geo: [10.7784, 106.7075], desc: "Ven sông Sài Gòn, tối ngắm cầu và đèn thành phố.",
    todo: ["Ngắm cầu Thủ Thiêm 2 lên đèn", "Đi Waterbus ở bến gần đó", "Chụp ảnh với Landmark 81 phía xa"] },
  { name: "Công viên bờ sông Thủ Thiêm", ticket: "Vào cửa miễn phí", types: ["ngoai"], price: 1, area: "td", indoor: false, geo: [10.777, 106.7115], desc: "Bãi cỏ rộng ven sông, nhìn sang trung tâm Q1.",
    todo: ["Trải bạt picnic", "Ngắm hoàng hôn phía Q1", "Thả diều khi có gió"] },
  { name: "Công viên Hoàng Văn Thụ", ticket: "Vào cửa miễn phí", types: ["ngoai"], price: 1, area: "tb", indoor: false, geo: [10.80177, 106.66387], desc: "Gần sân bay, rộng và mát, hợp chạy bộ.",
    todo: ["Chạy bộ vòng công viên", "Ngắm máy bay", "Ăn vặt quanh công viên"] },
  { name: "Hồ Kỳ Hoà", ticket: "Có bán vé, xem giá trước khi đi", types: ["ngoai"], price: 1, area: "tb", indoor: false, geo: [10.7735, 106.6655], desc: "Đạp vịt, câu cá, ăn uống ven hồ.",
    todo: ["Đạp vịt trên hồ", "Câu cá", "Ăn uống ở quán ven hồ"] },
  { name: "Khu du lịch Bình Quới", ticket: "Có bán vé, xem giá trước khi đi", types: ["ngoai"], price: 2, area: "bt", indoor: false, geo: [10.82838, 106.73789], desc: "Ven sông Sài Gòn, không gian miệt vườn.",
    todo: ["Ăn trưa không gian miệt vườn", "Ngắm sông", "Chụp ảnh khung cảnh làng quê"] },

  // ----- Vui chơi -----
  { name: "Công viên Đầm Sen", ticket: "Có vé cổng và vé trọn gói, xem giá trước khi đi", types: ["ngoai"], price: 2, area: "tb", indoor: false, geo: [10.76591, 106.63864], desc: "Công viên giải trí lâu đời, nhiều trò cho cả nhà.",
    todo: ["Chơi tàu lượn, nhà ma", "Xem các chương trình biểu diễn", "Đi sớm để chơi được nhiều trò"] },
  { name: "Khu du lịch Suối Tiên", ticket: "Khoảng 90.000–180.000đ tuỳ hạng vé", types: ["ngoai"], price: 2, area: "td", indoor: false, geo: [10.86189, 106.80259], desc: "Công viên chủ đề lớn, đi Metro số 1 tới thẳng.",
    todo: ["Đi Metro số 1 tới thẳng cổng", "Chơi trò cảm giác mạnh", "Dành nguyên một ngày"] },
  { name: "Saigon Skydeck (Bitexco)", ticket: "Khoảng 240.000đ (giá bán online)", types: ["chill", "dem"], price: 3, area: "tt", indoor: true, geo: [10.77186, 106.70446], desc: "Ngắm toàn cảnh trung tâm từ trên cao.",
    todo: ["Ngắm toàn cảnh 360 độ", "Đi lúc hoàng hôn", "Chụp ảnh sông Sài Gòn từ trên cao"] },
  { name: "Khu Phú Mỹ Hưng", ticket: "Đi dạo miễn phí", types: ["chill", "ngoai"], price: 1, area: "q7", indoor: false, geo: [10.7295, 106.7215], desc: "Phố sạch đẹp, nhiều quán Hàn, Nhật, dạo bộ buổi tối.",
    todo: ["Ăn đồ Hàn, đồ Nhật", "Dạo bộ quanh Hồ Bán Nguyệt", "Ghé Crescent Mall"] },
  { name: "Crescent Mall", ticket: "Vào cửa miễn phí", types: ["chill"], price: 2, area: "q7", indoor: true, geo: [10.729, 106.71892], desc: "Trung tâm thương mại cạnh Hồ Bán Nguyệt.",
    todo: ["Mua sắm, xem phim", "Ra Hồ Bán Nguyệt hóng gió", "Ăn tối ở khu ẩm thực"] },

  // ----- Chợ, phố ăn vặt -----
  { name: "Chợ Tân Định", ticket: "Vào cửa miễn phí", types: ["vh"], price: 1, area: "tt", indoor: true, geo: [10.79045, 106.68879], desc: "Chợ vải và đồ ăn vặt nổi tiếng.",
    todo: ["Mua vải, may đồ", "Ăn vặt quanh chợ", "Chụp nhà thờ hồng gần đó"] },
  { name: "Chợ Bàn Cờ", ticket: "Vào cửa miễn phí", types: ["vh"], price: 1, area: "tt", indoor: true, geo: [10.76929, 106.67955], desc: "Chợ ăn vặt quen thuộc của dân Q3.",
    todo: ["Ăn bánh khọt, bánh căn, chè", "Đi buổi chiều cho đủ món", "Mang tiền mặt lẻ"] },
  { name: "Chợ Xóm Chiếu", ticket: "Vào cửa miễn phí", types: ["vh"], price: 1, area: "cl", indoor: true, geo: [10.76351, 106.7061], desc: "Chợ Q4 nhiều đồ ăn bình dân.",
    todo: ["Ăn ốc, chè, bánh tráng trộn", "Mua đồ khô", "Ghé phố ốc Vĩnh Khánh gần đó"] },
  { name: "Chợ An Đông", ticket: "Vào cửa miễn phí", types: ["vh"], price: 1, area: "cl", indoor: true, geo: [10.75811, 106.67218], desc: "Chợ sỉ lớn ở Q5, quanh chợ nhiều quán ăn người Hoa.",
    todo: ["Mua quần áo, phụ kiện giá sỉ", "Ăn món Hoa quanh chợ", "Ghé Chợ Lớn gần đó"] },
  { name: "Chợ Bà Chiểu", ticket: "Vào cửa miễn phí", types: ["vh"], price: 1, area: "bt", indoor: true, geo: [10.80187, 106.69876], desc: "Chợ lâu đời ở Bình Thạnh, cạnh Lăng Ông.",
    todo: ["Ăn sáng ở chợ", "Ghé Lăng Ông bên cạnh", "Mua trái cây, bánh"] },
  { name: "Phố Nhật Lê Thánh Tôn", ticket: "Đi dạo miễn phí", types: ["dem"], price: 2, area: "tt", indoor: false, geo: [10.77908, 106.70359], desc: "Hẻm Nhật với izakaya, ramen, đèn lồng.",
    todo: ["Ăn ramen hoặc ghé izakaya", "Chụp ảnh hẻm đèn lồng", "Đi buổi tối"] },
  { name: "Phố ăn vặt Phan Xích Long", ticket: "Đi dạo miễn phí", types: ["dem"], price: 1, area: "bt", indoor: false, geo: [10.79721, 106.69186], desc: "Phố ăn uống sôi động ở Phú Nhuận về tối.",
    todo: ["Ăn vặt, lẩu, nướng", "Đi nhóm vào cuối tuần", "Uống cà phê sau bữa"] },
  { name: "Du thuyền ăn tối trên sông Sài Gòn", ticket: "Giá tuỳ tàu và thực đơn, nên đặt trước", types: ["dem"], price: 3, area: "tt", indoor: true, geo: [10.7739, 106.70648], desc: "Ăn tối, nghe nhạc, ngắm thành phố từ sông. Nên đặt trước.",
    todo: ["Đặt vé trước, chọn bàn sát cửa sổ", "Ngắm cầu Thủ Thiêm 2 về đêm", "Mặc đẹp để chụp ảnh"] },
];
