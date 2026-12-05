// Lấy sẵn chỗ đi chơi có tên trên OpenStreetMap quanh mọi tỉnh lỵ / thành phố, lưu vào js/data/sightsVN.js.
//
// Vì sao: tab Đi đâu "📍 Gần tôi" trước đây chỉ có 7–20 chỗ soạn sẵn ở nhiều tỉnh; phần lấy thêm từ bản đồ
// lúc người dùng mở web hay chậm / không trả lời. Lấy sẵn một lần thì web có đủ chỗ mà không phụ thuộc máy chủ bản đồ.
// Cùng nguồn dữ liệu web đang dùng (OpenStreetMap qua Overpass), không thêm dịch vụ mới.
//
// Cách dùng (thư mục gốc dự án):
//   Nhanh, nên dùng: lọc từ file bản đồ tải về, xem tools/extract-osm.py, rồi
//     node tools/build-sights.mjs --from <file .json do extract-osm.py tạo>
//   Hoặc hỏi thẳng máy chủ Overpass (chậm, hay lỗi khi máy chủ quá tải; chạy lại để lấy tiếp phần thiếu):
//     node tools/build-sights.mjs
// Chạy lại khi muốn cập nhật dữ liệu. Dữ liệu © OpenStreetMap contributors (ODbL).

