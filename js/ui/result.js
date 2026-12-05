// Cột kết quả: hiện món/chỗ/hoạt động trúng, gợi ý, chỗ gần đó và các nút Thích, Loại, Sao chép.

import { $, esc } from "../utils/dom.js?v=202612060045";
import { state, persist, currentFilters } from "../core/state.js?v=202612060045";
import { CITY, nearestCity, specialLabel, whereLabel, ACT_CAT, WHO } from "../data/labels.js?v=202612060045";
import { TEXTS } from "../data/texts.js?v=202612060045";
import { mapsUrl, nearbyUrl, placeUrl, famousUrl, topRatedUrl } from "../utils/maps.js?v=202612060045";
import { data, need, has, RESULT_DATA } from "../core/data.js?v=202612060045";
import { requestLocation, savedLocation, locationError } from "../utils/location.js?v=202612060045";
import { distanceKm, formatKm } from "../utils/geo.js?v=202612060045";
import { toast } from "./toast.js?v=202612060045";
import { saveTicketImage } from "./ticketImage.js?v=202612060045";

// famous.js, places.js, venues.js, osm.js nạp theo nhu cầu (core/data.js). showResult chờ nạp xong
// các phần cần cho tab đang mở (RESULT_DATA) rồi mới vẽ, nên các hàm vẽ bên dưới dùng `data.*` thoải mái.
const famous = () => data.famous;

/** Món này ở vùng `area` (mã trong FAMOUS_AREAS) có quán nổi tiếng / chuỗi nào không */
function hasFamous(item, area) {
  const { FAMOUS, CHAINS } = famous();
  return Boolean((area && FAMOUS[area]?.[item.name]?.length) || CHAINS[item.name]?.length);
}

/** Bán kính tối đa khi liệt kê "Làm ở đâu" theo vị trí người dùng */
const MAX_KM = 10;

/** Tra chỗ theo tên (dùng cho danh sách "Làm ở đâu" của tab Làm gì). venues.js có địa chỉ nên ưu tiên. */
let placeByName = null;

/** Mục trong spots là "tên" hoặc ["tên", "ghi chú"] -> địa điểm kèm ghi chú riêng của hoạt động. */
function resolveSpot(spot) {
  const [name, note] = Array.isArray(spot) ? spot : [spot, ""];
  placeByName ||= new Map([...data.places, ...data.venues].map((p) => [p.name, p]));
  const place = placeByName.get(name);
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
  // Ảnh đặt trong khung máy ảnh số (chỉ là trang trí, vẽ bằng CSS); màu thân máy theo tab
  return `<figure class="place-photo cam cam-${state.mode}">
    <div class="cam-body">
      <div class="cam-top" aria-hidden="true"><span class="cam-flash"></span><span class="cam-brand">Myou - Cam</span><span class="cam-led"></span></div>
      <div class="cam-main">
        <div class="cam-screen">
          <img src="${esc(src)}" alt="${esc(item.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.closest('figure').remove()">
          <span class="cam-rec" aria-hidden="true">● REC</span>
          <span class="cam-bat" aria-hidden="true"></span>
          <span class="cam-date" aria-hidden="true">${camDate()}</span>
        </div>
        <div class="cam-ctrl" aria-hidden="true"><span class="cam-dial"></span><span class="cam-ok">OK</span><span class="cam-key"></span><span class="cam-key g"></span></div>
      </div>
      <div class="cam-beads" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
      ${STICKERS}
    </div>
    <figcaption>${caption}</figcaption></figure>`;
}

/** Ngày hôm nay kiểu dấu ngày trên ảnh máy ảnh số, vd "02 12 2026" */
function camDate() {
  const d = new Date();
  const two = (n) => String(n).padStart(2, "0");
  return `${two(d.getDate())} ${two(d.getMonth() + 1)} ${d.getFullYear()}`;
}

