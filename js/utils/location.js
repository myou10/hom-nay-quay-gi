// Vị trí của người dùng: lấy từ GPS của trình duyệt (khi họ bấm "Dùng vị trí hiện tại")
// hoặc từ địa chỉ họ tự gõ (đổi thành toạ độ qua OpenStreetMap, xem osm.js).
// Vị trí chỉ giữ trong bộ nhớ lúc trang đang mở: không lưu vào máy. Toạ độ được gửi tới
// các dịch vụ bản đồ mở (OpenStreetMap: Nominatim, Overpass; Photon của Komoot) để tìm quán gần đó, và đưa vào link Google Maps khi người dùng tự bấm mở.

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

/** Lý do lần lấy vị trí gần nhất thất bại (để hiện cho người dùng), hoặc "" */
let lastError = "";
export function locationError() {
  return lastError;
}

/** Đổi mã lỗi của trình duyệt thành lời giải thích dễ hiểu. */
function explain(err) {
  if (!err) return "Trình duyệt này không hỗ trợ lấy vị trí.";
  if (err.code === 1) {
    return "Trình duyệt đang chặn quyền vị trí cho trang này. Bấm biểu tượng ổ khoá cạnh địa chỉ web → Vị trí → Cho phép, rồi tải lại trang.";
  }
  if (err.code === 2) {
    return "Máy chưa xác định được vị trí (máy bàn hoặc cắm dây mạng thường không có GPS / Wi-Fi để định vị). Hãy bật Wi-Fi rồi thử lại, hoặc gõ địa chỉ.";
  }
  return "Chờ lâu quá mà máy chưa trả về vị trí. Thử lại lần nữa, hoặc gõ địa chỉ cho nhanh.";
}

/** Gọi getCurrentPosition một lần với tuỳ chọn cho trước; trả về Promise<{pos} | {err}>. */
function tryOnce(options) {
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition((pos) => resolve({ pos }), (err) => resolve({ err }), options);
  });
}

/**
 * Chạy cùng lúc nhiều lần hỏi vị trí, lấy lần nào ra vị trí trước.
 * Tất cả đều lỗi thì trả lỗi (ưu tiên lỗi "bị chặn quyền" để giải thích đúng).
 */
function firstFix(optionsList) {
  return new Promise((resolve) => {
    const errors = [];
    let done = false;
    for (const options of optionsList) {
      tryOnce(options).then((r) => {
        if (done) return;
        if (r.pos || r.err.code === 1) { done = true; resolve(r); return; } // có vị trí, hoặc bị chặn: dừng luôn
        errors.push(r.err);
        if (errors.length === optionsList.length) { done = true; resolve({ err: errors[errors.length - 1] }); }
      });
    }
  });
}

/**
 * Hỏi trình duyệt vị trí hiện tại. Trả về {lat, lng} hoặc null (lý do xem locationError()).
 * Hỏi cùng lúc hai kiểu, lấy kiểu nào trả về trước:
 *  - nhanh: Wi-Fi / mạng, chấp nhận vị trí cũ trong 30 phút, chờ tối đa 12 giây;
 *  - chính xác: bật GPS / độ chính xác cao, chờ tối đa 20 giây.
 * Nên chờ lâu nhất khoảng 20 giây (trước đây hỏi lần lượt, có thể tới 40 giây).
 */
export async function requestLocation() {
  if (coords && label === "Vị trí hiện tại") return coords;
  lastError = "";
  if (!navigator.geolocation) {
    lastError = explain(null);
    return null;
  }
  const r = await firstFix([
    { enableHighAccuracy: false, timeout: 12000, maximumAge: 30 * 60 * 1000 },
    { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
  ]);
  if (r.err) {
    lastError = explain(r.err);
    return null;
  }
  setLocation({ lat: r.pos.coords.latitude, lng: r.pos.coords.longitude }, "Vị trí hiện tại");
  return coords;
}
