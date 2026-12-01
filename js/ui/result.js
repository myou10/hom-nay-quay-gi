// Cột kết quả: hiện món/chỗ/hoạt động trúng, gợi ý, chỗ gần đó và các nút Thích, Loại, Sao chép.

import { $, esc } from "../utils/dom.js";
import { state, persist, currentFilters } from "../core/state.js";
import { CITY, whereLabel, ACT_CAT, WHO, FOOD_NEAR } from "../data/labels.js";
import { PLACES } from "../data/places.js";
import { VENUES } from "../data/venues.js";
import { TEXTS } from "../data/texts.js";
import { mapsUrl, nearbyUrl, nearPlaceUrl, placeUrl, famousUrl } from "../utils/maps.js";
import { FAMOUS } from "../data/famous.js";
import { findFoodNear } from "../utils/osm.js";
import { requestLocation, savedLocation, locationError } from "../utils/location.js";
import { distanceKm, formatKm } from "../utils/geo.js";
import { toast } from "./toast.js";

/** Bán kính tối đa khi liệt kê "Làm ở đâu" theo vị trí người dùng */
const MAX_KM = 10;

/** Tra chỗ theo tên (dùng cho danh sách "Làm ở đâu" của tab Làm gì). venues.js có địa chỉ nên ưu tiên. */
const PLACE_BY_NAME = new Map([...PLACES, ...VENUES].map((p) => [p.name, p]));

/** Mục trong spots là "tên" hoặc ["tên", "ghi chú"] -> địa điểm kèm ghi chú riêng của hoạt động. */
function resolveSpot(spot) {
  const [name, note] = Array.isArray(spot) ? spot : [spot, ""];
  const place = PLACE_BY_NAME.get(name);
  return place ? { ...place, note } : null;
}

/**
 * Ảnh của mục vừa ra (cả 3 tab, Wikimedia Commons) + dòng ghi nguồn.
 * Giấy phép CC bắt buộc ghi tác giả, giấy phép và link tới trang ảnh, nên không bỏ figcaption.
 */
function photoHtml(item) {
  if (!item.img) return "";
  const { src, page, credit } = item.img;
  // Ảnh món ăn / hoạt động chỉ để minh hoạ, không phải ảnh của một quán / chỗ cụ thể
  const note = item.img.note || (state.mode !== "di" ? "Ảnh minh hoạ" : "");
  const caption = [note, `Ảnh: <a href="${esc(page)}" target="_blank" rel="noopener">${esc(credit || "Wikimedia Commons")}</a>, Wikimedia Commons`]
    .filter(Boolean).join(" · ");
  return `<figure class="place-photo">
    <img src="${esc(src)}" alt="${esc(item.name)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.closest('figure').remove()">
    <figcaption>${caption}</figcaption></figure>`;
}

/** Tab Đi đâu: nhãn giá vé (🎟️), chỉ khi địa điểm có trường ticket. Món ăn và hoạt động không ghi giá. */
function ticketTag(item) {
  return item.ticket ? `<span class="tag ticket">🎟️ ${esc(item.ticket)}</span>` : "";
}

function tagsHtml(item) {
  const tags = [];
  if (state.mode === "an") {
    if (item.area) tags.push(`<span class="tag">Gợi ý khu ${esc(item.area)}</span>`);
    if (item.rainy) tags.push(`<span class="tag r">Hợp trời mưa</span>`);
  } else if (state.mode === "di") {
    tags.push(ticketTag(item));
    const where = whereLabel(item);
    if (where) tags.push(`<span class="tag">${esc(where)}</span>`);
    tags.push(item.indoor ? `<span class="tag r">Trong nhà</span>` : `<span class="tag">Ngoài trời</span>`);
    const me = savedLocation();
    if (me && item.geo) tags.push(`<span class="tag r">📍 Cách bạn ${formatKm(distanceKm(me, item.geo))}</span>`);
  } else {
    if (item.cat) tags.push(`<span class="tag">${ACT_CAT[item.cat]}</span>`);
    if (item.who?.length) tags.push(`<span class="tag">${item.who.map((w) => WHO[w]).join(" · ")}</span>`);
    tags.push(item.indoor ? `<span class="tag r">Làm được khi mưa</span>` : `<span class="tag">Ngoài trời</span>`);
  }
  const priceNote = state.mode === "di" && /\d/.test(item.ticket || "")
    ? `<p class="loc-note ticket-note">Giá vé tham khảo (2024–2025), có thể đã đổi.</p>` : "";
  return `<div class="tags">${tags.join("")}</div>${priceNote}`;
}

