// Danh sách hoạt động cho tab "Làm gì" — không gắn với một địa điểm cụ thể.
//
// Mỗi hoạt động gồm:
//   name    – tên
//   cat     – nhóm (xem ACT_CAT trong labels.js)
//   who     – hợp đi với ai (xem WHO trong labels.js): "mot" một mình, "hendo" hẹn hò, "nhom" nhóm bạn
//   price   – mức giá: 1 | 2 | 3 (xem PRICE trong labels.js)
//   indoor  – true nếu làm được khi trời mưa
//   desc    – mô tả ngắn
//   todo    – 2–3 gợi ý cách làm, hiện trong vé kết quả
//   nearby  – từ khoá tìm chỗ làm hoạt động này trên Google Maps, quanh vị trí người dùng (~10 km).
//             Để [] nếu hoạt động làm ở nhà (không hiện nút tìm chỗ)
//   spots   – các chỗ hợp để làm hoạt động này, tên lấy từ venues.js hoặc places.js; hiện thành danh sách
//             "Làm ở đâu" trong vé, xếp theo khoảng cách nếu người dùng cho biết vị trí.
//             Mỗi mục là tên, hoặc [tên, ghi chú] để thêm ghi chú riêng, ví dụ ["Parc Mall", "Timezone, tầng 4"]

