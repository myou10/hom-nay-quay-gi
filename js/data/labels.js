// Nhãn hiển thị cho các mã dùng trong dữ liệu.
// Thêm một mã mới ở đây thì bộ lọc sẽ tự có thêm chip tương ứng.

/** Mức giá: mã số -> nhãn */
export const PRICE = { 1: "Dưới 50k", 2: "50–150k", 3: "Trên 150k" };

/** Kiểu món (trường `kind` của foods.js): hàng chip "Kiểu" ở tab Ăn gì */
export const FOOD_KIND = {
  viet: "🍜 Việt", han: "🍲 Hàn", thai: "🌶️ Thái", nhat: "🍣 Nhật",
  anvat: "🍢 Ăn vặt & cafe", au: "🍕 Âu", khac: "🥡 Món khác",
};

/** Khu vực (tab Ăn gì, Đi đâu): gần vị trí người dùng, hoặc "Khác" = ngẫu nhiên gần / xa vị trí đó */
export const NEAR = { near: "📍 Gần tôi", far: "🎲 Khác (gần hay xa tuỳ duyên)" };

/** Bán kính "gần" của tab Đi đâu (km): chỗ soạn sẵn trong khoảng này + chỗ thật lấy từ bản đồ
 *  (js/core/nearSights.js) trong khoảng này là "📍 Gần tôi" */
export const NEAR_KM = 10;

/** Chỗ soạn sẵn kiểu "Đi xa" (types có "xa", vd Bái Đính, Kỳ Co, Lũng Cú) vẫn tính là "📍 Gần tôi" trong khoảng này (km),
 *  vì là chuyến đi trong ngày nổi tiếng của vùng, thường nằm ngoài trung tâm. Kết quả có ghi "Cách bạn … km". */
export const XA_KM = 80;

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
  // Các tỉnh thành khác (địa điểm ở placesMore.js)
  sapa: { name: "Sa Pa", title: "Sa Pa", center: [22.3364, 103.8438] },
  hlong: { name: "Hạ Long", title: "Hạ Long", center: [20.9545, 107.0635] },
  nbinh: { name: "Ninh Bình", title: "Ninh Bình", center: [20.2506, 105.9745] },
  hgiang: { name: "Hà Giang", title: "Hà Giang", center: [22.8233, 104.9836] },
  lson: { name: "Lạng Sơn", title: "Lạng Sơn", center: [21.8537, 106.7615] },
  cbang: { name: "Cao Bằng", title: "Cao Bằng", center: [22.6657, 106.2577] },
  mchau: { name: "Mộc Châu", title: "Mộc Châu", center: [20.8473, 104.6354] },
  dbien: { name: "Điện Biên Phủ", title: "Điện Biên", center: [21.386, 103.023] },
  tnguyen: { name: "Thái Nguyên", title: "Thái Nguyên", center: [21.5942, 105.8482] },
  bninh: { name: "Bắc Ninh", title: "Bắc Ninh", center: [21.1861, 106.0763] },
  ndinh: { name: "Nam Định", title: "Nam Định", center: [20.42, 106.1683] },
  thoa: { name: "Thanh Hóa", title: "Thanh Hóa", center: [19.8067, 105.7852] },
  vinh: { name: "Vinh", title: "Vinh", center: [18.6796, 105.6813] },
  dhoi: { name: "Đồng Hới", title: "Quảng Bình", center: [17.4689, 106.6223] },
  qtri: { name: "Quảng Trị", title: "Quảng Trị", center: [16.8163, 107.1003] },
  hoian: { name: "Hội An", title: "Hội An", center: [15.8801, 108.338] },
  qngai: { name: "Quảng Ngãi", title: "Quảng Ngãi", center: [15.1205, 108.7923] },
  qnhon: { name: "Quy Nhơn", title: "Quy Nhơn", center: [13.7765, 109.2237] },
  tuyhoa: { name: "Tuy Hòa", title: "Phú Yên", center: [13.0955, 109.3209] },
  prang: { name: "Phan Rang", title: "Ninh Thuận", center: [11.5675, 108.9886] },
  pthiet: { name: "Phan Thiết", title: "Phan Thiết", center: [10.9289, 108.1021] },
  kontum: { name: "Kon Tum", title: "Kon Tum", center: [14.3497, 108.0005] },
  pleiku: { name: "Pleiku", title: "Gia Lai", center: [13.9833, 108.0] },
  bmt: { name: "Buôn Ma Thuột", title: "Buôn Ma Thuột", center: [12.6667, 108.0378] },
  vtau: { name: "Vũng Tàu", title: "Vũng Tàu", center: [10.346, 107.0843] },
  cdao: { name: "Côn Đảo", title: "Côn Đảo", center: [8.6833, 106.6086] },
  bhoa: { name: "Biên Hòa", title: "Đồng Nai", center: [10.9574, 106.8427] },
  bduong: { name: "Thủ Dầu Một", title: "Bình Dương", center: [10.9804, 106.6519] },
  tninh: { name: "Tây Ninh", title: "Tây Ninh", center: [11.3101, 106.0983] },
  mytho: { name: "Mỹ Tho", title: "Tiền Giang", center: [10.36, 106.36] },
  btre: { name: "Bến Tre", title: "Bến Tre", center: [10.2434, 106.3756] },
  vlong: { name: "Vĩnh Long", title: "Vĩnh Long", center: [10.2537, 105.9722] },
  dthap: { name: "Sa Đéc", title: "Đồng Tháp", center: [10.2899, 105.7569] },
  chaudoc: { name: "Châu Đốc", title: "An Giang", center: [10.7053, 105.1166] },
  htien: { name: "Hà Tiên", title: "Hà Tiên", center: [10.3833, 104.4833] },
  pquoc: { name: "Phú Quốc", title: "Phú Quốc", center: [10.2167, 103.9667] },
  strang: { name: "Sóc Trăng", title: "Sóc Trăng", center: [9.6025, 105.9739] },
  blieu: { name: "Bạc Liêu", title: "Bạc Liêu", center: [9.2941, 105.7278] },
  camau: { name: "Cà Mau", title: "Cà Mau", center: [9.1769, 105.1524] },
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
/**
 * Vùng của từng nhãn đặc sản (trường special trong foods.js): các vòng [vĩ độ, kinh độ, bán kính km].
 * Dùng cho chip "⭐ Đặc sản quanh bạn" / "🗺️ Đặc sản vùng khác". Vùng rộng (Miền Tây, Tây Nguyên…) dùng vòng lớn.
 */
