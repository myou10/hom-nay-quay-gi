// Hàng chip bộ lọc (Bữa, Khu vực / Kiểu, Khu vực / Nhóm, Đi với, Tuỳ chọn).
// Bộ lọc "Ngân sách" đã bỏ; state vẫn giữ price: "all" nên không lọc theo giá.

import { $ } from "../utils/dom.js";
import { state, persist, currentFilters } from "../core/state.js";
import { MEAL, PLACE_TYPE, AREA, ACT_CAT, WHO } from "../data/labels.js";
import { TEXTS } from "../data/texts.js";

/** Một hàng chip; key là tên trường trong bộ lọc (price, meal, type, area). */
function chipRow(label, key, options) {
  const f = currentFilters();
  const chips = options
    .map(([value, text]) => {
      const pressed = String(f[key]) === String(value);
      return `<button class="chip" data-key="${key}" data-value="${value}" aria-pressed="${pressed}">${text}</button>`;
    })
    .join("");
  return `<div class="row"><b>${label}</b>${chips}</div>`;
}

export function renderFilters() {
  const f = currentFilters();
  let html = "";

  if (state.mode === "an") {
    html += chipRow("Bữa", "meal", [["all", "Bữa nào cũng được"], ...Object.entries(MEAL)]);
    html += chipRow("Khu vực", "area", [["all", "📍 Gần tôi"], ...Object.entries(AREA)]);
  } else if (state.mode === "di") {
    html += chipRow("Kiểu", "type", [["all", "Gì cũng được"], ...Object.entries(PLACE_TYPE)]);
    html += chipRow("Khu vực", "area", [["all", "Khắp Sài Gòn"], ...Object.entries(AREA)]);
  } else {
    html += chipRow("Nhóm", "cat", [["all", "Gì cũng được"], ...Object.entries(ACT_CAT)]);
    html += chipRow("Đi với", "who", [["all", "Ai cũng được"], ...Object.entries(WHO)]);
  }

  html += `<div class="row"><b>Tuỳ chọn</b>
    <button class="chip" data-key="rain" aria-pressed="${f.rain}">${TEXTS[state.mode].rainChip}</button>
    <button class="chip" data-key="noRepeat" aria-pressed="${state.noRepeat}">Hạn chế lặp lại</button>
  </div>`;

  $("filters").innerHTML = html;
}

/**
 * Gắn sự kiện bấm chip.
 * @param {() => void} onFilterChange gọi khi bộ lọc đổi (cần dựng lại vòng quay)
 */
export function bindFilters(onFilterChange) {
  $("filters").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-key]");
    if (!btn) return;
    const key = btn.dataset.key;

    if (key === "noRepeat") {
      // Chỉ đổi trọng số, không đổi danh sách nên không cần dựng lại vòng quay
      state.noRepeat = !state.noRepeat;
      persist("noRepeat");
      renderFilters();
      return;
    }

    const f = currentFilters();
    if (key === "rain") f.rain = !f.rain;
    else f[key] = btn.dataset.value;

    renderFilters();
    onFilterChange();
  });
}
