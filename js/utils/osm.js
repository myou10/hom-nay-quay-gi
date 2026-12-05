// Gọi dữ liệu mở OpenStreetMap (miễn phí, không cần khoá API):
//  - Nominatim: đổi địa chỉ người dùng gõ thành toạ độ; dự phòng cuối khi tìm quán
//  - Photon (photon.komoot.io): tìm quán theo tên quanh một toạ độ, nhanh (~1 giây) — nguồn chính
//  - Overpass: tìm thêm theo tên quán + loại món (thẻ cuisine), chạy song song, chậm và hay quá tải
// Chỉ gọi khi người dùng bấm (tìm địa chỉ) hoặc khi có kết quả quay (tìm quán), có lưu tạm để không gọi lặp.

import { FOOD_SEARCH } from "../data/foodSearch.js?v=202612051745";
import { distanceKm } from "./geo.js?v=202612051745";

const NOMINATIM = "https://nominatim.openstreetmap.org/search";
const PHOTON = "https://photon.komoot.io/api/";
const PHOTON_WAIT_MS = 6000;
/** Số từ khoá tối đa gửi Photon cho một món / hoạt động (gọi song song). */
const PHOTON_WORDS = 3;
// Máy chủ Overpass miễn phí hay quá tải: gọi cùng lúc các máy dưới đây, lấy máy trả lời trước.
// (overpass.openstreetmap.fr chỉ cho web trong danh sách trắng; maps.mail.ru trả trang HTML cho trình duyệt;
//  kumi.systems hay treo.)
const OVERPASS = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter"];
/** Chờ Overpass tối đa chừng này; Photon đã đủ quán thì chỉ chờ thêm tới OVERPASS_GRACE_MS (tính từ lúc bắt đầu). */
const OVERPASS_WAIT_MS = 6000;
const OVERPASS_GRACE_MS = 1500;
/** Overpass lỗi một lần thì tạm bỏ qua trong chừng này thời gian cho nhanh. */
const OVERPASS_PAUSE_MS = 60 * 1000;
let overpassDownUntil = 0;
/** Số lần gọi Nominatim tối đa cho một món (mỗi lần cách nhau 1 giây theo quy định của Nominatim). */
const NOMI_WORDS = 3;

/** Khung bao TP.HCM (gồm cả Thủ Đức, Củ Chi, Cần Giờ) để địa chỉ gõ không nhảy sang tỉnh khác. */
const HCM_VIEWBOX = "106.35,11.18,107.05,10.35";

/** Bán kính tìm quán ăn (mét): tìm một lần rồi xếp gần trước. */
const FOOD_RADIUS = 6000;
/** Bán kính tìm chỗ cho tab Làm gì (mét). */
const ACT_RADIUS = 8000;
const MIN_RESULTS = 5;
const MAX_RESULTS = 10;

const FOOD_AMENITY = "^(restaurant|fast_food|cafe|ice_cream|food_court)$";
const FOOD_SHOP = "^(bakery|ice_cream|confectionery|pastry)$";

const cache = new Map();

/**
 * Tâm gần đúng của các quận/huyện cũ. Từ 7/2025 OpenStreetMap đã đổi sang phường mới, bỏ cấp quận,
 * nên nếu để "Q1", "Quận 5" trong câu tìm thì Nominatim tìm sai. Ta bỏ tên quận khỏi câu tìm,
 * rồi dùng tâm quận để chọn kết quả gần nhất (vd "Điện Biên Phủ" có ở nhiều quận).
 */
const OLD_DISTRICTS = [
  [/\b(q|quận|quan)\.?\s*1\b/i, [10.7756, 106.7004]], [/\b(q|quận|quan)\.?\s*3\b/i, [10.7843, 106.6844]],
  [/\b(q|quận|quan)\.?\s*4\b/i, [10.7579, 106.7013]], [/\b(q|quận|quan)\.?\s*5\b/i, [10.754, 106.6634]],
  [/\b(q|quận|quan)\.?\s*6\b/i, [10.748, 106.6352]], [/\b(q|quận|quan)\.?\s*7\b/i, [10.734, 106.7215]],
  [/\b(q|quận|quan)\.?\s*8\b/i, [10.724, 106.6286]], [/\b(q|quận|quan)\.?\s*10\b/i, [10.7746, 106.667]],
  [/\b(q|quận|quan)\.?\s*11\b/i, [10.7629, 106.6505]], [/\b(q|quận|quan)\.?\s*12\b/i, [10.8671, 106.6413]],
  [/\b(q|quận|quan)\.?\s*2\b/i, [10.7872, 106.7498]], [/\b(q|quận|quan)\.?\s*9\b/i, [10.8428, 106.8287]],
  [/(quận|q\.?)?\s*bình thạnh|binh thanh/i, [10.8106, 106.7091]], [/(quận|q\.?)?\s*phú nhuận|phu nhuan/i, [10.7991, 106.6802]],
  [/(quận|q\.?)?\s*gò vấp|go vap/i, [10.8387, 106.6653]], [/(quận|q\.?)?\s*tân bình|tan binh/i, [10.8015, 106.6527]],
  [/(quận|q\.?)?\s*tân phú|tan phu/i, [10.79, 106.6281]], [/(quận|q\.?)?\s*bình tân|binh tan/i, [10.7653, 106.6037]],
  [/(tp\.?|thành phố|quận)?\s*thủ đức|thu duc/i, [10.8494, 106.7537]], [/(huyện)?\s*nhà bè|nha be/i, [10.695, 106.7046]],
  [/(huyện)?\s*bình chánh|binh chanh/i, [10.688, 106.593]], [/(huyện)?\s*hóc môn|hoc mon/i, [10.8839, 106.5871]],
  [/(huyện)?\s*củ chi|cu chi/i, [10.9733, 106.4935]], [/(huyện)?\s*cần giờ|can gio/i, [10.4114, 106.9548]],
];
/** "P.12", "Phường 12", "TP.HCM", "Sài Gòn", "Việt Nam" cũng làm Nominatim nhiễu: bỏ đi, sau đó tự thêm ", Hồ Chí Minh". */
const NOISE = [/\b(p|phường|phuong)\.?\s*\d+\b/gi, /\btp\.?\s*hcm\b/gi, /(thành phố|tp\.?)?\s*h[ồo] ch[íi] minh/gi, /s[àa]i g[òo]n/gi, /vi[ệe]t nam/gi];

