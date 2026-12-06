// Cách chọn ngẫu nhiên có trọng số: món "thích" ra nhiều hơn,
// món nóng ra nhiều hơn khi trời mưa, món vừa ra thì ít ra lại.

import { state } from "./state.js?v=202612062057";
import { localTier } from "./catalog.js?v=202612062057";

const FAV_BOOST = 3;        // món đã thích: gấp 3 lần
const RAIN_BOOST = 3;       // món nóng khi trời mưa: gấp 3 lần
const RECENT_PENALTY = 0.05; // món vừa ra trong 5 lần gần nhất: còn 5%
const RECENT_COUNT = 5;
// Chip "⭐ Đặc sản quanh bạn": đặc sản chính tỉnh mình gấp 4, của vùng (vd Miền Tây) gấp 2, tỉnh khác cùng miền giữ nguyên
const LOCAL_BOOST = { province: 4, area: 2 };

/** Trọng số của một lựa chọn ở tab `mode`: càng lớn càng dễ trúng. */
export function weight(item, mode = state.mode) {
  let w = 1;
  if (state.fav.includes(item.name)) w *= FAV_BOOST;
  if (mode === "an" && state.filters.an.rain && item.rainy) w *= RAIN_BOOST;
  if (mode === "an" && state.filters.an.special === "local" && state.filters.an.near !== "far") w *= LOCAL_BOOST[localTier(item)] || 1;
  if (state.noRepeat && state.hist[mode].slice(0, RECENT_COUNT).includes(item.name)) w *= RECENT_PENALTY;
  return w;
}

/** Chọn 1 phần tử ngẫu nhiên theo trọng số. */
export function pickOne(items, mode = state.mode) {
  const total = items.reduce((sum, x) => sum + weight(x, mode), 0);
  let r = Math.random() * total;
  for (const x of items) {
    r -= weight(x, mode);
    if (r <= 0) return x;
  }
  return items[items.length - 1];
}

/** Chọn n phần tử khác nhau theo trọng số. */
export function pickMany(items, n, mode = state.mode) {
  const rest = items.slice();
  const out = [];
  while (out.length < n && rest.length) {
    const x = pickOne(rest, mode);
    out.push(x);
    rest.splice(rest.indexOf(x), 1);
  }
  return out;
}