export const SPECIAL_AREA = {
  "Sài Gòn": [[10.7769, 106.7009, 60]], "Hà Nội": [[21.0285, 105.8542, 50]], "Huế": [[16.4637, 107.5909, 50]],
  "Miền Tây": [[10.03, 105.78, 150]], "Miền Nam": [[10.8, 106.7, 120], [10.03, 105.78, 150]],
  "Đà Lạt": [[11.9404, 108.4583, 40]], "Quảng Nam": [[15.57, 108.47, 70]], "Hải Phòng": [[20.8449, 106.6881, 40]],
  "Phú Yên": [[13.0955, 109.3209, 50]], "Hội An": [[15.8801, 108.338, 20]], "Đà Nẵng": [[16.0678, 108.2208, 30]],
  "Nha Trang": [[12.2388, 109.1967, 40]], "Quy Nhơn": [[13.7765, 109.2237, 50]],
  "Tây Nguyên": [[13.98, 108.0, 120], [12.67, 108.04, 120]], "Kon Tum": [[14.35, 108.0, 40]],
  "Sóc Trăng": [[9.6025, 105.9739, 40]], "Tiền Giang": [[10.36, 106.36, 40]], "Tây Ninh": [[11.31, 106.1, 50]],
  "Cần Thơ": [[10.0341, 105.788, 40]], "Lạng Sơn": [[21.8537, 106.7615, 50]], "Quảng Ninh": [[21.0, 107.2, 70]],
  "Ninh Bình": [[20.2506, 105.9745, 40]], "Lào Cai": [[22.48, 103.97, 60]], "Hà Giang": [[22.8233, 104.9836, 70]],
  "Thanh Hóa": [[19.8067, 105.7852, 60]], "Nam Định": [[20.43, 106.17, 40]], "Hà Nam": [[20.54, 105.91, 30]],
  "Tây Bắc": [[21.33, 103.9, 150]], "Nghệ An": [[18.6796, 105.6813, 80]], "Quảng Trị": [[16.75, 107.19, 50]],
  "Quảng Ngãi": [[15.1205, 108.7923, 50]], "Phan Thiết": [[10.9289, 108.1021, 50]], "Gia Lai": [[13.98, 108.0, 70]],
  "Đắk Lắk": [[12.6667, 108.0378, 70]], "Vũng Tàu": [[10.346, 107.0843, 30]], "Bình Dương": [[11.0, 106.65, 30]],
  "An Giang": [[10.39, 105.43, 60]], "Bạc Liêu": [[9.29, 105.72, 40]], "Đồng Tháp": [[10.4, 105.65, 50]],
};

const roughKm = (lat, lng, c) => Math.hypot((c[0] - lat) * 111, (c[1] - lng) * 111 * Math.cos((lat * Math.PI) / 180));

/**
 * Các nhãn đặc sản "của khu vực" quanh toạ độ {lat, lng}: vùng có vòng chứa toạ độ đó.
 * Không vùng nào chứa (vd ở Bình Phước) thì lấy vùng gần nhất, để danh sách không bao giờ trống.
 */
export function specialsNear({ lat, lng }) {
  const out = new Set();
  let best = null, bestGap = Infinity;
  for (const [name, circles] of Object.entries(SPECIAL_AREA)) {
    for (const c of circles) {
      const gap = roughKm(lat, lng, c) - c[2];
      if (gap <= 0) out.add(name);
      if (gap < bestGap) { best = name; bestGap = gap; }
    }
  }
  if (!out.size && best) out.add(best);
  return out;
}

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
