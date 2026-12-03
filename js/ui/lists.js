// Khung "Gần đây đã ra" + quản lý danh sách: thêm món/chỗ riêng, trả lại món đã loại, xoá lịch sử.

import { $, esc } from "../utils/dom.js?v=202612040043";
import { state, persist } from "../core/state.js?v=202612040043";
import { allItems } from "../core/catalog.js?v=202612040043";
import { clearHistory } from "../core/history.js?v=202612040043";
import { toast } from "./toast.js?v=202612040043";

export function renderHistory() {
  $("hist").innerHTML = state.hist.length
    ? state.hist.map((n) => `<li>${esc(n)}</li>`).join("")
    : `<li class="empty">Chưa quay lần nào.</li>`;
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
  const name = input.value.trim();
  if (!name) return;
  if (allItems().some((x) => x.name.toLowerCase() === name.toLowerCase())) {
    toast("Đã có trong danh sách");
    return;
  }
  // Không còn chọn mức giá: lưu p = 2 (mức giữa) để dữ liệu cũ / mới cùng dạng
  state.custom[state.mode].push({ n: name, p: 2 });
  persist("custom");
  input.value = "";
  renderLists();
  onListChange();
  toast(state.source[state.mode] === "mine"
    ? `Đã thêm ${name} · vòng quay chỉ quay mục của bạn`
    : `Đã thêm ${name} · gộp vào danh sách web`);
}

/**
 * @param {() => void} onListChange gọi khi danh sách lựa chọn đổi (cần dựng lại vòng quay)
 */
export function bindLists(onListChange) {
  $("addBtn").addEventListener("click", () => addCustom(onListChange));
  $("newName").addEventListener("keydown", (e) => {
    if (e.key === "Enter") addCustom(onListChange);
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
    toast("Đã xoá lịch sử");
  });
}
