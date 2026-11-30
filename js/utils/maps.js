// Tạo link tìm kiếm Google Maps cho một lựa chọn.

import { TEXTS } from "../data/texts.js";

/**
 * Nếu lựa chọn có `query` (hoạt động có ở nhiều nơi như karaoke) thì tìm chỗ gần bạn,
 * còn lại tìm theo tên kèm hậu tố của tab (" gần đây" / " TP.HCM").
 */
export function mapsUrl(item, mode) {
  const text = item.query ? item.query + " gần đây" : item.name + TEXTS[mode].mapsSuffix;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(text)}`;
}
