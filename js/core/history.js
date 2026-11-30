// Ghi lại các kết quả đã ra (tối đa 12 cái, mới nhất đứng đầu).

import { state, persist } from "./state.js";

const MAX_HISTORY = 12;

export function addToHistory(item) {
  state.hist = [item.name, ...state.hist.filter((n) => n !== item.name)].slice(0, MAX_HISTORY);
  persist("hist");
}

export function clearHistory() {
  state.hist = [];
  persist("hist");
}