/** Bỏ tên quận cũ + phần nhiễu. Trả về { query, near: [lat,lng] | null }. */
function cleanAddress(text) {
  let near = null;
  let s = text;
  for (const [re, center] of OLD_DISTRICTS) {
    if (re.test(s)) { near ??= center; s = s.replace(re, " "); }
  }
  for (const re of NOISE) s = s.replace(re, " ");
  s = s.split(",").map((p) => p.trim()).filter(Boolean).join(", ");
  return { query: s, near };
}

/**
 * Địa chỉ có nhắc tới tỉnh / thành khác TP.HCM thì tìm trên cả nước, không ép vào TP.HCM.
 * (Danh sách các thành phố, tỉnh hay gặp; tỉnh khác không có ở đây vẫn tìm được ở bước dự phòng.)
 */
const NOT_HCM = new RegExp([
  "hà nội", "ha noi", "hanoi", "đà nẵng", "da nang", "huế", "\\bhue\\b", "hải phòng", "hai phong", "cần thơ", "can tho",
  "nha trang", "khánh hòa", "khánh hoà", "đà lạt", "da lat", "lâm đồng", "vũng tàu", "vung tau", "biên hòa", "biên hoà",
  "đồng nai", "quy nhơn", "bình định", "hạ long", "quảng ninh", "phú quốc", "kiên giang", "hội an", "quảng nam",
  "nghệ an", "\\bvinh\\b", "thanh hóa", "thanh hoá", "buôn ma thuột", "đắk lắk", "pleiku", "gia lai", "phan thiết",
  "mũi né", "sa pa", "sapa", "lào cai", "ninh bình", "quảng bình", "an giang", "long xuyên", "châu đốc", "tây ninh",
  "mỹ tho", "tiền giang", "bến tre", "vĩnh long", "sóc trăng", "bạc liêu", "cà mau", "rạch giá", "hà giang",
].join("|"), "i");

async function nominatim(q, limit, { inHcm = true } = {}) {
  const params = new URLSearchParams({ q, format: "json", limit: String(limit), "accept-language": "vi" });
  if (inHcm) {
    params.set("countrycodes", "vn");
    params.set("viewbox", HCM_VIEWBOX);
    params.set("bounded", "1");
  }
  const res = await fetch(`${NOMINATIM}?${params}`);
  if (!res.ok) throw new Error("nominatim " + res.status);
  return res.json();
}

/**
 * Đổi địa chỉ thành toạ độ. Trả về { lat, lng, label } hoặc null nếu không tìm thấy.
 * Thử cả địa chỉ đã làm sạch, rồi chỉ phần đầu (vd tên chỗ / số nhà + đường) nếu không ra.
 */
export async function geocodeAddress(text) {
  // Địa chỉ ở tỉnh / thành khác (vd "Hồ Gươm, Hà Nội"): tìm trên toàn bộ bản đồ, không ép vào TP.HCM
  if (NOT_HCM.test(text)) {
    return toResult((await nominatim(text, 1, { inHcm: false }))[0]) || (await outsideHcm(text).catch(() => null));
  }
  // Tỉnh / thành không có trong NOT_HCM (vd "Phạm Văn Đồng, Tuy Hòa"): trước đây bị ép vào TP.HCM và ra
  // đường cùng tên ở Thủ Đức. Giờ tìm cả nước trước; địa chỉ gõ có nhắc đúng tên tỉnh / thành / phường của
  // kết quả ngoài TP.HCM thì lấy kết quả đó.
  if (!HCM_WORDS.test(text) && !OLD_DISTRICTS.some(([re]) => re.test(text))) {
    const outside = await outsideHcm(text).catch(() => null);
    if (outside) return outside;
  }

  const { query, near } = cleanAddress(text);
  if (!query) return null;
  const first = query.split(",")[0].trim();
  const tries = [...new Set([`${query}, Hồ Chí Minh`, `${first}, Hồ Chí Minh`])];
  let hits = [];
  for (const q of tries) {
    hits = await nominatim(q, near ? 5 : 1);
    if (hits.length) break;
  }
  // Không thấy trong TP.HCM: có thể là địa chỉ nơi khác, tìm trên toàn bộ bản đồ
  if (!hits.length) return toResult((await nominatim(text, 1, { inHcm: false }))[0]);
  // Có tên quận: chọn kết quả gần tâm quận nhất
  const dist = (h) => distanceKm({ lat: near[0], lng: near[1] }, [Number(h.lat), Number(h.lon)]);
  return toResult(near ? hits.reduce((a, b) => (dist(b) < dist(a) ? b : a)) : hits[0]);
}

