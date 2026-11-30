// Danh sách món ăn cho tab "Ăn gì".
//
// Mỗi món gồm:
//   name   – tên món
//   price  – mức giá: 1 | 2 | 3 (xem PRICE trong labels.js)
//   meals  – các bữa hợp, ghép mã 1 chữ: s sáng, t trưa, x ăn vặt, c tối, k khuya
//   rainy  – true nếu là món nóng, hợp trời mưa (được ưu tiên khi bật "Trời đang mưa")
//   desc   – mô tả ngắn
//   area   – (không bắt buộc) khu nên đi, hiện thành tag "Gợi ý khu ..."

export const FOODS = [
  { name: "Cơm tấm sườn bì chả", price: 1, meals: "stck", rainy: false, desc: "Món quốc dân, sáng trưa chiều tối khuya đều có." },
  { name: "Phở bò", price: 2, meals: "stck", rainy: true, desc: "Nóng hổi, hợp nhất khi trời mưa." },
  { name: "Hủ tiếu Nam Vang", price: 2, meals: "stc", rainy: true, desc: "Nước trong, ngọt xương, thêm tôm gan." },
  { name: "Bánh mì", price: 1, meals: "sxk", rainy: false, desc: "Nhanh, rẻ, ăn trên đường cũng được." },
  { name: "Bún bò Huế", price: 2, meals: "stc", rainy: true, desc: "Cay nồng, sả thơm, có chả cua." },
  { name: "Bánh canh cua", price: 2, meals: "stc", rainy: true, desc: "Sợi dai, nước sệt, nhiều thịt cua." },
  { name: "Bún riêu cua", price: 1, meals: "st", rainy: false, desc: "Chua nhẹ, có huyết, đậu chiên." },
  { name: "Bún thịt nướng", price: 1, meals: "tc", rainy: false, desc: "Mát, nhẹ bụng cho buổi trưa nóng." },
  { name: "Xôi mặn", price: 1, meals: "sk", rainy: false, desc: "No lâu, cầm đi được." },
  { name: "Bánh cuốn", price: 1, meals: "s", rainy: false, desc: "Mỏng mềm, chấm nước mắm chả lụa." },
  { name: "Cháo lòng", price: 1, meals: "sck", rainy: true, desc: "Ấm bụng, rẻ, ăn kèm giò cháo quẩy." },
  { name: "Bột chiên", price: 1, meals: "xc", rainy: false, desc: "Giòn ngoài mềm trong. Nhiều quán ngon ở Q5, Q3.", area: "Q5" },
  { name: "Bánh xèo", price: 2, meals: "tcx", rainy: false, desc: "Giòn rụm, cuốn rau sống chấm nước mắm." },
  { name: "Gỏi cuốn, bò bía", price: 1, meals: "x", rainy: false, desc: "Nhẹ nhàng, chấm tương đậu phộng." },
  { name: "Bánh tráng trộn", price: 1, meals: "x", rainy: false, desc: "Ăn vặt kinh điển của học sinh sinh viên." },
  { name: "Bánh tráng nướng", price: 1, meals: "xck", rainy: false, desc: "Pizza Việt, ăn tối hay khuya đều hợp." },
  { name: "Phá lấu", price: 1, meals: "xc", rainy: true, desc: "Nước cốt dừa béo, chấm bánh mì. Nổi tiếng ở Q4.", area: "Q4" },
  { name: "Ốc", price: 2, meals: "ck", rainy: false, desc: "Rủ cả đám đi. Phố ốc Vĩnh Khánh Q4 là lựa chọn quen.", area: "Q4" },
  { name: "Lẩu dê", price: 3, meals: "ck", rainy: true, desc: "Thuốc bắc, chao, hợp trời mưa đi nhóm." },
  { name: "Lẩu Thái", price: 3, meals: "c", rainy: true, desc: "Chua cay, hải sản, đông người càng vui." },
  { name: "Lẩu mắm", price: 3, meals: "c", rainy: true, desc: "Đậm vị miền Tây, nhiều rau." },
  { name: "Lẩu bò", price: 2, meals: "ck", rainy: true, desc: "Bình dân mà no nê." },
  { name: "Đồ nướng vỉa hè", price: 2, meals: "ck", rainy: false, desc: "Ba chỉ, bạch tuộc, nướng trên bếp than." },
  { name: "Cơm gà xối mỡ", price: 1, meals: "tc", rainy: false, desc: "Da giòn, cơm chiên đỏ." },
  { name: "Mì Quảng", price: 2, meals: "st", rainy: false, desc: "Ít nước, đậu phộng, bánh tráng mè." },
  { name: "Bún đậu mắm tôm", price: 2, meals: "tc", rainy: false, desc: "Mẹt đầy đủ, ai ngại mắm tôm thì chấm nước mắm." },
  { name: "Cơm phần văn phòng", price: 1, meals: "t", rainy: false, desc: "Chọn món theo ý, nhanh gọn." },
  { name: "Bò lá lốt", price: 2, meals: "c", rainy: false, desc: "Nướng thơm, cuốn bánh hỏi." },
  { name: "Dimsum, sủi cảo", price: 2, meals: "sx", rainy: true, desc: "Đi một vòng Chợ Lớn, Q5.", area: "Q5" },
  { name: "Mì vịt tiềm", price: 2, meals: "ck", rainy: true, desc: "Thuốc bắc, sợi mì vàng, hợp buổi tối." },
  { name: "Hải sản", price: 3, meals: "c", rainy: false, desc: "Tôm cua ghẹ, đi đông chia tiền." },
  { name: "Sushi, đồ Nhật", price: 3, meals: "tc", rainy: false, desc: "Đổi gió, máy lạnh mát." },
  { name: "Buffet nướng lẩu Hàn", price: 3, meals: "c", rainy: true, desc: "Ăn tới no, ngồi trong nhà." },
  { name: "Chè", price: 1, meals: "xck", rainy: false, desc: "Chè thập cẩm, chè Thái, sương sa hạt lựu." },
  { name: "Kem, sữa chua", price: 1, meals: "x", rainy: false, desc: "Giải nhiệt buổi xế." },
  { name: "Trà sữa", price: 1, meals: "x", rainy: false, desc: "Kèm topping theo ý." },
  { name: "Bánh flan, rau câu", price: 1, meals: "x", rainy: false, desc: "Ngọt nhẹ, mát lạnh." },
  { name: "Chuối nếp nướng", price: 1, meals: "xc", rainy: false, desc: "Nước cốt dừa, đậu phộng rang." },
  { name: "Cháo ếch Singapore", price: 2, meals: "ck", rainy: true, desc: "Ếch kho tộ, cháo trắng nóng." },
  { name: "Bánh bèo, bánh bột lọc", price: 1, meals: "x", rainy: false, desc: "Đồ ăn vặt kiểu Huế." },
  { name: "Súp cua", price: 1, meals: "sxk", rainy: true, desc: "Sệt, có trứng bắc thảo." },
  { name: "Hột vịt lộn", price: 1, meals: "xck", rainy: false, desc: "Rau răm, muối tiêu chanh." },
  { name: "Bò kho bánh mì", price: 2, meals: "s", rainy: true, desc: "Bữa sáng đậm đà ngày mưa." },
  { name: "Gỏi đu đủ khô bò", price: 1, meals: "x", rainy: false, desc: "Chua ngọt, giòn, ăn chơi." },
];
