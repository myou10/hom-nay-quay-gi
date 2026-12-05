// Hàng chip bộ lọc (Ăn gì: Kiểu món, Bữa, Khu vực = Gần tôi / Khác · Đi đâu: Khu vực, Đi với · Làm gì: Nhóm, Đi với · Tuỳ chọn).
// Bộ lọc "Ngân sách" và "Kiểu" (Đi đâu) đã bỏ; state vẫn giữ price / type = "all" nên không lọc theo chúng.

import { $, esc } from "../utils/dom.js?v=202612051643";
import { state, persist, currentFilters } from "../core/state.js?v=202612051643";
import { MEAL, FOOD_KIND, NEAR, ACT_CAT, WHO } from "../data/labels.js?v=202612051643";
import { TEXTS } from "../data/texts.js?v=202612051643";
import { savedLocation, locationLabel, requestLocation, setLocation, locationError } from "../utils/location.js?v=202612051643";
import { data, need } from "../core/data.js?v=202612051643";
import { toast } from "./toast.js?v=202612051643";
import { bindAddressSuggest, rememberNear } from "./addressSuggest.js?v=202612051643";

/** Kiểu món nước ngoài: không có món đặc sản vùng miền nên ẩn chip "Món đặc sản" */
const FOREIGN_KINDS = ["han", "thai", "nhat", "au", "khac"];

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
      <span class="loc-now">📍 Vị trí của bạn: <strong>${esc(locationLabel())}</strong></span>
      <button class="chip" data-loc="change">Đổi vị trí</button></div>`;
  }
  return `<div class="row loc-box need" id="locBox"><b>Vị trí</b>
    <span class="loc-ask">Bạn đang ở đâu? Cho mình biết để gợi ý quanh bạn:</span>
    <button class="chip loc-gps" data-loc="gps">📍 Dùng vị trí hiện tại</button>
    <form class="loc-form" data-loc-form>
      <input id="locInput" type="text" placeholder="hoặc gõ địa chỉ, vd 123 Lê Lợi, Q1" aria-label="Địa chỉ của bạn" maxlength="120"
        autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="locSug">
      <button class="chip" type="submit">Tìm</button>
    </form>
    <span class="loc-hint">Web không lưu vị trí. Địa chỉ/toạ độ được gửi tới các dịch vụ bản đồ mở (OpenStreetMap, Photon) để tìm quán.</span></div>`;
}

export function renderFilters() {
  const f = currentFilters();
  let html = "";

  if (state.mode === "an") {
    html += chipRow("Kiểu", "kind", [["all", "Gì cũng được"], ...Object.entries(FOOD_KIND)]);
    html += chipRow("Bữa", "meal", [["all", "Bữa nào cũng được"], ...Object.entries(MEAL)]);
    html += chipRow("Khu vực", "near", Object.entries(NEAR));
    if (f.near !== "far") html += locationBox(); // "🎲 Khác" không cần vị trí
  } else if (state.mode === "di") {
    html += chipRow("Khu vực", "near", Object.entries(NEAR));
    if (f.near !== "far") html += locationBox(); // "🎲 Khác" không cần vị trí
    html += chipRow("Đi với", "who", [["all", "Ai cũng được"], ...Object.entries(WHO)]);
  } else {
    html += chipRow("Nhóm", "cat", [["all", "Gì cũng được"], ...Object.entries(ACT_CAT)]);
    html += chipRow("Đi với", "who", [["all", "Ai cũng được"], ...Object.entries(WHO)]);
  }

  // Chip "Món đặc sản" chỉ có ở tab Ăn gì, và ẩn khi đang chọn kiểu món nước ngoài
  // "📍 Gần tôi": 2 chip đặc sản theo vị trí (quanh bạn / vùng khác). "🎲 Khác": không theo vị trí,
  // chỉ 1 chip "Món đặc sản" chung cho mọi vùng.
  const special = state.mode !== "an" || FOREIGN_KINDS.includes(f.kind) ? ""
    : f.near === "far"
      ? `<button class="chip" data-key="special" data-value="all" aria-pressed="${Boolean(f.special)}">⭐ Món đặc sản</button>`
      : `<button class="chip" data-key="special" data-value="local" aria-pressed="${f.special === "local"}">⭐ Đặc sản quanh bạn</button>
       <button class="chip" data-key="special" data-value="other" aria-pressed="${f.special === "other"}">🗺️ Đặc sản vùng khác</button>`;
  html += `<div class="row"><b>Tuỳ chọn</b>
    ${special}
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
  bindAddressSuggest(); // gợi ý địa chỉ khi gõ vào ô vị trí
  // Khung vị trí: dùng GPS / đổi vị trí
  $("filters").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-loc]");
    if (!btn) return;
    if (btn.dataset.loc === "change") {
      rememberNear(savedLocation()); // gợi ý địa chỉ mới sẽ ưu tiên quanh chỗ cũ
      setLocation(null);
      $("locInput")?.focus();
      return;
    }
    btn.disabled = true;
    const oldText = btn.textContent;
    btn.textContent = "⏳ Đang lấy vị trí…";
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
      await need("osm"); // osm.js nạp lúc cần (core/data.js)
      const hit = await data.osm.geocodeAddress(text);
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
    const toggle = key === "rain"; // chip bật / tắt
    if (key === "special") {
      // Hai chip đặc sản loại trừ nhau; bấm lại chip đang bật thì tắt
      // Ở "🎲 Khác" chỉ có 1 chip (giá trị "all"): đang bật (bất kể giá trị nào) thì tắt
      const v = btn.dataset.value;
      f.special = f.special === v || (v === "all" && f.special) ? false : v;
      if (f.special && f.special !== "all" && !savedLocation()) toast("Cho biết vị trí ở khung “Vị trí” để lọc đặc sản theo khu vực của bạn");
    } else if (!toggle && f[key] === btn.dataset.value) return; // bấm lại chip đang chọn: không làm gì
    else if (toggle) f[key] = !f[key];
    else f[key] = btn.dataset.value;
    // Chọn món nước ngoài thì chip "Món đặc sản" bị ẩn: tắt luôn để vòng quay không bị trống
    if (key === "kind" && FOREIGN_KINDS.includes(f.kind)) f.special = false;
    // Đổi Khu vực khi đang bật đặc sản: "Khác" dùng đặc sản chung; về "Gần tôi" thì thành "quanh bạn"
    if (key === "near" && f.special) f.special = f.near === "far" ? "all" : "local";

    renderFilters();
    onFilterChange(key);
  });
}
