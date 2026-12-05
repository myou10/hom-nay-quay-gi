// Hàng chip bộ lọc (Ăn gì: Kiểu món, Bữa, Khu vực = Gần tôi / Khác · Đi đâu: Khu vực, Đi với · Làm gì: Nhóm, Đi với · Tuỳ chọn).
// Bộ lọc "Ngân sách" và "Kiểu" (Đi đâu) đã bỏ; state vẫn giữ price / type = "all" nên không lọc theo chúng.

import { $, esc } from "../utils/dom.js?v=202612051910";
import { state, persist, currentFilters } from "../core/state.js?v=202612051910";
import { MEAL, FOOD_KIND, NEAR, ACT_CAT, WHO } from "../data/labels.js?v=202612051910";
import { TEXTS } from "../data/texts.js?v=202612051910";
import { savedLocation, locationLabel, requestLocation, setLocation, locationError } from "../utils/location.js?v=202612051910";
import { data, need } from "../core/data.js?v=202612051910";
import { toast } from "./toast.js?v=202612051910";
import { bindAddressSuggest, rememberNear } from "./addressSuggest.js?v=202612051910";

/** Kiểu món nước ngoài: không có món đặc sản vùng miền nên ẩn chip "Món đặc sản" */
const FOREIGN_KINDS = ["han", "thai", "nhat", "au", "khac"];

/** Lời nhắn trong khung vị trí: { text, kind: "busy" | "error" } hoặc null. Giữ qua các lần vẽ lại bộ lọc. */
let locMsg = null;
/** Vị trí trước khi bấm "Đổi vị trí" ({ coords, label }), để nút "↩ Giữ vị trí cũ" trả lại. */
let prevLoc = null;
/** Tab Đi đâu: trạng thái tìm chỗ quanh bạn trên bản đồ (vd "Đang tìm thêm chỗ…"), "" là không hiện. */
let sightsNote = "";

/** Đặt / xoá lời nhắn trong khung vị trí rồi vẽ lại. */
function showLocMsg(text, kind = "error") {
  locMsg = text ? { text, kind } : null;
  renderFilters();
}

/** main.js gọi khi bắt đầu / xong việc tìm chỗ đi chơi quanh người dùng (tab Đi đâu). */
export function setSightsNote(text) {
  sightsNote = text;
  const el = $("sightsNote");
  if (el && text) el.textContent = text;
  else if (state.mode === "di") renderFilters();
}

/** Bộ lọc lúc mở trang của từng tab: nút "↺ Đặt lại" trả về đúng các giá trị này (Bữa: theo giờ lúc mở trang). */
const DEFAULTS = structuredClone(state.filters);

/**
 * Mục "⚙️ Thêm tuỳ chọn" (đặc sản, trời mưa, hạn chế lặp lại) đang mở hay đóng.
 * Màn hình rộng: mở sẵn như trước. Điện thoại: đóng cho gọn, dòng "Đang lọc" vẫn cho thấy cái gì đang bật.
 */
let moreOpen = matchMedia("(min-width: 561px)").matches;

/** Các bộ lọc đang áp dụng ở tab hiện tại, dạng chữ ngắn để hiện ở dòng "Đang lọc". */
function activeLabels(f) {
  const out = [];
  if (state.mode === "an") {
    if (f.kind !== "all") out.push(FOOD_KIND[f.kind]);
    if (f.meal !== "all") out.push(`Bữa ${MEAL[f.meal]?.toLowerCase()}`);
  }
  if (state.mode !== "lam") out.push(f.near === "far" ? "🎲 Gần hay xa tuỳ duyên" : "📍 Gần tôi");
  if (state.mode === "lam" && f.cat !== "all") out.push(ACT_CAT[f.cat]);
  if (state.mode !== "an" && f.who !== "all") out.push(`Đi ${WHO[f.who].toLowerCase()}`);
  if (f.special) out.push(f.special === "local" ? "⭐ Đặc sản quanh bạn" : f.special === "other" ? "🗺️ Đặc sản vùng khác" : "⭐ Món đặc sản");
  if (f.rain) out.push("☔ Trời mưa");
  return out;
}

/** Số tuỳ chọn trong mục "Thêm tuỳ chọn" đang bật (Hạn chế lặp lại bật sẵn nên không đếm). */
const moreCount = (f) => Number(Boolean(f.special)) + Number(Boolean(f.rain)) + Number(!state.noRepeat);

/** Bộ lọc tab hiện tại có khác lúc mở trang không (để hiện nút Đặt lại). */
const changed = (f) => state.noRepeat !== true || Object.keys(f).some((k) => f[k] !== DEFAULTS[state.mode][k]);

