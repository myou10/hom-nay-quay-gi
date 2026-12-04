// Cách chọn ngẫu nhiên có trọng số: món "thích" ra nhiều hơn,
// món nóng ra nhiều hơn khi trời mưa, món vừa ra thì ít ra lại.

import { state } from "./state.js?v=202612041706";

const FAV_BOOST = 3;        // món đã thích: gấp 3 lần
const RAIN_BOOST = 3;       // món nóng khi trời mưa: gấp 3 lần
const RECENT_PENALTY = 0.05; // món vừa ra trong 5 lần gần nhất: còn 5%
const RECENT_COUNT = 5;

/** Trọng số của một lựa chọn: càng lớn càng dễ trúng. */
export function weight(item) {
  let w = 1;
  if (state.fav.includes(item.name)) w *= FAV_BOOST;
  if (state.mode === "an" && state.filters.an.rain && item.rainy) w *= RAIN_BOOST;
  if (state.noRepeat && state.hist.slice(0, RECENT_COUNT).includes(item.name)) w *= RECENT_PENALTY;
  return w;
}

/** Chọn 1 phần tử ngẫu nhiên theo trọng số. */
export function pickOne(items) {
  const total = items.reduce((sum, x) => sum + weight(x), 0);
  let r = Math.random() * total;
  for (const x of items) {
    r -= weight(x);
    if (r <= 0) return x;
  }
  return items[items.length - 1];
}

/** Chọn n phần tử khác nhau theo trọng số. */
export function pickMany(items, n) {
  const rest = items.slice();
  const out = [];
  while (out.length < n && rest.length) {
    const x = pickOne(rest);
    out.push(x);
    rest.splice(rest.indexOf(x), 1);
  }
  return out;
}
