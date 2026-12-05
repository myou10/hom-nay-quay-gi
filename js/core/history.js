// Ghi lại các kết quả đã ra của từng tab (tối đa 12 cái mỗi tab, mới nhất đứng đầu)
// và đếm tổng số lần đã chốt.

import { state, persist } from "./state.js?v=202612051643";
import { baseItems } from "./data.js?v=202612051643";

const MAX_HISTORY = 12;

/** Lịch sử của một tab (mặc định tab đang mở) */
export const historyOf = (mode = state.mode) => state.hist[mode];

/**
 * Ghi một kết quả vào lịch sử của tab `mode`.
 * @param {boolean} count có tính vào "số lần đã chốt" không
 */
export function addToHistory(item, mode = state.mode, count = true) {
  state.hist[mode] = [item.name, ...state.hist[mode].filter((n) => n !== item.name)].slice(0, MAX_HISTORY);
  persist("hist");
  if (count) {
    state.picks += 1;
    persist("picks");
  }
}

/** Xoá danh sách "Gần đây đã ra" của tab đang mở. Tổng số lần đã chốt vẫn giữ. */
export function clearHistory() {
  state.hist[state.mode] = [];
  persist("hist");
}

/**
 * Lịch sử bản cũ (chung cho mọi tab): tên nào có trong dữ liệu / mục tự thêm của tab `mode`
 * thì chuyển về lịch sử tab đó. Gọi sau khi dữ liệu tab đã nạp. Trả về true nếu có thay đổi.
 */
export function absorbLegacy(mode) {
  const legacy = state.hist.legacy;
  if (!legacy?.length) return false;
  const names = new Set([...baseItems(mode).map((x) => x.name), ...state.custom[mode].map((c) => c.n)]);
  const mine = legacy.filter((n) => names.has(n));
  if (!mine.length) return false;
  state.hist.legacy = legacy.filter((n) => !names.has(n));
  state.hist[mode] = [...new Set([...state.hist[mode], ...mine])].slice(0, MAX_HISTORY);
  persist("hist");
  return true;
}
