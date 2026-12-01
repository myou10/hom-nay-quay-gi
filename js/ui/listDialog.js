// Khung "Xem toàn bộ danh sách": hiện mọi lựa chọn hợp bộ lọc đang chọn,
// kể cả những món không nằm trên vòng quay (vòng quay chỉ hiện tối đa 10 ô).

import { $, esc } from "../utils/dom.js";
import { mapsUrl } from "../utils/maps.js";
import { state, currentFilters } from "../core/state.js";
import { savedLocation } from "../utils/location.js";
import { filteredItems } from "../core/catalog.js";
import { MEAL, PLACE_TYPE, whereLabel, ACT_CAT, WHO } from "../data/labels.js";
import { TEXTS } from "../data/texts.js";

/** Bỏ dấu tiếng Việt để tìm "pho" cũng ra "Phở". */
function plain(text) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
}

function tagsHtml(item) {
  // Không ghi giá cho món ăn và hoạt động; địa điểm ghi giá vé (nếu có)
  const tags = [];
  if (state.mode === "di" && item.ticket) tags.push("🎟️ " + item.ticket);
  if (state.mode === "an") {
    if (item.meals) tags.push([...item.meals].map((m) => MEAL[m]).join(" · "));
    if (item.area) tags.push("Gợi ý khu " + item.area);
    if (item.rainy) tags.push("Hợp trời mưa");
  } else if (state.mode === "di") {
    const where = whereLabel(item);
    if (where) tags.push(where);
    else if (!item.custom) tags.push("Có ở nhiều quận");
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
  const marks = (onWheel.has(item.name) ? "🎡 " : "") + (state.fav.includes(item.name) ? "⭐ " : "");
  return `<li class="li ${banned ? "banned" : ""}">
    <div>
      <p class="li-name">${marks}${esc(item.name)}${banned ? " · Đã loại" : ""}</p>
      <p class="li-desc">${esc(item.desc)}</p>
      ${item.todo?.length ? `<p class="li-todo">✨ ${esc(item.todo.join(" · "))}</p>` : ""}
      <div class="tags">${tagsHtml(item)}</div>
    </div>
    ${state.mode !== "lam" || item.nearby?.length ? `<a class="btn" href="${mapsUrl(item, state.mode, { city: currentFilters().city, coords: savedLocation() })}" target="_blank" rel="noopener">Google Maps</a>` : ""}
  </li>`;
}

function render() {
  const search = plain($("listSearch").value.trim());
  const items = filteredItems({ includeBanned: $("listShowBanned").checked })
    .filter((x) => !search || plain(x.name).includes(search))
    .sort((a, b) => a.name.localeCompare(b.name, "vi"));
  const onWheel = new Set(state.slots.map((x) => x.name));
  const unit = TEXTS[state.mode].unit;
  const tabName = { an: "Ăn gì", di: "Đi đâu", lam: "Làm gì" }[state.mode];

  $("listMode").textContent = tabName + " · theo bộ lọc đang chọn";
  $("listTitle").textContent = `${items.length} ${unit}`;
  $("listItems").innerHTML = items.length
    ? items.map((x) => itemHtml(x, onWheel)).join("")
    : `<li class="li-empty">${search ? "Không tìm thấy tên này." : "Không có lựa chọn nào hợp bộ lọc. Thử nới bộ lọc ra nhé."}</li>`;
}

export function openList() {
  $("listSearch").value = "";
  render();
  $("listDialog").showModal();
  $("listItems").scrollTop = 0;
}

export function bindListDialog() {
  const dialog = $("listDialog");
  $("listClose").addEventListener("click", () => dialog.close());
  // Bấm ra vùng tối bên ngoài khung thì đóng
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  $("listSearch").addEventListener("input", render);
  $("listShowBanned").addEventListener("change", render);
}