/** Địa chỉ có ghi rõ TP.HCM / Sài Gòn thì không cần tìm cả nước. */
const HCM_WORDS = /\btp\.?\s*hcm\b|h[ồo] ch[íi] minh|s[àa]i g[òo]n/i;

/** Bỏ dấu, chữ thường, bỏ chữ "tỉnh / thành phố / phường…" để so tên địa danh. */
function plain(s) {
  return ` ${String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase()
    .replace(/\b(tinh|thanh pho|tp|thi xa|thi tran|huyen|quan|phuong|xa|khu pho)\b\.?/g, " ")
    .replace(/[^a-z0-9]+/g, " ").trim()} `;
}

/** Toạ độ nằm trong khung TP.HCM (HCM_VIEWBOX) */
const inHcmBox = (lat, lng) => lng > 106.35 && lng < 107.05 && lat > 10.35 && lat < 11.18;

/**
 * Tìm địa chỉ trên cả nước (Photon, rồi Nominatim nếu Photon không ra); chỉ nhận kết quả NGOÀI TP.HCM mà
 * phần khu vực của địa chỉ gõ (sau dấu phẩy đầu tiên) nhắc đúng tên tỉnh / thành / quận huyện / phường của nó.
 * Kết quả có tên đường / tên chỗ khớp phần đầu địa chỉ được ưu tiên. Trả { lat, lng, label } hoặc null.
 */
async function outsideHcm(text, { useNominatim = true } = {}) {
  const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
  // Chỉ có một phần (vd "Chợ Bến Thành"): không biết tỉnh nào, để bước tìm trong TP.HCM lo
  if (parts.length < 2) return null;
  const head = plain(parts[0]);
  const rest = plain(parts.slice(1).join(" "));
  const pick = (cands) => {
    const ok = cands.filter((c) => c.lat != null && !inHcmBox(c.lat, c.lng)
      && c.areas.some((a) => { const w = plain(a); return w.trim().length >= 3 && rest.includes(w); }));
    const street = ok.find((c) => c.road && (head.includes(plain(c.road)) || plain(c.road).includes(head)));
    const best = street || ok[0];
    if (!best) return null;
    const label = [best.title, ...best.areas.slice(0, 1), best.areas[best.areas.length - 1]]
      .filter((s, i, a) => s && a.indexOf(s) === i).slice(0, 3).join(", ");
    return { lat: best.lat, lng: best.lng, label };
  };

  const params = new URLSearchParams({ q: text.trim(), limit: "10", bbox: VN_BBOX, lang: "default" });
  const res = await fetch(`${PHOTON}?${params}`);
  if (res.ok) {
    const cands = ((await res.json()).features || []).map((f) => {
      const p = f.properties || {};
      const [lng, lat] = f.geometry?.coordinates || [];
      const road = p.osm_key === "highway" ? p.name : p.street;
      return { lat, lng, road, title: p.name || [p.housenumber, p.street].filter(Boolean).join(" "),
        areas: [p.district || p.locality, p.city, p.county, p.state].filter(Boolean) };
    });
    const hit = pick(cands);
    if (hit) return hit;
  }
  // Photon không ra: thử Nominatim (tìm cả nước, kèm chi tiết địa chỉ). Lúc đang gõ thì không (Nominatim cấm tự gợi ý).
  if (!useNominatim) return null;
  const q = new URLSearchParams({ q: text.trim(), format: "json", limit: "8", countrycodes: "vn", addressdetails: "1", "accept-language": "vi" });
  const r2 = await fetch(`${NOMINATIM}?${q}`);
  if (!r2.ok) return null;
  return pick((await r2.json()).map((h) => {
    const a = h.address || {};
    return { lat: Number(h.lat), lng: Number(h.lon), road: a.road, title: [a.house_number, a.road].filter(Boolean).join(" ") || h.name,
      areas: [a.suburb || a.quarter || a.village, a.city || a.town, a.county, a.state].filter(Boolean) };
  }));
}

/** Khung bao Việt Nam (gợi ý địa chỉ chỉ lấy trong nước) và tâm TP.HCM (ưu tiên gợi ý gần đây khi chưa biết gì). */
const VN_BBOX = "102.1,8.2,109.6,23.4";
const HCM_CENTER = { lat: 10.7769, lng: 106.7009 };
const suggestCache = new Map();

/**
 * Gợi ý địa chỉ khi đang gõ (giống ô tìm của Google Maps), dùng Photon.
 * Ưu tiên chỗ gần: tâm quận nếu có gõ tên quận cũ → vị trí cũ (near) → trung tâm TP.HCM.
 * Gõ tên tỉnh / thành khác thì tìm cả nước, không ưu tiên TP.HCM.
 * Trả về tối đa 6 mục { lat, lng, title, sub, label }.
 */
