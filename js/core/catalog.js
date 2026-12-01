// Gộp dữ liệu có sẵn + mục người dùng tự thêm, và lọc theo bộ lọc đang chọn.

import { FOODS } from "../data/foods.js";
import { PLACES } from "../data/places.js";
import { ACTIVITIES } from "../data/activities.js";
import { state, currentFilters } from "./state.js";
import { cityOf } from "../data/labels.js";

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
  return [...BASE[mode], ...custom];
}

/** Một lựa chọn có hợp bộ lọc hiện tại không. */
function matches(item, f, includeBanned) {
  if (!includeBanned && state.ban.includes(item.name)) return false;
  if (f.price !== "all" && item.price !== Number(f.price)) return false;
  // Mục tự thêm không có bữa/kiểu/khu vực/nhóm nên chỉ lọc theo giá
  if (item.custom) return true;

  if (state.mode === "an") {
    // Trời mưa ở tab Ăn gì không loại món nào, chỉ ưu tiên món nóng (xem picker.js)
    return f.meal === "all" || item.meals.includes(f.meal);
  }

  if (f.rain && !item.indoor) return false;

  if (state.mode === "di") {
    if (f.type !== "all" && !item.types.includes(f.type)) return false;
    // Lọc theo thành phố (địa điểm không ghi city là ở TP.HCM)
    if (f.city && f.city !== "all" && cityOf(item) !== f.city) return false;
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
