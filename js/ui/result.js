// "Vé" kết quả: hiện món/chỗ trúng và các nút Google Maps, Thích, Loại, Sao chép.

import { $, esc } from "../utils/dom.js";
import { state, persist } from "../core/state.js";
import { PRICE, AREA } from "../data/labels.js";
import { TEXTS } from "../data/texts.js";
import { toast } from "./toast.js";

function tagsHtml(item) {
  const tags = [`<span class="tag">${PRICE[item.price]}</span>`];
  if (state.mode === "an") {
    if (item.area) tags.push(`<span class="tag">Gợi ý khu ${esc(item.area)}</span>`);
    if (item.rainy) tags.push(`<span class="tag r">Hợp trời mưa</span>`);
  } else {
    if (item.area) tags.push(`<span class="tag">${AREA[item.area]}</span>`);
    tags.push(item.indoor ? `<span class="tag r">Trong nhà</span>` : `<span class="tag">Ngoài trời</span>`);
  }
  return tags.join("");
}

function mapsUrl(item) {
  const query = encodeURIComponent(item.name + TEXTS[state.mode].mapsSuffix);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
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
    <div class="acts">
      <a class="btn p" href="${mapsUrl(item)}" target="_blank" rel="noopener">Mở Google Maps</a>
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
  });
}
