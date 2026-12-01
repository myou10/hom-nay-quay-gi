// Điểm khởi động: nối các phần giao diện lại với nhau.
// File này chỉ điều phối, không chứa logic chi tiết.

import { $ } from "./utils/dom.js";
import { state } from "./core/state.js";
import { clearAll } from "./core/storage.js";
import { addToHistory } from "./core/history.js";
import { TEXTS, greeting } from "./data/texts.js";
import { renderFilters, bindFilters } from "./ui/filters.js";
import { buildWheel, spin } from "./ui/wheel.js";
import { showResult, showPlaceholder, bindResultActions } from "./ui/result.js";
import { resetTrio, bindTrio } from "./ui/trio.js";
import { renderHistory, renderLists, bindLists } from "./ui/lists.js";
import { renderStats } from "./ui/stats.js";
import { openList, bindListDialog } from "./ui/listDialog.js";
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

const MODES = ["an", "di", "lam"];

/** Chuyển giữa tab "Ăn gì", "Đi đâu" và "Làm gì". */
function setMode(mode) {
  state.mode = mode;
  for (const m of MODES) $("t-" + m).setAttribute("aria-selected", m === mode);
  $("title").textContent = TEXTS[mode].title;
  showPlaceholder();
  mascotIdle();
  resetTrio();
  renderFilters();
  refreshWheel();
  renderLists();
}

/**
 * Đổi tab: nội dung đổi ngay lập tức, sau đó chạy hiệu ứng hiện dần.
 * (Không dùng View Transitions vì nó chờ trình duyệt vẽ khung hình mới mới đổi nội dung,
 *  có lúc làm tab chuyển chậm vài giây.)
 */
function switchMode(mode) {
  if (mode === state.mode) return;
  setMode(mode);
  for (const el of document.querySelectorAll(".filters, .stage")) {
    el.classList.remove("swap");
    void el.offsetWidth; // chạy lại hiệu ứng
    el.classList.add("swap");
  }
}

/** Lời chào và ngày hôm nay ở đầu trang. */
function renderGreeting() {
  const now = new Date();
  $("hello").textContent = greeting(now.getHours());
  const date = now.toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "long" });
  $("today").textContent = date.charAt(0).toUpperCase() + date.slice(1);
}

for (const m of MODES) $("t-" + m).addEventListener("click", () => switchMode(m));
$("spin").addEventListener("click", () => {
  if (!state.slots.length) return;
  resetTrio(); // bốc 3 và vòng quay dùng chung cột kết quả
  mascotSpinning();
  spin(onPicked);
});

/** Nút 🔄: xoá toàn bộ dữ liệu đã lưu rồi tải lại trang như mới (hỏi lại trước khi xoá). */
$("resetBtn").addEventListener("click", () => {
  const ok = confirm(
    "Làm mới toàn bộ dữ liệu?\n\nSẽ xoá: món/chỗ đã thích, đã loại, lịch sử đã ra, " +
    "các mục bạn tự thêm và số lần đã chốt.\nKhông khôi phục lại được.",
  );
  if (!ok) return;
  clearAll();
  location.reload();
});

bindFilters(() => {
  refreshWheel();
  // Đổi khu vực ở tab Ăn gì: cập nhật lại link Google Maps của kết quả đang hiện
  if (state.current && state.mode === "an") showResult(state.current);
});
bindResultActions({
  onBan: () => { refreshWheel(); renderLists(); },
  onFav: renderStats,
});
bindTrio(onPicked);
bindListDialog();
$("listBtn").addEventListener("click", openList);
$("statPoolBtn").addEventListener("click", openList);
bindLists(refreshWheel);

renderGreeting();
renderHistory();
setMode("an");
