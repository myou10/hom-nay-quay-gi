// Khung "Xem toàn bộ danh sách": hiện mọi lựa chọn hợp bộ lọc đang chọn,
// kể cả những món không nằm trên vòng quay (vòng quay chỉ hiện tối đa 10 ô).

import { $, esc } from "../utils/dom.js?v=202612041641";
import { mapsUrl } from "../utils/maps.js?v=202612041641";
import { state, persist, currentFilters } from "../core/state.js?v=202612041641";
import { toast } from "./toast.js?v=202612041641";
import { savedLocation } from "../utils/location.js?v=202612041641";
import { filteredItems } from "../core/catalog.js?v=202612041641";
import { MEAL, PLACE_TYPE, specialLabel, whereLabel, ACT_CAT, WHO } from "../data/labels.js?v=202612041641";
import { TEXTS } from "../data/texts.js?v=202612041641";

/** Bỏ dấu tiếng Việt để tìm "pho" cũng ra "Phở". */
function plain(text) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
}

function tagsHtml(item) {
  // Mục người dùng tự thêm: không có dữ liệu bữa / trời mưa / trong nhà… nên không hiện nhãn nào
  if (item.custom) return "";
  // Không ghi giá cho món ăn và hoạt động; địa điểm ghi giá vé (nếu có)
  const tags = [];
  if (state.mode === "di" && item.ticket) tags.push("🎟️ " + item.ticket);
  if (state.mode === "an") {
    if (item.special) tags.push("⭐ Đặc sản " + specialLabel(item.special));
    if (item.meals) tags.push([...item.meals].map((m) => MEAL[m]).join(" · "));
    if (item.area) tags.push("Gợi ý khu " + item.area);
    if (item.rainy) tags.push("Hợp trời mưa");
  } else if (state.mode === "di") {
    const where = whereLabel(item);
    if (where) tags.push(where);
    else if (!item.custom && !item.osm) tags.push("Có ở nhiều quận");
    if (item.types?.length) tags.push(item.types.map((t) => PLACE_TYPE[t]).join(" · "));
    tags.push(item.indoor ? "Trong nhà" : "Ngoài trời");
  } else {
    if (item.cat) tags.push(ACT_CAT[item.cat]);
    if (item.who?.length) tags.push(item.who.map((w) => WHO[w]).join(" · "));
    tags.push(item.indoor ? "Làm được khi mưa" : "Ngoài trời");
  }
  return tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("");
}

function itemHtml(item, onWheel) {
  const banned = state.ban.includes(item.name);
  const marks = (onWheel.has(item.name) ? "🎡 " : "") + (state.fav.includes(item.name) ? "⭐ " : "") + (item.custom ? "✍️ " : "");
  const maps = state.mode !== "lam" || item.nearby?.length
    ? `<a class="btn" href="${mapsUrl(item, state.mode, { coords: savedLocation() })}" target="_blank" rel="noopener">Google Maps</a>` : "";
  // Mục người dùng tự thêm thì có nút xoá
  const del = item.custom ? `<button class="btn" data-del-custom="${esc(item.name)}">Xoá</button>` : "";
  return `<li class="li ${banned ? "banned" : ""}">
    <div>
      <p class="li-name">${marks}${esc(item.name)}${banned ? " · Đã loại" : ""}</p>
      <p class="li-desc">${esc(item.desc)}</p>
      ${item.todo?.length ? `<p class="li-todo">✨ ${esc(item.todo.join(" · "))}</p>` : ""}
      <div class="tags">${tagsHtml(item)}</div>
    </div>
    <div class="li-acts">${maps}${del}</div>
  </li>`;
}

/** Thanh chọn nguồn vòng quay + dòng giải thích. */
function renderSource() {
  const src = state.source[state.mode];
  for (const b of document.querySelectorAll(".src-btn")) b.setAttribute("aria-checked", b.dataset.source === src);
  const unit = TEXTS[state.mode].unit;
  const n = state.custom[state.mode].length;
  $("srcNote").textContent = src === "mine"
    ? `Vòng quay chỉ random trong ${n} ${unit} bạn tự thêm. Thêm ở ô bên dưới.`
    : `Vòng quay random cả danh sách web lẫn ${n} ${unit} bạn tự thêm (đánh dấu ✍️).`;
}

function render() {
  const search = plain($("listSearch").value.trim());
  const items = filteredItems({ includeBanned: $("listShowBanned").checked })
    .filter((x) => !search || plain(x.name).includes(search))
    .sort((a, b) => a.name.localeCompare(b.name, "vi"));
  const onWheel = new Set(state.slots.map((x) => x.name));
  const unit = TEXTS[state.mode].unit;
  const tabName = { an: "Ăn gì", di: "Đi đâu", lam: "Làm gì" }[state.mode];

  const mine = state.source[state.mode] === "mine";
  renderSource();
  $("listMode").textContent = tabName + (mine ? " · chỉ mục của tôi" : " · web + mục của tôi, theo bộ lọc");
  $("listTitle").textContent = `${items.length} ${unit}`;
  const empty = search ? "Không tìm thấy tên này."
    : mine ? "Chưa có mục nào. Gõ tên vào ô phía trên rồi bấm ＋ Thêm."
    : "Không có lựa chọn nào hợp bộ lọc. Thử nới bộ lọc ra nhé.";
  $("listItems").innerHTML = items.length
    ? items.map((x) => itemHtml(x, onWheel)).join("")
    : `<li class="li-empty">${empty}</li>`;
}

/** Thêm một mục người dùng tự nhập vào tab đang mở. */
function addCustom(onListChange) {
  const input = $("listNewName");
  const name = input.value.trim();
  if (!name) return;
  if (state.custom[state.mode].some((x) => x.n.toLowerCase() === name.toLowerCase())) {
    toast("Mục này đã có trong danh sách của bạn");
    return;
  }
  state.custom[state.mode].push({ n: name, p: 2 });
  persist("custom");
  input.value = "";
  onListChange();
  render();
  toast(state.source[state.mode] === "mine"
    ? `Đã thêm ${name} · vòng quay chỉ quay mục của bạn`
    : `Đã thêm ${name} · gộp vào danh sách web`);
}

export function openList() {
  $("listSearch").value = "";
  render();
  $("listDialog").showModal();
  $("listItems").scrollTop = 0;
}

/**
 * @param {() => void} onListChange gọi khi danh sách lựa chọn đổi (dựng lại vòng quay, khung "bạn tự thêm")
 */
export function bindListDialog(onListChange) {
  const dialog = $("listDialog");
  // Chọn nguồn vòng quay: Web gợi ý / Danh sách của tôi (lưu riêng cho từng tab)
  for (const b of document.querySelectorAll(".src-btn")) {
    b.addEventListener("click", () => {
      if (state.source[state.mode] === b.dataset.source) return;
      state.source[state.mode] = b.dataset.source;
      persist("source");
      onListChange();
      render();
    });
  }
  $("listAddForm").addEventListener("submit", (e) => {
    e.preventDefault();
    addCustom(onListChange);
  });
  $("listItems").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-del-custom]");
    if (!btn) return;
    const list = state.custom[state.mode];
    const i = list.findIndex((x) => x.n === btn.dataset.delCustom);
    if (i < 0) return;
    list.splice(i, 1);
    persist("custom");
    onListChange();
    render();
    toast("Đã xoá");
  });
  $("listClose").addEventListener("click", () => dialog.close());
  // Bấm ra vùng tối bên ngoài khung thì đóng
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  $("listSearch").addEventListener("input", render);
  $("listShowBanned").addEventListener("change", render);
}
