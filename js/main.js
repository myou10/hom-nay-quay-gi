// Điểm khởi động: nối các phần giao diện lại với nhau.
// File này chỉ điều phối, không chứa logic chi tiết.

import { $ } from "./utils/dom.js";
import { state } from "./core/state.js";
import { addToHistory } from "./core/history.js";
import { TEXTS } from "./data/texts.js";
import { renderFilters, bindFilters } from "./ui/filters.js";
import { buildWheel, spin } from "./ui/wheel.js";
import { showResult, showPlaceholder, bindResultActions } from "./ui/result.js";
import { resetTrio, bindTrio } from "./ui/trio.js";
import { renderHistory, renderLists, bindLists } from "./ui/lists.js";

/** Khi có kết quả (từ vòng quay hoặc bốc 3): hiện vé và ghi lịch sử. */
function onPicked(item) {
  showResult(item);
  addToHistory(item);
  renderHistory();
}

/** Chuyển giữa tab "Ăn gì" và "Đi đâu". */
function setMode(mode) {
  state.mode = mode;
  $("t-an").setAttribute("aria-selected", mode === "an");
  $("t-di").setAttribute("aria-selected", mode === "di");
  $("title").textContent = TEXTS[mode].title;
  showPlaceholder();
  resetTrio();
  renderFilters();
  buildWheel();
  renderLists();
}

$("t-an").addEventListener("click", () => setMode("an"));
$("t-di").addEventListener("click", () => setMode("di"));
$("spin").addEventListener("click", () => spin(onPicked));

bindFilters(buildWheel);
bindResultActions(() => { buildWheel(); renderLists(); });
bindTrio(onPicked);
bindLists(buildWheel);

renderHistory();
setMode("an");
