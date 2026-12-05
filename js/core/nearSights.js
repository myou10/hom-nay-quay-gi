// Tab Đi đâu, "📍 Gần tôi": thêm chỗ đi chơi THẬT quanh vị trí người dùng, lấy từ OpenStreetMap,
// trộn với địa điểm soạn sẵn (places.js) để ở đâu cũng có gợi ý gần, không chỉ TP.HCM.
//
// Hai nguồn, cùng là OpenStreetMap:
//   1) sightsVN.js: lấy sẵn quanh mọi tỉnh lỵ / thành phố (tools/build-sights.mjs) — có ngay, không cần máy chủ bản đồ;
//   2) gọi bản đồ trực tiếp (Overpass / Photon) — chỉ khi nguồn 1 vẫn chưa đủ MIN_NEAR chỗ (vd vùng xa tỉnh lỵ).
// Không đủ MIN_NEAR chỗ trong NEAR_KM thì nới dần bán kính (RADII) cho đủ; kết quả ghi "cách bạn … km".
//
// Chỗ lấy từ bản đồ không có ảnh; có tên, loại chỗ, địa chỉ (nếu bản đồ có), khoảng cách và vài gợi ý
// "làm gì ở đây" chung theo loại chỗ. Mỗi chỗ có cờ `osm: true` (catalog.js không lọc khoảng cách lại).
// Lưu tạm theo vị trí (làm tròn ~1 km) nên không tính / gọi lại khi đổi qua lại bộ lọc.

import { data, need } from "./data.js?v=202612060045";
import { NEAR_KM, XA_KM } from "../data/labels.js?v=202612060045";
import { distanceKm } from "../utils/geo.js?v=202612060045";

/** Tối đa chừng này chỗ lấy từ bản đồ (gần trước) */
const MAX_SIGHTS = 80;

/** "📍 Gần tôi" ở tab Đi đâu cần ít nhất chừng này lựa chọn (tính cả chỗ soạn sẵn) */
export const MIN_NEAR = 30;
/** Chờ máy chủ bản đồ tối đa bấy nhiêu (ms) khi dữ liệu lấy sẵn chưa đủ chỗ thật gần */
const LIVE_WAIT_MS = 8000;
/** Bán kính (km) thử lần lượt tới khi đủ MIN_NEAR chỗ */
const RADII = [NEAR_KM, 15, 20, 30, 50];

