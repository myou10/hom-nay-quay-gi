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

/**
 * 63 tỉnh thành CŨ (trước sáp nhập 2025): toạ độ gần đúng của tỉnh lỵ [vĩ độ, kinh độ].
 * Dùng để đoán vị trí người dùng thuộc tỉnh nào: tỉnh lỵ gần nhất. Tỉnh cũ → tỉnh mới xem MERGED_INTO.
 */
const OLD_PROVINCE = {
  // Miền Bắc
  "Hà Nội": [21.0285, 105.8542], "Hải Phòng": [20.8449, 106.6881], "Quảng Ninh": [20.9545, 107.0635],
  "Bắc Giang": [21.2731, 106.1946], "Bắc Ninh": [21.1861, 106.0763], "Hải Dương": [20.9373, 106.3146],
  "Hưng Yên": [20.6464, 106.0511], "Thái Bình": [20.4463, 106.3366], "Nam Định": [20.42, 106.1683],
  "Hà Nam": [20.5411, 105.9139], "Ninh Bình": [20.2506, 105.9745], "Vĩnh Phúc": [21.3089, 105.6049],
  "Phú Thọ": [21.3227, 105.4019], "Hòa Bình": [20.8171, 105.3376], "Thái Nguyên": [21.5942, 105.8482],
  "Bắc Kạn": [22.147, 105.8348], "Tuyên Quang": [21.8236, 105.2142], "Hà Giang": [22.8233, 104.9836],
  "Cao Bằng": [22.6657, 106.2577], "Lạng Sơn": [21.8537, 106.7615], "Lào Cai": [22.4856, 103.9707],
  "Yên Bái": [21.7229, 104.9113], "Sơn La": [21.3256, 103.9188], "Điện Biên": [21.386, 103.023],
  "Lai Châu": [22.3964, 103.4582],
  // Miền Trung và Tây Nguyên
  "Thanh Hóa": [19.8067, 105.7852], "Nghệ An": [18.6796, 105.6813], "Hà Tĩnh": [18.3428, 105.9057],
  "Quảng Bình": [17.4689, 106.6223], "Quảng Trị": [16.8163, 107.1003], "Huế": [16.4637, 107.5909],
  "Đà Nẵng": [16.0678, 108.2208], "Quảng Nam": [15.5736, 108.474], "Quảng Ngãi": [15.1205, 108.7923],
  "Bình Định": [13.7765, 109.2237], "Phú Yên": [13.0955, 109.3209], "Khánh Hòa": [12.2388, 109.1967],
  "Ninh Thuận": [11.5675, 108.9886], "Bình Thuận": [10.9289, 108.1021], "Kon Tum": [14.3497, 108.0005],
  "Gia Lai": [13.9833, 108.0], "Đắk Lắk": [12.6667, 108.0378], "Đắk Nông": [12.0045, 107.6907],
  "Lâm Đồng": [11.9404, 108.4583],
  // Miền Nam
  "TP.HCM": [10.7769, 106.7009], "Bình Dương": [10.9804, 106.6519], "Đồng Nai": [10.9574, 106.8427],
  "Bà Rịa - Vũng Tàu": [10.4963, 107.1684], "Bình Phước": [11.5349, 106.8832], "Tây Ninh": [11.3101, 106.0983],
  "Long An": [10.5359, 106.4137], "Tiền Giang": [10.36, 106.36], "Bến Tre": [10.2434, 106.3756],
  "Vĩnh Long": [10.2537, 105.9722], "Trà Vinh": [9.9347, 106.3453], "Đồng Tháp": [10.4602, 105.6329],
  "An Giang": [10.3864, 105.4352], "Kiên Giang": [10.0125, 105.0809], "Cần Thơ": [10.0341, 105.788],
  "Hậu Giang": [9.7845, 105.4701], "Sóc Trăng": [9.6025, 105.9739], "Bạc Liêu": [9.2941, 105.7278],
  "Cà Mau": [9.1769, 105.1524],
};

/** 34 tỉnh thành MỚI (sau 01/7/2025) chia theo 3 miền */
const REGION_OF = {};
for (const [region, list] of Object.entries({
  bac: ["Hà Nội", "Hải Phòng", "Quảng Ninh", "Bắc Ninh", "Hưng Yên", "Ninh Bình", "Phú Thọ", "Thái Nguyên",
    "Tuyên Quang", "Cao Bằng", "Lạng Sơn", "Lào Cai", "Sơn La", "Điện Biên", "Lai Châu"],
  trung: ["Thanh Hóa", "Nghệ An", "Hà Tĩnh", "Quảng Trị", "Huế", "Đà Nẵng", "Quảng Ngãi", "Gia Lai",
    "Đắk Lắk", "Khánh Hòa", "Lâm Đồng"],
  nam: ["TP.HCM", "Đồng Nai", "Tây Ninh", "Đồng Tháp", "Vĩnh Long", "An Giang", "Cần Thơ", "Cà Mau"],
})) for (const p of list) REGION_OF[p] = region;