/** Sticker trái tim + ngôi sao dán ở 2 góc khung máy ảnh */
const STICKERS = `<svg class="cam-sticker heart" viewBox="0 0 32 30" aria-hidden="true"><path d="M16 28C6 20 2 15 2 9.5 2 5 5.5 2 9.5 2c2.8 0 5 1.6 6.5 4 1.5-2.4 3.7-4 6.5-4C26.5 2 30 5 30 9.5 30 15 26 20 16 28z"/></svg>
    <svg class="cam-sticker star" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2l4.2 8.6 9.4 1.4-6.8 6.6 1.6 9.4L16 23.6 7.6 28l1.6-9.4L2.4 12l9.4-1.4z"/></svg>`;

/** Tab Đi đâu: nhãn giá vé (🎟️), chỉ khi địa điểm có trường ticket. Món ăn và hoạt động không ghi giá. */
function ticketTag(item) {
  return item.ticket ? `<span class="tag ticket">🎟️ ${esc(item.ticket)}</span>` : "";
}

function tagsHtml(item) {
  // Mục người dùng tự thêm: không có dữ liệu bữa / trời mưa / trong nhà… nên không hiện nhãn nào
  if (item.custom) return "";
  const tags = [];
  if (state.mode === "an") {
    if (item.special) tags.push(`<span class="tag special">⭐ Đặc sản ${esc(specialLabel(item.special))}</span>`);
    if (item.area) tags.push(`<span class="tag">Gợi ý khu ${esc(item.area)}</span>`);
    if (item.rainy) tags.push(`<span class="tag r">Hợp trời mưa</span>`);
  } else if (state.mode === "di") {
    tags.push(ticketTag(item));
    const where = whereLabel(item);
    if (where) tags.push(`<span class="tag">${esc(where)}</span>`);
    if (item.who?.length) tags.push(`<span class="tag">${item.who.map((w) => WHO[w]).join(" · ")}</span>`);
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
  // Chỗ gợi ý sẵn (venues.js / places.js) đều ở TP.HCM. Có vị trí người dùng thì chỉ giữ chỗ trong MAX_KM;
  // không có chỗ nào gần (vd người dùng ở Hà Nội) thì tìm chỗ thật quanh người dùng trên bản đồ (loadActSpots).
  const near = me ? sortByDistance(places, me) : null;
  const curatedNear = near && !near.noneNear ? near.rows.filter((r) => r.km != null) : [];
  if (me && curatedNear.length) {
    list = `<ul class="spots">${curatedNear.map(spotRow).join("")}</ul>`;
    note = `Xếp theo khoảng cách từ bạn, trong ${MAX_KM} km.`;
    if (curatedNear.some((r) => r.p.addr)) note += " Địa chỉ, tầng lấy từ các trang tổng hợp, nên kiểm tra lại trước khi đi.";
  } else if (me && item.nearby?.length) {
    list = `<div id="actSpots"><p class="loc-note loading">Đang tìm chỗ quanh bạn trên bản đồ…</p></div>`;
    note = "";
  } else if (places.length) {
    list = `<ul class="spots">${places.map((p) => spotRow({ p, km: null })).join("")}</ul>`;
    note = `Các chỗ trên ở TP.HCM. <button class="link-btn" data-action="locate">Dùng vị trí của tôi</button> để tìm chỗ quanh bạn, ở đâu cũng được. Web không lưu vị trí.`;
  } else {
    note = `<button class="link-btn" data-action="locate">Dùng vị trí của tôi</button> để tìm đúng quanh chỗ bạn đứng. Web không lưu vị trí.`;
  }
  const more = item.nearby?.length
    ? `<p class="loc-note">${places.length ? "Tìm thêm trên Google Maps:" : "Tìm trên Google Maps:"}</p>
       <div class="chips-row">${item.nearby.map((q) => chipLink(upperFirst(q), nearbyUrl(q, me))).join("")}</div>`
    : "";

  return `<div class="nearby">
    <p class="todo-lbl">📍 Làm ở đâu</p>
    ${list}
    ${note ? `<p class="loc-note">${note}</p>` : ""}
    ${more}
  </div>`;
}

/** Tab Làm gì, có vị trí mà không có chỗ gợi ý sẵn gần đó: tìm chỗ thật quanh người dùng rồi điền vào #actSpots. */
async function loadActSpots(item) {
  const me = savedLocation();
  if (!me || !$("actSpots") || !item.nearby?.length) return;
  let html;
  try {
    await need("osm");
    const { places, radiusKm } = await data.osm.findPlacesNear(item.nearby, me);
    if (state.current !== item || !$("actSpots")) return;
    html = places.length
      ? `<ul class="spots">${places.map(foodSpotRow).join("")}</ul>
         <p class="loc-note">${places.length} chỗ gần bạn nhất trong ${radiusKm} km, lấy từ bản đồ OpenStreetMap nên có thể thiếu; bấm các nút bên dưới để tìm thêm trên Google Maps.</p>`
      : `<p class="loc-note">Bản đồ chưa có chỗ nào phù hợp trong ${radiusKm} km quanh bạn. Bấm các nút bên dưới để tìm trên Google Maps.</p>`;
  } catch {
    if (state.current !== item || !$("actSpots")) return;
    html = `<p class="loc-note">Không tải được danh sách (mạng hoặc máy chủ bản đồ bận). <button class="link-btn" data-action="retryFood">Thử lại</button></p>`;
  }
  $("actSpots").innerHTML = html;
}

/**
 * Chế độ "🎲 Khác": chọn ngẫu nhiên một vùng để gợi ý quán nổi tiếng (không theo vị trí người dùng).
 * Ưu tiên vùng có quán nổi tiếng của đúng món này (famous.js), khác vùng người dùng đang ở nếu được;
 * món chưa có quán nổi tiếng ở đâu thì chọn ngẫu nhiên một thành phố lớn (CITY).
 */
function randomCenter(me, item) {
  const { FAMOUS, FAMOUS_AREAS, famousArea } = famous();
  const here = me ? famousArea(me) : null;
  const pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const withFamous = Object.keys(FAMOUS_AREAS).filter((a) => FAMOUS[a]?.[item.name]?.length);
  const pool = withFamous.filter((a) => a !== here).length ? withFamous.filter((a) => a !== here) : withFamous;
  if (pool.length) {
    const c = FAMOUS_AREAS[pickOne(pool)].center;
    return { lat: c[0], lng: c[1] };
  }
  const cities = Object.entries(CITY).filter(([code]) => code !== here);
  const [, c] = pickOne(cities);
  return { lat: c.center[0], lng: c.center[1] };
}

/**
 * Tab Ăn gì: tâm để tìm quán. "Gần tôi" = vị trí người dùng; "Khác" = vùng ngẫu nhiên (state.farCenter,
 * chọn lại mỗi lần ra kết quả mới). Kèm vùng có quán nổi tiếng (area) nếu có. far = đang ở chế độ "Khác".
 */
function foodCenter() {
  const { FAMOUS_AREAS, famousArea } = famous();
  const me = savedLocation();
  if (currentFilters().near === "far" && state.farCenter) {
    const c = state.farCenter;
    const area = famousArea(c);
    const city = nearestCity(c);
    const name = area ? FAMOUS_AREAS[area].name : city ? CITY[city].name : "";
    return { center: c, city, area, name, far: true, where: name ? `ở ${name}` : "ở một nơi khác" };
  }
  if (!me) return null;
  return { center: me, city: nearestCity(me), area: famousArea(me), where: "quanh bạn" };
}

/**
 * Tab Ăn gì: "⭐ Quán nổi tiếng" của thành phố gần chỗ tìm quán (Michelin Bib Gourmand / báo chí, xem famous.js)
 * cộng chuỗi toàn quốc. Không có gì thì foodWhereHtml hiện "⭐ Gợi ý quán" từ bản đồ thay thế.
 */
function famousHtml(item) {
  if (state.mode !== "an") return "";
  const found = foodCenter();
  if (!found) return "";
  // Ngoài các vùng có dữ liệu (FAMOUS_AREAS) thì vẫn hiện chuỗi nhiều chi nhánh (nếu món có)
  const { FAMOUS, CHAINS, FAMOUS_AREAS } = famous();
  const area = found.area;
  const cityName = area ? FAMOUS_AREAS[area].name : "";
  // Quán riêng của vùng đó trước, rồi chuỗi có ở nhiều tỉnh thành
  const list = [...(FAMOUS[area]?.[item.name] || []), ...(CHAINS[item.name] || [])];
  // Chế độ "🎲 Khác": chỉ gợi ý quán nổi tiếng, không có danh sách quán quanh. Kèm nút xem quán
  // được đánh giá cao trên Google Maps ở vùng đó (luôn có, kể cả khi chưa có quán được bình chọn).
  const top = found.far
    ? `<a class="btn gmaps-top" href="${topRatedUrl(item.name, found.center)}" target="_blank" rel="noopener">⭐ Xem quán ${esc(item.name)} được đánh giá cao ${esc(found.where)} trên Google Maps ↗</a>` : "";
  if (found.far && !list.length) {
    return `<div class="nearby"><p class="todo-lbl">⭐ Quán nổi tiếng ${esc(found.where)}</p>
      <p class="loc-note">Món này chưa có quán được Michelin hay báo chí bình chọn ${esc(found.where)}. Xem số sao và đánh giá thật trên Google Maps.</p>
      ${top}</div>`;
  }
  // Không có quán nào được bình chọn: foodWhereHtml sẽ hiện "⭐ Gợi ý quán" từ bản đồ thay thế
  if (!list.length) return "";
  const rows = list.map((q) => `<li><a class="spot" href="${area ? famousUrl(q.name, cityName) : nearbyUrl(q.name, found.center)}" target="_blank" rel="noopener">
    <span class="spot-main"><span class="spot-name">${esc(q.name)}</span><span class="spot-detail">${esc(q.note)}</span></span>
    <span class="spot-meta">Xem bản đồ ↗</span></a></li>`).join("");
  return `<div class="nearby"><p class="todo-lbl">${area ? `⭐ Quán nổi tiếng ở ${esc(cityName)}` : "⭐ Chuỗi quán có nhiều chi nhánh"}</p>
    <ul class="spots">${rows}</ul>
    <p class="loc-note">Theo MICHELIN Guide (Bib Gourmand), báo chí / trang ẩm thực, hoặc là chuỗi nhiều chi nhánh. Nên xem giờ mở cửa trên Google Maps trước khi đi.</p>
    ${top}</div>`;
}

/** Tab Ăn gì: khung "Quán gần bạn" — vẽ khung chờ, danh sách quán tải sau (loadFoodSpots). */
function foodWhereHtml(item) {
  if (state.mode !== "an") return "";
  const found = foodCenter();
  // Chế độ "🎲 Khác": chỉ gợi ý quán nổi tiếng (famousHtml), không liệt kê quán quanh
  if (found?.far) return "";
  if (!found) {
    return `<div class="nearby"><p class="todo-lbl">📍 Quán gần bạn</p>
      <p class="loc-note">Cho biết vị trí ở khung “Vị trí” phía trên để xem quán gần bạn.</p></div>`;
  }
  // Nút mở Google Maps tìm quán được đánh giá cao quanh chỗ đang tìm (số sao, lượt đánh giá thật của Google)
  const top = `<a class="btn gmaps-top" href="${topRatedUrl(item.name, found.center)}" target="_blank" rel="noopener">⭐ Xem quán ${esc(item.name)} được đánh giá cao trên Google Maps ↗</a>`;
  // Món này chưa có quán nổi tiếng / chuỗi ở đó: danh sách bản đồ đóng vai "⭐ Gợi ý quán"
  // để mục quán không bao giờ trống (nói rõ đây không phải quán được bình chọn).
  if (!hasFamous(item, found.area)) {
    return `<div class="nearby"><p class="todo-lbl">⭐ Gợi ý quán ${esc(found.where)}</p>
      <p class="loc-note">Món này chưa có quán được Michelin hay báo chí bình chọn ở đây. Xem số sao và đánh giá thật trên Google Maps, hoặc các quán gần nhất lấy từ bản đồ bên dưới.</p>
      ${top}
      <div id="foodSpots"><p class="loc-note loading">Đang tìm quán trên bản đồ…</p></div></div>`;
  }
  return `<div class="nearby"><p class="todo-lbl">📍 Quán ${esc(found.where)}</p>
    ${top}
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
    await need("osm");
    const { places, radiusKm } = await data.osm.findFoodNear(item.name, found.center);
    if (state.current !== item || !$("foodSpots")) return; // người dùng đã quay ra món khác
    if (places.length) {
      const far = places[0].km > 2.5
        ? `<p class="loc-note">Bản đồ chưa có quán nào ngay ${esc(found.where)}, đây là các quán gần nhất tìm được.</p>` : "";
      html = `${far}<ul class="spots">${places.map(foodSpotRow).join("")}</ul>
        <p class="loc-note">${places.length} quán gần nhất trong ${radiusKm} km. Dữ liệu từ OpenStreetMap nên có thể thiếu quán; bấm <b>Mở Google Maps</b> để xem thêm.</p>`;
    } else {
      html = `<p class="loc-note">Bản đồ mở OpenStreetMap chưa có quán “${esc(item.name)}” nào trong ${radiusKm} km. Bấm <b>Mở Google Maps</b> để tìm thêm.</p>`;
    }
  } catch {
    if (state.current !== item || !$("foodSpots")) return;
    html = `<p class="loc-note">Không tải được danh sách quán (mạng hoặc máy chủ bản đồ đang bận). <button class="link-btn" data-action="retryFood">Thử lại</button></p>`;
  }
  $("foodSpots").innerHTML = html;
}

/** Đang nạp dữ liệu cho vé (lần đầu ra kết quả khi mạng chậm): hiện tên trước, vẽ đủ khi nạp xong. */
function showLoading(item) {
  const mode = state.mode;
  state.current = item;
  state.farCenter = null;
  $("rlbl").textContent = TEXTS[mode].resultLabel;
  $("result").innerHTML = `<p class="res">${esc(item.name)}</p>
    <p class="loc-note loading">Đang tải thông tin…</p>`;
  need(...RESULT_DATA[mode]).then(
    () => { if (state.current === item && state.mode === mode) showResult(item); },
    () => {
      if (state.current !== item || state.mode !== mode) return;
      $("result").innerHTML = `<p class="res">${esc(item.name)}</p>
        <p class="loc-note">Không tải được thông tin (mạng chập chờn). <button class="link-btn" data-action="retryFood">Thử lại</button></p>`;
    },
  );
}

/** Hiện một kết quả. */
export function showResult(item) {
  if (!has(...RESULT_DATA[state.mode])) { showLoading(item); return; }
  // Kết quả mới ở chế độ "🎲 Khác" (tab Ăn gì): chọn lại điểm ngẫu nhiên để tìm quán
  const me = savedLocation();
  if (state.mode === "an" && currentFilters().near === "far" && (state.current !== item || !state.farCenter)) {
    state.farCenter = randomCenter(me, item);
  }
  state.current = item;
  const isFav = state.fav.includes(item.name);
  // Tab Làm gì đã có danh sách "Làm ở đâu" nên không cần nút "Mở Google Maps"
  const center = state.mode === "an" ? foodCenter()?.center : me;
  const mapsBtn = state.mode !== "lam"
    ? `<a class="btn p" href="${mapsUrl(item, state.mode, { coords: center || me })}" target="_blank" rel="noopener">Mở Google Maps</a>` : "";
  $("rlbl").textContent = TEXTS[state.mode].resultLabel;
  $("result").innerHTML = `
    ${photoHtml(item)}
    <p class="res">${esc(item.name)}</p>
    <p class="desc">${esc(item.desc)}</p>
    ${tagsHtml(item)}
    <div class="acts" role="group" aria-label="Làm gì tiếp với kết quả này">
      ${mapsBtn}
      <button class="btn" data-action="fav" aria-pressed="${isFav}">${isFav ? "💛 Bỏ thích" : "🤍 Thích"}</button>
      <button class="btn" data-action="ban" title="Không cho mục này ra trên vòng quay nữa (trả lại được trong 📋 Danh sách)">🚫 Không ra nữa</button>
      <button class="btn" data-action="again">🎡 Quay lần nữa</button>
      <button class="btn" data-action="copy">Sao chép</button>
      <button class="btn" data-action="snap">📸 Lưu ảnh vé</button>
    </div>
    ${todoHtml(item)}
    ${whereHtml(item)}
    ${famousHtml(item)}
    ${foodWhereHtml(item)}`;
  if (state.mode === "an") loadFoodSpots(item);
  if (state.mode === "lam") loadActSpots(item);
}

/** Cột kết quả lúc chưa quay. */
export function showPlaceholder() {
  state.current = null;
  $("rlbl").textContent = "Kết quả";
  // .ph: trên điện thoại khung kết quả trống được ẩn để các nút nằm ngay dưới vòng quay (layout.css)
  $("result").innerHTML = `<div class="ph"><p class="res">Chưa quay nè</p>
    <p class="empty">${TEXTS[state.mode].placeholder}</p></div>`;
}

function toggleFav(item, onFav, btn) {
  const isFav = state.fav.includes(item.name);
  state.fav = isFav ? state.fav.filter((n) => n !== item.name) : [...state.fav, item.name];
  persist("fav");
  // Chỉ đổi nút (không vẽ lại cả vé: khỏi tải lại danh sách quán, giữ nguyên chỗ đang focus)
  btn.textContent = isFav ? "🤍 Thích" : "💛 Bỏ thích";
  btn.setAttribute("aria-pressed", String(!isFav));
  toast(isFav ? "Đã bỏ thích" : "Đã thích, sẽ ra nhiều hơn");
  onFav();
}

function ban(item, onBan) {
  state.ban = [...state.ban, item.name];
  persist("ban");
  toast("Đã loại " + item.name);
  state.current = null;
  lastBanned = item;
  // Nói rõ chuyện gì vừa xảy ra và cho 2 lối đi tiếp: quay tiếp hoặc hoàn tác
  $("result").innerHTML = `<p class="res">Đã loại “${esc(item.name)}”</p>
    <p class="desc">Mục này sẽ không ra trên vòng quay nữa. Muốn trả lại sau thì vào 📋 Danh sách, bật “Hiện cả mục đã loại”.</p>
    <div class="acts">
      <button class="btn p" data-action="again">🎡 Quay tiếp</button>
      <button class="btn" data-action="unban">↶ Hoàn tác</button>
    </div>`;
  $("result").querySelector('[data-action="again"]').focus({ preventScroll: true });
  onBan();
}

/** Mục vừa bấm "Không ra nữa" (để Hoàn tác) */
let lastBanned = null;

function copy(item) {
  const text = TEXTS[state.mode].copyPrefix + item.name + " — " + item.desc;
  navigator.clipboard.writeText(text).then(
    () => toast("Đã sao chép"),
    () => toast("Không sao chép được, hãy chọn chữ để copy"),
  );
}

/** Vẽ vé kết quả thành ảnh PNG (js/ui/ticketImage.js) để tải về / gửi bạn bè. */
async function snap(item, btn) {
  btn.disabled = true;
  const old = btn.textContent;
  btn.textContent = "⏳ Đang vẽ vé…";
  try {
    toast(await saveTicketImage(item, state.mode));
  } catch {
    toast("Không lưu được ảnh vé, thử lại nhé");
  } finally {
    btn.disabled = false;
    btn.textContent = old;
  }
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
    if (!btn) return;
    const action = btn.dataset.action;
    // Quay lần nữa / Quay tiếp: đưa vòng quay vào tầm nhìn rồi bấm nút quay như người dùng tự bấm
    if (action === "again") {
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      $("spin").scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
      $("spin").click();
      return;
    }
    if (action === "unban" && lastBanned) {
      const item = lastBanned;
      lastBanned = null;
      state.ban = state.ban.filter((n) => n !== item.name);
      persist("ban");
      onBan();
      showResult(item);
      toast("Đã trả lại " + item.name);
      $("result").querySelector('[data-action="ban"]')?.focus({ preventScroll: true });
      return;
    }
    const item = state.current;
    if (!item) return;
    if (action === "fav") toggleFav(item, onFav, btn);
    if (action === "ban") ban(item, onBan);
    if (action === "copy") copy(item);
    if (action === "locate") locate(item);
    if (action === "retryFood") showResult(item);
    if (action === "snap") snap(item, btn);
  });
}
