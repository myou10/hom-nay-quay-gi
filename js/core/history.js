// Ghi lại các kết quả đã ra (tối đa 12 cái, mới nhất đứng đầu) và đếm tổng số lần đã chốt.

import { state, persist } from "./state.js?v=202612040043";

const MAX_HISTORY = 12;

export function addToHistory(item) {
  state.hist = [item.name, ...state.hist.filter((n) => n !== item.name)].slice(0, MAX_HISTORY);
  state.picks += 1;
  persist("hist");
  persist("picks");
}

/** Xoá danh sách "Gần đây đã ra". Tổng số lần đã chốt vẫn giữ. */
export function clearHistory() {
  state.hist = [];
  persist("hist");
}
