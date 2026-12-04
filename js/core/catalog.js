// Gộp dữ liệu có sẵn + mục người dùng tự thêm, và lọc theo bộ lọc đang chọn.

import { FOODS } from "../data/foods.js?v=202612042207";
import { PLACES } from "../data/places.js?v=202612042207";
import { ACTIVITIES } from "../data/activities.js?v=202612042207";
import { state, currentFilters } from "./state.js?v=202612042207";
import { NEAR_KM, XA_KM, specialsNear } from "../data/labels.js?v=202612042207";
import { savedLocation } from "../utils/location.js?v=202612042207";
import { distanceKm } from "../utils/geo.js?v=202612042207";
import { nearSightItems } from "./nearSights.js?v=202612042207";

/**
 * Khoảng cách (km) từ người dùng tới một địa điểm. Địa điểm chung chung không có toạ độ
 * (rạp phim, trung tâm thương mại, quán board game...) thì ở đâu cũng có, tính là 0 km.
 */
export function placeKm(item, me) {
  return item.geo ? distanceKm(me, item.geo) : 0;
}

/** Dữ liệu có sẵn của từng tab */
const BASE = { an: FOODS, di: PLACES, lam: ACTIVITIES };

/** Mục người dùng tự thêm chỉ có tên + giá; các trường còn lại lấy mặc định ở đây */
const CUSTOM_DEFAULTS = {
  an: { meals: "stxck", rainy: true, desc: "Món bạn tự thêm." },
  di: { types: [], area: "", indoor: true, desc: "Chỗ bạn tự thêm." },
  lam: { cat: "", who: [], indoor: true, desc: "Hoạt động bạn tự thêm." },
};

/** Tất cả lựa chọn của tab đang mở (chưa lọc). */
export function allItems() {
  const mode = state.mode;
  const custom = (state.custom[mode] || []).map((c) => ({
    ...CUSTOM_DEFAULTS[mode], name: c.n, price: c.p, custom: true,
  }));
  // Chế độ "Danh sách của tôi": chỉ quay các mục người dùng tự nhập
  if (state.source[mode] === "mine") return custom;
  // Tab Đi đâu, "📍 Gần tôi": trộn thêm chỗ thật quanh người dùng lấy từ bản đồ (nearSights.js)
  if (mode === "di" && currentFilters().near === "near") return [...BASE.di, ...nearSightItems(savedLocation()), ...custom];
  return [...BASE[mode], ...custom];
}

/** Nhãn đặc sản của khu vực quanh vị trí người dùng (Set), hoặc null nếu chưa có vị trí. Lưu tạm theo toạ độ. */
let specialCache = { key: "", set: null };
function localSpecials() {
  const me = savedLocation();
  if (!me) return null;
  const key = `${me.lat},${me.lng}`;
  if (specialCache.key !== key) specialCache = { key, set: specialsNear(me) };
  return specialCache.set;
}

/** Một lựa chọn có hợp bộ lọc hiện tại không. */
function matches(item, f, includeBanned) {
  if (!includeBanned && state.ban.includes(item.name)) return false;
  if (f.price !== "all" && item.price !== Number(f.price)) return false;
  // Mục tự thêm không có bữa/kiểu/khu vực/nhóm nên chỉ lọc theo giá
  if (item.custom) return true;

  if (state.mode === "an") {
    // Trời mưa ở tab Ăn gì không loại món nào, chỉ ưu tiên món nóng (xem picker.js)
    if (f.kind && f.kind !== "all" && item.kind !== f.kind) return false;
    // Chip đặc sản: "local" = đặc sản của khu vực quanh người dùng, "other" = đặc sản vùng miền khác.
    // Chưa có vị trí, hoặc Khu vực đang là "🎲 Khác" (không theo vị trí), thì lấy mọi món đặc sản.
    if (f.special) {
      if (!item.special) return false;
      const near = f.near === "far" ? null : localSpecials();
      if (near && f.special === "local" && !near.has(item.special)) return false;
      if (near && f.special === "other" && near.has(item.special)) return false;
      // Mỗi vùng chỉ có vài món đặc sản: lọc thêm theo bữa dễ làm vòng quay trống, nên bỏ qua bữa
      if (near && f.special === "local") return true;
    }
    // "c" = Tối: món hợp tối ("c") hoặc khuya ("k") đều được
    if (f.meal === "c") return item.meals.includes("c") || item.meals.includes("k");
    return f.meal === "all" || item.meals.includes(f.meal);
  }

  if (f.rain && !item.indoor) return false;

  if (state.mode === "di") {
    if (f.type !== "all" && !item.types.includes(f.type)) return false;
    // "📍 Gần tôi": chỉ địa điểm trong NEAR_KM quanh người dùng (chỗ "Đi xa" trong ngày: XA_KM).
    // "🎲 Khác": không lọc khoảng cách, gần hay xa tuỳ vòng quay. Chưa có vị trí thì không lọc.
    const me = savedLocation();
    if (me && f.near === "near" && placeKm(item, me) > (item.types.includes("xa") ? XA_KM : NEAR_KM)) return false;
    // Đi với ai: địa điểm không ghi `who` thì hợp mọi kiểu (một mình, hẹn hò, nhóm bạn)
    if (f.who && f.who !== "all" && item.who && !item.who.includes(f.who)) return false;
    return true;
  }

  // Tab "Làm gì"
  if (f.cat !== "all" && item.cat !== f.cat) return false;
  if (f.who !== "all" && !item.who.includes(f.who)) return false;
  return true;
}

/**
 * Các lựa chọn hợp bộ lọc hiện tại.
 * @param {{ includeBanned?: boolean }} options includeBanned: giữ cả mục đã loại (dùng cho khung danh sách)
 */
export function filteredItems({ includeBanned = false } = {}) {
  const f = currentFilters();
  return allItems().filter((item) => matches(item, f, includeBanned));
}