/** Nhãn đặc sản chỉ một vùng (không phải một tỉnh) → miền chứa nó + các tỉnh CŨ thuộc vùng */
const AREA_LABEL = {
  "Miền Nam": { region: "nam", olds: null },
  "Miền Tây": { region: "nam", olds: ["Long An", "Tiền Giang", "Bến Tre", "Vĩnh Long", "Trà Vinh", "Đồng Tháp",
    "An Giang", "Kiên Giang", "Cần Thơ", "Hậu Giang", "Sóc Trăng", "Bạc Liêu", "Cà Mau"] },
  "Tây Nguyên": { region: "trung", olds: ["Kon Tum", "Gia Lai", "Đắk Lắk", "Đắk Nông", "Lâm Đồng"] },
  "Tây Bắc": { region: "bac", olds: ["Lào Cai", "Yên Bái", "Sơn La", "Điện Biên", "Lai Châu", "Hòa Bình"] },
};

/** Thành phố / thị xã hay gặp trong tên đặc sản → tỉnh (cũ) chứa nó */
const PLACE_PROVINCE = {
  "Nha Trang": "Khánh Hòa", "Đà Lạt": "Lâm Đồng", "Hội An": "Quảng Nam", "Vũng Tàu": "Bà Rịa - Vũng Tàu",
  "Quy Nhơn": "Bình Định", "Phan Thiết": "Bình Thuận", "Buôn Ma Thuột": "Đắk Lắk", "Mỹ Tho": "Tiền Giang",
  "Long Xuyên": "An Giang", "Phú Quốc": "Kiên Giang", "Hạ Long": "Quảng Ninh", "Sa Pa": "Lào Cai",
};
/** Nhãn đặc sản là tên khác của cả tỉnh (không cần ghi chú khi hiện) */
const ALIAS_PROVINCE = { "Sài Gòn": "TP.HCM" };

/** Tỉnh cũ → tỉnh mới (34 tỉnh) */
const newProvince = (old) => MERGED_INTO[old] || old;

/** Nhãn đặc sản → { old, now, region }; nhãn vùng (Miền Tây…) thì old/now rỗng. Không rõ thì null. */
function specialPlace(special) {
  const area = AREA_LABEL[special];
  if (area) return { old: "", now: "", region: area.region, area };
  const old = ALIAS_PROVINCE[special] || PLACE_PROVINCE[special] || special;
  if (!OLD_PROVINCE[old]) return null;
  const now = newProvince(old);
  return { old, now, region: REGION_OF[now] };
}

/**
 * Vị trí {lat, lng} thuộc tỉnh nào: tỉnh lỵ cũ gần nhất → { old, now, region }.
 * Gần đúng: chỗ giáp ranh hai tỉnh có thể bị tính sang tỉnh bên cạnh.
 */
export function provinceAt({ lat, lng }) {
  let old = "", bestKm = Infinity;
  for (const [name, [plat, plng]] of Object.entries(OLD_PROVINCE)) {
    const km = Math.hypot((plat - lat) * 111, (plng - lng) * 111 * Math.cos((lat * Math.PI) / 180));
    if (km < bestKm) { old = name; bestKm = km; }
  }
  const now = newProvince(old);
  return { old, now, region: REGION_OF[now] };
}

/** Mức "gần" của một món đặc sản so với tỉnh người dùng (kết quả provinceAt) */
export const SPECIAL_TIER = { province: 3, area: 2, region: 1, other: 0 };

/**
 * Món đặc sản này "gần" người dùng tới đâu:
 *  province – đặc sản chính tỉnh (34 tỉnh mới) của người dùng, vd Biên Hòa → Đồng Nai, cả Bình Phước cũ
 *  area     – đặc sản vùng chứa tỉnh đó, vd ở Cần Thơ thì "Miền Tây"
 *  region   – đặc sản tỉnh khác cùng miền (Bắc / Trung / Nam)
 *  other    – miền khác (chip "🗺️ Đặc sản vùng khác"); nhãn lạ cũng tính là miền khác
 */
export function specialTier(special, home) {
  const p = specialPlace(special);
  if (!p) return "other";
  if (p.now && p.now === home.now) return "province";
  if (p.area?.olds?.includes(home.old)) return "area";
  return p.region === home.region ? "region" : "other";
}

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