import { writeFileSync, readFileSync, existsSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Kết quả từng phần lưu tạm ở đây để chạy lại thì tiếp tục, không hỏi lại máy chủ (xoá thư mục này khi xong)
const CACHE = process.env.SIGHTS_CACHE || join(tmpdir(), "hnqg-sights-cache");
const PARTIAL = process.argv.includes("--partial"); // vẫn ghi file khi còn vài nơi chưa lấy được
// --from <file.json>: dùng chỗ đã lọc sẵn từ file bản đồ tải về (tools/extract-osm.py) thay vì hỏi Overpass
const fromIdx = process.argv.indexOf("--from");
const LOCAL = fromIdx > 0 ? JSON.parse(readFileSync(process.argv[fromIdx + 1], "utf8")) : null;
if (!LOCAL) mkdirSync(CACHE, { recursive: true });

/** Khoảng cách (km) giữa hai toạ độ */
function km(aLat, aLng, bLat, bLng) {
  const r = Math.PI / 180;
  const x = Math.sin(((bLat - aLat) * r) / 2) ** 2 +
    Math.cos(aLat * r) * Math.cos(bLat * r) * Math.sin(((bLng - aLng) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
}

/** Tâm các tỉnh lỵ / thành phố / điểm du lịch: [tên, vĩ độ, kinh độ]. Bán kính lấy: RADIUS_KM. */
const CENTERS = [
  // Thành phố lớn, điểm du lịch (trùng CITY trong labels.js)
  ["TP.HCM", 10.7769, 106.7009], ["TP.HCM - Thủ Đức", 10.85, 106.77], ["TP.HCM - Bình Tân", 10.75, 106.6],
  ["Hà Nội", 21.0285, 105.8542], ["Hà Nội - Cầu Giấy", 21.035, 105.79], ["Hà Nội - Long Biên", 21.04, 105.89],
  ["Đà Nẵng", 16.0678, 108.2208], ["Huế", 16.4637, 107.5909], ["Hải Phòng", 20.8449, 106.6881],
  ["Cần Thơ", 10.0341, 105.788], ["Nha Trang", 12.2388, 109.1967], ["Đà Lạt", 11.9404, 108.4583],
  ["Sa Pa", 22.3364, 103.8438], ["Hạ Long", 20.9545, 107.0635], ["Ninh Bình", 20.2506, 105.9745],
  ["Hà Giang", 22.8233, 104.9836], ["Lạng Sơn", 21.8537, 106.7615], ["Cao Bằng", 22.6657, 106.2577],
  ["Mộc Châu", 20.8473, 104.6354], ["Điện Biên Phủ", 21.386, 103.023], ["Thái Nguyên", 21.5942, 105.8482],
  ["Bắc Ninh", 21.1861, 106.0763], ["Nam Định", 20.42, 106.1683], ["Thanh Hóa", 19.8067, 105.7852],
  ["Vinh", 18.6796, 105.6813], ["Đồng Hới", 17.4689, 106.6223], ["Đông Hà", 16.8163, 107.1003],
  ["Hội An", 15.8801, 108.338], ["Quảng Ngãi", 15.1205, 108.7923], ["Quy Nhơn", 13.7765, 109.2237],
  ["Tuy Hòa", 13.0955, 109.3209], ["Phan Rang", 11.5675, 108.9886], ["Phan Thiết", 10.9289, 108.1021],
  ["Kon Tum", 14.3497, 108.0005], ["Pleiku", 13.9833, 108.0], ["Buôn Ma Thuột", 12.6667, 108.0378],
  ["Vũng Tàu", 10.346, 107.0843], ["Côn Đảo", 8.6833, 106.6086], ["Biên Hòa", 10.9574, 106.8427],
  ["Thủ Dầu Một", 10.9804, 106.6519], ["Tây Ninh", 11.3101, 106.0983], ["Mỹ Tho", 10.36, 106.36],
  ["Bến Tre", 10.2434, 106.3756], ["Vĩnh Long", 10.2537, 105.9722], ["Sa Đéc", 10.2899, 105.7569],
  ["Châu Đốc", 10.7053, 105.1166], ["Hà Tiên", 10.3833, 104.4833], ["Phú Quốc", 10.2167, 103.9667],
  ["Sóc Trăng", 9.6025, 105.9739], ["Bạc Liêu", 9.2941, 105.7278], ["Cà Mau", 9.1769, 105.1524],
  // Tỉnh lỵ còn lại (63 tỉnh cũ)
  ["Lào Cai", 22.4856, 103.9707], ["Yên Bái", 21.7229, 104.9113], ["Tuyên Quang", 21.8233, 105.2181],
  ["Bắc Kạn", 22.147, 105.8348], ["Lai Châu", 22.3964, 103.4582], ["Sơn La", 21.3256, 103.9188],
  ["Hòa Bình", 20.8172, 105.3376], ["Việt Trì", 21.3227, 105.4019], ["Vĩnh Yên", 21.3089, 105.6049],
  ["Bắc Giang", 21.2731, 106.1946], ["Hải Dương", 20.9373, 106.3146], ["Hưng Yên", 20.6464, 106.0511],
  ["Thái Bình", 20.4463, 106.3366], ["Phủ Lý", 20.5411, 105.9139], ["Móng Cái", 21.5246, 107.9663],
  ["Uông Bí", 21.0358, 106.7705], ["Hà Tĩnh", 18.3428, 105.9057], ["Tam Kỳ", 15.5736, 108.474],
  ["Gia Nghĩa", 12.0042, 107.6907], ["Bảo Lộc", 11.5481, 107.8077], ["Đồng Xoài", 11.5349, 106.8832],
  ["Bà Rịa", 10.4963, 107.1684], ["Tân An", 10.5359, 106.4137], ["Cao Lãnh", 10.4602, 105.6329],
  ["Long Xuyên", 10.3864, 105.4352], ["Rạch Giá", 10.0125, 105.0809], ["Vị Thanh", 9.7842, 105.4701],
  ["Trà Vinh", 9.9347, 106.3453], ["Cam Ranh", 11.9214, 109.1591], ["Sầm Sơn", 19.7333, 105.9],
  ["Cửa Lò", 18.8167, 105.7167], ["Mũi Né", 10.9333, 108.2833], ["Hồ Tràm", 10.4833, 107.4],
];

const RADIUS_KM = 25;
/** Vùng thưa (ít hơn SPARSE chỗ trong RADIUS_KM): lấy rộng tới WIDE_KM — web cũng nới tới 50 km (RADII trong nearSights.js) */
const SPARSE = 40;
const WIDE_KM = 50;
/** Tối đa chừng này chỗ mỗi tâm (chỗ đáng đi hơn lấy trước, xem score) */
const PER_CENTER = 90;

const MIRRORS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];
// Chỉ tên công cụ chung, không có thông tin cá nhân
const UA = "hom-nay-quay-gi-build/1.0 (static site data build)";

/** Loại chỗ lấy về: [khoá OSM, regex giá trị]. Chùa / đền / nhà thờ chỉ lấy chỗ có bài Wikipedia/Wikidata (chỗ có tiếng). */
const QUERY_PARTS = [
  `nwr["tourism"~"^(museum|gallery|attraction|viewpoint|zoo|theme_park|aquarium|camp_site|picnic_site)$"]["name"]`,
  `nwr["leisure"~"^(park|garden|water_park|nature_reserve)$"]["name"]`,
  `nwr["amenity"~"^(marketplace|cinema|theatre|arts_centre)$"]["name"]`,
  `nwr["shop"~"^(mall|department_store|supermarket)$"]["name"]`,
  `nwr["historic"~"^(monument|memorial|castle|ruins|archaeological_site|fort)$"]["name"]`,
  `nwr["natural"~"^(beach|waterfall|cave_entrance)$"]["name"]`,
  `nwr["waterway"="waterfall"]["name"]`,
  `nwr["natural"="water"]["water"~"^(lake|reservoir)$"]["name"]`,
  `nwr["natural"="peak"]["name"]["wikidata"]`,
  `nwr["amenity"="place_of_worship"]["name"]["heritage"]`,
  // Chỉ chùa/đền/nhà thờ có trang Wikidata/Wikipedia (lọc thẳng theo thẻ: lọc theo mẫu tên thẻ làm máy chủ quá tải)
  `nwr["amenity"="place_of_worship"]["name"]["wikidata"]`,
  `nwr["amenity"="place_of_worship"]["name"]["wikipedia"]`,
];

/** Cửa hàng tiện lợi / siêu thị mini: không phải chỗ đi chơi */
const MINI_MART = /b[aá]ch h[oó]a xanh|co\.?op ?(food|smile|xtra)?\s*food|co\.?op smile|winmart\s*\+|vinmart\s*\+|circle ?k|ministop|family ?mart|7[- ]?eleven|gs25|kingfood|satra ?food|b'?s ?mart|cheers|tạp hóa|tap hoa|mini ?mart|minimart|bách hóa|cửa hàng|mini ?super|điện máy|di động|vlxd|vật liệu|xây dựng|nội thất|thiết bị|nhà thuốc|pharmacy/i;
/** Tên chung chung, không đi được (vd "Công viên", "Chợ", "Park") */
const TOO_GENERIC = /^(công viên|cong vien|park|chợ|cho|market|siêu thị|sieu thi|supermarket|vườn hoa|bãi biển|beach|sân chơi|playground|tượng đài|đài tưởng niệm|bia tưởng niệm|nhà văn hóa|quảng trường|hồ chí minh|hồ|núi|thác|hang|động|đồi|chùa|đền|nhà thờ)$/i;
/** Chỗ không hợp đi chơi dù gắn thẻ trên (nghĩa trang, sân chơi khu chung cư...) */
const NOT_FUN = /nghĩa trang|nghia trang|nghĩa địa|cemetery|bãi đỗ|parking|sân chơi khu|khu dân cư|trạm|bia ghi danh|bia tưởng niệm liệt sĩ xã|nhà bia|smartphone|điện thoại|solar|xe điện|công ty|cty|văn phòng|showroom|^bia |viba|ăng ten|antenna|^[a-z]{0,3}[ -]?\d+$/i;

/** Đổi thẻ OSM thành loại chỗ ngắn gọn dùng trong web (KIND trong js/core/nearSights.js) */
function kindOf(t) {
  if (t.shop === "mall" || t.shop === "department_store") return "mall";
  if (t.shop === "supermarket") return "supermarket";
  if (t.amenity === "marketplace") return "marketplace";
  if (t.amenity === "place_of_worship") return "worship";
  if (t.natural === "beach") return "beach";
  if (t.natural === "waterfall" || t.waterway === "waterfall") return "waterfall";
  if (t.natural === "cave_entrance") return "cave_entrance";
  // Chỉ trả loại web biết (KIND trong js/core/nearSights.js); thẻ phụ lạ (rừng, cây, vịnh...) thì xét thẻ khác
  const TOURISM = ["museum", "gallery", "attraction", "viewpoint", "zoo", "theme_park", "aquarium", "camp_site", "picnic_site"];
  if (TOURISM.includes(t.tourism)) return t.tourism;
  if (["park", "garden", "water_park", "nature_reserve"].includes(t.leisure)) return t.leisure;
  if (["cinema", "theatre", "arts_centre"].includes(t.amenity)) return t.amenity;
  if (t.historic === "archaeological_site" || t.historic === "fort") return "ruins";
  if (["monument", "memorial", "castle", "ruins"].includes(t.historic)) return t.historic;
  if (t.natural === "water") return "lake";
  if (t.natural === "peak") return "peak";
  return null;
}

/** Điểm "đáng đi": chỗ có Wikipedia/Wikidata, điểm du lịch rõ ràng lên trước; siêu thị, chùa nhỏ xuống sau */
function score(t, kind) {
  let s = 0;
  if (t.wikidata || t.wikipedia) s += 5;
  s += { attraction: 4, museum: 4, zoo: 4, theme_park: 4, aquarium: 4, water_park: 3, viewpoint: 3, beach: 3,
    nature_reserve: 3, waterfall: 4, cave_entrance: 3, peak: 2, lake: 2, camp_site: 2, picnic_site: 1, gallery: 2, park: 2, garden: 2, mall: 2, marketplace: 2, castle: 2, ruins: 2, monument: 1,
    memorial: 1, cinema: 1, theatre: 1, arts_centre: 1, worship: 1, supermarket: 0 }[kind] ?? 0;
  if (t["name:en"]) s += 1;
  if (t.website || t.opening_hours) s += 1;
  return s;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function overpass(query) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const url = MIRRORS[attempt % MIRRORS.length];
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": UA, Accept: "application/json" },
        body: "data=" + encodeURIComponent(query),
        signal: AbortSignal.timeout(70000),
      });
      const text = await res.text();
      // Máy chủ lỗi có khi vẫn trả 200 kèm trang báo lỗi (HTML/XML) thay vì JSON
      if (res.ok && text.trimStart().startsWith("{")) return JSON.parse(text).elements || [];
      console.warn(`  ${url} trả ${res.status}${text.includes("Error") ? " (máy chủ báo lỗi)" : ""}, thử lại…`);
    } catch (e) {
      console.warn(`  ${url} lỗi ${e.message}, thử lại…`);
    }
    await sleep(5000 * (attempt + 1));
  }
  return null; // để vòng chính bỏ qua nơi này, lần chạy sau thử lại
}

