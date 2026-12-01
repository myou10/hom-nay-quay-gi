// Vị trí của người dùng: lấy từ GPS của trình duyệt (khi họ bấm "Dùng vị trí hiện tại")
// hoặc từ địa chỉ họ tự gõ (đổi thành toạ độ qua OpenStreetMap, xem osm.js).
// Vị trí chỉ giữ trong bộ nhớ lúc trang đang mở: không lưu vào máy. Toạ độ được gửi tới
// OpenStreetMap để tìm quán gần đó, và đưa vào link Google Maps khi người dùng tự bấm mở.

let coords = null;
let label = "";
const listeners = new Set();

/** Vị trí đã có (hoặc null). */
export function savedLocation() {
  return coords;
}

/** Tên ngắn của vị trí để hiện lên màn hình, ví dụ "Vị trí hiện tại" hoặc địa chỉ đã gõ. */
export function locationLabel() {
  return label;
}

/** Gọi fn() mỗi khi vị trí đổi. */
export function onLocationChange(fn) {
  listeners.add(fn);
}

/** Đặt vị trí (vd từ địa chỉ người dùng gõ). Truyền null để xoá. */
export function setLocation(next, name = "") {
  coords = next;
  label = next ? name : "";
  for (const fn of listeners) fn(coords);
}

/** Hỏi trình duyệt vị trí hiện tại. Trả về {lat, lng} hoặc null nếu bị từ chối / lỗi. */
export function requestLocation() {
  if (coords && label === "Vị trí hiện tại") return Promise.resolve(coords);
  if (!navigator.geolocation) return Promise.resolve(null);
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }, "Vị trí hiện tại");
        resolve(coords);
      },
      () => resolve(null),
      { timeout: 10000, maximumAge: 10 * 60 * 1000 },
    );
  });
}
