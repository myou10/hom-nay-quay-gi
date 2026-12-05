// Gợi ý địa chỉ khi gõ vào ô vị trí (#locInput), giống ô tìm của Google Maps.
// Gõ từ 3 ký tự, ngừng gõ ~0,35 giây thì hỏi Photon (xem suggestAddresses trong utils/osm.js) và hiện danh sách.
// Chọn một dòng (bấm / chạm, hoặc mũi tên ↑↓ rồi Enter) là có ngay toạ độ chính xác của chỗ đó.
// Không chọn mà bấm "Tìm" thì vẫn tìm kiểu cũ (Nominatim) trong filters.js.
// Ô vị trí được vẽ lại mỗi lần đổi bộ lọc, nên mọi sự kiện gắn qua khung #filters (không gắn thẳng vào ô).

import { $, esc } from "../utils/dom.js?v=202612051705";
import { data, need } from "../core/data.js?v=202612051705";
import { setLocation } from "../utils/location.js?v=202612051705";
import { toast } from "./toast.js?v=202612051705";

const MIN_CHARS = 3;
const WAIT_MS = 350;

let timer = 0;
let ctrl = null;     // để huỷ lần hỏi cũ khi người dùng gõ tiếp
let items = [];      // các gợi ý đang hiện
let active = -1;     // dòng đang chọn bằng phím mũi tên
let near = null;     // vị trí cũ (trước khi bấm "Đổi vị trí") để ưu tiên gợi ý gần đó

/** Nhớ vị trí cũ để gợi ý ưu tiên chỗ gần đó (gọi trước khi xoá vị trí). */
export function rememberNear(loc) {
  if (loc) near = loc;
}

function input() {
  return $("locInput");
}

function close() {
  clearTimeout(timer);
  ctrl?.abort();
  $("locSug")?.remove();
  items = [];
  active = -1;
  const el = input();
  el?.setAttribute("aria-expanded", "false");
  el?.removeAttribute("aria-activedescendant");
}

/** Vẽ danh sách; status: "loading" | "empty" | "" */
function render(status = "") {
  const el = input();
  if (!el) return;
  let box = $("locSug");
  if (!box) {
    box = document.createElement("ul");
    box.id = "locSug";
    box.className = "loc-sug";
    box.setAttribute("role", "listbox");
    box.setAttribute("aria-label", "Gợi ý địa chỉ");
    el.closest("form").append(box);
  }
  if (status) {
    box.innerHTML = `<li class="loc-sug-note" role="presentation">${status === "loading"
      ? "⏳ Đang tìm gợi ý…" : "Không thấy gợi ý. Thử gõ rõ hơn, hoặc bấm <b>Tìm</b>."}</li>`;
  } else {
    box.innerHTML = items.map((it, i) => `<li class="loc-sug-item" role="option" id="locSug-${i}" data-i="${i}" aria-selected="${i === active}">
      <span class="loc-sug-pin" aria-hidden="true">📍</span>
      <span class="loc-sug-txt"><b>${esc(it.title)}</b>${it.sub ? `<small>${esc(it.sub)}</small>` : ""}</span></li>`).join("");
  }
  el.setAttribute("aria-expanded", "true");
  if (active >= 0) el.setAttribute("aria-activedescendant", `locSug-${active}`);
  else el.removeAttribute("aria-activedescendant");
}

async function lookup(text) {
  ctrl?.abort();
  const my = (ctrl = new AbortController());
  try {
    await need("osm"); // osm.js nạp lúc cần (core/data.js)
    if (my.signal.aborted) return;
    const list = await data.osm.suggestAddresses(text, { near, signal: my.signal });
    if (input()?.value.trim() !== text) return; // đã gõ tiếp: bỏ kết quả cũ
    items = list;
    active = -1;
    render(list.length ? "" : "empty");
  } catch (err) {
    if (err.name !== "AbortError") close(); // lỗi mạng: thôi gợi ý, vẫn bấm "Tìm" được
  }
}

function choose(i) {
  const it = items[i];
  if (!it) return;
  close();
  setLocation({ lat: it.lat, lng: it.lng }, it.label); // khung vị trí tự vẽ lại
  toast("Đã có vị trí, bấm quay thôi!");
}

function move(step) {
  if (!items.length) return;
  const n = items.length + 1; // các vị trí: -1 (ô gõ), 0 … items.length - 1
  active = ((active + 1 + step + n) % n) - 1;
  render();
  if (active >= 0) $(`locSug-${active}`)?.scrollIntoView({ block: "nearest" });
}

/** Gắn gợi ý địa chỉ vào khung bộ lọc (gọi một lần). */
export function bindAddressSuggest() {
  const root = $("filters");

  root.addEventListener("input", (e) => {
    if (e.target.id !== "locInput") return;
    clearTimeout(timer);
    const text = e.target.value.trim();
    if (text.length < MIN_CHARS) { close(); return; }
    if (!items.length) render("loading");
    timer = setTimeout(() => lookup(text), WAIT_MS);
  });

  root.addEventListener("keydown", (e) => {
    if (e.target.id !== "locInput" || !$("locSug")) return;
    if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
    else if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "Enter" && active >= 0) { e.preventDefault(); choose(active); }
  });

  // Giữ con trỏ trong ô gõ khi bấm vào danh sách, rồi chọn dòng được bấm / chạm
  root.addEventListener("mousedown", (e) => { if (e.target.closest("#locSug")) e.preventDefault(); });
  root.addEventListener("click", (e) => {
    const li = e.target.closest(".loc-sug-item");
    if (li) choose(Number(li.dataset.i));
  });

  // Rời khỏi ô gõ (bấm chỗ khác) thì ẩn danh sách
  root.addEventListener("focusout", (e) => {
    if (e.target.id === "locInput") setTimeout(() => { if (document.activeElement?.id !== "locInput") close(); }, 150);
  });
  // Bấm "Tìm" thì ẩn danh sách, để phần tìm kiểu cũ làm tiếp
  root.addEventListener("submit", () => close(), true);
}