export const ACTIVITIES = [
  // ----- 🎨 Sáng tạo -----
  { name: "Workshop trồng cây terrarium", cat: "sangtao", who: ["mot", "hendo", "nhom"], price: 2, indoor: true, nearby: ["workshop terrarium", "tiệm cây cảnh mini"], spots: [],
    desc: "Tự tay làm một chậu cây mini mang về.",
    todo: ["Tìm workshop cuối tuần, đặt chỗ trước", "Chọn sen đá hoặc rêu cho dễ chăm", "Đặt chậu ở bàn làm việc để nhớ ngày này"] },
  { name: "Vẽ tranh, tô tượng", cat: "sangtao", who: ["mot", "hendo", "nhom"], price: 2, indoor: true, nearby: ["workshop vẽ tranh", "tiệm tô tượng"], spots: [],
    desc: "Không cần biết vẽ, chỉ cần vui.",
    todo: ["Chọn vẽ tranh canvas hoặc tô tượng", "Vẽ chân dung nhau rồi đổi tranh", "Treo tranh ở nhà làm kỷ niệm"] },
  { name: "Làm gốm", cat: "sangtao", who: ["mot", "hendo", "nhom"], price: 2, indoor: true, nearby: ["workshop làm gốm"],
    spots: ["Meow Pottery Workshop", "Hey Camel Ceramics", "Gốm Sài Gòn", "Clover Pottery Studio"],
    desc: "Nặn đất, xoay bàn gốm, nhận thành phẩm sau vài tuần.",
    todo: ["Đặt lớp trải nghiệm 2–3 tiếng", "Mặc đồ không ngại bẩn", "Làm một cặp cốc đôi"] },
  { name: "Làm nến thơm", cat: "sangtao", who: ["mot", "hendo", "nhom"], price: 2, indoor: true, nearby: ["workshop làm nến thơm"], spots: [],
    desc: "Chọn mùi hương, đổ khuôn, mang về đốt.",
    todo: ["Phối 2–3 mùi tinh dầu theo ý", "Ghi tên hoặc ngày lên hũ nến", "Làm thêm một hũ để tặng"] },
  { name: "Nấu ăn, làm bánh ở nhà", cat: "sangtao", who: ["mot", "hendo", "nhom"], price: 1, indoor: true, nearby: ["chợ", "siêu thị"], spots: ["Chợ Bến Thành", "Chợ Tân Định", "Chợ Bàn Cờ", "Chợ Bà Chiểu"],
    desc: "Chọn một món chưa từng nấu và thử.",
    todo: ["Chọn công thức trên YouTube", "Đi chợ mua nguyên liệu cùng nhau", "Chụp ảnh thành phẩm, đẹp hay xấu cũng chụp"] },
  { name: "Viết thư tay, làm nhật ký", cat: "sangtao", who: ["mot", "hendo"], price: 1, indoor: true, nearby: ["nhà sách", "văn phòng phẩm"], spots: ["Đường sách Nguyễn Văn Bình", "Thư viện Khoa học Tổng hợp", "Bưu điện Thành phố"],
    desc: "Chậm lại một chút, viết cho người mình thương hoặc cho chính mình.",
    todo: ["Ghé nhà sách mua giấy và bút đẹp", "Viết thư cho chính mình của 1 năm sau", "Dán vé, ảnh, lá khô vào nhật ký"] },

  // ----- 📸 Ghi lại kỷ niệm -----
  { name: "Quay TikTok theo trend", cat: "kyniem", who: ["mot", "hendo", "nhom"], price: 1, indoor: true, nearby: [], spots: ["Phố đi bộ Nguyễn Huệ", "Chung cư 42 Nguyễn Huệ", "Nhà thờ Tân Định", "Cầu Ánh Sao, Hồ Bán Nguyệt"],
    desc: "Chọn một trend đang hot và quay thử.",
    todo: ["Lướt mục Khám phá, chọn 1 trend dễ", "Tập vài lần rồi quay ở chỗ có ánh sáng đẹp", "Quay cả hậu trường, nhiều khi còn vui hơn"] },
  { name: "Chụp photobooth", cat: "kyniem", who: ["hendo", "nhom"], price: 1, indoor: true, nearby: ["photobooth"],
    spots: ["Vincom Center Đồng Khởi", "Vạn Hạnh Mall", "Crescent Mall", "SC VivoCity", "AEON Mall Tân Phú", "Gigamall"],
    desc: "Vài tấm ảnh dải xinh xắn, rẻ và nhanh.",
    todo: ["Mang phụ kiện: kính, nón, bờm", "Nghĩ trước 4 kiểu tạo dáng", "Dán ảnh vào ốp điện thoại"] },
  { name: "Đi chụp ảnh film", cat: "kyniem", who: ["mot", "hendo", "nhom"], price: 2, indoor: false, nearby: ["tiệm rửa ảnh film", "tiệm máy ảnh film"], spots: ["Chợ Bình Tây (Chợ Lớn)", "Phố Hải Thượng Lãn Ông", "Hội quán Thiên Hậu", "Chung cư 42 Nguyễn Huệ"],
    desc: "Mua một cuộn film, đi dạo và chụp những thứ bình thường.",
    todo: ["Mua máy film dùng một lần hoặc mượn máy", "Chụp phố cũ Q1, Q3 lúc nắng chiều", "Gửi tiệm tráng rồi chờ bất ngờ"] },
  { name: "Làm vlog một ngày ở Sài Gòn", cat: "kyniem", who: ["mot", "hendo", "nhom"], price: 1, indoor: false, nearby: [], spots: ["Phố đi bộ Nguyễn Huệ", "Đi tàu buýt sông Waterbus", "Đi Metro số 1", "Chợ Bến Thành"],
    desc: "Biến một ngày bình thường thành một video nhỏ.",
    todo: ["Quay mỗi cảnh 3–5 giây", "Ghi lại bữa sáng, đường phố, hoàng hôn", "Ghép nhạc bằng ứng dụng chỉnh video"] },
  { name: "Thuê áo dài đi chụp ảnh", cat: "kyniem", who: ["mot", "hendo", "nhom"], price: 2, indoor: false, nearby: ["cho thuê áo dài chụp ảnh"], spots: ["Bưu điện Thành phố", "Đường sách Nguyễn Văn Bình", "Nhà thờ Tân Định", "Bảo tàng TP.HCM (Dinh Gia Long)"],
    desc: "Áo dài và kiến trúc Pháp cũ là cặp đôi hoàn hảo.",
    todo: ["Thuê áo dài theo giờ", "Chụp sáng sớm cho vắng người", "Chụp ở Bưu điện, Đường sách, Nhà thờ Tân Định"] },

  // ----- 💬 Kết nối -----
  { name: "Deeptalk ở quán cà phê yên tĩnh", cat: "ketnoi", who: ["hendo", "nhom"], price: 1, indoor: true, nearby: ["quán cà phê yên tĩnh"], spots: ["Hẻm cà phê quận 3", "Chung cư 42 Nguyễn Huệ", "Hồ Con Rùa", "Cà phê vợt"],
    desc: "Cất điện thoại, nói chuyện thật lòng.",
    todo: ["Chọn quán yên tĩnh, nhạc nhỏ", "Mở đầu: \"Điều gì làm bạn vui nhất tuần này?\"", "Thử hỏi: \"Nếu làm lại năm nay, bạn muốn đổi điều gì?\""] },
  { name: "Chơi board game", cat: "ketnoi", who: ["hendo", "nhom"], price: 2, indoor: true, nearby: ["quán board game"], spots: ["Quán board game, cà phê sách"],
    desc: "Ma sói, Uno, Mèo nổ, chơi tới khi khan giọng.",
    todo: ["Đi quán có người hướng dẫn luật", "Thử một game chưa chơi bao giờ", "Đội thua bao nước"] },
  { name: "Picnic công viên", cat: "ketnoi", who: ["hendo", "nhom"], price: 1, indoor: false, nearby: ["công viên"], spots: ["Công viên bờ sông Thủ Thiêm", "Công viên Vinhomes Central Park", "Thảo Cầm Viên", "Công viên Gia Định"],
    desc: "Trải bạt, mang đồ ăn, nằm ngắm trời.",
    todo: ["Mang bạt, bánh mì, trái cây", "Chọn bờ sông Thủ Thiêm hoặc Vinhomes Central Park", "Mang loa nhỏ và một trò chơi"] },
  { name: "Xem phim ở nhà cùng nhau", cat: "ketnoi", who: ["hendo", "nhom"], price: 1, indoor: true, nearby: [], spots: [],
    desc: "Bắp rang, chăn mỏng và một bộ phim hay.",
    todo: ["Mỗi người đề cử một phim rồi bốc thăm", "Làm bắp rang hoặc đặt đồ ăn", "Xem xong kể cảnh mình thích nhất"] },
  { name: "Karaoke", cat: "ketnoi", who: ["hendo", "nhom"], price: 2, indoor: true, nearby: ["karaoke"],
    spots: ["Karaoke ICOOL Mạc Đĩnh Chi", "Karaoke ICOOL Thành Thái", "Karaoke ICOOL Xô Viết Nghệ Tĩnh"],
    desc: "Đông người càng vui, hợp trời mưa.",
    todo: ["Mỗi người chọn một bài tủ", "Song ca một bài chưa từng hát", "Thi chấm điểm, ai thấp nhất trả tiền nước"] },

  // ----- 🚶 Vận động, khám phá -----
  { name: "Đạp xe dạo phố sáng sớm", cat: "vandong", who: ["mot", "hendo", "nhom"], price: 1, indoor: false, nearby: ["trạm xe đạp công cộng", "công viên"], spots: ["Phố đi bộ Nguyễn Huệ", "Hồ Con Rùa", "Khu Phú Mỹ Hưng", "Công viên bờ sông Thủ Thiêm"],
    desc: "Sài Gòn 6 giờ sáng vắng và mát.",
    todo: ["Thuê xe đạp công cộng", "Đạp qua Nguyễn Huệ, Nhà thờ Đức Bà, Hồ Con Rùa", "Kết thúc bằng ly cà phê sữa đá"] },
  { name: "Đi bộ khám phá hẻm", cat: "vandong", who: ["mot", "hendo", "nhom"], price: 1, indoor: false, nearby: [], spots: ["Hẻm cà phê quận 3", "Hẻm ăn vặt Hồ Thị Kỷ", "Phố Hải Thượng Lãn Ông"],
    desc: "Hẻm Sài Gòn có đủ thứ: quán lạ, nhà cổ, mèo.",
    todo: ["Chọn một hẻm lớn ở Q3 hoặc Bình Thạnh", "Đi 30 phút không mở bản đồ", "Ghé quán đầu tiên thấy hay"] },
  { name: "Food tour 3 món 3 quận", cat: "vandong", who: ["hendo", "nhom"], price: 2, indoor: false, nearby: ["phố ẩm thực", "quán ăn ngon"], spots: ["Phố ẩm thực Vĩnh Khánh", "Hẻm ăn vặt Hồ Thị Kỷ", "Chợ Bàn Cờ", "Phố ăn vặt Phan Xích Long"],
    desc: "Mỗi quận một món, ăn ít thôi để còn bụng.",
    todo: ["Ví dụ: ốc Q4, bột chiên Q5, bánh tráng nướng Q3", "Chia phần để thử được nhiều", "Chấm điểm món ngon nhất"] },
  { name: "Ngồi xe buýt một tuyến bất kỳ", cat: "vandong", who: ["mot", "hendo"], price: 1, indoor: true, nearby: ["trạm xe buýt"], spots: ["Đi Metro số 1", "Đi tàu buýt sông Waterbus"],
    desc: "Lên xe, ngồi tới trạm cuối, ngắm thành phố trôi qua.",
    todo: ["Mở ứng dụng xe buýt, chọn một tuyến lạ", "Ngồi cạnh cửa sổ, đeo tai nghe", "Xuống trạm cuối, tìm một món ăn rồi về"] },
  { name: "Chạy bộ, yoga công viên", cat: "vandong", who: ["mot", "hendo", "nhom"], price: 1, indoor: false, nearby: ["công viên", "lớp yoga"], spots: ["Công viên Tao Đàn", "Công viên Lê Văn Tám", "Công viên Gia Định", "Công viên Hoàng Văn Thụ", "Công viên Vinhomes Central Park"],
    desc: "Vận động nhẹ buổi sáng hoặc chiều mát.",
    todo: ["Chọn Tao Đàn, Gia Định hay bờ sông Thủ Thiêm", "Chạy 3 km hoặc tập 20 phút yoga", "Ăn sáng sau khi tập"] },
  { name: "Bowling, bida", cat: "vandong", who: ["hendo", "nhom"], price: 2, indoor: true, nearby: ["bowling", "bida"],
    spots: [["Diamond Plaza", "Superbowl, tầng 5"], ["Vạn Hạnh Mall", "Powerbowl, tầng 5"], ["Pandora City", "Powerbowl, tầng 3"], ["Crescent Mall", "Powerbowl"],
      ["Garden Mall", "Gamezone, tầng 1"], ["Vincom Plaza Gò Vấp", "Speedbowl, tầng 5"], ["Vincom Plaza Thủ Đức", "Bowling, tầng 4"], ["Gigamall", "Bowling"]],
    desc: "Vận động nhẹ, thi đấu với bạn bè.",
    todo: ["Chia đội 2 người", "Đội thua bao bữa tối", "Chụp ảnh lúc ném strike"] },
  { name: "Leo núi trong nhà", cat: "vandong", who: ["mot", "hendo", "nhom"], price: 2, indoor: true, nearby: ["leo núi trong nhà"],
    spots: [["The Challenge Rock Climbing", "Tháp leo cao khoảng 17 m"], ["Crescent Mall", "Push Climbing"], ["Vertical Academy", "Phòng gym có tường leo"]],
    desc: "Thử thách vui, không cần kinh nghiệm.",
    todo: ["Mặc đồ thể thao co giãn", "Bắt đầu với tường dễ", "Thách nhau leo tuyến khó hơn"] },
  { name: "Đi bơi", cat: "vandong", who: ["mot", "hendo", "nhom"], price: 1, indoor: false, nearby: ["hồ bơi"],
    spots: ["Hồ bơi Kỳ Đồng", "Hồ bơi Rạch Miễu", "Hồ bơi Phú Thọ"],
    desc: "Giải nhiệt những ngày nắng gắt.",
    todo: ["Đi sáng sớm hoặc chiều tối", "Mang kính bơi và kem chống nắng", "Ăn món nóng sau khi bơi"] },
  { name: "Khu trò chơi điện tử", cat: "vandong", who: ["hendo", "nhom"], price: 2, indoor: true, nearby: ["khu trò chơi điện tử"],
    spots: [["Parc Mall", "Timezone lớn nhất TP, tầng 4"], ["Vincom Center Đồng Khởi", "Timezone"], ["SC VivoCity", "Timezone, tầng 4"], ["Estella Place", "Timezone, tầng 4"],
      ["AEON Mall Tân Phú", "Timezone, tầng 2"], ["Crescent Mall", "Timezone"], ["Garden Mall", "Gamezone, tầng 1"]],
    desc: "Gắp thú, đua xe, nhảy, thường nằm trong trung tâm thương mại.",
    todo: ["Đổi xu rồi chia đều", "Thi gắp thú, ai gắp được trước thắng", "Chụp photobooth ngay trong khu"] },

  // ----- 🌿 Thư giãn -----
  { name: "Gội đầu dưỡng sinh, spa", cat: "thugian", who: ["mot", "hendo", "nhom"], price: 2, indoor: true, nearby: ["gội đầu dưỡng sinh", "spa"], spots: [],
    desc: "Thư giãn sau một tuần mệt mỏi.",
    todo: ["Đặt lịch trước buổi tối", "Chọn gói có massage vai gáy", "Uống trà nóng sau khi gội"] },
  { name: "Đọc sách ở thư viện", cat: "thugian", who: ["mot", "hendo"], price: 1, indoor: true, nearby: ["thư viện"], spots: ["Thư viện Khoa học Tổng hợp", "Đường sách Nguyễn Văn Bình"],
    desc: "Yên tĩnh, máy lạnh, miễn phí hoặc rất rẻ.",
    todo: ["Chọn thư viện thành phố hoặc thư viện quận", "Chọn một cuốn mỏng đọc hết trong ngày", "Ghi lại một câu mình thích nhất"] },
  { name: "Ngắm hoàng hôn", cat: "thugian", who: ["mot", "hendo", "nhom"], price: 1, indoor: false, nearby: ["rooftop", "công viên ven sông"], spots: ["Công viên bờ sông Thủ Thiêm", "Công viên bến Bạch Đằng", "Landmark 81 SkyView", "Saigon Skydeck (Bitexco)"],
    desc: "Khoảng 17 giờ 30 là đẹp nhất.",
    todo: ["Ra bờ sông Thủ Thiêm hoặc một rooftop", "Đến sớm 20 phút để có chỗ đẹp", "Chụp ảnh ngược sáng"] },
  { name: "Đi chợ mua đồ về nấu", cat: "thugian", who: ["mot", "hendo", "nhom"], price: 1, indoor: true, nearby: ["chợ"], spots: ["Chợ Bến Thành", "Chợ Tân Định", "Chợ Bàn Cờ", "Chợ Bà Chiểu", "Chợ Xóm Chiếu"],
    desc: "Ghé chợ buổi sáng, chọn đồ tươi, về nấu một bữa.",
    todo: ["Đi chợ gần nhà lúc sáng sớm", "Mỗi người chọn một món", "Cùng nhau dọn dẹp sau khi ăn"] },
  { name: "Ngủ nướng và ăn sáng muộn", cat: "thugian", who: ["mot", "hendo"], price: 1, indoor: true, nearby: ["quán ăn sáng"], spots: [],
    desc: "Không báo thức, không kế hoạch.",
    todo: ["Tắt báo thức", "Đặt món ăn sáng mình thích", "Dành buổi sáng cho phim hoặc sách"] },
  { name: "Cà phê một mình nghe nhạc", cat: "thugian", who: ["mot"], price: 1, indoor: true, nearby: ["quán cà phê"], spots: ["Hẻm cà phê quận 3", "Cà phê vợt", "Đường sách Nguyễn Văn Bình"],
    desc: "Một ly cà phê, một playlist, không cần nói chuyện với ai.",
    todo: ["Chọn quán có góc ngồi cạnh cửa sổ", "Mở playlist chưa từng nghe", "Viết vài dòng về tuần vừa qua"] },
  { name: "Dọn phòng, trang trí lại góc nhỏ", cat: "thugian", who: ["mot", "hendo"], price: 1, indoor: true, nearby: ["cửa hàng đồ trang trí", "tiệm cây cảnh"], spots: [],
    desc: "Phòng gọn thì đầu cũng nhẹ.",
    todo: ["Dọn một góc thôi, đừng dọn cả nhà", "Thêm một chậu cây hoặc dây đèn", "Chụp ảnh trước và sau"] },
];
