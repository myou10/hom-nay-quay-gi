// Gọi dữ liệu mở OpenStreetMap (miễn phí, không cần khoá API):
//  - Nominatim: đổi địa chỉ người dùng gõ thành toạ độ
//  - Overpass: tìm quán quanh một toạ độ theo tên quán / loại món
// Chỉ gọi khi người dùng bấm (tìm địa chỉ) hoặc khi có kết quả quay (tìm quán), có lưu tạm để không gọi lặp.

import { FOOD_SEARCH } from "../data/foodSearch.js";
import { distanceKm } from "./geo.js";

const NOMINATIM = "https://nominatim.openstreetmap.org/search";
// Máy chủ Overpass miễn phí hay quá tải: thử lần lượt, mỗi máy chờ tối đa OVERPASS_WAIT_MS.
// Tất cả đều lỗi thì chuyển sang tìm theo tên bằng Nominatim (xem nominatimFood).
// (overpass.openstreetmap.fr chỉ cho web trong danh sách trắng; kumi.systems / private.coffee hay treo.)
const OVERPASS = ["https://overpass-api.de/api/interpreter"];
const OVERPASS_WAIT_MS = 6000;
/** Overpass lỗi một lần thì tạm bỏ qua trong chừng này thời gian, đi thẳng sang Nominatim cho nhanh. */
const OVERPASS_PAUSE_MS = 5 * 60 * 1000;
let overpassDownUntil = 0;
/** Số lần gọi Nominatim tối đa cho một món (mỗi lần cách nhau 1 giây theo quy định của Nominatim). */
const NOMI_WORDS = 3;

/** Khung bao TP.HCM (gồm cả Thủ Đức, Củ Chi, Cần Giờ) để địa chỉ gõ không nhảy sang tỉnh khác. */
const HCM_VIEWBOX = "106.35,11.18,107.05,10.35";

/** Tìm quán trong bán kính tăng dần (mét) cho tới khi đủ MIN_RESULTS quán. */
const RADII = [2000, 6000];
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
  if (NOT_HCM.test(text)) return toResult((await nominatim(text, 1, { inHcm: false }))[0]);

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

async function overpass(query) {
  if (Date.now() < overpassDownUntil) throw new Error("overpass paused");
  let lastErr;
  for (const url of OVERPASS) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), OVERPASS_WAIT_MS);
    try {
      const res = await fetch(url, { method: "POST", body: new URLSearchParams({ data: query }), signal: ctrl.signal });
      if (res.ok) return (await res.json()).elements || [];
      lastErr = new Error("overpass " + res.status);
    } catch (e) {
      lastErr = e;
    } finally {
      clearTimeout(timer);
    }
  }
  overpassDownUntil = Date.now() + OVERPASS_PAUSE_MS;
  throw lastErr;
}

/** Loại kết quả Nominatim được coi là quán ăn / uống (bỏ "Cao ốc", "Kem" là cửa hàng thú cưng...). */
const NOMI_FOOD = /^(restaurant|fast_food|cafe|ice_cream|food_court|bakery|confectionery|pastry)$/;

/**
 * Dự phòng khi Overpass lỗi: tìm quán theo tên bằng Nominatim trong khung ~5 km quanh tâm.
 * Thử tối đa NOMI_WORDS từ khoá đầu của món (Nominatim giới hạn 1 lần gọi mỗi giây).
 */