/** Một hàng chip; key là tên trường trong bộ lọc (meal, city, cat, who). */
function chipRow(label, key, options) {
  const f = currentFilters();
  const chips = options
    .map(([value, text]) => {
      const pressed = String(f[key]) === String(value);
      return `<button class="chip" data-key="${key}" data-value="${value}" aria-pressed="${pressed}">${text}</button>`;
    })
    .join("");
  return `<div class="row chips-row" role="group" aria-label="${label}"><b>${label}</b><div class="chips">${chips}</div></div>`;
}

/**
 * Khung vị trí cho "📍 Gần tôi" (tab Ăn gì): chưa có vị trí thì hỏi (GPS hoặc gõ địa chỉ),
 * có rồi thì hiện đang tìm quanh đâu + nút đổi.
 */
function locationBox() {
  const here = savedLocation();
  if (here) {
    // Tab Đi đâu: đang tìm thêm chỗ quanh bạn trên bản đồ / kết quả lần tìm (setSightsNote, main.js)
    const note = state.mode === "di" && sightsNote
      ? `<span class="loc-status" id="sightsNote" role="status">${esc(sightsNote)}</span>` : "";
    return `<div class="row loc-box"><b>Vị trí</b>
      <span class="loc-now" title="${esc(locationLabel())}">📍 <span class="loc-pre">Vị trí của bạn: </span><strong>${esc(locationLabel())}</strong></span>
      <button class="chip" data-loc="change">Đổi vị trí</button>${note}</div>`;
  }
  // Vừa bấm "Đổi vị trí": cho quay về vị trí cũ nếu đổi ý
  const keep = prevLoc
    ? `<button class="chip" data-loc="keep" type="button" title="${esc(prevLoc.label)}">↩ Giữ vị trí cũ</button>` : "";
  const msg = locMsg
    ? `<p class="${locMsg.kind === "busy" ? "loc-status" : "loc-err"}" id="locErr" role="${locMsg.kind === "busy" ? "status" : "alert"}">${locMsg.kind === "busy" ? "⏳" : "⚠️"} ${esc(locMsg.text)}</p>` : "";
  return `<div class="row loc-box need" id="locBox"><b>Vị trí</b>
    <span class="loc-ask">Bạn đang ở đâu? Cần vị trí để gợi ý chỗ gần bạn: bấm nút bên dưới (trình duyệt sẽ hỏi quyền) hoặc gõ địa chỉ.</span>
    <button class="chip loc-gps" data-loc="gps">📍 Dùng vị trí hiện tại</button>${keep}
    <form class="loc-form" data-loc-form>
      <input id="locInput" type="text" placeholder="hoặc gõ địa chỉ, vd 123 Lê Lợi, Q1" aria-label="Địa chỉ của bạn" maxlength="120"
        autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="locSug">
      <button class="chip" type="submit">Tìm</button>
    </form>
    ${msg}
    <span class="loc-hint">Không muốn chia sẻ vị trí? <button class="link-btn" type="button" data-key="near" data-value="far">Chọn 🎲 Khác</button> để quay mà không cần vị trí.
      Web không lưu vị trí: chỉ giữ lúc trang đang mở; địa chỉ/toạ độ được gửi tới dịch vụ bản đồ mở (OpenStreetMap, Photon) để tìm quán.</span></div>`;
}

