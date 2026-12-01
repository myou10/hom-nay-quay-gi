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

/** Khu vực (dùng trong trường `area` của places.js) */
export const AREA = {
  tt: "Trung tâm Q1, Q3", cl: "Q4, Q5, Q6, Q8", tb: "Q10, Q11, Tân Bình, Tân Phú",
  bt: "Bình Thạnh, Phú Nhuận, Gò Vấp",
  q7: "Quận 7", td: "Thủ Đức", nt: "Ngoại thành",
};

/** Từ khoá khu vực khi tìm quán trên Google Maps (tab Ăn gì) */
export const AREA_QUERY = {
  tt: "Quận 1, Quận 3", cl: "Quận 4, Quận 5, Quận 6, Quận 8", tb: "Quận 10, Quận 11, Tân Bình, Tân Phú",
  bt: "Bình Thạnh, Phú Nhuận, Gò Vấp",
  q7: "Quận 7", td: "Thủ Đức", nt: "Ngoại thành",
};
