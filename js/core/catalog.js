// Gộp dữ liệu có sẵn + món/chỗ người dùng tự thêm, và lọc theo bộ lọc đang chọn.

import { FOODS } from "../data/foods.js";
import { PLACES } from "../data/places.js";
import { state, currentFilters } from "./state.js";

/** Tất cả lựa chọn của tab đang mở (chưa lọc). */
export function allItems() {
  if (state.mode === "an") {
    const custom = state.custom.an.map((c) => ({
      name: c.n, price: c.p, meals: "stxck", rainy: true,
      desc: "Món bạn tự thêm.", custom: true,
    }));
    return [...FOODS, ...custom];
  }
  const custom = state.custom.di.map((c) => ({
    name: c.n, price: c.p, types: [], area: "", indoor: true,
    desc: "Chỗ bạn tự thêm.", custom: true,
  }));
  return [...PLACES, ...custom];
}

/** Một lựa chọn có hợp bộ lọc hiện tại không. */
function matches(item, f, includeBanned) {
  if (!includeBanned && state.ban.includes(item.name)) return false;
  if (f.price !== "all" && item.price !== Number(f.price)) return false;

  if (state.mode === "an") {
    if (f.meal !== "all" && !item.meals.includes(f.meal)) return false;
    return true;
  }

  // Tab "Đi đâu": chỗ tự thêm không có kiểu/khu vực nên luôn được giữ lại.
  // Chỗ có area "" (có ở nhiều quận, ví dụ karaoke) hợp với mọi khu vực.
  if (f.type !== "all" && !item.custom && !item.types.includes(f.type)) return false;
  if (f.area !== "all" && !item.custom && item.area && item.area !== f.area) return false;
  if (f.rain && !item.indoor) return false;
  return true;
}

/**
 * Các lựa chọn hợp bộ lọc hiện tại.
 * @param {{ includeBanned?: boolean }} options includeBanned: giữ cả món đã loại (dùng cho khung danh sách)
 */
export function filteredItems({ includeBanned = false } = {}) {
  const f = currentFilters();
  return allItems().filter((item) => matches(item, f, includeBanned));
}
