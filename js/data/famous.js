// Quán nổi tiếng theo thành phố và món (tab Ăn gì, khi chọn một thành phố cụ thể).
// Hiện trong kết quả dưới mục "⭐ Quán nổi tiếng"; bấm vào mở Google Maps tìm "tên quán, thành phố".
//
//   FAMOUS[mã thành phố][tên món đúng như foods.js] = [{ name, note }]   – quán của riêng thành phố đó
//   CHAINS[tên món] = [{ name, note }]                                    – chuỗi có ở nhiều tỉnh thành
//
// Món nào không có ở cả hai: web hiện "Gợi ý quán" lấy từ bản đồ (không gọi là "nổi tiếng").
//
// Nguồn (tra 12/2026):
//   - MICHELIN Guide Vietnam, danh sách Bib Gourmand chính thức (guide.michelin.com): TP.HCM, Hà Nội, Đà Nẵng.
//   - Các bài tổng hợp / báo: vinwonders, vinpearl, mia.vn, grab food blog, vnexpress, znews, toplist, fptshop, vietcetera,
//     vietnamairlines, vietnamnet. Chỉ lấy quán được ít nhất một bài nêu đích danh là nổi tiếng / lâu năm.
//   - Chuỗi: các thương hiệu có nhiều chi nhánh ở Việt Nam; chi nhánh từng thành phố cần kiểm tra trên Google Maps.
// Quán có thể đóng cửa hoặc chuyển địa điểm; web luôn nhắc người dùng kiểm tra trước khi đi.

const MICHELIN = "Michelin Bib Gourmand";
const PRESS = "Được nhiều báo, trang ẩm thực nhắc tới";
const CHAIN = "Chuỗi nhiều chi nhánh, xem chi nhánh gần bạn";

/** Tạo danh sách nhanh: q(PRESS, "Quán A", "Quán B") */
const q = (note, ...names) => names.map((name) => ({ name, note }));

