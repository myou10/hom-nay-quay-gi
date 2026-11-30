// Điểm khởi động: nối các phần giao diện lại với nhau.
// File này chỉ điều phối, không chứa logic chi tiết.

import { $ } from "./utils/dom.js";
import { state } from "./core/state.js";
import { addToHistory } from "./core/history.js";
import { TEXTS, greeting } from "./data/texts.js";
import { renderFilters, bindFilters } from "./ui/filters.js";
import { buildWheel, spin } from "./ui/wheel.js";
import { showResult, showPlaceholder, bindResultActions } from "./ui/result.js";
import { resetTrio, bindTrio } from "./ui/trio.js";
import { renderHistory, renderLists, bindLists } from "./ui/lists.js";
import { renderStats } from "./ui/stats.js";
import { mascotIdle, mascotSpinning, mascotPicked, mascotOptionsChanged } from "./ui/mascot.js";

/** Danh sách lựa chọn đổi (bộ lọc, thêm/xoá, loại): vẽ lại vòng quay và số liệu. */
function refreshWheel() {
  buildWheel();
  renderStats();
  mascotOptionsChanged(state.slots.length > 0);
}

/** Khi có kết quả (từ vòng quay hoặc bốc 3): hiện vé, ghi lịch sử, cập nhật số liệu. */
function onPicked(item) {
  mascotPicked(item);
  showResult(item);
  addToHistory(item);
  renderHistory();
  renderStats();
}

/** Chuyển giữa tab "Ăn gì" và "Đi đâu". */
function setMode(mode) {
  state.mode = mode;
  $("t-an").setAttribute("aria-selected", mode === "an");
  $("t-di").setAttribute("aria-selected", mode === "di");
  $("title").textContent = TEXTS[mode].title;
  showPlaceholder();
  mascotIdle();
  resetTrio();
  renderFilters();
  refreshWheel();
  renderLists();
}

/** Đổi tab có hiệu ứng chuyển mượt nếu trình duyệt hỗ trợ. */
function switchMode(mode) {
  if (mode === state.mode) return;
  if (document.startViewTransition) document.startViewTransition(() => setMode(mode));
  else setMode(mode);
}

/** Lời chào và ngày hôm nay ở đầu trang. */
function renderGreeting() {
  const now = new Date();
  $("hello").textContent = greeting(now.getHours());
  const date = now.toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "long" });
  $("today").textContent = date.charAt(0).toUpperCase() + date.slice(1);
}

$("t-an").addEventListener("click", () => switchMode("an"));
$("t-di").addEventListener("click", () => switchMode("di"));
$("spin").addEventListener("click", () => {
  if (!state.slots.length) return;
  mascotSpinning();
  spin(onPicked);
});

bindFilters(refreshWheel);
bindResultActions({
  onBan: () => { refreshWheel(); renderLists(); },
  onFav: renderStats,
});
bindTrio(onPicked);
bindLists(refreshWheel);

renderGreeting();
renderHistory();
setMode("an");
