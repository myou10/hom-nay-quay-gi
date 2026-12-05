// Tab Đi đâu, "📍 Gần tôi": thêm chỗ đi chơi THẬT quanh vị trí người dùng, lấy từ OpenStreetMap,
// trộn với địa điểm soạn sẵn (places.js) để ở đâu cũng có gợi ý gần, không chỉ TP.HCM.
//
// Chỗ lấy từ bản đồ không có ảnh; có tên, loại chỗ, địa chỉ (nếu bản đồ có), khoảng cách và vài gợi ý
// "làm gì ở đây" chung theo loại chỗ. Mỗi chỗ có cờ `osm: true`.
// Lưu tạm theo vị trí (làm tròn ~1 km) nên không gọi lại bản đồ khi đổi qua lại bộ lọc.

import { data, need } from "./data.js?v=202612051625";
import { NEAR_KM } from "../data/labels.js?v=202612051625";
import { distanceKm } from "../utils/geo.js?v=202612051625";

/** Tối đa chừng này chỗ lấy từ bản đồ (gần trước) */
const MAX_SIGHTS = 60;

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
  nature_reserve: { label: "Khu thiên nhiên", types: ["ngoai", "xa"], indoor: false, todo: ["Đi bộ khám phá", "Mang nước, đội mũ"] },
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

/**
 * Tải chỗ đi chơi quanh `me` (trong NEAR_KM). Trả về số chỗ thêm được.
 * Lỗi mạng / bản đồ bận thì ném lỗi (lần sau gọi lại sẽ thử lại).
 */
export async function loadNearSights(me) {
  const key = keyOf(me);
  if (loaded.key === key) return loaded.items.length;
  await need("osm", "places");
  curated ||= new Set(data.places.map((p) => plain(p.name)));
  const raw = await data.osm.findSightsNear(me, NEAR_KM * 1000);
  const seen = new Set();
  const items = raw
    .filter((p) => KIND[p.kind])
    .map((p) => ({ ...p, km: distanceKm(me, p.geo) }))
    .filter((p) => p.km <= NEAR_KM)
    .sort((a, b) => a.km - b.km)
    // bỏ chỗ trùng tên với nhau hoặc trùng địa điểm soạn sẵn (giữ bản soạn sẵn vì có ảnh, gợi ý)
    .filter((p) => { const k = plain(p.name); return k && !curated.has(k) && !seen.has(k) && seen.add(k); })
    .slice(0, MAX_SIGHTS)
    .map((p) => {
      const k = KIND[p.kind];
      return {
        name: p.name, osm: true, kind: p.kind, addr: p.addr, geo: p.geo,
        types: k.types, indoor: k.indoor, price: 1, todo: k.todo,
        desc: `${k.label} gần bạn (theo bản đồ OpenStreetMap).`,
      };
    });
  loaded = { key, items };
  return items.length;
}