export const FAMOUS = {
  hcm: {
    "Phở bò": [
      ...q(MICHELIN, "Phở Phượng", "Phở Hương Bình", "Phở Lệ (An Đông)", "Phở Chào", "Phở Minh (Sài Gòn)", "Phở Hoàng (Nguyễn Tri Phương)"),
      { name: "Phở Miến Gà Kỳ Đồng", note: MICHELIN + " · phở gà" },
    ],
    "Cơm tấm sườn bì chả": q(MICHELIN, "Cơm Tấm Ba Ghiền"),
    "Hủ tiếu Nam Vang": [...q(MICHELIN, "Hủ tiếu Nam Vang Hồng Phát (Bàn Cờ)"), ...q(PRESS, "Hủ tiếu Nam Vang Thành Đạt", "Hủ tiếu Nam Vang Nhân Quán")],
    "Bánh mì": q(PRESS, "Bánh mì Huỳnh Hoa", "Bánh mì Hòa Mã"),
    "Bún bò Huế": q(MICHELIN, "Bún Bò Huế 14B"),
    "Bánh canh cua": q(MICHELIN, "Bánh Canh Cua Bà Ba"),
    "Bún riêu cua": q(MICHELIN, "Bún Riêu Yến"),
    "Bún thịt nướng": q(PRESS, "Bún thịt nướng Chị Tuyền"),
    "Xôi mặn": q(PRESS, "Xôi Cô Lan", "Xôi Bà Chiểu", "Xôi Cade (Trần Phú)"),
    "Bánh cuốn": q(MICHELIN, "Bánh Cuốn Tây Hồ 127"),
    "Cháo lòng": q(PRESS, "Cháo lòng Bà Út (Nguyễn Du)", "Cháo lòng Cao Thắng"),
    "Bánh xèo": [...q(MICHELIN, "Bánh Xèo 46A"), ...q(PRESS, "Bánh xèo Ngọc Sơn")],
    "Gỏi cuốn, bò bía": q(PRESS, "Gỏi cuốn Quyên Trần", "Gỏi cuốn Bà Dzú (Đỗ Quang Đẩu)", "Bếp Cuốn Sài Gòn"),
    "Bánh tráng trộn": q(PRESS, "Bánh tráng Cô Giang (Nguyễn Trãi)", "Bánh tráng trộn Cô Năm", "Bánh tráng Nhật Quỳnh (Hồ Thị Kỷ)"),
    "Bánh tráng nướng": q(PRESS, "Bánh tráng nướng Cô Chín (Nguyễn Xí)", "Bánh tráng nướng Cô Mập (Ngô Đức Kế)"),
    "Phá lấu": q(PRESS, "Phá lấu Dì Nủi (Tôn Đản)", "Phá lấu bò Marie Curie", "Phá lấu bò Cô Thảo"),
    "Ốc": q(PRESS, "Ốc Oanh (Vĩnh Khánh)", "Ốc Như", "Ốc Lắc Cô Mai"),
    "Lẩu dê": q(PRESS, "Lẩu Dê Tài Ký", "Lẩu Dê Lâm Ký"),
    "Lẩu mắm": q(PRESS, "Lẩu Mắm Cô Út", "Tiệm lẩu 1996"),
    "Lẩu bò": q(PRESS, "Lẩu bò Cư Xá", "Lẩu bò Nhà Gỗ", "Lẩu bò Kim Thổ"),
    "Cơm gà xối mỡ": q(PRESS, "Cơm gà xối mỡ Su Su (Cống Quỳnh)", "Cơm gà Thạch Lam", "Cơm gà xối mỡ Út Minh"),
    "Mì Quảng": q(PRESS, "Mì Quảng Hội Phố", "Mì Quảng Phố Thị", "Mì Quảng trộn Anh Út"),
    "Bún đậu mắm tôm": q(PRESS, "Bún đậu mắm tôm A Chảnh", "Hẻm Đậu (Lý Chính Thắng)", "Bún đậu Tiến Hải"),
    "Dimsum, sủi cảo": q(PRESS, "Baoz Dimsum", "Dimsum Tiến Phát", "Dimsum Học Lạc"),
    "Mì vịt tiềm": q(PRESS, "Mì vịt tiềm Lộc Ký", "Hải Ký Mì Gia"),
    "Hải sản": q(PRESS, "Hải sản Hào Phong", "Alo Quán Seafood (Vĩnh Khánh)"),
    "Chè": q(PRESS, "Chè Hà Ký (Châu Văn Liêm)"),
    "Kem, sữa chua": q(PRESS, "Kem Bạch Đằng"),
    "Bánh flan, rau câu": q(PRESS, "Bánh flan Quỳnh Hoa (Hoàng Diệu)"),
    "Bò kho bánh mì": q(MICHELIN, "Bò Kho Gánh"),
    "Bún mắm": q(PRESS, "Bún mắm Đồng Đen", "Bún mắm Cô Ba"),
    "Cháo sườn": q(PRESS, "Cháo sườn Ông Tạ (Phạm Văn Hai)"),
    "Bò bít tết, bò né": q(PRESS, "Bò né 3 Ngon", "Bò né Thành Nhân", "Bò né Bà Nũi"),
    "Cơm gà Hải Nam": q(PRESS, "Cơm Gà Hải Nam Eat Lah", "Twelve - Cơm Gà Hải Nam Singapore"),
    "Cơm niêu Singapore": q(PRESS, "Cơm niêu Singapore Kombo", "Cơm niêu Thiên Lý"),
    "Poke cá hồi": q(PRESS, "Poke Saigon (Lý Tự Trọng)"),
    "Bánh bao": q(PRESS, "Bánh bao Hồng Phát"),
    "Cơm chay": q(MICHELIN, "Chay Garden", "Hum Garden"),
    "Bánh khọt": q(PRESS, "Bánh khọt Cô Ba Vũng Tàu", "Bánh khọt Thùy Lê (đường 3/2, Q10)", "Bánh khọt Cối Đá"),
    // Bổ sung 12/2026 (vinwonders, mia.vn, grab food blog, tuoitre, toplist, vietnamnews)
    "Bánh mì chảo": q(PRESS, "Bánh mì Hòa Mã (Cao Thắng)", "Bánh mì chảo Đặng Trần Côn"),
    "Mì hoành thánh Chợ Lớn": q(PRESS, "Kiều Ký Mì Gia (Cao Đạt, Q5)", "Hải Ký Mì Gia"),
    "Bún mọc": q(PRESS, "Bún mọc Ròm Mập (Võ Văn Tần)", "Bún mọc Thanh Mai"),
    "Xôi gà": q(PRESS, "Xôi gà Number One", "Xôi gà 315 chợ Tân Định", "Xôi Lá Sen (Ngô Thị Thu Minh)"),
    "Chè người Hoa (mè đen, sâm bổ lượng)": q(PRESS, "Chè Hà Ký", "Chè Cột Điện (Trần Hưng Đạo, Q5)", "Chè Tường Phong"),
    "Lẩu cá kèo": q(PRESS, "Lẩu cá kèo Bà Huyện Thanh Quan"),
    "Cháo vịt": q(PRESS, "Cháo vịt Thanh Đa (Bình Quới)"),
    "Bánh hỏi heo quay": q(PRESS, "Heo quay Đắc Hòa (Tạ Uyên, Q11)"),
    "Bún mắm nêm": q(PRESS, "Bún mắm nêm Cô Nổ"),
    // Bổ sung 12/2026 đợt 2: món nước ngoài và món vùng miền ở TP.HCM
    // (vinwonders, mia.vn, grab food blog, toplist, vietcetera, saigoneer, tuoitre, znews, local-insider, vietnamnet)
    "Lẩu Thái": q(PRESS, "Chilli Thai", "ThaiExpress"),
    "Pad Thái": q(PRESS, "Chilli Thai", "Tiệm ăn Siam (Cao Thắng)", "Khapi"),
    "Tom yum": q(PRESS, "Chilli Thai", "Khapi"),
    "Xôi xoài Thái": q(PRESS, "Khapi", "Ngõ Thái"),
    "Som tam (gỏi đu đủ Thái)": q(PRESS, "Ngõ Thái", "Băng Kóc"),
    "Cà ri xanh Thái": q(PRESS, "Chilli Thai", "Tiệm ăn Siam (Cao Thắng)"),
    "Cơm chiên dứa Thái": q(PRESS, "Chilli Thai", "Tiệm ăn Siam (Cao Thắng)"),
    "Gà nướng Thái": q(PRESS, "Tiệm ăn Siam (Cao Thắng)", "Ngõ Thái"),
    "Kimbap": q(PRESS, "Kimbap Ông Chơng (Tân Bình)", "Kimbap Hoàng Tử (Phạm Văn Hai)"),
    "Bibimbap": q(PRESS, "Hanuri", "Hancook Korean Fastfood"),
    "Mì tương đen": q(PRESS, "Hancook Korean Fastfood", "Hanuri"),
    "Gà sốt Hàn Quốc": q(PRESS, "Don Chicken", "Gold Chicken", "K-Jeju Chicken"),
    "Thịt ba chỉ nướng Hàn (samgyeopsal)": q(PRESS, "King BBQ", "Buzza BBQ (Q7)"),
    "Ramen": q(PRESS, "Ippudo (Lê Thánh Tôn)", "Hachiban Ramen", "Tori Soba Mutahiro", "Danbo Ramen (Thái Văn Lung)"),
    "Tonkatsu": q(PRESS, "Fujiro (Thái Văn Lung)"),
    "Tempura": q(PRESS, "Sushi KO (Lê Thánh Tôn)"),
    "Cơm lươn Nhật": q(PRESS, "Unagi Shokudo (Thảo Điền)", "Unatoto", "Unagi Yosakura"),
    "Takoyaki": q(PRESS, "Takoyaki Nguyễn Biểu (Q5)", "Takoyaki Chochin"),
    "Okonomiyaki": q(PRESS, "Botejyu Okonomiyaki", "Takoyaki Chochin"),
    "Fish & chips": q(PRESS, "Union Jack's Fish & Chips (Calmette)"),
    "Paella Tây Ban Nha": q(PRESS, "Tomatito Saigon", "Octo Tapas Restobar", "Ria - Sangria & Tapas"),
    "Taco, burrito Mexico": q(PRESS, "Mamacita Sài Gòn", "Rico Taco (Hai Bà Trưng)", "Taco Bistro (Q10)"),
    "Vịt quay Bắc Kinh": q(PRESS, "Dim Tu Tac", "Vịt quay A Tắc (Đinh Tiên Hoàng)", "San Fu Lou"),
    "Mì kéo Lan Châu": q(PRESS, "Mì KungFu (Hà Tôn Quyền, Q11)"),
    "Cà ri Ấn Độ": q(PRESS, "Baba's Kitchen", "Tandoor Indian Restaurant", "Namaste India", "Naan & Masala"),
    "Bánh naan, gà tikka": q(PRESS, "Baba's Kitchen", "Tandoor Indian Restaurant", "Naan & Masala"),
    "Shawarma": q(PRESS, "King Kebab Station", "Romaro Halal (Thủ Đức)"),
    "Hummus, đồ Trung Đông": q(PRESS, "Al Sham Saigon", "Beirut Restaurant", "Cleopatra Halal (Q3)"),
    "Nasi lemak": q(PRESS, "Makiucha"),
    "Bún chả": q(PRESS, "Bún chả Hồ Gươm", "Bún chả 145 (Bùi Viện)", "Quỳnh Quán - Bún chả Hà Nội"),
    "Bún thang": q(PRESS, "Bún thang Cậu Ba (Trần Hưng Đạo, Q5)", "Hương Bún Thang"),
    "Cơm hến": q(PRESS, "Rất Huế (Lê Lợi)", "Góc Huế"),
    "Bánh khoái": q(PRESS, "Góc Huế (Kỳ Đồng)"),
    "Bánh bèo, bánh bột lọc": q(PRESS, "Góc Huế", "Rất Huế (Lê Lợi)"),
    "Chè Huế": q(PRESS, "Góc Huế"),
    "Nem nướng Nha Trang": q(PRESS, "Nem nướng Nha Trang Dì Ba (Gò Vấp)"),
    "Súp cua": q(PRESS, "Súp cua cô Lan (Hồng Bàng, Q5)", "Súp cua Út Tuyền (Q11)"),
    "Bột chiên": q(PRESS, "Bột chiên Đạt Thành (Võ Văn Tần)", "Bột chiên Ông Ba"),
    "Cháo ếch Singapore": q(PRESS, "Cháo ếch Singapore Tân Định (Hai Bà Trưng)", "Lion City (Q7)", "Cháo ếch Singapore A Bảo (Gò Vấp)"),
    "Cà phê trứng": q(PRESS, "Cà Phê Trứng 3T", "Little Hanoi Egg Coffee", "RuNam d'Or", "Tonkin Specialty Coffee"),
  },
  hn: {
    "Phở bò": [
      ...q(MICHELIN, "Phở 10 Lý Quốc Sư", "Phở Gia Truyền Bát Đàn", "Phở Khôi Hói", "Phở Hà Hàng Hòm"),
      { name: "Phở Gà Nguyệt", note: MICHELIN + " · phở gà" }, ...q(PRESS, "Phở Thìn Lò Đúc"),
    ],
    "Bún chả": [...q(MICHELIN, "Bún Chả Ta (Nguyễn Hữu Huân)", "Tuyết Bún Chả 34", "Bún Chả Chan"), ...q(PRESS, "Bún chả Đắc Kim")],
    "Bánh cuốn": q(MICHELIN, "Bánh Cuốn Gia Truyền Thanh Vân (Hàng Gà)"),
    "Bún bò Huế": q(PRESS, "Bún bò Huế O Xuân (Quang Trung)", "Bún bò Huế O Hiền"),
    "Bánh mì": q(PRESS, "Bánh mì Dân Tổ", "Bánh mì sốt vang 252 Hàng Bông"),
    "Xôi mặn": q(PRESS, "Xôi Yến (Nguyễn Hữu Huân)"),
    "Bún riêu cua": q(PRESS, "Bún riêu cua Hàng Bạc", "Bún riêu Hàng Giấy", "Bún riêu Cô Hoàn (Tuệ Tĩnh)"),
    "Bún đậu mắm tôm": q(PRESS, "Bún đậu Cô Tuyến Hàng Khay", "Bún đậu mắm tôm gốc đa Ngõ Gạch", "Bún đậu 34 Phan Phù Tiên"),
    "Bánh đa cua": q(PRESS, "Bánh đa cua An Biên (Triệu Việt Vương)", "Bánh đa cua Bà Cụ (Chùa Láng)"),
    "Bánh xèo": q(PRESS, "Nét Hội An (Hoàng Cầu)"),
    "Cơm gà xối mỡ": q(PRESS, "Cơm sườn Đào Duy Từ"),
    "Kem, sữa chua": q(PRESS, "Kem Tràng Tiền"),
    "Bánh tráng trộn": q(PRESS, "Bánh tráng trộn Hàng Trống"),
    "Cháo sườn": q(PRESS, "Cháo sườn Cúc (Đội Cấn)", "Cháo sườn 32 Hàng Bồ"),
    "Bánh bao": q(PRESS, "Bánh bao 146 Quán Thánh"),
    "Bánh giò": q(PRESS, "Bánh giò Đông Các", "Bánh giò chợ Nguyễn Công Trứ"),
    "Bánh đúc nóng": q(PRESS, "Bánh đúc nóng Lê Ngọc Hân"),
    "Lẩu Thái": q(PRESS, "Nhà hàng Góc"),
    "Sushi, đồ Nhật": q(PRESS, "Sio Sushi"),
    "Lẩu gà lá é": q(PRESS, "Lẩu gà lá é Thắng Béo"),
    "Cơm chay": q(MICHELIN, "Ưu Đàm Chay"),
    "Chả cá Lã Vọng": q(PRESS, "Chả cá Lã Vọng (14 Chả Cá)", "Chả cá Thăng Long (Đường Thành)"),
    "Bún thang": q(PRESS, "Bún thang Cầu Gỗ (48 Cầu Gỗ)", "Bún thang Hàng Hành"),
    "Bún ốc": q(PRESS, "Bún ốc cô Huệ (Nguyễn Siêu)", "Bún ốc Phương Dung (Phủ Tây Hồ)"),
    "Phở cuốn": q(PRESS, "Phở cuốn Hưng Bền (Trấn Vũ)", "Phở cuốn Hương Mai (Ngũ Xã)", "Phở cuốn Hương Sơn (Ngũ Xã)"),
    "Cà phê trứng": q(PRESS, "Cafe Giảng (Nguyễn Hữu Huân)", "Cafe Đinh (Đinh Tiên Hoàng)"),
  },
  dn: {
    "Bánh xèo": q(MICHELIN, "Bánh Xèo Tôm Nhảy Cô Ba", "Bánh Xèo 76"),
    "Bún bò Huế": q(MICHELIN, "Bún Bò Huế Bà Thương"),
    "Bánh bèo, bánh bột lọc": q(MICHELIN, "Bánh Bèo - Bánh Đập (Đà Nẵng)"),
    "Mì Quảng": [{ name: "Mỳ Quảng Sứa Hồng Vân", note: MICHELIN + " · mì Quảng sứa" }],
    "Bánh canh cua": [{ name: "Bánh canh Bà Thu (Nguyễn Chí Thanh)", note: PRESS + " · bánh canh" }, { name: "Bánh canh ruộng Hà Thị Thân", note: PRESS + " · bánh canh" }],
    "Cơm gà xối mỡ": q(PRESS, "Cơm gà Tài Ký (Điện Biên Phủ)", "Cơm gà Hồng Ngọc"),
    "Ốc": q(PRESS, "Ốc hút Cây Bàng"),
    "Cơm chay": q(MICHELIN, "Ngọc Chi Chay"),
    "Bún chả cá": [...q(MICHELIN, "Bún Chả Cá 109 (Nguyễn Chí Thanh)"), ...q(PRESS, "Bún chả cá Bà Lữ")],
    "Bánh tráng cuốn thịt heo": q(PRESS, "Bánh tráng thịt heo Trần", "Bánh tráng thịt heo Mậu", "Bánh tráng cuốn thịt heo Bà Mua"),
    "Cao lầu": q(PRESS + " · ở Hội An", "Cao lầu Thanh (Hội An)", "Cao lầu Bá Lễ (Hội An)"),
    "Cơm gà Hội An": q(PRESS + " · ở Hội An", "Cơm gà Bà Buội (Hội An)", "Cơm gà Ty (Hội An)"),
  },
  hue: {
    "Bún bò Huế": q(PRESS, "Bún bò Mụ Rơi", "Bún bò O Phụng", "Bún bò Huế Bà Gái", "Bún bò Cẩm (Lê Lợi)"),
    "Bánh bèo, bánh bột lọc": q(PRESS, "Quán Bà Đỏ", "Huế Xưa (Nguyễn Bỉnh Khiêm)"),
    "Chè": q(PRESS, "Chè Hẻm (Hùng Vương)"),
    "Bún thịt nướng": q(PRESS, "Bún thịt nướng Đào Duy Từ"),
    "Cơm hến": q(PRESS, "Cơm hến Hoa Đông (Cồn Hến)", "Cơm hến Bà Cam"),
    "Bánh khoái": q(PRESS, "Bánh khoái Lạc Thiện (Đinh Tiên Hoàng)", "Bánh khoái Hạnh (Phó Đức Chính)"),
    "Chè Huế": q(PRESS, "Chè Hẻm (Hùng Vương)"),
    "Cà phê muối": q(PRESS, "Cà phê muối (10 Nguyễn Lương Bằng)"),
  },
  hp: {
    "Bánh đa cua": q(PRESS, "Bánh đa cua Bà Cụ", "Bánh đa cua Kỳ Đồng", "Bánh đa cua Cô Yến", "Bánh đa cua Huyền Trang (Thiên Lôi)"),
    "Bánh mì": [{ name: "Bánh mì cay Bà Già", note: PRESS + " · bánh mì cay" }, { name: "Bánh mì cay Ông Cuông (Hàng Kênh)", note: PRESS + " · bánh mì cay" }],
    "Nem cua bể": q(PRESS, "Nem cua bể Thuận Yến (Trần Nhật Duật)", "Nem cua bể Nga (Trần Nhật Duật)"),
    "Bánh mì cay": q(PRESS, "Bánh mì cay Bà Già (Lê Lợi)", "Bánh mì cay Ông Cuông (Hàng Kênh)"),
    "Bún cá cay": q(PRESS, "Bún cá cay 153 Lê Lai", "Bún cá cay Lê Lợi", "Bún cá Văn Cao"),
  },
  ct: {
    "Bánh xèo": q(PRESS, "Bánh Xèo 7 Tới"),
    "Bún riêu cua": q(PRESS, "Bún riêu cua Phượng (Đinh Tiên Hoàng)", "Bún riêu Nguyễn Hiền"),
    "Bánh cống": q(PRESS, "Bánh xèo bánh cống Huê Viên (Đề Thám)"),
  },
  nha: {
    "Hải sản": q(PRESS, "Hải sản Thanh Sương (Trần Phú)", "Hải sản Bờ Kè", "Hải sản Hạnh Xuân"),
    "Ốc": q(PRESS, "Quán ốc Xuân Anh"),
    "Bánh canh cua": [{ name: "Bánh canh Bà Thừa", note: PRESS + " · bánh canh chả cá" }, { name: "Bánh canh Cô Hà", note: PRESS + " · bánh canh chả cá" }],
    "Nem nướng Nha Trang": q(PRESS, "Nem nướng Đặng Văn Quyên (Lãn Ông)", "Nem nướng Vũ Thành An (Lê Lợi)"),
    "Bún sứa": q(PRESS, "Bún cá sứa Năm Beo (Phan Bội Châu)", "Bún cá Cây Bàng (Hàn Thuyên)"),
    "Bún chả cá": q(PRESS, "Bún cá Năm Beo (Phan Bội Châu)", "Bún cá Cây Bàng (Hàn Thuyên)"),
  },
  dl: {
    "Lẩu gà lá é": q(PRESS, "Lẩu gà lá é Tao Ngộ", "Lẩu gà lá é 668", "Quán Tư Béo"),
    "Bánh tráng nướng": q(PRESS, "Bánh tráng nướng Dì Đinh"),
    "Bún bò Huế": [{ name: "Bún bò Xuân An (Nhà Chung)", note: PRESS + " · bún bò Đà Lạt" }],
    "Lẩu bò": q(PRESS, "Quán Kim Gia"),
    "Bánh căn": q(PRESS, "Bánh căn Cô Lệ (Yersin)", "Bánh căn Nhà Chung"),
    "Bánh mì xíu mại": q(PRESS, "Xíu mại Cầu Nhà Đèn", "Bánh mì xíu mại Hoàng Diệu", "Bánh mì xíu mại Bé Linh"),
  },
  // ----- Các thành phố / vùng khác (tra 04/12/2026: vnexpress, vinwonders, vinpearl, mia.vn, momo, toplist) -----
  hoian: {
    "Cao lầu": q(PRESS, "Cao lầu Thanh (26 Thái Phiên)", "Tiệm cao lầu Liên (Thái Phiên)", "Cao lầu Bá Lễ"),
    "Cơm gà Hội An": q(PRESS, "Cơm gà Bà Buội (22 Phan Châu Trinh)", "Cơm gà Ty", "Cơm gà Anh Xí"),
    "Bánh mì": q(PRESS, "Bánh mì Phượng (2B Phan Châu Trinh)", "Bánh mì Madam Khánh (115 Trần Cao Vân)"),
  },
  qnhon: {
    "Bánh xèo Quảng Ngãi (bánh xèo tôm nhảy)": q(PRESS, "Bánh xèo tôm nhảy Rau Mầm", "Bánh xèo Ông Hùng", "Bánh xèo Gia Vỹ", "Bánh xèo Anh Vũ (82 Diên Hồng)", "Bánh xèo Bà Năm (Mỹ Cang)"),
    "Bánh xèo": q(PRESS, "Bánh xèo tôm nhảy Rau Mầm", "Bánh xèo Ông Hùng", "Bánh xèo Gia Vỹ"),
    "Bánh canh cua": [{ name: "Bánh canh Bà O (384 Bạch Đằng)", note: PRESS + " · bánh canh chả cá" }],
    "Bánh hỏi heo quay": [{ name: "Bánh hỏi cháo lòng Diên Hồng", note: PRESS + " · bánh hỏi lòng heo" }],
    "Cháo lòng": q(PRESS, "Bánh hỏi cháo lòng Diên Hồng"),
  },
  qngai: {
    "Món don": q(PRESS, "Don Cô Thành", "Don Cổ Lũy", "Don Cô Hường"),
  },
  tuyhoa: {
    "Sò huyết Ô Loan": q(PRESS, "Quán Tuấn (đầm Ô Loan)", "Quán Chúc Xíu (Bạch Đằng)"),
    "Hải sản": q(PRESS, "Hải sản Hoa Sữa (Trần Phú, Tuy Hòa)", "Nhà hàng Hoàng Gia (Tuy Hòa)"),
  },
  bmt: {
    "Bún đỏ": q(PRESS, "Bún đỏ Thu (26 Đinh Tiên Hoàng)", "Bún đỏ Vân", "Bún đỏ Bà Chanh"),
    "Phở khô Gia Lai": q(PRESS, "Phở khô Hai Tô 99 (Nguyễn Công Trứ)"),
  },
  pleiku: {
    "Phở khô Gia Lai": q(PRESS, "Phở Hồng (Pleiku)"),
  },
  pthiet: {
    "Lẩu thả": q(PRESS, "Lẩu thả Sóc Nâu (5 Nguyễn Đình Chiểu)", "Seahorse Bistro (Phan Thiết)"),
    "Bánh căn": q(PRESS, "Bánh căn Cô Ba Minh"),
    "Bánh xèo": q(PRESS, "Bánh xèo Cây Phượng", "Bánh xèo Cây Xoài"),
    "Bánh canh cua": [{ name: "Bánh canh Bà Lý (Phan Thiết)", note: PRESS + " · bánh canh chả cá" }],
    "Mì Quảng": q(PRESS, "Mì Quảng Cô Tâm (47 Nguyễn Tương)"),
  },
  vtau: {
    "Bánh khọt": q(PRESS, "Bánh khọt Gốc Vú Sữa", "Bánh khọt Cô Ba", "Bánh khọt 14 Hoàng Hoa Thám"),
    "Ốc": q(PRESS, "Ốc Thiên Nhiên"),
  },
  hlong: {
    "Chả mực Hạ Long": q(PRESS, "Chả mực Làng Chài", "Chả mực Hiền Nhung", "Chả mực Bá Kiến"),
  },
  lson: {
    "Vịt quay mắc mật": q(PRESS, "Vịt quay Hải Xồm (42 Bà Triệu)", "Vịt quay Mật Mật (Trần Đăng Ninh)", "Quán Xưa (Lạng Sơn)"),
  },
  mytho: {
    "Hủ tiếu Mỹ Tho": q(PRESS, "Hủ tiếu Mỹ Tho Hạnh", "Hủ tiếu sa tế Chín Hoàng"),
  },
  strang: {
    "Bún nước lèo": q(PRESS, "Bún nước lèo Cá Đồng (Quốc lộ 1A)", "Bún nước lèo 189 (Mỹ Xuyên)"),
  },
  vinh: {
    "Cháo lươn": q(PRESS, "Cháo lươn Bà Lan (2 Trần Hưng Đạo)", "Cháo lươn Lãm Huyền (Nguyễn Chích)", "Lươn Xuân Leo (Cửa Nam)"),
  },
  thoa: {
    "Cháo lươn": q(PRESS, "Súp lươn Tân Thành (Dương Đình Nghệ)"),
  },
  nbinh: {
    "Dê núi cơm cháy": q(PRESS, "Dê núi Quốc Quân (Trường Yên)", "Dê núi Ba Cửa", "Dê núi Dũng Phố Núi", "Đức Dê"),
  },
  hgiang: {
    "Cháo ấu tẩu": q(PRESS, "Cháo ấu tẩu Mộc Miên", "Cháo ấu tẩu 271 Nguyễn Thái Học"),
  },
  tbang: {
    "Bánh canh Trảng Bàng": q(PRESS, "Bánh canh Năm Dung", "Bánh canh Út Huệ", "Bánh canh Hoàng Minh", "Bánh canh Bé Năm"),
  },
};

