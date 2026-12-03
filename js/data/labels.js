// Nhãn hiển thị cho các mã dùng trong dữ liệu.
// Thêm một mã mới ở đây thì bộ lọc sẽ tự có thêm chip tương ứng.

/** Mức giá: mã số -> nhãn */
export const PRICE = { 1: "Dưới 50k", 2: "50–150k", 3: "Trên 150k" };

/** Kiểu món (trường `kind` của foods.js): hàng chip "Kiểu" ở tab Ăn gì */
export const FOOD_KIND = {
  viet: "🍜 Việt", han: "🍲 Hàn", thai: "🌶️ Thái", nhat: "🍣 Nhật",
  anvat: "🍢 Ăn vặt & cafe", au: "🍕 Món Âu", khac: "🥡 Món khác",
};

/** Khu vực (tab Ăn gì, Đi đâu): gần vị trí người dùng, hoặc "Khác" = ngẫu nhiên gần / xa vị trí đó */
export const NEAR = { near: "📍 Gần tôi", far: "🎲 Khác (gần hay xa tuỳ duyên)" };

/** Bán kính "gần" của tab Đi đâu (km): chỗ soạn sẵn trong khoảng này + chỗ thật lấy từ bản đồ
 *  (js/core/nearSights.js) trong khoảng này là "📍 Gần tôi" */
export const NEAR_KM = 10;

/** Bữa ăn: mã 1 chữ -> nhãn (dùng trong trường `meals` của foods.js) */
// Chip "Tối" (mã "c"); món ghi "k" (khuya) trong foods.js cũng tính là hợp mục này
export const MEAL = { s: "Sáng", t: "Trưa", x: "Ăn vặt", c: "Tối" };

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

/** Thành phố gần một toạ độ {lat, lng} nhất, nếu cách tâm không quá 80 km (để hiện quán nổi tiếng); không thì null */
export function nearestCity({ lat, lng }) {
  let best = null, bestKm = 80;
  for (const [code, c] of Object.entries(CITY)) {
    // Khoảng cách gần đúng (đủ dùng để so sánh trong phạm vi Việt Nam)
    const km = Math.hypot((c.center[0] - lat) * 111, (c.center[1] - lng) * 111 * Math.cos((lat * Math.PI) / 180));
    if (km < bestKm) { best = code; bestKm = km; }
  }
  return best;
}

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
export const whereLabel = (item) => item.osm ? item.addr || "" : (cityOf(item) === "hcm" ? AREA[item.area] || "" : CITY[cityOf(item)].name);

/**
 * Sáp nhập tỉnh từ 01/7/2025 (Nghị quyết 202/2025/QH15): 63 → 34 tỉnh thành.
 * Tỉnh cũ → tỉnh mới, chỉ ghi các tỉnh cũ có tên tỉnh mới KHÁC tên mình
 * (tỉnh giữ tên như Cần Thơ, Gia Lai, Lâm Đồng... thì không cần ghi chú).
 */
const MERGED_INTO = {
  "Hà Giang": "Tuyên Quang", "Yên Bái": "Lào Cai", "Bắc Kạn": "Thái Nguyên",
  "Vĩnh Phúc": "Phú Thọ", "Hòa Bình": "Phú Thọ", "Bắc Giang": "Bắc Ninh", "Thái Bình": "Hưng Yên",
  "Hải Dương": "Hải Phòng", "Hà Nam": "Ninh Bình", "Nam Định": "Ninh Bình", "Quảng Bình": "Quảng Trị",
  "Quảng Nam": "Đà Nẵng", "Kon Tum": "Quảng Ngãi", "Bình Định": "Gia Lai", "Ninh Thuận": "Khánh Hòa",
  "Đắk Nông": "Lâm Đồng", "Bình Thuận": "Lâm Đồng", "Phú Yên": "Đắk Lắk",
  "Bà Rịa - Vũng Tàu": "TP.HCM", "Bình Dương": "TP.HCM", "Bình Phước": "Đồng Nai", "Long An": "Tây Ninh",
  "Sóc Trăng": "Cần Thơ", "Hậu Giang": "Cần Thơ", "Bến Tre": "Vĩnh Long", "Trà Vinh": "Vĩnh Long",
  "Tiền Giang": "Đồng Tháp", "Bạc Liêu": "Cà Mau", "Kiên Giang": "An Giang",
};

/** Thành phố / thị xã hay gặp trong tên đặc sản → tỉnh (cũ) chứa nó */
const PLACE_PROVINCE = {
  "Nha Trang": "Khánh Hòa", "Đà Lạt": "Lâm Đồng", "Hội An": "Quảng Nam", "Vũng Tàu": "Bà Rịa - Vũng Tàu",
  "Quy Nhơn": "Bình Định", "Phan Thiết": "Bình Thuận", "Buôn Ma Thuột": "Đắk Lắk", "Mỹ Tho": "Tiền Giang",
  "Long Xuyên": "An Giang", "Phú Quốc": "Kiên Giang", "Hạ Long": "Quảng Ninh", "Sa Pa": "Lào Cai",
};

/**
 * Nhãn đặc sản ghi rõ tỉnh cũ / tỉnh mới sau sáp nhập 2025, ví dụ:
 *  "Nam Định" → "Nam Định cũ (nay thuộc Ninh Bình)"
 *  "Hội An"   → "Hội An (Quảng Nam cũ, nay thuộc Đà Nẵng)"
 *  "Nha Trang"→ "Nha Trang (Khánh Hòa)" · "Hà Nội", "Miền Tây" → giữ nguyên
 */
export function specialLabel(special) {
  if (!special) return "";
  const province = PLACE_PROVINCE[special];
  if (province) {
    const now = MERGED_INTO[province];
    return now ? `${special} (${province} cũ, nay thuộc ${now})` : `${special} (${province})`;
  }
  const now = MERGED_INTO[special];
  return now ? `${special} cũ (nay thuộc ${now})` : special;
}
