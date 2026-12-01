// Nhãn hiển thị cho các mã dùng trong dữ liệu.
// Thêm một mã mới ở đây thì bộ lọc sẽ tự có thêm chip tương ứng.

/** Mức giá: mã số -> nhãn */
export const PRICE = { 1: "Dưới 50k", 2: "50–150k", 3: "Trên 150k" };

/** Bữa ăn: mã 1 chữ -> nhãn (dùng trong trường `meals` của foods.js) */
export const MEAL = { s: "Sáng", t: "Trưa", x: "Ăn vặt", c: "Tối", k: "Khuya" };

/** Kiểu địa điểm (dùng trong trường `types` của places.js) */
export const PLACE_TYPE = {
  vh: "Văn hoá", chill: "Thư giãn", cafe: "Cà phê",
  ngoai: "Ngoài trời", dem: "Về đêm", xa: "Đi xa",
};

/** Nhóm hoạt động (dùng trong trường `cat` của activities.js) */
export const ACT_CAT = {
  sangtao: "🎨 Sáng tạo", kyniem: "📸 Ghi lại kỷ niệm", ketnoi: "💬 Kết nối",
  vandong: "🚶 Vận động, khám phá", thugian: "🌿 Thư giãn",
};

/** Đi với ai (dùng trong trường `who` của activities.js) */
export const WHO = { mot: "Một mình", hendo: "Hẹn hò", nhom: "Nhóm bạn" };

/** Loại quán ăn gợi ý quanh một địa điểm ở tab Đi đâu: [nhãn nút, từ khoá tìm trên Google Maps] */
export const FOOD_NEAR = [
  ["🍜 Việt", "quán ăn Việt Nam"],
  ["🍲 Hàn", "nhà hàng Hàn Quốc"],
  ["🌶️ Thái", "nhà hàng Thái"],
  ["🍣 Nhật", "nhà hàng Nhật"],
  ["🍢 Ăn vặt", "quán ăn vặt"],
  ["☕ Cafe", "quán cà phê"],
];

/**
 * Thành phố: hàng chip "Khu vực" (tab Ăn gì, Đi đâu) và trường `city` của places.js
 * (địa điểm không ghi `city` là ở TP.HCM).
 *   name  – tên hiện trên chip / nhãn
 *   title – tên dùng trong tiêu đề, vd "Sài Gòn, hôm nay ăn gì?"
 *   center – tâm gần đúng [vĩ độ, kinh độ], dùng để tìm quán khi chọn thành phố ở tab Ăn gì
 */
export const CITY = {
  hcm: { name: "TP.HCM", title: "Sài Gòn", center: [10.7769, 106.7009] },
  hn: { name: "Hà Nội", title: "Hà Nội", center: [21.0285, 105.8542] },
  dn: { name: "Đà Nẵng", title: "Đà Nẵng", center: [16.0678, 108.2208] },
  hue: { name: "Huế", title: "Huế", center: [16.4637, 107.5909] },
  hp: { name: "Hải Phòng", title: "Hải Phòng", center: [20.8449, 106.6881] },
  ct: { name: "Cần Thơ", title: "Cần Thơ", center: [10.0341, 105.7880] },
  nha: { name: "Nha Trang", title: "Nha Trang", center: [12.2388, 109.1967] },
  dl: { name: "Đà Lạt", title: "Đà Lạt", center: [11.9404, 108.4583] },
};

/** Thành phố của một địa điểm (mặc định TP.HCM) */
export const cityOf = (item) => item.city || "hcm";

/**
 * Khu trong TP.HCM (trường `area` của places.js, venues.js): chỉ để hiện "ở quận nào",
 * không còn là bộ lọc (bộ lọc giờ theo thành phố).
 */
export const AREA = {
  tt: "Trung tâm Q1, Q3", cl: "Q4, Q5, Q6, Q8", tb: "Q10, Q11, Tân Bình, Tân Phú",
  bt: "Bình Thạnh, Phú Nhuận, Gò Vấp",
  q7: "Quận 7", td: "Thủ Đức", nt: "Ngoại thành TP.HCM",
};

/** Nhãn "ở đâu" của một địa điểm: quận (nếu ở TP.HCM) hoặc tên thành phố */
export const whereLabel = (item) => (cityOf(item) === "hcm" ? AREA[item.area] || "" : CITY[cityOf(item)].name);