/** Hàng chip cuộn ngang (điện thoại): cuộn sao cho chip đang chọn nằm trong tầm nhìn. */
function revealPressed() {
  for (const box of $("filters").querySelectorAll(".chips-row .chips")) {
    if (box.scrollWidth <= box.clientWidth) continue;
    const chip = box.querySelector('.chip[aria-pressed="true"]');
    // Chip đang chọn đã nằm trọn trong khung thì giữ đầu hàng; nếu khuất bên phải thì cuộn tới vừa đủ thấy
    const right = chip ? chip.offsetLeft - box.offsetLeft + chip.offsetWidth + 24 : 0;
    box.scrollLeft = Math.max(0, right - box.clientWidth);
  }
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
  const n = moreCount(f);
  html += `<details class="more-opts" id="moreOpts"${moreOpen ? " open" : ""}>
    <summary>⚙️ Thêm tuỳ chọn${n ? ` <span class="more-n">${n} đang bật</span>` : ""}</summary>
    <div class="row" role="group" aria-label="Tuỳ chọn">
      ${special}
      <button class="chip" data-key="rain" aria-pressed="${f.rain}">${TEXTS[state.mode].rainChip}</button>
      <button class="chip" data-key="noRepeat" aria-pressed="${state.noRepeat}">Hạn chế lặp lại</button>
    </div>
  </details>`;

  // Dòng tóm tắt: luôn thấy bộ lọc nào đang áp dụng (trên điện thoại các hàng chip cuộn ngang nên có thể khuất)
  const labels = activeLabels(f);
  html += `<div class="filter-sum">
    <span class="fs-text"><b>Đang lọc:</b> ${labels.length ? labels.map(esc).join(" · ") : "không lọc gì, quay thoải mái"}</span>
    ${changed(f) ? `<button class="chip fs-reset" data-reset type="button" title="Đưa bộ lọc của tab này về như lúc mở trang">↺ Đặt lại</button>` : ""}
  </div>`;

  $("filters").innerHTML = html;
  revealPressed();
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
      prevLoc = { coords: savedLocation(), label: locationLabel() };
      sightsNote = "";
      rememberNear(prevLoc.coords); // gợi ý địa chỉ mới sẽ ưu tiên quanh chỗ cũ
      locMsg = null;
      setLocation(null);
      $("locInput")?.focus();
      return;
    }
    if (btn.dataset.loc === "keep") {
      const old = prevLoc;
      prevLoc = null;
      locMsg = null;
      if (old?.coords) setLocation(old.coords, old.label);
      return;
    }
    btn.disabled = true;
    btn.textContent = "⏳ Đang lấy vị trí…";
    locMsg = { text: "Đang hỏi vị trí. Nếu trình duyệt hiện hộp xin quyền, bấm Cho phép. Có thể mất tới 20 giây.", kind: "busy" };
    $("locErr")?.remove();
    btn.closest(".loc-box")?.querySelector("form")?.insertAdjacentHTML("afterend",
      `<p class="loc-status" id="locErr" role="status">⏳ ${esc(locMsg.text)}</p>`);
    requestLocation().then((coords) => {
      if (coords) { locMsg = null; prevLoc = null; toast("Đã có vị trí, bấm quay thôi!"); return; } // khung vị trí tự vẽ lại
      // Lỗi hiện ngay trong khung (không tự ẩn như toast) để người dùng kịp đọc
      showLocMsg(`${locationError()} Hoặc gõ địa chỉ vào ô trên.`);
      $("locInput")?.focus();
    });
  });

  // Khung vị trí: gõ địa chỉ rồi bấm Tìm / Enter
  $("filters").addEventListener("submit", async (e) => {
    const form = e.target.closest("form[data-loc-form]");
    if (!form) return;
    e.preventDefault();
    const text = $("locInput").value.trim();
    if (text.length < 3) { showLocMsg("Gõ địa chỉ cụ thể hơn chút nhé, vd “123 Lê Lợi, Q1” hoặc tên phường / thành phố."); $("locInput")?.focus(); return; }
    const submit = form.querySelector("button[type=submit]");
    submit.disabled = true;
    submit.textContent = "⏳ Đang tìm…";
    form.setAttribute("aria-busy", "true");
    $("locErr")?.remove();
    try {
      await need("osm"); // osm.js nạp lúc cần (core/data.js)
      const hit = await data.osm.geocodeAddress(text);
      if (!hit) {
        showLocMsg(`Không tìm thấy “${text}”. Thử ghi rõ hơn: số nhà, tên đường, phường/quận, thành phố.`);
        $("locInput").value = text;
        $("locInput").focus();
        return;
      }
      locMsg = null;
      prevLoc = null;
      setLocation({ lat: hit.lat, lng: hit.lng }, hit.label);
      toast("Đã có vị trí, bấm quay thôi!");
    } catch {
      showLocMsg("Không kết nối được dịch vụ bản đồ (mạng yếu hoặc máy chủ đang bận). Kiểm tra mạng rồi bấm Tìm lại, hoặc chọn 🎲 Khác để quay không cần vị trí.");
      $("locInput").value = text;
    } finally {
      // khung có thể đã vẽ lại (nút mới); nút cũ còn thì trả lại như cũ
      submit.disabled = false;
      submit.textContent = "Tìm";
      form.removeAttribute("aria-busy");
    }
  });

  // Nhớ mục "Thêm tuỳ chọn" đang mở hay đóng để vẽ lại bộ lọc không bị bật/tắt theo
  $("filters").addEventListener("toggle", (e) => {
    if (e.target.id === "moreOpts") moreOpen = e.target.open;
  }, true);

  // ↺ Đặt lại: bộ lọc tab hiện tại về như lúc mở trang (vị trí đã chọn giữ nguyên)
  $("filters").addEventListener("click", (e) => {
    if (!e.target.closest("button[data-reset]")) return;
    const f = currentFilters();
    const nearChanged = f.near !== DEFAULTS[state.mode].near;
    Object.assign(f, structuredClone(DEFAULTS[state.mode]));
    if (!state.noRepeat) { state.noRepeat = true; persist("noRepeat"); }
    renderFilters();
    onFilterChange(nearChanged ? "near" : "reset");
    toast("Đã đặt lại bộ lọc");
    $("filters").querySelector(".filter-sum")?.setAttribute("tabindex", "-1");
    $("filters").querySelector(".filter-sum")?.focus({ preventScroll: true });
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
    if (key === "near") locMsg = null; // lời nhắn của khung vị trí cũ không còn đúng

    renderFilters();
    onFilterChange(key);
  });
}
