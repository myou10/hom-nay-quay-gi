// Khung "Gần đây đã ra" (riêng từng tab, bấm một mục để xem lại vé) + quản lý danh sách:
// thêm món/chỗ riêng, trả lại món đã loại, xoá lịch sử.

import { $, esc } from "../utils/dom.js?v=202612051705";
import { state, persist } from "../core/state.js?v=202612051705";
import { clearHistory, historyOf } from "../core/history.js?v=202612051705";
import { addCustomNames, addedMessage, splitLines } from "../core/custom.js?v=202612051705";
import { TEXTS } from "../data/texts.js?v=202612051705";
import { toast } from "./toast.js?v=202612051705";

const TAB_NAME = { an: "Ăn gì", di: "Đi đâu", lam: "Làm gì" };

export function renderHistory() {
  const hist = historyOf();
  $("histLbl").textContent = `🕘 Gần đây đã ra · ${TAB_NAME[state.mode]}`;
  $("hist").innerHTML = hist.length
    ? hist.map((n) => `<li><button class="hist-btn" type="button" data-hist="${esc(n)}" title="Xem lại vé ${esc(n)}">${esc(n)}</button></li>`).join("")
    : `<li class="empty">Chưa quay lần nào ở tab này.</li>`;
}

export function renderLists() {
  const custom = state.custom[state.mode];
  $("customs").innerHTML = custom.length
    ? custom.map((x, i) => `<button data-del="${i}" aria-label="Xoá ${esc(x.n)}">${esc(x.n)} ×</button>`).join("")
    : `<span class="empty">Chưa có.</span>`;
  $("bans").innerHTML = state.ban.length
    ? state.ban.map((n, i) => `<button data-unban="${i}">${esc(n)} ↺</button>`).join("")
    : `<span class="empty">Chưa loại gì.</span>`;
}

function addCustom(onListChange) {
  const input = $("newName");
  const names = splitLines(input.value);
  if (!names.length) return;
  const res = addCustomNames(state.mode, names);
  toast(addedMessage(state.mode, res, TEXTS[state.mode].unit));
  if (!res.added.length) return;
  input.value = "";
  renderLists();
  onListChange();
}

/**
 * @param {() => void} onListChange gọi khi danh sách lựa chọn đổi (cần dựng lại vòng quay)
 * @param {(name: string) => void} onHistoryPick bấm một mục trong "Gần đây đã ra": xem lại vé của mục đó
 */
export function bindLists(onListChange, onHistoryPick) {
  $("addBtn").addEventListener("click", () => addCustom(onListChange));
  $("newName").addEventListener("keydown", (e) => {
    if (e.key === "Enter") addCustom(onListChange);
  });

  $("hist").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-hist]");
    if (btn) onHistoryPick(btn.dataset.hist);
  });

  $("customs").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-del]");
    if (!btn) return;
    state.custom[state.mode].splice(Number(btn.dataset.del), 1);
    persist("custom");
    renderLists();
    onListChange();
  });

  $("bans").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-unban]");
    if (!btn) return;
    state.ban.splice(Number(btn.dataset.unban), 1);
    persist("ban");
    renderLists();
    onListChange();
  });

  $("clearHist").addEventListener("click", () => {
    clearHistory();
    renderHistory();
    toast(`Đã xoá lịch sử tab ${TAB_NAME[state.mode]}`);
  });
}
