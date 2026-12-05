// 3 thẻ số liệu: số lựa chọn đang có, số lần đã chốt, số món/chỗ đã thích.
// Số chạy dần từ giá trị cũ tới giá trị mới (count-up).

import { $ } from "../utils/dom.js?v=202612051910";
import { state } from "../core/state.js?v=202612051910";
import { filteredItems } from "../core/catalog.js?v=202612051910";
import { tabReady } from "../core/data.js?v=202612051910";

const COUNT_MS = 600;
const running = new WeakMap(); // phần tử -> hiệu ứng đang chạy, để huỷ khi có số mới

/** Cho số trong phần tử chạy từ giá trị đang hiện tới `to`. */
function countTo(el, to) {
  cancelAnimationFrame(running.get(el));
  el.dataset.value = to; // giá trị đích, đọc được ngay cả khi số còn đang chạy
  const from = Number(el.textContent) || 0;
  if (from === to || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.textContent = to;
    return;
  }
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / COUNT_MS);
    const eased = 1 - (1 - t) ** 3; // chậm dần về cuối
    el.textContent = Math.round(from + (to - from) * eased);
    if (t < 1) running.set(el, requestAnimationFrame(step));
  };
  running.set(el, requestAnimationFrame(step));
}

export function renderStats() {
  // Dữ liệu tab chưa nạp xong: chưa biết có bao nhiêu lựa chọn
  if (tabReady(state.mode)) countTo($("statPool"), filteredItems().length);
  else { cancelAnimationFrame(running.get($("statPool"))); $("statPool").textContent = "…"; }
  countTo($("statPicks"), state.picks);
  countTo($("statFav"), state.fav.length);
}