/** "Làm gì ở đây" / "Gợi ý cách làm" (chỉ hiện khi có trường todo). */
function todoHtml(item) {
  if (!item.todo?.length) return "";
  return `<p class="todo-lbl">${TEXTS[state.mode].todoLabel}</p>
    <ul class="todo">${item.todo.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
}

const upperFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const chipLink = (label, url) => `<a class="chip-link" href="${url}" target="_blank" rel="noopener">${esc(label)}</a>`;

/**
 * Sắp các địa điểm theo vị trí người dùng:
 * chỗ có toạ độ trong MAX_KM xếp gần trước; chỗ không có toạ độ (rạp phim, TTTM...) để cuối.
 * Nếu không chỗ nào trong MAX_KM thì giữ lại chỗ gần nhất để người dùng vẫn có gợi ý.
 */
function sortByDistance(places, me) {
  const withKm = places.filter((p) => p.geo).map((p) => ({ p, km: distanceKm(me, p.geo) })).sort((a, b) => a.km - b.km);
  const near = withKm.filter((x) => x.km <= MAX_KM);
  const rest = places.filter((p) => !p.geo).map((p) => ({ p, km: null }));
  return { rows: [...(near.length ? near : withKm.slice(0, 1)), ...rest], noneNear: !near.length && withKm.length > 0 };
}

function spotRow({ p, km }) {
  const meta = [whereLabel(p) || "Nhiều nơi", km != null ? formatKm(km) : ""].filter(Boolean).join(" · ");
  // Chỗ có địa chỉ hoặc toạ độ: mở đúng chỗ đó. Chỗ chung chung (rạp phim, quán board game...): tìm quanh người dùng.
  const url = p.addr ? mapsUrl({ name: `${p.name}, ${p.addr}` }, "di")
    : p.geo ? mapsUrl(p, "di") : nearbyUrl(p.name, savedLocation());
  // Dòng phụ: ghi chú riêng của hoạt động (vd "Timezone, tầng 4") + địa chỉ; không có địa chỉ thì dùng mô tả
  const detail = [p.note, p.addr || p.desc].filter(Boolean).join(" · ");
  return `<li><a class="spot" href="${url}" target="_blank" rel="noopener">
    <span class="spot-main"><span class="spot-name">${esc(p.name)}</span>${detail ? `<span class="spot-detail">${esc(detail)}</span>` : ""}</span>
    <span class="spot-meta">${esc(meta)} ↗</span></a></li>`;
}

/**
 * Tab Làm gì: "📍 Làm ở đâu" = danh sách địa điểm cụ thể (spots) + nút tìm thêm trên Google Maps (nearby).
 */
function whereHtml(item) {
  if (state.mode !== "lam") return "";
  const places = (item.spots || []).map(resolveSpot).filter(Boolean);
  if (!places.length && !item.nearby?.length) return "";

  const me = savedLocation();
  let list = "";
  let note;
  if (places.length) {
    const { rows, noneNear } = me ? sortByDistance(places, me) : { rows: places.map((p) => ({ p, km: null })), noneNear: false };
    list = `<ul class="spots">${rows.map(spotRow).join("")}</ul>`;
    if (noneNear) note = `Không có chỗ nào trong ${MAX_KM} km, đây là chỗ gần bạn nhất.`;
  }
  const hasGeo = places.some((p) => p.geo);
  if (!note) {
    if (me && hasGeo) note = `Xếp theo khoảng cách từ bạn, trong ${MAX_KM} km.`;
    else if (me) note = "Các chỗ này có ở nhiều nơi, bấm để tìm chỗ gần bạn trên Google Maps.";
    else note = `<button class="link-btn" data-action="locate">Dùng vị trí của tôi</button> để ${hasGeo ? "xếp theo khoảng cách" : "tìm đúng quanh chỗ bạn đứng"}. Web không lưu vị trí.`;
  }
  if (places.some((p) => p.addr)) note += " Địa chỉ, tầng lấy từ các trang tổng hợp, nên kiểm tra lại trước khi đi.";
  const more = item.nearby?.length
    ? `<p class="loc-note">${places.length ? "Tìm thêm trên Google Maps:" : "Tìm trên Google Maps:"}</p>
       <div class="chips-row">${item.nearby.map((q) => chipLink(upperFirst(q), nearbyUrl(q, me))).join("")}</div>`
    : "";

  return `<div class="nearby">
    <p class="todo-lbl">📍 Làm ở đâu</p>
    ${list}
    <p class="loc-note">${note}</p>
    ${more}
  </div>`;
}

/** Tab Ăn gì: tâm để tìm quán — vị trí người dùng ("Gần tôi", ở đâu cũng được) hoặc trung tâm thành phố đã chọn. */
function foodCenter() {
  const city = currentFilters().city;
  if (!city || city === "all") {
    const me = savedLocation();
    return me ? { center: me, where: "quanh bạn" } : null;
  }
  const c = CITY[city];
  return c ? { center: { lat: c.center[0], lng: c.center[1] }, where: `ở trung tâm ${c.name}`, title: `Quán khác ở trung tâm ${c.name}` } : null;
}

/**
 * Tab Ăn gì, đã chọn một thành phố: "⭐ Quán nổi tiếng" (Michelin Bib Gourmand / báo chí nhắc nhiều, xem famous.js).
 * Món chưa có trong danh sách thì nói rõ, và gợi ý bấm Google Maps (tìm "<món> ngon nổi tiếng <thành phố>").
 */
function famousHtml(item) {
  const city = currentFilters().city;
  if (state.mode !== "an" || !city || city === "all") return "";
  const cityName = CITY[city].name;
  const list = FAMOUS[city]?.[item.name];
  if (!list?.length) {
    return `<div class="nearby"><p class="todo-lbl">⭐ Quán nổi tiếng</p>
      <p class="loc-note">Chưa có danh sách quán nổi tiếng cho món này ở ${esc(cityName)}. Bấm <b>Mở Google Maps</b> để xem các quán được đánh giá cao.</p></div>`;
  }
  const rows = list.map((q) => `<li><a class="spot" href="${famousUrl(q.name, cityName)}" target="_blank" rel="noopener">
    <span class="spot-main"><span class="spot-name">${esc(q.name)}</span><span class="spot-detail">${esc(q.note)}</span></span>
    <span class="spot-meta">Xem bản đồ ↗</span></a></li>`).join("");
  return `<div class="nearby"><p class="todo-lbl">⭐ Quán nổi tiếng ở ${esc(cityName)}</p>
    <ul class="spots">${rows}</ul>
    <p class="loc-note">Theo MICHELIN Guide (Bib Gourmand) hoặc được nhiều báo, trang du lịch nhắc tới. Nên xem giờ mở cửa trên Google Maps trước khi đi.</p></div>`;
}

/** Tab Ăn gì: khung "Quán gần bạn" — vẽ khung chờ, danh sách quán tải sau (loadFoodSpots). */
function foodWhereHtml() {
  if (state.mode !== "an") return "";
  const found = foodCenter();
  if (!found) {
    return `<div class="nearby"><p class="todo-lbl">📍 Quán gần bạn</p>
      <p class="loc-note">Cho biết vị trí ở khung “Vị trí” phía trên để xem quán gần bạn.</p></div>`;
  }
  return `<div class="nearby"><p class="todo-lbl">📍 ${esc(found.title || `Quán ${found.where}`)}</p>
    <div id="foodSpots"><p class="loc-note loading">Đang tìm quán trên bản đồ…</p></div></div>`;
}

/** Một quán trong danh sách: tên, địa chỉ / giờ mở cửa, khoảng cách; bấm mở đúng chỗ trên Google Maps. */
function foodSpotRow(p) {
  const detail = [p.addr, p.hours && `Giờ mở: ${p.hours}`].filter(Boolean).join(" · ");
  return `<li><a class="spot" href="${placeUrl(p.name, p.geo)}" target="_blank" rel="noopener">
    <span class="spot-main"><span class="spot-name">${esc(p.name)}</span>${detail ? `<span class="spot-detail">${esc(detail)}</span>` : ""}</span>
    <span class="spot-meta">${formatKm(p.km)} ↗</span></a></li>`;
}

/** Tải danh sách quán bán món `item` từ OpenStreetMap rồi điền vào khung #foodSpots. */
async function loadFoodSpots(item) {
  const found = foodCenter();
  if (!found || !$("foodSpots")) return;
  let html;
  try {
    const { places, radiusKm } = await findFoodNear(item.name, found.center);
    if (state.current !== item || !$("foodSpots")) return; // người dùng đã quay ra món khác
    if (places.length) {
      const far = places[0].km > 2.5
        ? `<p class="loc-note">Bản đồ chưa có quán nào ngay ${esc(found.where)}, đây là các quán gần nhất tìm được.</p>` : "";
      html = `${far}<ul class="spots">${places.map(foodSpotRow).join("")}</ul>
        <p class="loc-note">${places.length} quán gần nhất trong ${radiusKm} km, theo đường chim bay. Dữ liệu từ OpenStreetMap nên có thể thiếu quán; bấm <b>Mở Google Maps</b> để xem thêm.</p>`;
    } else {
      html = `<p class="loc-note">Bản đồ mở OpenStreetMap chưa có quán “${esc(item.name)}” nào trong ${radiusKm} km. Bấm <b>Mở Google Maps</b> để tìm thêm.</p>`;
    }
  } catch {
    if (state.current !== item || !$("foodSpots")) return;
    html = `<p class="loc-note">Không tải được danh sách quán (mạng hoặc máy chủ bản đồ đang bận). <button class="link-btn" data-action="retryFood">Thử lại</button></p>`;
  }
  $("foodSpots").innerHTML = html;
}

/** Tab Đi đâu: các nút tìm quán ăn theo loại quanh địa điểm vừa quay ra. */
function foodNearHtml(item) {
  if (state.mode !== "di") return "";
  return `<div class="nearby">
    <p class="todo-lbl">🍽️ Ăn gì gần đây</p>
    <div class="chips-row">${FOOD_NEAR.map(([label, q]) => chipLink(label, nearPlaceUrl(q, item))).join("")}</div>
    <p class="loc-note">Mở Google Maps tìm quán quanh ${esc(item.name)}, quán gần nhất hiện trước.</p>
  </div>`;
}

/** Hiện một kết quả. */
export function showResult(item) {
  state.current = item;
  const isFav = state.fav.includes(item.name);
  // Tab Làm gì đã có danh sách "Làm ở đâu" nên không cần nút "Mở Google Maps"
  const mapsBtn = state.mode !== "lam"
    ? `<a class="btn p" href="${mapsUrl(item, state.mode, { city: currentFilters().city, coords: savedLocation() })}" target="_blank" rel="noopener">Mở Google Maps</a>` : "";
  $("rlbl").textContent = TEXTS[state.mode].resultLabel;
  $("result").innerHTML = `
    ${photoHtml(item)}
    <p class="res">${esc(item.name)}</p>
    <p class="desc">${esc(item.desc)}</p>
    ${tagsHtml(item)}
    ${todoHtml(item)}
    ${whereHtml(item)}
    ${famousHtml(item)}
    ${foodWhereHtml()}
    ${foodNearHtml(item)}
    <div class="acts">
      ${mapsBtn}
      <button class="btn" data-action="fav">${isFav ? "💛 Bỏ thích" : "🤍 Thích"}</button>
      <button class="btn" data-action="ban">Không ra nữa</button>
      <button class="btn" data-action="copy">Sao chép</button>
    </div>`;
  if (state.mode === "an") loadFoodSpots(item);
}

/** Cột kết quả lúc chưa quay. */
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

/** Xin vị trí (trình duyệt sẽ hỏi người dùng), xong thì vẽ lại với khoảng cách. */
function locate(item) {
  toast("Đang lấy vị trí…");
  requestLocation().then((coords) => {
    if (state.current !== item) return; // người dùng đã quay ra kết quả khác
    if (coords) {
      showResult(item);
      toast("Đã có vị trí, đang xếp theo khoảng cách");
    } else {
      toast(locationError() || "Không lấy được vị trí, vẫn tìm theo “gần đây” nhé");
    }
  });
}

/**
 * Gắn sự kiện cho các nút trong cột kết quả.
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
    if (action === "retryFood") showResult(item);
  });
}