/** Loại chỗ trên OpenStreetMap → nhãn, kiểu (PLACE_TYPE), trong nhà?, gợi ý làm gì */
const KIND = {
  museum: { label: "Bảo tàng", types: ["vh"], indoor: true, todo: ["Xem trưng bày, đọc chú thích", "Chụp ảnh ở khu đẹp nhất"] },
  gallery: { label: "Phòng tranh", types: ["vh"], indoor: true, todo: ["Xem tranh, chọn bức mình thích nhất", "Hỏi xem có triển lãm mới không"] },
  arts_centre: { label: "Trung tâm nghệ thuật", types: ["vh"], indoor: true, todo: ["Xem lịch triển lãm, workshop", "Chụp ảnh check-in"] },
  theatre: { label: "Nhà hát", types: ["vh", "dem"], indoor: true, todo: ["Xem lịch diễn tối nay", "Đặt vé trước cho chắc"] },
  cinema: { label: "Rạp phim", types: ["chill", "dem"], indoor: true, todo: ["Chọn phim đang chiếu", "Mua bắp nước vào xem"] },
  mall: { label: "Trung tâm thương mại", types: ["chill"], indoor: true, todo: ["Dạo quanh, ăn uống", "Xem phim hoặc chơi game nếu có"] },
  park: { label: "Công viên", types: ["ngoai", "chill"], indoor: false, todo: ["Đi dạo, hít thở không khí", "Mang đồ ăn nhẹ ngồi chơi"] },
  garden: { label: "Vườn", types: ["ngoai", "chill"], indoor: false, todo: ["Ngắm cây, chụp ảnh", "Ngồi nghỉ, đọc sách"] },
  nature_reserve: { label: "Khu thiên nhiên", types: ["ngoai"], indoor: false, todo: ["Đi bộ khám phá", "Mang nước, đội mũ"] },
  marketplace: { label: "Chợ", types: ["chill"], indoor: false, todo: ["Dạo chợ, ăn vặt món địa phương", "Mua ít đặc sản làm quà", "Mang tiền mặt lẻ"] },
  supermarket: { label: "Siêu thị", types: ["chill"], indoor: true, todo: ["Dạo mua đồ ăn vặt, đặc sản đóng gói", "Ghé khu ẩm thực nếu có"] },
  beach: { label: "Bãi biển", types: ["ngoai"], indoor: false, todo: ["Tắm biển, dạo bờ cát", "Đi sáng sớm hoặc chiều mát", "Ngắm hoàng hôn"] },
  worship: { label: "Chùa, đền, nhà thờ", types: ["vh"], indoor: false, todo: ["Tham quan kiến trúc, chụp ảnh", "Ăn mặc lịch sự, giữ yên lặng"] },
  waterfall: { label: "Thác nước", types: ["ngoai"], indoor: false, todo: ["Ngắm thác, chụp ảnh", "Mang giày bám tốt, cẩn thận đá trơn"] },
  cave_entrance: { label: "Hang động", types: ["ngoai"], indoor: false, todo: ["Vào hang tham quan", "Mang đèn pin, giày bám tốt"] },
  lake: { label: "Hồ", types: ["ngoai", "chill"], indoor: false, todo: ["Đi dạo quanh hồ", "Ngồi ngắm hoàng hôn"] },
  peak: { label: "Núi", types: ["ngoai"], indoor: false, todo: ["Leo núi, ngắm cảnh từ trên cao", "Đi sớm, mang đủ nước"] },
  camp_site: { label: "Khu cắm trại", types: ["ngoai"], indoor: false, todo: ["Cắm trại, nướng đồ ăn", "Hỏi trước giá thuê lều"] },
  picnic_site: { label: "Điểm dã ngoại", types: ["ngoai", "chill"], indoor: false, todo: ["Mang đồ ăn đi picnic", "Nhớ mang túi gom rác"] },
  water_park: { label: "Công viên nước", types: ["ngoai"], indoor: false, todo: ["Chơi trò trượt nước", "Nhớ mang đồ bơi, kem chống nắng"] },
  zoo: { label: "Sở thú", types: ["ngoai"], indoor: false, todo: ["Xem thú, cho thú ăn nếu được phép", "Đi buổi sáng cho mát"] },
  aquarium: { label: "Thuỷ cung", types: ["vh"], indoor: true, todo: ["Xem cá, đường hầm kính", "Hỏi giờ cho cá ăn"] },
  theme_park: { label: "Khu vui chơi", types: ["ngoai"], indoor: false, todo: ["Chơi các trò cảm giác mạnh", "Xem giờ mở cửa trước khi đi"] },
  viewpoint: { label: "Điểm ngắm cảnh", types: ["ngoai"], indoor: false, todo: ["Ngắm cảnh, chụp ảnh", "Đi lúc hoàng hôn cho đẹp"] },
  attraction: { label: "Điểm tham quan", types: ["vh", "ngoai"], indoor: false, todo: ["Tham quan, chụp ảnh", "Tìm hiểu câu chuyện của nơi này"] },
  monument: { label: "Tượng đài", types: ["vh", "ngoai"], indoor: false, todo: ["Ghé ngắm, chụp ảnh", "Dạo quanh khu vực"] },
  memorial: { label: "Khu tưởng niệm", types: ["vh"], indoor: false, todo: ["Tham quan, tìm hiểu lịch sử", "Giữ trật tự, ăn mặc lịch sự"] },
  castle: { label: "Di tích", types: ["vh", "ngoai"], indoor: false, todo: ["Tham quan, tìm hiểu lịch sử", "Chụp ảnh kiến trúc"] },
  ruins: { label: "Di tích", types: ["vh", "ngoai"], indoor: false, todo: ["Tham quan, tìm hiểu lịch sử", "Chụp ảnh kiến trúc"] },
};

/** Nhãn "Chùa, đền, nhà thờ" cụ thể hơn theo tên */
function worshipLabel(name) {
  const n = name.toLowerCase();
  if (/^(chùa|tịnh xá|thiền viện|tu viện)/.test(n)) return "Chùa";
  if (/^(đền|miếu|đình|phủ|lăng)/.test(n)) return "Đền, đình";
  if (/nhà thờ|giáo xứ|thánh đường|church|cathedral/.test(n)) return "Nhà thờ";
  if (/thánh thất|tòa thánh|toà thánh/.test(n)) return "Thánh thất";
  return "Nơi thờ tự";
}

/** Chuẩn hoá tên để so trùng: bỏ dấu, chữ thường, bỏ ký tự lạ */
const plain = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Tên địa điểm soạn sẵn (places.js), tạo lúc cần vì places.js nạp sau (core/data.js) */
let curated = null;

let loaded = { key: "", items: [] };