const plain = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function shortAddr(t) {
  const street = [t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" ");
  return [street, t["addr:district"] || t["addr:city"]].filter(Boolean).join(", ");
}

const GROUPS = [QUERY_PARTS.slice(0, 2), QUERY_PARTS.slice(2, 4), QUERY_PARTS.slice(4)];
const missing = new Set();
const all = new Map(); // khoá trùng: tên không dấu + toạ độ làm tròn ~1 km
for (const [i, [label, lat, lng]] of CENTERS.entries()) {
  const around = `(around:${RADIUS_KM * 1000},${lat},${lng})`;
  process.stdout.write(`[${i + 1}/${CENTERS.length}] ${label}… `);
  // Chia nhỏ câu hỏi (máy chủ quá tải hay lỗi với câu hỏi lớn)
  let elements = LOCAL ? LOCAL.filter((el) => km(lat, lng, el.lat, el.lon) <= RADIUS_KM) : [];
  if (LOCAL && elements.length < SPARSE) elements = LOCAL.filter((el) => km(lat, lng, el.lat, el.lon) <= WIDE_KM);
  if (!LOCAL) for (const [g, parts] of GROUPS.entries()) {
    const file = join(CACHE, `${i}-${g}.json`);
    let els = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
    if (!els) {
      const q = `[out:json][timeout:60];(${parts.map((p) => p + around + ";").join("")});out center tags;`;
      els = await overpass(q);
      if (els) writeFileSync(file, JSON.stringify(els));
      await sleep(2000); // nhẹ tay với máy chủ miễn phí
    }
    if (!els) missing.add(label);
    else elements.push(...els);
  }
  const picked = elements
    .map((el) => {
      const t = el.tags || {};
      const name = (t["name:vi"] || t.name || "").trim();
      const la = el.lat ?? el.center?.lat;
      const lo = el.lon ?? el.center?.lon;
      const kind = kindOf(t);
      if (!name || la == null || !kind || name.length < 3 || name.length > 80) return null;
      if (TOO_GENERIC.test(name) || NOT_FUN.test(name)) return null;
      if (kind === "supermarket" && MINI_MART.test(name)) return null;
      return { name, kind, lat: +la.toFixed(5), lng: +lo.toFixed(5), addr: shortAddr(t), s: score(t, kind) };
    })
    .filter(Boolean)
    .sort((a, b) => b.s - a.s)
    .slice(0, PER_CENTER);
  let added = 0;
  for (const p of picked) {
    const key = `${plain(p.name)}|${p.lat.toFixed(2)}|${p.lng.toFixed(2)}`;
    if (!all.has(key)) { all.set(key, p); added++; }
  }
  console.log(`${elements.length} chỗ, giữ ${picked.length}, mới ${added}`);
}