/**
 * Vùng có quán nổi tiếng: tâm + bán kính (km). Chỗ tìm quán thuộc vùng gần nhất có bán kính chứa nó.
 * 8 thành phố lớn dùng tâm trong CITY (labels.js); các vùng khác ghi ở đây.
 */
export const FAMOUS_AREAS = {
  hcm: { name: "TP.HCM", center: [10.7769, 106.7009], km: 60 },
  hn: { name: "Hà Nội", center: [21.0285, 105.8542], km: 50 },
  dn: { name: "Đà Nẵng", center: [16.0678, 108.2208], km: 22 },
  hue: { name: "Huế", center: [16.4637, 107.5909], km: 40 },
  hp: { name: "Hải Phòng", center: [20.8449, 106.6881], km: 35 },
  ct: { name: "Cần Thơ", center: [10.0341, 105.788], km: 35 },
  nha: { name: "Nha Trang", center: [12.2388, 109.1967], km: 35 },
  dl: { name: "Đà Lạt", center: [11.9404, 108.4583], km: 35 },
  hoian: { name: "Hội An", center: [15.8801, 108.338], km: 12 },
  qnhon: { name: "Quy Nhơn", center: [13.7765, 109.2237], km: 30 },
  qngai: { name: "Quảng Ngãi", center: [15.1205, 108.7923], km: 30 },
  tuyhoa: { name: "Tuy Hòa", center: [13.0955, 109.3209], km: 35 },
  bmt: { name: "Buôn Ma Thuột", center: [12.6667, 108.0378], km: 35 },
  pleiku: { name: "Pleiku", center: [13.9833, 108.0], km: 35 },
  pthiet: { name: "Phan Thiết", center: [10.9289, 108.1021], km: 30 },
  vtau: { name: "Vũng Tàu", center: [10.346, 107.0843], km: 20 },
  hlong: { name: "Hạ Long", center: [20.9599, 107.0425], km: 30 },
  lson: { name: "Lạng Sơn", center: [21.8537, 106.7615], km: 30 },
  mytho: { name: "Mỹ Tho", center: [10.36, 106.36], km: 20 },
  strang: { name: "Sóc Trăng", center: [9.6025, 105.9739], km: 30 },
  vinh: { name: "Vinh", center: [18.6796, 105.6813], km: 30 },
  thoa: { name: "Thanh Hóa", center: [19.8067, 105.7852], km: 30 },
  nbinh: { name: "Ninh Bình", center: [20.2506, 105.9745], km: 25 },
  hgiang: { name: "Hà Giang", center: [22.8233, 104.9836], km: 30 },
  tbang: { name: "Trảng Bàng", center: [11.03, 106.36], km: 12 },
};