const keyOf = (me) => `${me.lat.toFixed(2)},${me.lng.toFixed(2)}`;

/** Chỗ lấy từ bản đồ cho vị trí `me` (rỗng nếu chưa tải xong / vị trí khác). */
export function nearSightItems(me) {
  return me && loaded.key === keyOf(me) ? loaded.items : [];
}

/** Đã có (hoặc đang có) dữ liệu cho vị trí này chưa */
export const hasNearSights = (me) => loaded.key === keyOf(me);

/** Đổi một chỗ { name, kind, addr, geo, km } thành mục của tab Đi đâu */
function toItem(p) {
  const k = KIND[p.kind];
  const label = p.kind === "worship" ? worshipLabel(p.name) : k.label;
  const far = p.km > NEAR_KM ? `, cách bạn khoảng ${Math.round(p.km)} km` : " gần bạn";
  return {
    name: p.name, osm: true, kind: p.kind, addr: p.addr || "", geo: p.geo,
    types: k.types, indoor: k.indoor, price: 1, todo: k.todo,
    desc: `${label}${far} (theo bản đồ OpenStreetMap).`,
  };
}

/** Số chỗ soạn sẵn (places.js) tính là "Gần tôi" quanh `me` (cùng luật với catalog.js) */
function curatedNear(me) {
  return data.places.filter((p) => !p.geo || distanceKm(me, p.geo) <= (p.types?.includes("xa") ? XA_KM : NEAR_KM)).length;
}

/** Lọc trùng, sắp gần trước, lấy tới khi đủ `need` chỗ (nới bán kính theo RADII). */
function pickNear(raw, me, need) {
  const seen = new Set();
  const list = raw
    .filter((p) => KIND[p.kind])
    .map((p) => ({ ...p, km: distanceKm(me, p.geo) }))
    .filter((p) => p.km <= RADII[RADII.length - 1])
    .sort((a, b) => a.km - b.km)
    // bỏ chỗ trùng tên với nhau hoặc trùng địa điểm soạn sẵn (giữ bản soạn sẵn vì có ảnh, gợi ý)
    .filter((p) => { const k = plain(p.name); return k && !curated.has(k) && !seen.has(k) && seen.add(k); });
  // Bán kính nhỏ nhất đủ chỗ; trong bán kính đó lấy hết (tối đa MAX_SIGHTS)
  const r = RADII.find((km) => list.filter((p) => p.km <= km).length >= need) ?? RADII[RADII.length - 1];
  return list.filter((p) => p.km <= Math.max(r, NEAR_KM)).slice(0, Math.max(MAX_SIGHTS, need));
}

/**
 * Tải chỗ đi chơi quanh `me`, đủ để "Gần tôi" có ít nhất MIN_NEAR lựa chọn. Trả về số chỗ thêm được.
 * Dữ liệu lấy sẵn có ngay; chỉ gọi bản đồ khi vẫn thiếu. Gọi bản đồ lỗi mà dữ liệu lấy sẵn đã có chỗ
 * thì không ném lỗi (dùng phần đã có); không có gì cả thì ném lỗi (lần sau gọi lại sẽ thử lại).
 */
export async function loadNearSights(me) {
  const key = keyOf(me);
  if (loaded.key === key) return loaded.items.length;
  await need("places", "sightsVN");
  curated ||= new Set(data.places.map((p) => plain(p.name)));
  const want = Math.max(0, MIN_NEAR - curatedNear(me));
  const snapshot = data.sightsVN.map(([name, kind, lat, lng, addr]) => ({ name, kind, addr, geo: [lat, lng] }));
  let picked = pickNear(snapshot, me, want);
  // Đủ chỗ trong NEAR_KM rồi thì thôi, khỏi gọi máy chủ bản đồ (hay chậm)
  const enoughClose = picked.filter((p) => p.km <= NEAR_KM).length >= want;
  if (!enoughClose) {
    try {
      await need("osm");
      // Máy chủ bản đồ hay chậm: chờ tối đa LIVE_WAIT_MS rồi dùng luôn dữ liệu lấy sẵn
      const live = await Promise.race([
        data.osm.findSightsNear(me, NEAR_KM * 1000),
        new Promise((_, reject) => setTimeout(() => reject(new Error("Bản đồ chậm")), LIVE_WAIT_MS)),
      ]);
      picked = pickNear([...snapshot, ...live], me, want);
    } catch (err) {
      if (!picked.length) throw err;
    }
  }
  loaded = { key, items: picked.map(toItem) };
  return loaded.items.length;
}