if (missing.size) {
  console.log(`Chưa lấy được ${missing.size} nơi: ${[...missing].join(", ")}. Chạy lại công cụ để lấy tiếp.`);
  if (!PARTIAL) process.exit(2);
}

// Bổ sung tay cho vùng bản đồ thưa (Sơn La, Mộc Châu, Bắc Kạn, Lạng Sơn): điểm nổi tiếng đã dò toạ độ qua Nominatim.
// Mỗi dòng: [tên, loại chỗ, vĩ độ, kinh độ]
const names = new Set([...all.values()].map((p) => plain(p.name)));
const extra = JSON.parse(readFileSync(new URL("./extra-sights.json", import.meta.url), "utf8"));
for (const [name, kind, lat, lng] of extra) {
  if (!names.has(plain(name))) all.set(`extra|${name}`, { name, kind, lat, lng, addr: "" });
}

const rows = [...all.values()].map((p) => [p.name, p.kind, p.lat, p.lng, p.addr].map((v, i) => (i === 4 && !v ? undefined : v)));
const body = rows.map((r) => JSON.stringify(r.filter((v, i) => i < 4 || v !== undefined))).join(",\n");
writeFileSync("js/data/sightsVN.js", `// Chỗ đi chơi có tên trên OpenStreetMap quanh các tỉnh lỵ / thành phố, lấy sẵn bằng tools/build-sights.mjs
// (đừng sửa tay, chạy lại công cụ để cập nhật). Dữ liệu © OpenStreetMap contributors, giấy phép ODbL.
// Mỗi dòng: [tên, loại chỗ (KIND trong js/core/nearSights.js), vĩ độ, kinh độ, địa chỉ ngắn nếu có]
export const SIGHTS_VN = [
${body}
];
`);
console.log(`Xong: ${rows.length} chỗ → js/data/sightsVN.js`);