async function nominatimFood(dish, center) {
  const spec = FOOD_SEARCH[dish] || { words: [dish.toLowerCase()] };
  const d = 0.045; // ~5 km
  const viewbox = `${center.lng - d},${center.lat + d},${center.lng + d},${center.lat - d}`;
  const out = [];
  // Bỏ từ không dấu trùng với một từ có dấu ("pho" khi đã có "phở") để dành lượt cho từ khác
  const plain = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").trim();
  const accented = new Set(spec.words.filter((w) => plain(w) !== w.trim()).map(plain));
  // Từ khoá chính của món, rồi tên các hãng, rồi các từ khoá còn lại (mỗi lần gọi một từ, tối đa NOMI_WORDS lần)
  const own = spec.words.filter((w) => plain(w) !== w.trim() || !accented.has(w.trim()));
  const words = [own[0], ...(spec.brands || []), ...own.slice(1)].filter(Boolean);
  // Nominatim có tật: nếu có quán tên đúng y "Phở" thì chỉ trả về đúng quán đó.
  // Từ khoá nào ra ≤ 1 quán thì thử thêm "quán <từ>" (vd "quán phở" ra nhiều hơn hẳn).
  const queue = words.map((w) => w.trim());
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

/**
 * Tab Làm gì: tìm chỗ làm hoạt động (karaoke, hồ bơi, bowling...) quanh `center`, ở bất kỳ đâu.
 * `keywords` là trường nearby của activities.js. Trả về { places, radiusKm } như findFoodNear.
 * Overpass tìm mọi chỗ có tên chứa từ khoá; quá tải thì Nominatim tìm theo từng từ khoá.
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
      .sort((a, b) => a.km - b.km)
      .filter((p) => { const k = brandKey(p.name, words); return !brands.has(k) && brands.add(k); })
      .slice(0, MAX_RESULTS);
  };

  let places = [];
  let radius = 3000;
  try {
    for (radius of [3000, 8000]) {
      const around = `(around:${radius},${center.lat.toFixed(5)},${center.lng.toFixed(5)})`;
      const elements = await overpass(`[out:json][timeout:20];nwr["name"~"${nameRegex(words)}",i]${around};out center 80;`);
      places = tidy(elements.map((el) => {
        const lat = el.lat ?? el.center?.lat;
        const lng = el.lon ?? el.center?.lon;
        return lat == null || !el.tags?.name ? null
          : { name: el.tags.name, addr: shortAddr(el.tags), hours: el.tags.opening_hours || "", geo: [lat, lng] };
      }).filter(Boolean));
      if (places.length >= MIN_RESULTS) break;
    }
  } catch {
    // Overpass quá tải: Nominatim tìm theo từng từ khoá trong khung ~8 km
    const d = 0.07;
    const viewbox = `${center.lng - d},${center.lat + d},${center.lng + d},${center.lat - d}`;
    const out = [];
    for (const [i, q] of words.slice(0, NOMI_WORDS).entries()) {
      if (i) await new Promise((r) => setTimeout(r, 1100));
      const params = new URLSearchParams({ q, format: "json", limit: "30", viewbox, bounded: "1", "accept-language": "vi", addressdetails: "1" });
      const res = await fetch(`${NOMINATIM}?${params}`);
      if (!res.ok) throw new Error("nominatim " + res.status);
      for (const h of await res.json()) {
        if (!h.name) continue;
        const a = h.address || {};
        out.push({ name: h.name, addr: [a.house_number, a.road].filter(Boolean).join(" "), hours: "", geo: [Number(h.lat), Number(h.lon)] });
      }
    }
    places = tidy(out);
    radius = 8000;
  }
  const result = { places, radiusKm: radius / 1000 };
  cache.set(key, result);
  return result;
}

/** Địa chỉ ngắn từ thẻ OpenStreetMap: "12 Lê Lợi" (có thể rỗng). */
function shortAddr(tags) {
  return [tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" ");
}

/**
 * Tìm tối đa 10 quán bán món `dish` quanh `center`, gần trước xa sau.
 * Trả về { places: [{ name, addr, hours, geo, km }], radiusKm }.
 */
export async function findFoodNear(dish, center) {
  const key = `${dish}|${center.lat.toFixed(3)}|${center.lng.toFixed(3)}`;
  if (cache.has(key)) return cache.get(key);

  let places = [];
  let radius = RADII[0];
  try {
    for (radius of RADII) {
      const elements = await overpass(buildQuery(dish, center, radius));
      places = finish(
        elements
          .map((el) => {
            const lat = el.lat ?? el.center?.lat;
            const lng = el.lon ?? el.center?.lon;
            if (lat == null || !el.tags?.name) return null;
            return { name: el.tags.name, addr: shortAddr(el.tags), hours: el.tags.opening_hours || "", geo: [lat, lng] };
          })
          .filter(Boolean),
        center,
        dish,
      );
      if (places.length >= MIN_RESULTS) break;
    }
    // Overpass chạy được nhưng ít quán: thêm kết quả tìm theo tên của Nominatim cho đủ
    if (places.length < MIN_RESULTS) {
      try { places = finish([...places, ...(await nominatimFood(dish, center))], center, dish); } catch { /* giữ kết quả Overpass */ }
    }
  } catch {
    // Overpass quá tải: tìm theo tên bằng Nominatim (lỗi nữa thì để lỗi bay ra cho giao diện báo "Thử lại")
    places = finish(await nominatimFood(dish, center), center, dish);
    radius = 5000;
  }
  const result = { places, radiusKm: radius / 1000 };
  cache.set(key, result);
  return result;
}
