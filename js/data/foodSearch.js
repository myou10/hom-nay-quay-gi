// Từ khoá để tìm quán bán từng món trên OpenStreetMap (xem js/utils/osm.js).
//
// Mỗi món gồm:
//   words   – chữ thường gặp trong TÊN quán (có dấu và không dấu); không phân biệt hoa thường
//   cuisine – (không bắt buộc) giá trị thẻ `cuisine` của OpenStreetMap, vd "ice_cream", "korean"
//
// Món nào không có ở đây thì tìm theo đúng tên món.
// Dữ liệu OpenStreetMap ở TP.HCM chưa đầy đủ: món phổ biến thường ra nhiều quán,
// món vỉa hè (bánh tráng trộn, hột vịt lộn...) có thể ít hoặc không có.

export const FOOD_SEARCH = {
  "Cơm tấm sườn bì chả": { words: ["cơm tấm", "com tam"] },
  "Phở bò": { words: ["phở", "pho "], cuisine: ["pho"] },
  "Hủ tiếu Nam Vang": { words: ["hủ tiếu", "hủ tíu", "hu tieu", "hu tiu"] },
  "Bánh mì": { words: ["bánh mì", "bánh mỳ", "banh mi"], cuisine: ["banh_mi", "sandwich"] },
  "Bún bò Huế": { words: ["bún bò", "bun bo"] },
  "Bánh canh cua": { words: ["bánh canh", "banh canh"] },
  "Bún riêu cua": { words: ["bún riêu", "bun rieu"] },
  "Bún thịt nướng": { words: ["bún thịt nướng", "bun thit nuong", "bún nướng"] },
  "Xôi mặn": { words: ["xôi"] },
  "Bánh cuốn": { words: ["bánh cuốn", "banh cuon"] },
  "Cháo lòng": { words: ["cháo lòng", "chao long", "cháo"] },
  "Bột chiên": { words: ["bột chiên", "bot chien"] },
  "Bánh xèo": { words: ["bánh xèo", "banh xeo"] },
  "Gỏi cuốn, bò bía": { words: ["gỏi cuốn", "goi cuon", "bò bía", "bo bia"] },
  "Bánh tráng trộn": { words: ["bánh tráng", "banh trang"] },
  "Bánh tráng nướng": { words: ["bánh tráng nướng", "banh trang nuong", "bánh tráng"] },
  "Phá lấu": { words: ["phá lấu", "pha lau"] },
  "Ốc": { words: ["ốc "] , cuisine: ["seafood"] },
  "Lẩu dê": { words: ["lẩu dê", "lau de", "dê"] },
  "Lẩu Thái": { words: ["lẩu thái", "lau thai"], cuisine: ["thai"] },
  "Lẩu mắm": { words: ["lẩu mắm", "lau mam"] },
  "Lẩu bò": { words: ["lẩu bò", "lau bo"] },
  "Đồ nướng vỉa hè": { words: ["nướng", "nuong", "bbq"], cuisine: ["barbecue", "bbq"] },
  "Cơm gà xối mỡ": { words: ["cơm gà", "com ga"] },
  "Mì Quảng": { words: ["mì quảng", "mi quang"] },
  "Bún đậu mắm tôm": { words: ["bún đậu", "bun dau"] },
  "Cơm phần văn phòng": { words: ["cơm văn phòng", "cơm phần", "cơm bình dân", "com binh dan", "quán cơm"] },
  "Bò lá lốt": { words: ["lá lốt", "la lot"] },
  "Dimsum, sủi cảo": { words: ["dimsum", "dim sum", "sủi cảo", "sui cao", "há cảo"], cuisine: ["dim_sum", "cantonese"] },
  "Mì vịt tiềm": { words: ["vịt tiềm", "vit tiem", "mì vịt"] },
  "Hải sản": { words: ["hải sản", "hai san", "seafood"], cuisine: ["seafood"] },
  "Sushi, đồ Nhật": { words: ["sushi", "ramen"], cuisine: ["japanese", "sushi", "ramen"] },
  "Buffet nướng lẩu Hàn": { words: ["gogi", "hàn quốc", "korean"], cuisine: ["korean"] },
  "Chè": { words: ["chè"] },
  "Kem, sữa chua": { words: ["ice cream", "gelato", "kem", "sữa chua", "yogurt"], cuisine: ["ice_cream", "frozen_yogurt"] },
  "Trà sữa": { words: ["trà sữa", "tra sua", "milk tea", "bubble tea", "trà"], cuisine: ["bubble_tea"] },
  "Bánh flan, rau câu": { words: ["flan", "rau câu"] },
  "Chuối nếp nướng": { words: ["chuối nếp", "chuoi nep"] },
  "Cháo ếch Singapore": { words: ["cháo ếch", "chao ech", "ếch"] },
  "Bánh bèo, bánh bột lọc": { words: ["bánh bèo", "banh beo", "bột lọc", "bot loc", "món huế"] },
  "Súp cua": { words: ["súp cua", "sup cua"] },
  "Hột vịt lộn": { words: ["hột vịt lộn", "hot vit lon", "trứng vịt lộn"] },
  "Bò kho bánh mì": { words: ["bò kho", "bo kho"] },
  "Gỏi đu đủ khô bò": { words: ["gỏi đu đủ", "goi du du", "khô bò"] },
};
