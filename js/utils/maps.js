// Tạo link tìm kiếm Google Maps. Không cần khoá API, không tốn phí:
// link chỉ mở trang Google Maps với từ khoá và khu vực đã chọn sẵn.

import { TEXTS } from "../data/texts.js";
import { AREA_QUERY } from "../data/labels.js";

const SEARCH = "https://www.google.com/maps/search/";

/** Mức zoom 13 hiển thị vùng khoảng 10 km quanh tâm bản đồ. */
const ZOOM_10KM = 13;

const searchLink = (text) => `${SEARCH}?api=1&query=${encodeURIComponent(text)}`;

/**
 * Link cho một lựa chọn (nút "Mở Google Maps" và khung danh sách).
 * Hoạt động có từ khoá tìm chỗ (nearby) thì tìm chỗ gần đây, còn lại tìm theo tên
 * kèm hậu tố của tab (" gần đây" / " TP.HCM").
 */
export function mapsUrl(item, mode, { area = "all", coords = null } = {}) {
  if (mode === "an") return foodUrl(item.name, area, coords);
  if (item.nearby?.length) return searchLink(item.nearby[0] + " gần đây");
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
 * Đã chọn khu vực: tìm trong khu đó. "Gần tôi": tìm quanh vị trí người dùng (hoặc "gần đây").
 */
export function foodUrl(name, area, coords) {
  if (area && area !== "all" && AREA_QUERY[area]) return searchLink(`${name} ${AREA_QUERY[area]}, TP.HCM`);
  return nearbyUrl(name, coords);
}

/** Mở đúng một quán: tìm theo tên, bản đồ đặt tâm ngay toạ độ quán (zoom sát). */
export function placeUrl(name, [lat, lng]) {
  return `${SEARCH}${encodeURIComponent(name)}/@${lat.toFixed(6)},${lng.toFixed(6)},18z`;
}

/** Tìm `query` quanh một địa điểm, ví dụ "nhà hàng Hàn Quốc gần Dinh Độc Lập, TP.HCM". */
export function nearPlaceUrl(query, placeName) {
  return searchLink(`${query} gần ${placeName}, TP.HCM`);
}