/** Vùng có quán nổi tiếng chứa toạ độ {lat, lng} (vùng gần nhất trong bán kính của nó), hoặc null. */
export function famousArea({ lat, lng }) {
  let best = null, bestKm = Infinity;
  for (const [code, a] of Object.entries(FAMOUS_AREAS)) {
    const km = Math.hypot((a.center[0] - lat) * 111, (a.center[1] - lng) * 111 * Math.cos((lat * Math.PI) / 180));
    if (km <= a.km && km < bestKm) { best = code; bestKm = km; }
  }
  return best;
}

/** Chuỗi có ở nhiều tỉnh thành: hiện cho mọi thành phố (sau quán riêng của thành phố, nếu có). */
export const CHAINS = {
  "Gà rán": q(CHAIN, "KFC", "Jollibee", "Lotteria", "Popeyes", "Texas Chicken"),
  "Pizza": q(CHAIN, "Pizza 4P's", "The Pizza Company", "Domino's Pizza", "Pizza Hut"),
  "Buffet nướng lẩu Hàn": q(CHAIN, "Gogi House", "King BBQ", "Sumo BBQ"),
  "Trà sữa": q(CHAIN, "Phúc Long", "Gong Cha", "Tocotoco", "Koi Thé"),
  "Cà phê sữa đá, bạc xỉu": q(CHAIN, "Highlands Coffee", "Phúc Long", "Katinat", "Cộng Cà Phê", "The Coffee House"),
  "Kem, sữa chua": q(CHAIN, "Baskin-Robbins", "Swensen's", "Mixue"),
  "Sushi, đồ Nhật": q(CHAIN, "Sushi Hokkaido Sachi", "Tokyo Deli"),
  "Mì cay Hàn Quốc": q(CHAIN, "Mì cay Sasin"),
  "Phở bò": q(CHAIN, "Phở 24"),
  "Hamburger": q(CHAIN, "McDonald's", "Burger King", "Lotteria"),
  "Lẩu Tứ Xuyên": q(CHAIN, "Haidilao"),
  "Tokbokki": q(CHAIN, "Dookki"),
  "Udon": q(CHAIN, "Marukame Udon"),
  "Cơm cà ri Nhật": q(CHAIN, "CoCo Ichibanya"),
  "Cơm bò Nhật (gyudon)": q(CHAIN, "Sukiya"),
  "Lẩu shabu shabu": q(CHAIN, "Kichi-Kichi"),
  "Bánh sừng bò (croissant)": q(CHAIN, "Tous les Jours", "Paris Baguette"),
  "Tempura": q(CHAIN, "Marukame Udon"),
  "Bánh ngọt, bánh kem": q(CHAIN, "Tous les Jours", "Paris Baguette", "ABC Bakery"),
  "Trà đào cam sả": q(CHAIN, "The Coffee House", "Phúc Long"),
  "Matcha latte": q(CHAIN, "Phúc Long", "Starbucks"),
};
