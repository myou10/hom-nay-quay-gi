// Vị trí của người dùng, chỉ lấy khi họ bấm "Dùng vị trí của tôi".
// Vị trí chỉ giữ trong bộ nhớ lúc trang đang mở: không lưu vào máy, không gửi đi đâu,
// ngoài việc được đưa vào link Google Maps khi người dùng tự bấm mở.

let coords = null;

/** Vị trí đã lấy được trước đó (hoặc null). */
export function savedLocation() {
  return coords;
}

/** Hỏi trình duyệt vị trí hiện tại. Trả về {lat, lng} hoặc null nếu bị từ chối / lỗi. */
export function requestLocation() {
  if (coords) return Promise.resolve(coords);
  if (!navigator.geolocation) return Promise.resolve(null);
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        resolve(coords);
      },
      () => resolve(null),
      { timeout: 10000, maximumAge: 10 * 60 * 1000 },
    );
  });
}
