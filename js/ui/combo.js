// "✨ Combo 1 buổi": quay nhanh ra một lịch trình gọn = 1 món ăn + 1 chỗ đi chơi
// (đang ở tab Làm gì thì là 1 hoạt động), theo bộ lọc của từng tab và vị trí hiện tại.
// Hiện trong cột kết quả, mỗi mục có nút mở Google Maps.

import { $, esc } from "../utils/dom.js?v=202612051643";
import { state } from "../core/state.js?v=202612051643";
import { filteredItems, placeKm } from "../core/catalog.js?v=202612051643";
import { loadNearSights, hasNearSights } from "../core/nearSights.js?v=202612051643";
import { NEAR_KM } from "../data/labels.js?v=202612051643";
import { pickOne } from "../core/picker.js?v=202612051643";
import { loadTab } from "../core/data.js?v=202612051643";
import { addToHistory } from "../core/history.js?v=202612051643";
import { mapsUrl } from "../utils/maps.js?v=202612051643";
import { savedLocation } from "../utils/location.js?v=202612051643";
import { distanceKm, formatKm } from "../utils/geo.js?v=202612051643";
import { TEXTS } from "../data/texts.js?v=202612051643";
import { toast } from "./toast.js?v=202612051643";

const KIND = {
  an: { ico: "🍜", label: "Ăn" },
  di: { ico: "🛵", label: "Đi chơi" },
  lam: { ico: "🎨", label: "Làm" },
};

let last = null; // combo đang hiện: { food, fun, funMode, near, farNote }

/** Combo chỉ cho 1 buổi: "📍 Gần tôi" thì lấy chỗ trong NEAR_KM, không tính chỗ "đi xa" trong ngày. */
const FALLBACK_NEAREST = 5;

/** Khu vực combo dùng: theo tab đang mở (Ăn gì / Đi đâu); tab Làm gì thì theo tab Đi đâu. */
function comboNear() {
  return state.mode === "lam" ? state.filters.di.near : state.filters[state.mode].near;
}

/** Đợi tải chỗ thật quanh người dùng từ bản đồ, tối đa `ms`; lỗi / quá giờ thì dùng chỗ soạn sẵn. */
async function nearSightsWithin(me, ms) {
  if (hasNearSights(me)) return;
  await Promise.race([loadNearSights(me).catch(() => 0), new Promise((r) => setTimeout(r, ms))]);
}

/**
 * Chỗ đi chơi cho combo. "Gần tôi" + có vị trí: chỉ chỗ trong NEAR_KM.
 * Không còn chỗ nào trong NEAR_KM thì lấy vài chỗ gần nhất (farNote = true để báo người dùng).
 */
function comboFuns(near) {
  const funs = filteredItems({ mode: "di", near });
  const me = savedLocation();
  if (near !== "near" || !me) return { funs, farNote: false };
  const close = funs.filter((x) => placeKm(x, me) <= NEAR_KM);
  if (close.length) return { funs: close, farNote: false };
  const nearest = [...funs].sort((a, b) => placeKm(a, me) - placeKm(b, me)).slice(0, FALLBACK_NEAREST);
  return { funs: nearest, farNote: nearest.length > 0 };
}

function rowHtml(item, mode) {
  const me = savedLocation();
  const km = me && item.geo ? ` · 📍 cách bạn ${formatKm(distanceKm(me, item.geo))}` : "";
  // Tab Làm gì: chỉ có link khi hoạt động có từ khoá tìm chỗ (nearby)
  const maps = mode !== "lam" || item.nearby?.length
    ? `<a class="btn combo-map" href="${mapsUrl(item, mode, { coords: me })}" target="_blank" rel="noopener">Google Maps ↗</a>` : "";
  return `<div class="combo-row">
    <span class="combo-ico" aria-hidden="true">${KIND[mode].ico}</span>
    <div class="combo-main">
      <p class="combo-k">${KIND[mode].label}${esc(km)}</p>
      <p class="combo-name">${esc(item.name)}</p>
      <p class="combo-desc">${esc(item.desc)}</p>
    </div>
    ${maps}
  </div>`;
}

function render() {
  const { food, fun, funMode, near, farNote } = last;
  const noLoc = funMode === "di" && !savedLocation() && near === "near"
    ? `<p class="loc-note">Cho biết vị trí ở khung “Vị trí” (tab Ăn gì / Đi đâu) để combo chọn chỗ đi chơi gần bạn.</p>`
    : farNote ? `<p class="loc-note">Quanh bạn ${NEAR_KM} km chưa có chỗ đi chơi hợp bộ lọc, combo lấy chỗ gần nhất có thể.</p>` : "";
  $("rlbl").textContent = "✨ Combo 1 buổi";
  $("result").innerHTML = `<div class="combo">
      ${rowHtml(food, "an")}
      <p class="combo-plus" aria-hidden="true">＋</p>
      ${rowHtml(fun, funMode)}
    </div>
    ${noLoc}
    <div class="acts">
      <button class="btn p" data-combo="again">✨ Quay combo khác</button>
      <button class="btn" data-combo="copy">Sao chép lịch trình</button>
    </div>`;
}

/**
 * Quay một combo mới và hiện ra. Trả về true nếu có kết quả.
 * Hai món được ghi vào lịch sử của tab tương ứng; tính là 1 lần chốt.
 */
export async function spinCombo() {
  const funMode = state.mode === "lam" ? "lam" : "di";
  const near = comboNear();
  try {
    await loadTab(funMode);
  } catch {
    toast("Không tải được dữ liệu, kiểm tra mạng rồi thử lại nhé");
    return false;
  }
  const me = savedLocation();
  if (funMode === "di" && near === "near" && me && state.source.di !== "mine") await nearSightsWithin(me, 6000);
  const foods = filteredItems({ mode: "an" });
  const { funs, farNote } = funMode === "di" ? comboFuns(near) : { funs: filteredItems({ mode: "lam" }), farNote: false };
  if (!foods.length || !funs.length) {
    toast(`Bộ lọc tab ${foods.length ? (funMode === "di" ? "Đi đâu" : "Làm gì") : "Ăn gì"} đang không còn lựa chọn nào, nới ra chút nhé`);
    return false;
  }
  last = { food: pickOne(foods, "an"), fun: pickOne(funs, funMode), funMode, near, farNote };
  state.current = null; // vé thường không còn hiện: các nút Thích / Loại của vé không áp dụng
  render();
  addToHistory(last.food, "an");
  addToHistory(last.fun, funMode, false);
  return true;
}

/** Gắn nút trong khung combo (quay lại, sao chép). onAgain: chạy lại hiệu ứng như lần bấm đầu. */
export function bindCombo(onAgain) {
  $("result").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-combo]");
    if (!btn || !last) return;
    if (btn.dataset.combo === "again") onAgain();
    if (btn.dataset.combo === "copy") {
      const { food, fun, funMode } = last;
      const text = `✨ Combo hôm nay: ${TEXTS.an.copyPrefix}${food.name} → ${TEXTS[funMode].copyPrefix}${fun.name}`;
      navigator.clipboard.writeText(text).then(() => toast("Đã sao chép"), () => toast("Không sao chép được, hãy chọn chữ để copy"));
    }
  });
}
