// Tạo link tìm kiếm Google Maps. Không cần khoá API, không tốn phí:
// link chỉ mở trang Google Maps với từ khoá và khu vực đã chọn sẵn.

import { TEXTS } from "../data/texts.js?v=202612042207";
import { CITY, cityOf } from "../data/labels.js?v=202612042207";

const SEARCH = "https://www.google.com/maps/search/";

/** Mức zoom 13 hiển thị vùng khoảng 10 km quanh tâm bản đồ. */
const ZOOM_10KM = 13;

const searchLink = (text) => `${SEARCH}?api=1&query=${encodeURIComponent(text)}`;

/**
 * Link cho một lựa chọn (nút "Mở Google Maps" và khung danh sách).
 *  - Tab Ăn gì: tìm quán bán món theo thành phố đang chọn, hoặc quanh vị trí ("Gần tôi").
 *  - Tab Đi đâu: tìm theo tên địa điểm kèm tên thành phố của nó.
 *  - Tab Làm gì: hoạt động có từ khoá tìm chỗ (nearby) thì tìm chỗ gần đây.
 */
export function mapsUrl(item, mode, { city = "all", coords = null } = {}) {
  if (mode === "an") return foodUrl(item.name, city, coords);
  // Chỗ lấy từ bản đồ (tab Đi đâu, Gần tôi): mở đúng toạ độ, vì tên có thể trùng ở nơi khác
  if (item.osm && item.geo) return placeUrl(item.name, item.geo);
  if (item.nearby?.length) return searchLink(item.nearby[0] + " gần đây");
  // Loại chỗ ở đâu cũng có (rạp phim, TTTM...): tìm quanh vị trí người dùng, không gắn TP.HCM
  if (mode === "di" && item.anywhere) return nearbyUrl(item.name, coords);
  if (mode === "di") return searchLink(`${item.name}, ${CITY[cityOf(item)].name}`);
  return searchLink(item.name + TEXTS[mode].mapsSuffix);
}

/**
 * Tìm `query` quanh người dùng.
 * Có vị trí: mở bản đồ đặt tâm tại vị trí đó, vùng khoảng 10 km.
 * Chưa có: để Google tự đoán "gần đây" theo vị trí của trình duyệt.
 */
export function nearbyUrl(query, coords) {
  if (!coords) return searchLink(query + " gần đây");
  const at = `@${coords.lat.toFixed(5)},${coords.lng.toFixed(5)},${ZOOM_10KM}z`;
  return `${SEARCH}${encodeURIComponent(query)}/${at}`;
}

/**
 * Tìm quán bán món `name` (tab Ăn gì).
 * Đã chọn thành phố: tìm trong thành phố đó. "Gần tôi" (city = "all"): tìm quanh vị trí người dùng.
 */
export function foodUrl(name, city, coords) {
  // Chọn thành phố: tìm "ngon nổi tiếng" để Google Maps ưu tiên quán được đánh giá cao
  if (city && city !== "all" && CITY[city]) return searchLink(`${name} ngon nổi tiếng ${CITY[city].name}`);
  return nearbyUrl(name, coords);
}

/**
 * Quán được đánh giá cao: tìm "<món> ngon nổi tiếng" quanh `coords` trên Google Maps.
 * Google tự xếp quán theo độ liên quan và đánh giá, người dùng thấy số sao / lượt đánh giá thật, web không tốn phí.
 */
export function topRatedUrl(name, coords) {
  return nearbyUrl(`${name} ngon nổi tiếng`, coords);
}

/** Mở một quán nổi tiếng: tìm "tên quán, thành phố" trên Google Maps. */
export function famousUrl(name, cityName) {
  return searchLink(`${name}, ${cityName}`);
}

/** Mở đúng một quán: tìm theo tên, bản đồ đặt tâm ngay toạ độ quán (zoom sát). */
export function placeUrl(name, [lat, lng]) {
  return `${SEARCH}${encodeURIComponent(name)}/@${lat.toFixed(6)},${lng.toFixed(6)},18z`;
}

/** Tìm `query` quanh một địa điểm, ví dụ "nhà hàng Hàn Quốc gần Dinh Độc Lập, TP.HCM". */
export function nearPlaceUrl(query, place) {
  return searchLink(`${query} gần ${place.name}, ${CITY[cityOf(place)].name}`);
}
