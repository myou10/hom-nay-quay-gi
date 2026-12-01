// Tính và hiển thị khoảng cách giữa hai toạ độ.

const EARTH_KM = 6371;
const rad = (deg) => (deg * Math.PI) / 180;

/**
 * Khoảng cách đường chim bay (km) giữa vị trí {lat, lng} và toạ độ [vĩ độ, kinh độ].
 * Đi đường thực tế thường xa hơn một chút.
 */
export function distanceKm(from, [lat, lng]) {
  const dLat = rad(lat - from.lat);
  const dLng = rad(lng - from.lng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(from.lat)) * Math.cos(rad(lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.sqrt(a));
}

/** 0.05 -> "dưới 100 m", 0.4 -> "400 m", 3.25 -> "3,3 km" */
export function formatKm(km) {
  if (km < 0.1) return "dưới 100 m";
  if (km < 1) return `${Math.round(km * 10) * 100} m`;
  return `${km.toFixed(1).replace(".", ",")} km`;
}
