// Hàng chip bộ lọc (Ăn gì: Bữa, Khu vực = Gần tôi / thành phố · Đi đâu: Khu vực = thành phố · Làm gì: Nhóm, Đi với · Tuỳ chọn).
// Bộ lọc "Ngân sách" và "Kiểu" (Đi đâu) đã bỏ; state vẫn giữ price / type = "all" nên không lọc theo chúng.

import { $, esc } from "../utils/dom.js";
import { state, persist, currentFilters } from "../core/state.js";
import { MEAL, CITY, ACT_CAT, WHO } from "../data/labels.js";

/** Chip thành phố: [mã, tên] */
const CITY_CHIPS = Object.entries(CITY).map(([code, c]) => [code, c.name]);
import { TEXTS } from "../data/texts.js";
import { savedLocation, locationLabel, requestLocation, setLocation, locationError } from "../utils/location.js";
import { geocodeAddress } from "../utils/osm.js";
import { toast } from "./toast.js";

/** Một hàng chip; key là tên trường trong bộ lọc (meal, city, cat, who). */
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

/**
 * Khung vị trí cho "📍 Gần tôi" (tab Ăn gì): chưa có vị trí thì hỏi (GPS hoặc gõ địa chỉ),
 * có rồi thì hiện đang tìm quanh đâu + nút đổi.
 */
function locationBox() {
  const here = savedLocation();
  if (here) {
    return `<div class="row loc-box"><b>Vị trí</b>
      <span class="loc-now">📍 Đang tìm quán quanh: <strong>${esc(locationLabel())}</strong></span>
      <button class="chip" data-loc="change">Đổi vị trí</button></div>`;
  }
  return `<div class="row loc-box need" id="locBox"><b>Vị trí</b>
    <span class="loc-ask">Bạn đang ở đâu? Cho mình biết để tìm quán gần bạn:</span>
    <button class="chip loc-gps" data-loc="gps">📍 Dùng vị trí hiện tại</button>
    <form class="loc-form" data-loc-form>
      <input id="locInput" type="text" placeholder="hoặc gõ địa chỉ, vd 123 Lê Lợi, Q1" aria-label="Địa chỉ của bạn" maxlength="120" autocomplete="street-address">
      <button class="chip" type="submit">Tìm</button>
    </form>
    <span class="loc-hint">Web không lưu vị trí. Địa chỉ/toạ độ được gửi tới OpenStreetMap để tìm quán.</span></div>`;
}

export function renderFilters() {
  const f = currentFilters();
  let html = "";

  if (state.mode === "an") {
    html += chipRow("Bữa", "meal", [["all", "Bữa nào cũng được"], ...Object.entries(MEAL)]);
    html += chipRow("Khu vực", "city", [["all", "📍 Gần tôi"], ...CITY_CHIPS]);
    if (f.city === "all") html += locationBox();
  } else if (state.mode === "di") {
    html += chipRow("Khu vực", "city", CITY_CHIPS);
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
 * @param {(key: string) => void} onFilterChange gọi khi bộ lọc đổi (cần dựng lại vòng quay); key = tên bộ lọc vừa đổi
 */
export function bindFilters(onFilterChange) {
  // Khung vị trí: dùng GPS / đổi vị trí
  $("filters").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-loc]");
    if (!btn) return;
    if (btn.dataset.loc === "change") {
      setLocation(null);
      $("locInput")?.focus();
      return;
    }
    btn.disabled = true;
    const oldText = btn.textContent;
    btn.textContent = "⏳ Đang lấy vị trí… (có thể mất tới 40 giây)";
    $("locErr")?.remove();
    requestLocation().then((coords) => {
      if (coords) { toast("Đã có vị trí, bấm quay thôi!"); return; } // khung vị trí tự vẽ lại
      btn.disabled = false;
      btn.textContent = oldText;
      // Lỗi hiện ngay trong khung (không tự ẩn như toast) để người dùng kịp đọc
      btn.closest(".loc-box")?.insertAdjacentHTML("beforeend",
        `<p class="loc-err" id="locErr" role="alert">⚠️ ${esc(locationError())}</p>`);
      $("locInput")?.focus();
    });
  });

  // Khung vị trí: gõ địa chỉ rồi bấm Tìm / Enter
  $("filters").addEventListener("submit", async (e) => {
    const form = e.target.closest("form[data-loc-form]");
    if (!form) return;
    e.preventDefault();
    const text = $("locInput").value.trim();
    if (text.length < 3) { toast("Gõ địa chỉ cụ thể hơn chút nhé"); return; }
    const submit = form.querySelector("button[type=submit]");
    submit.disabled = true;
    toast("Đang tìm địa chỉ…");
    try {
      const hit = await geocodeAddress(text);
      if (!hit) { toast("Không tìm thấy địa chỉ này, thử ghi rõ hơn (số nhà, đường, quận / thành phố)"); return; }
      setLocation({ lat: hit.lat, lng: hit.lng }, hit.label);
      toast("Đã có vị trí, bấm quay thôi!");
    } catch {
      toast("Không tìm được địa chỉ lúc này (mạng hoặc máy chủ bận), thử lại nhé");
    } finally {
      submit.disabled = false;
    }
  });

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
    if (key !== "rain" && f[key] === btn.dataset.value) return; // bấm lại chip đang chọn: không làm gì
    if (key === "rain") f.rain = !f.rain;
    else f[key] = btn.dataset.value;

    renderFilters();
    onFilterChange(key);
  });
}
