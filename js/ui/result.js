// "Vé" kết quả: hiện món/chỗ trúng và các nút Google Maps, Thích, Loại, Sao chép.

import { $, esc } from "../utils/dom.js";
import { state, persist } from "../core/state.js";
import { PRICE, AREA, ACT_CAT, WHO, FOOD_NEAR } from "../data/labels.js";
import { TEXTS } from "../data/texts.js";
import { mapsUrl, nearbyUrl, nearPlaceUrl } from "../utils/maps.js";
import { requestLocation, savedLocation } from "../utils/location.js";
import { toast } from "./toast.js";

function tagsHtml(item) {
  const tags = [`<span class="tag">${PRICE[item.price]}</span>`];
  if (state.mode === "an") {
    if (item.area) tags.push(`<span class="tag">Gợi ý khu ${esc(item.area)}</span>`);
    if (item.rainy) tags.push(`<span class="tag r">Hợp trời mưa</span>`);
  } else if (state.mode === "di") {
    if (item.area) tags.push(`<span class="tag">${AREA[item.area]}</span>`);
    else if (!item.custom) tags.push(`<span class="tag">Có ở nhiều quận</span>`);
    tags.push(item.indoor ? `<span class="tag r">Trong nhà</span>` : `<span class="tag">Ngoài trời</span>`);
  } else {
    if (item.cat) tags.push(`<span class="tag">${ACT_CAT[item.cat]}</span>`);
    if (item.who?.length) tags.push(`<span class="tag">${item.who.map((w) => WHO[w]).join(" · ")}</span>`);
    tags.push(item.indoor ? `<span class="tag r">Làm được khi mưa</span>` : `<span class="tag">Ngoài trời</span>`);
  }
  return tags.join("");
}

/** Khối "Làm gì ở đây" / "Gợi ý cách làm" (chỉ hiện khi có trường todo). */
function todoHtml(item) {
  if (!item.todo?.length) return "";
  return `<p class="todo-lbl">${TEXTS[state.mode].todoLabel}</p>
    <ul class="todo">${item.todo.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
}

/** Viết hoa chữ cái đầu cho nhãn nút: "công viên" -> "Công viên" */
const upperFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Nút mở Google Maps dạng chip */
const chipLink = (label, url) => `<a class="chip-link" href="${url}" target="_blank" rel="noopener">${esc(label)}</a>`;

/**
 * Tab Làm gì: các nút tìm chỗ làm hoạt động quanh người dùng.
 * Chưa có vị trí thì tìm theo "gần đây"; bấm "Dùng vị trí của tôi" để mở Maps đúng quanh chỗ mình đứng.
 */
function nearbyHtml(item) {
  if (state.mode !== "lam" || !item.nearby?.length) return "";
  const coords = savedLocation();
  const note = coords
    ? "Đang tìm quanh vị trí của bạn, trong khoảng 10 km."
    : `<button class="link-btn" data-action="locate">Dùng vị trí của tôi</button> để tìm đúng quanh chỗ bạn đứng. Web không lưu vị trí.`;
  return `<div class="nearby">
    <p class="todo-lbl">📍 Làm ở đâu gần bạn</p>
    <div class="chips-row">${item.nearby.map((q) => chipLink(upperFirst(q), nearbyUrl(q, coords))).join("")}</div>
    <p class="loc-note">${note}</p>
  </div>`;
}

/** Tab Đi đâu: các nút tìm quán ăn theo loại quanh địa điểm vừa quay ra. */
function foodNearHtml(item) {
  if (state.mode !== "di") return "";
  return `<div class="nearby">
    <p class="todo-lbl">🍽️ Ăn gì gần đây</p>
    <div class="chips-row">${FOOD_NEAR.map(([label, q]) => chipLink(label, nearPlaceUrl(q, item.name))).join("")}</div>
    <p class="loc-note">Mở Google Maps tìm quán quanh ${esc(item.name)}, quán gần nhất hiện trước.</p>
  </div>`;
}

/** Tab Làm gì đã có nút tìm chỗ riêng nên không cần nút "Mở Google Maps". */
function hasMaps() {
  return state.mode !== "lam";
}

/** Hiện một kết quả trong vé. */
export function showResult(item) {
  state.current = item;
  const isFav = state.fav.includes(item.name);
  $("rlbl").textContent = TEXTS[state.mode].resultLabel;
  $("result").innerHTML = `
    <p class="res">${esc(item.name)}</p>
    <p class="desc">${esc(item.desc)}</p>
    <div class="tags">${tagsHtml(item)}</div>
    ${todoHtml(item)}
    ${nearbyHtml(item)}
    ${foodNearHtml(item)}
    <div class="acts">
      ${hasMaps(item) ? `<a class="btn p" href="${mapsUrl(item, state.mode)}" target="_blank" rel="noopener">Mở Google Maps</a>` : ""}
      <button class="btn" data-action="fav">${isFav ? "💛 Bỏ thích" : "🤍 Thích (ra nhiều hơn)"}</button>
      <button class="btn" data-action="ban">Không bao giờ ra nữa</button>
      <button class="btn" data-action="copy">Sao chép gửi nhóm</button>
    </div>`;
}

/** Vé trống ban đầu. */
export function showPlaceholder() {
  state.current = null;
  $("rlbl").textContent = "Kết quả";
  $("result").innerHTML = `<p class="res">Chưa quay nè</p>
    <p class="empty">${TEXTS[state.mode].placeholder}</p>`;
}

function toggleFav(item, onFav) {
  const isFav = state.fav.includes(item.name);
  state.fav = isFav ? state.fav.filter((n) => n !== item.name) : [...state.fav, item.name];
  persist("fav");
  showResult(item);
  toast(isFav ? "Đã bỏ thích" : "Đã thích, sẽ ra nhiều hơn");
  onFav();
}

function ban(item, onBan) {
  state.ban = [...state.ban, item.name];
  persist("ban");
  toast("Đã loại " + item.name);
  state.current = null;
  $("result").innerHTML = `<p class="res">Quay lại nào</p>`;
  onBan();
}

function copy(item) {
  const text = TEXTS[state.mode].copyPrefix + item.name + " — " + item.desc;
  navigator.clipboard.writeText(text).then(
    () => toast("Đã sao chép"),
    () => toast("Không sao chép được, hãy chọn chữ để copy"),
  );
}

/** Xin vị trí (trình duyệt sẽ hỏi người dùng), xong thì vẽ lại vé với link quanh vị trí đó. */
function locate(item) {
  toast("Đang lấy vị trí…");
  requestLocation().then((coords) => {
    if (state.current !== item) return; // người dùng đã quay ra kết quả khác
    if (coords) {
      showResult(item);
      toast("Đã có vị trí, các nút sẽ tìm quanh bạn");
    } else {
      toast("Không lấy được vị trí, vẫn tìm theo “gần đây” nhé");
    }
  });
}

/**
 * Gắn sự kiện cho các nút trong vé.
 * @param {{ onBan: () => void, onFav: () => void }} handlers
 *   onBan: sau khi loại một lựa chọn (cần dựng lại vòng quay, danh sách)
 *   onFav: sau khi thích / bỏ thích (cần cập nhật số liệu)
 */
export function bindResultActions({ onBan, onFav }) {
  $("result").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    const item = state.current;
    if (!btn || !item) return;
    const action = btn.dataset.action;
    if (action === "fav") toggleFav(item, onFav);
    if (action === "ban") ban(item, onBan);
    if (action === "copy") copy(item);
    if (action === "locate") locate(item);
  });
}