export async function suggestAddresses(text, { near = null, signal } = {}) {
  // Có phần khu vực sau dấu phẩy mà không phải quận / tên TP.HCM (vd "Phạm Văn Đồng, Tuy Hòa"): tìm cả nước,
  // không ưu tiên quanh TP.HCM, để không gợi ý đường cùng tên ở Sài Gòn
  const other = NOT_HCM.test(text)
    || (/,\s*\S{2,}/.test(text) && !HCM_WORDS.test(text) && !OLD_DISTRICTS.some(([re]) => re.test(text)));
  const { query, near: district } = other ? { query: text.trim(), near: null } : cleanAddress(text);
  if (query.length < 2) return [];
  const center = district ? { lat: district[0], lng: district[1] } : near || HCM_CENTER;
  const key = `${query.toLowerCase()}|${other ? "vn" : `${center.lat.toFixed(2)},${center.lng.toFixed(2)}`}`;
  if (suggestCache.has(key)) return suggestCache.get(key);

  // lang=default: lấy tên gốc tiếng Việt (không thì Photon theo ngôn ngữ trình duyệt, ra "Ben Thanh Market")
  const params = new URLSearchParams({ q: query, limit: "10", bbox: VN_BBOX, lang: "default" });
  if (!other) {
    params.set("lat", String(center.lat));
    params.set("lon", String(center.lng));
    params.set("zoom", "12"); // ưu tiên trong bán kính cỡ một thành phố
  }
  const res = await fetch(`${PHOTON}?${params}`, { signal });
  if (!res.ok) throw new Error("photon " + res.status);
  const data = await res.json();

  const seen = new Set();
  const list = [];
  for (const f of data.features || []) {
    const p = f.properties || {};
    if (p.osm_key === "highway" && p.type !== "street") continue; // bỏ trạm xe buýt, đèn giao thông...
    const road = [p.housenumber, p.street].filter(Boolean).join(" ");
    const title = p.name || road;
    if (!title || title.length > 60 || /\d{8,}/.test(title)) continue; // bỏ tên rác (dài, kèm số điện thoại)
    const parts = [p.name && road ? road : "", p.district || p.locality, p.city || p.county, p.state]
      .filter((s, i, a) => s && s !== title && a.indexOf(s) === i);
    const sub = parts.join(", ");
    const id = `${title}|${sub}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const [lng, lat] = f.geometry.coordinates;
    list.push({ lat, lng, title, sub, label: [title, parts[0]].filter(Boolean).join(", ") });
    if (list.length === 6) break;
  }
  // Có ghi tỉnh / thành (vd "…, Tuy Hòa"): mục nằm đúng nơi đó lên đầu; không mục nào đúng nơi đó thì
  // thêm kết quả tìm cả nước (outsideHcm) lên đầu danh sách
  const comma = text.indexOf(",");
  if (other && comma > 0) {
    const region = plain(text.slice(comma + 1));
    const inRegion = (x) => plain(x.sub).split(" ").length && region.trim().split(" ").every((w) => plain(x.sub).includes(` ${w} `));
    list.sort((a, b) => inRegion(b) - inRegion(a));
    if (!list.some(inRegion)) {
      const hit = await outsideHcm(text, { useNominatim: false }).catch(() => null);
      if (hit) {
        const [title, ...rest] = hit.label.split(", ");
        list.unshift({ lat: hit.lat, lng: hit.lng, title, sub: rest.join(", "), label: hit.label });
        list.length = Math.min(list.length, 6);
      }
    }
  }
  suggestCache.set(key, list);
  return list;
}

/** Kết quả Nominatim -> { lat, lng, label } (label: 3 phần đầu của địa chỉ, vd "Capital Building, 123, Đường Lê Lợi"). */
function toResult(hit) {
  if (!hit) return null;
  const label = hit.display_name.split(",").slice(0, 3).map((s) => s.trim()).join(", ");
  return { lat: Number(hit.lat), lng: Number(hit.lon), label };
}

const upperFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const titleCase = (s) => s.split(" ").map(upperFirst).join(" ");
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\"]/g, "\\$&");

/**
 * Biểu thức tìm trong tên quán. Ghi sẵn cả chữ thường / Hoa Đầu / IN HOA vì
 * Overpass không chắc bỏ qua hoa thường với chữ có dấu.
 */
function nameRegex(words) {
  const variants = new Set();
  for (const w of words) for (const v of [w, upperFirst(w), titleCase(w), w.toUpperCase()]) variants.add(escapeRe(v));
  return [...variants].join("|");
}

function buildQuery(dish, { lat, lng }, radius) {
  const spec = FOOD_SEARCH[dish] || { words: [dish.toLowerCase()] };
  const around = `(around:${radius},${lat.toFixed(5)},${lng.toFixed(5)})`;
  const nameRe = nameRegex([...spec.words, ...(spec.brands || [])]);
  const parts = [
    `nwr["amenity"~"${FOOD_AMENITY}"]["name"~"${nameRe}",i]${around};`,
    `nwr["shop"~"${FOOD_SHOP}"]["name"~"${nameRe}",i]${around};`,
  ];
  if (spec.cuisine?.length) {
    parts.push(`nwr["amenity"~"${FOOD_AMENITY}"]["cuisine"~"${spec.cuisine.map(escapeRe).join("|")}",i]["name"]${around};`);
  }
  return `[out:json][timeout:20];(${parts.join("")});out center 80;`;
}

/**
 * Gọi cùng lúc mọi máy Overpass, lấy kết quả của máy trả lời đúng trước (huỷ các máy còn lại).
 * Tất cả lỗi / quá waitMs thì báo lỗi và tạm bỏ qua Overpass trong OVERPASS_PAUSE_MS.
 */
async function overpass(query, waitMs = OVERPASS_WAIT_MS) {
  if (Date.now() < overpassDownUntil) throw new Error("overpass paused");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), waitMs);
  try {
    return await Promise.any(OVERPASS.map(async (url) => {
      const res = await fetch(url, { method: "POST", body: new URLSearchParams({ data: query }), signal: ctrl.signal });
      if (!res.ok) throw new Error("overpass " + res.status);
      return (await res.json()).elements || []; // trang lỗi dạng HTML sẽ ném lỗi ở đây
    }));
  } catch (e) {
    overpassDownUntil = Date.now() + OVERPASS_PAUSE_MS;
    throw e;
  } finally {
    clearTimeout(timer);
    ctrl.abort(); // huỷ các máy chậm hơn
  }
}

/** Phần tử Overpass -> { name, addr, hours, geo } (bỏ phần tử không có tên / toạ độ). */
function fromOverpass(elements) {
  return elements.map((el) => {
    const lat = el.lat ?? el.center?.lat;
    const lng = el.lon ?? el.center?.lon;
    return lat == null || !el.tags?.name ? null
      : { name: el.tags.name, addr: shortAddr(el.tags), hours: el.tags.opening_hours || "", geo: [lat, lng] };
  }).filter(Boolean);
}

/** Khung vuông quanh tâm, cạnh ~2 × radius (mét), dạng "minLng,minLat,maxLng,maxLat". */
function bboxAround({ lat, lng }, radius) {
  const dLat = radius / 111000;
  const dLng = radius / (111000 * Math.cos((lat * Math.PI) / 180));
  return [lng - dLng, lat - dLat, lng + dLng, lat + dLat].map((x) => x.toFixed(5)).join(",");
}

/** Thẻ OSM của quán ăn / uống gửi kèm Photon để chỉ lấy quán (gửi nhiều thẻ = lấy loại nào cũng được). */
const PHOTON_FOOD_TAGS = ["amenity:restaurant", "amenity:fast_food", "amenity:cafe", "amenity:ice_cream",
  "amenity:food_court", "shop:bakery", "shop:confectionery", "shop:pastry"];

/**
 * Tìm bằng Photon: mỗi từ khoá một lần gọi, gọi song song, trong khung quanh tâm.
 * Trả về [{ name, addr, hours, geo, type }] (type = loại OSM, vd "ice_cream"), chưa lọc tên.
 * Lỗi hết thì ném lỗi; một vài từ khoá lỗi thì bỏ qua từ đó.
 */
async function photonSearch(words, center, radius, tags = []) {
  const bbox = bboxAround(center, radius);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), PHOTON_WAIT_MS);
  try {
    const lists = await Promise.allSettled(words.map(async (q) => {
      const params = new URLSearchParams({ q, lat: center.lat.toFixed(5), lon: center.lng.toFixed(5), limit: "50", bbox });
      for (const t of tags) params.append("osm_tag", t);
      const res = await fetch(`${PHOTON}?${params}`, { signal: ctrl.signal });
      if (!res.ok) throw new Error("photon " + res.status);
      return (await res.json()).features || [];
    }));
    if (lists.every((r) => r.status === "rejected")) throw lists[0].reason;
    return lists.flatMap((r) => (r.status === "fulfilled" ? r.value : [])).map((f) => {
      const p = f.properties || {};
      const [lng, lat] = f.geometry?.coordinates || [];
      return !p.name || lat == null ? null
        : { name: p.name, addr: [p.housenumber, p.street].filter(Boolean).join(" "), hours: "", geo: [lat, lng], type: p.osm_value };
    }).filter(Boolean);
  } finally {
    clearTimeout(timer);
  }
}

/** Từ khoá của món để gửi Photon / Nominatim: từ chính, tên hãng, rồi các từ còn lại (bỏ bản không dấu trùng). */
function dishWords(spec) {
  const plain = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").trim();
  const accented = new Set(spec.words.filter((w) => plain(w) !== w.trim()).map(plain));
  const own = spec.words.filter((w) => plain(w) !== w.trim() || !accented.has(w.trim()));
  return [...new Set([own[0], ...(spec.brands || []), ...own.slice(1)].filter(Boolean).map((w) => w.trim()))];
}

/** Quán có đúng chữ của món (hoặc tên hãng) trong tên, hoặc đúng loại quán (vd "ice_cream" cho món kem). */
function dishMatch(spec) {
  const words = [...spec.words, ...(spec.brands || [])].map((w) => w.trim().toLowerCase()).filter(Boolean);
  return (p) => spec.cuisine?.includes(p.type) || words.some((w) => p.name.toLowerCase().includes(w));
}

/** Photon tìm quán bán món: lọc giữ quán có chữ của món trong tên (Photon tìm gần đúng nên hay lẫn). */
async function photonFood(dish, center) {
  const spec = FOOD_SEARCH[dish] || { words: [dish.toLowerCase()] };
  const found = await photonSearch(dishWords(spec).slice(0, PHOTON_WORDS), center, FOOD_RADIUS, PHOTON_FOOD_TAGS);
  return found.filter(dishMatch(spec));
}

/** Loại kết quả Nominatim được coi là quán ăn / uống (bỏ "Cao ốc", "Kem" là cửa hàng thú cưng...). */
const NOMI_FOOD = /^(restaurant|fast_food|cafe|ice_cream|food_court|bakery|confectionery|pastry)$/;

/**
 * Dự phòng khi Photon ít quán / lỗi: tìm quán theo tên bằng Nominatim trong khung ~5 km quanh tâm.
 * Thử tối đa NOMI_WORDS từ khoá đầu của món (Nominatim giới hạn 1 lần gọi mỗi giây).
 */
async function nominatimFood(dish, center) {
  const spec = FOOD_SEARCH[dish] || { words: [dish.toLowerCase()] };
  const d = 0.045; // ~5 km
  const viewbox = `${center.lng - d},${center.lat + d},${center.lng + d},${center.lat - d}`;
  const out = [];
  // Từ khoá chính của món, rồi tên các hãng, rồi các từ khoá còn lại (mỗi lần gọi một từ, tối đa NOMI_WORDS lần)
  // Nominatim có tật: nếu có quán tên đúng y "Phở" thì chỉ trả về đúng quán đó.
  // Từ khoá nào ra ≤ 1 quán thì thử thêm "quán <từ>" (vd "quán phở" ra nhiều hơn hẳn).
  const queue = dishWords(spec);
  let calls = 0;
  // Lấy dư (gấp đôi) vì sau đó gộp chi nhánh cùng chuỗi có thể bớt đi nhiều quán
  while (queue.length && calls < NOMI_WORDS && out.length < MAX_RESULTS * 2) {
    const q = queue.shift();
    if (calls) await new Promise((r) => setTimeout(r, 1100));
    calls += 1;
    const params = new URLSearchParams({
      q, format: "json", limit: "30", viewbox, bounded: "1", countrycodes: "vn", "accept-language": "vi", addressdetails: "1",
    });
    const res = await fetch(`${NOMINATIM}?${params}`);
    if (!res.ok) throw new Error("nominatim " + res.status);
    let found = 0;
    for (const h of await res.json()) {
      if (!NOMI_FOOD.test(h.type) || !h.name) continue;
      // Nominatim tìm gần đúng ("phở" ra cả "Phố Cổ Quán"): chỉ giữ quán có đúng chữ của món trong tên
      const name = h.name.toLowerCase();
      // (riêng quán đúng loại, vd type "ice_cream" cho món kem, thì giữ dù tên không có chữ đó)
      const typeOk = spec.cuisine?.includes(h.type);
      if (!typeOk && ![...spec.words, ...(spec.brands || [])].some((w) => name.includes(w.trim().toLowerCase()))) continue;
      const a = h.address || {};
      out.push({ name: h.name, addr: [a.house_number, a.road].filter(Boolean).join(" "), hours: "", geo: [Number(h.lat), Number(h.lon)] });
      found += 1;
    }
    if (found <= 1 && !q.startsWith("quán ")) queue.unshift(`quán ${q}`);
  }
  return out;
}

/** Chữ thường, bỏ dấu tiếng Việt, chỉ giữ chữ và số: "Nhà Hàng Gogi!" -> "nha hang gogi" */
const plainText = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d")
  .replace(/[^a-z0-9]+/g, " ").trim();

/** Chữ chung chung trong tên quán, không giúp phân biệt hãng */
const GENERIC = new Set(["nha", "hang", "quan", "an", "tiem", "cua", "restaurant", "house", "the", "chi", "nhanh", "cn", "co", "so", "cs", "branch", "vietnam", "viet", "nam"]);

/**
 * "Hãng" của một quán để gộp các chi nhánh của cùng một chuỗi:
 * "GoGi House", "Gogi House - Phan Văn Trị", "Nhà Hàng Gogi" -> "gogi".
 * Bỏ phần sau dấu "-", "(", "|", bỏ chữ của chính món ("cơm tấm"...) và chữ chung chung, lấy 2 chữ đầu còn lại.
 * Nhờ bỏ chữ của món nên "Cơm tấm Cali" và "Cơm tấm Thuận Kiều" vẫn là 2 hãng khác nhau.
 */
function brandKey(name, dishWords) {
  let s = " " + plainText(name.split(/\s[-–|(]\s?|\(/)[0]) + " ";
  for (const w of dishWords) {
    const pw = plainText(w);
    if (pw) s = s.replaceAll(" " + pw + " ", " ");
  }
  const tokens = s.trim().split(/\s+/).filter((t) => t && !GENERIC.has(t));
  return tokens.slice(0, 2).join(" ") || plainText(name);
}

/**
 * Bỏ trùng, tính khoảng cách, xếp gần trước; mỗi hãng / chuỗi chỉ giữ chi nhánh gần nhất
 * để danh sách có nhiều hãng khác nhau; lấy tối đa MAX_RESULTS.
 */
function finish(list, center, dish) {
  const words = (FOOD_SEARCH[dish] || { words: [dish] }).words;
  const brands = new Set();
  return list
    .map((p) => ({ ...p, km: distanceKm(center, p.geo) }))
    .sort((a, b) => a.km - b.km)
    .filter((p) => { const k = brandKey(p.name, words); return !brands.has(k) && brands.add(k); })
    .slice(0, MAX_RESULTS);
}

/** Địa chỉ ngắn từ thẻ OpenStreetMap: "12 Lê Lợi" (có thể rỗng). */
function shortAddr(tags) {
  return [tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" ");
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Gom kết quả từ nhiều nguồn, có hạn chót để không bắt người dùng chờ lâu:
 *  - Photon (nhanh, ~1 giây) và Overpass chạy cùng lúc;
 *  - Photon đủ quán: chỉ chờ Overpass tới mốc OVERPASS_GRACE_MS (tính từ lúc bắt đầu);
 *  - Photon ít quán / lỗi: chạy luôn `fallback` (Nominatim) song song, chờ tất cả tới mốc OVERPASS_WAIT_MS;
 *  - tới hạn mà chưa nguồn nào có kết quả: chờ nốt Nominatim; nó cũng lỗi thì ném lỗi (giao diện báo "Thử lại").
 * `tidy` lọc / xếp / bỏ trùng danh sách. Trả về danh sách đã tidy.
 */
async function searchAll(photonTask, overpassQuery, fallback, tidy) {
  const start = Date.now();
  const until = (ms) => sleep(Math.max(0, ms - (Date.now() - start))).then(() => null);
  const op = overpass(overpassQuery).then(fromOverpass);
  op.catch(() => {}); // tránh báo lỗi "chưa bắt" khi không còn chờ Overpass
  let fromPhoton = null;
  try { fromPhoton = await photonTask; } catch { /* Photon lỗi: trông vào nguồn khác */ }
  const enough = fromPhoton && tidy(fromPhoton).length >= MIN_RESULTS;
  const extra = enough ? null : fallback();
  extra?.catch(() => {});
  const deadline = enough ? OVERPASS_GRACE_MS : OVERPASS_WAIT_MS;
  const [fromOp, fromExtra] = await Promise.all([
    Promise.race([op.catch(() => null), until(deadline)]),
    extra ? Promise.race([extra.catch(() => null), until(deadline)]) : null,
  ]);
  const got = [...(fromPhoton || []), ...(fromOp || []), ...(fromExtra || [])];
  if (!fromPhoton && !fromOp && !fromExtra) {
    if (!extra) throw new Error("không tìm được");
    return tidy(await extra); // chưa nguồn nào xong: chờ nốt Nominatim (lỗi thì ném ra)
  }
  return tidy(got);
}

/** Tab Làm gì, dự phòng: Nominatim tìm theo từng từ khoá trong khung ~8 km (mỗi lần cách nhau 1 giây). */
async function nominatimPlaces(words, center) {
  const d = 0.07;
  const viewbox = `${center.lng - d},${center.lat + d},${center.lng + d},${center.lat - d}`;
  const out = [];
  for (const [i, q] of words.slice(0, NOMI_WORDS).entries()) {
    if (i) await sleep(1100);
    const params = new URLSearchParams({ q, format: "json", limit: "30", viewbox, bounded: "1", "accept-language": "vi", addressdetails: "1" });
    const res = await fetch(`${NOMINATIM}?${params}`);
    if (!res.ok) throw new Error("nominatim " + res.status);
    for (const h of await res.json()) {
      if (!h.name) continue;
      const a = h.address || {};
      out.push({ name: h.name, addr: [a.house_number, a.road].filter(Boolean).join(" "), hours: "", geo: [Number(h.lat), Number(h.lon)] });
    }
  }
  return out;
}

/**
 * Dự phòng khi Overpass quá tải: Photon tìm theo từ khoá + thẻ OSM trong khung quanh tâm.
 * Gọi lần lượt (Photon chặn nếu gọi dồn), mỗi dòng: [từ khoá, các thẻ "khoá:giá trị"].
 */
const PHOTON_SIGHTS = [
  ["công viên", ["leisure:park"]], ["park", ["leisure:park"]], ["vườn", ["leisure:garden"]],
  ["bảo tàng", ["tourism:museum"]], ["museum", ["tourism:museum"]],
  ["khu du lịch", ["tourism:attraction", "tourism:theme_park", "leisure:water_park"]],
  ["cinema", ["amenity:cinema"]], ["cgv", ["amenity:cinema"]], ["galaxy", ["amenity:cinema"]],
  ["nhà hát", ["amenity:theatre"]],
  ["trung tâm thương mại", ["shop:mall"]], ["vincom", ["shop:mall"]], ["aeon", ["shop:mall"]],
];

async function photonSights(center, radiusM) {
  const bbox = bboxAround(center, radiusM);
  const out = [];
  let ok = 0;
  for (const [q, tags] of PHOTON_SIGHTS) {
    const params = new URLSearchParams({ q, bbox, limit: "50" });
    for (const t of tags) params.append("osm_tag", t);
    try {
      const res = await fetch(`${PHOTON}?${params}`, { signal: AbortSignal.timeout(PHOTON_WAIT_MS) });
      if (!res.ok) throw new Error("photon " + res.status);
      for (const f of (await res.json()).features || []) {
        const pr = f.properties || {};
        const [lng, lat] = f.geometry?.coordinates || [];
        if (pr.name && lat != null) {
          out.push({ name: pr.name, kind: pr.osm_value, geo: [lat, lng],
            addr: [pr.housenumber, pr.street].filter(Boolean).join(" ") });
        }
      }
      ok++;
    } catch { /* bỏ qua từ khoá lỗi */ }
    await sleep(300);
  }
  if (!ok) throw new Error("photon sights failed");
  return out;
}

/** Thẻ OSM của chỗ đi chơi cho tab Đi đâu: [khoá, giá trị (regex)] */
const SIGHT_TAGS = [
  ["tourism", "^(museum|gallery|attraction|viewpoint|zoo|theme_park|aquarium)$"],
  ["leisure", "^(park|garden|water_park|nature_reserve)$"],
  ["amenity", "^(cinema|theatre|arts_centre)$"],
  ["shop", "^mall$"],
  ["historic", "^(monument|memorial|castle|ruins)$"],
];

/**
 * Tab Đi đâu, "📍 Gần tôi": lấy chỗ đi chơi có tên quanh `center` trong `radiusM` mét
 * (công viên, bảo tàng, TTTM, rạp phim, điểm tham quan...).
 * Overpass trước (đủ loại hơn); Overpass lỗi / quá tải thì dùng Photon (photonSights).
 * Trả về [{ name, kind, addr, geo }] (kind = giá trị thẻ OSM, vd "park"). Cả hai đều lỗi thì ném lỗi.
 */
export async function findSightsNear(center, radiusM) {
  const key = `sight|${center.lat.toFixed(2)}|${center.lng.toFixed(2)}|${radiusM}`;
  if (cache.has(key)) return cache.get(key);
  const around = `(around:${radiusM},${center.lat.toFixed(5)},${center.lng.toFixed(5)})`;
  const parts = SIGHT_TAGS.map(([k, re]) => `nwr["${k}"~"${re}"]["name"]${around};`).join("");
  let list;
  try {
    const elements = await overpass(`[out:json][timeout:25];(${parts});out center tags 400;`, 6000);
    list = elements.map((el) => {
      const lat = el.lat ?? el.center?.lat;
      const lng = el.lon ?? el.center?.lon;
      const t = el.tags || {};
      const kind = SIGHT_TAGS.map(([k, re]) => (t[k] && new RegExp(re).test(t[k]) ? t[k] : null)).find(Boolean);
      const name = t["name:vi"] || t.name;
      return lat == null || !name || !kind ? null : { name, kind, addr: shortAddr(t), geo: [lat, lng] };
    }).filter(Boolean);
  } catch {
    list = await photonSights(center, radiusM);
  }
  cache.set(key, list);
  return list;
}

/**
 * Tab Làm gì: tìm chỗ làm hoạt động (karaoke, hồ bơi, bowling...) quanh `center`, ở bất kỳ đâu.
 * `keywords` là trường nearby của activities.js. Trả về { places, radiusKm } như findFoodNear.
 * Photon + Overpass cùng lúc tìm mọi chỗ có tên chứa từ khoá; ít / lỗi thì thêm Nominatim (xem searchAll).
 */
export async function findPlacesNear(keywords, center) {
  const key = `act|${keywords.join(",")}|${center.lat.toFixed(3)}|${center.lng.toFixed(3)}`;
  if (cache.has(key)) return cache.get(key);
  const words = keywords.map((w) => w.trim()).filter(Boolean);
  const plainWords = words.map(plainText);
  const nameOk = (name) => plainWords.some((w) => (" " + plainText(name) + " ").includes(" " + w + " "));
  const tidy = (list) => {
    const brands = new Set();
    return list
      .filter((p) => nameOk(p.name))
      .map((p) => ({ ...p, km: distanceKm(center, p.geo) }))
      .filter((p) => p.km <= ACT_RADIUS / 1000)
      .sort((a, b) => a.km - b.km)
      .filter((p) => { const k = brandKey(p.name, words); return !brands.has(k) && brands.add(k); })
      .slice(0, MAX_RESULTS);
  };
  const around = `(around:${ACT_RADIUS},${center.lat.toFixed(5)},${center.lng.toFixed(5)})`;
  const places = await searchAll(
    photonSearch(words.slice(0, PHOTON_WORDS), center, ACT_RADIUS),
    `[out:json][timeout:20];nwr["name"~"${nameRegex(words)}",i]${around};out center 80;`,
    () => nominatimPlaces(words, center),
    tidy,
  );
  const result = { places, radiusKm: ACT_RADIUS / 1000 };
  cache.set(key, result);
  return result;
}

/**
 * Tìm tối đa 10 quán bán món `dish` quanh `center`, gần trước xa sau.
 * Photon + Overpass cùng lúc; ít quán / lỗi thì thêm Nominatim (xem searchAll).
 * Trả về { places: [{ name, addr, hours, geo, km }], radiusKm }.
 */
export async function findFoodNear(dish, center) {
  const key = `${dish}|${center.lat.toFixed(3)}|${center.lng.toFixed(3)}`;
  if (cache.has(key)) return cache.get(key);
  const tidy = (list) => finish(list, center, dish).filter((p) => p.km <= FOOD_RADIUS / 1000);
  const places = await searchAll(
    photonFood(dish, center),
    buildQuery(dish, center, FOOD_RADIUS),
    () => nominatimFood(dish, center),
    tidy,
  );
  const result = { places, radiusKm: FOOD_RADIUS / 1000 };
  cache.set(key, result);
  return result;
}
