// Nạp dữ liệu theo nhu cầu (dynamic import) để trang mở nhanh.
//
// Lúc mở trang (tab mặc định "Ăn gì") chỉ cần foods.js. Các file lớn khác chỉ tải khi cần:
//   places      – tab Đi đâu (và "Làm ở đâu" của tab Làm gì)
//   activities  – tab Làm gì
//   venues      – "Làm ở đâu" của tab Làm gì
//   famous      – quán nổi tiếng trong vé kết quả tab Ăn gì
//   sightsVN    – chỗ đi chơi lấy sẵn từ bản đồ quanh mọi tỉnh (tab Đi đâu, "Gần tôi"; tools/build-sights.mjs)
//   osm         – gọi bản đồ mở (tìm quán, gợi ý địa chỉ); tự kéo theo foodSearch.js
// Trang ổn định rồi thì tải dần phần còn lại ở chế độ nền (preloadAll) để đổi tab không phải chờ.
//
// Đường dẫn import() phải có cùng số ?v=... với các import tĩnh: tools/set-version.mjs đổi cả hai.

import { FOODS } from "../data/foods.js?v=202612060045";

const LOADERS = {
  places: () => import("../data/places.js?v=202612060045").then((m) => m.PLACES),
  activities: () => import("../data/activities.js?v=202612060045").then((m) => m.ACTIVITIES),
  venues: () => import("../data/venues.js?v=202612060045").then((m) => m.VENUES),
  famous: () => import("../data/famous.js?v=202612060045"),
  osm: () => import("../utils/osm.js?v=202612060045"),
  sightsVN: () => import("../data/sightsVN.js?v=202612060045").then((m) => m.SIGHTS_VN),
};

/** Dữ liệu đã nạp (null = chưa nạp). famous / osm là cả module. */
export const data = { foods: FOODS, places: null, activities: null, venues: null, famous: null, osm: null, sightsVN: null };

const pending = {};

/** Nạp các phần còn thiếu. Lỗi mạng thì lần gọi sau sẽ thử lại. */
export function need(...keys) {
  return Promise.all(keys.map((k) => {
    if (data[k]) return data[k];
    pending[k] ||= LOADERS[k]()
      .then((v) => { data[k] = v; return v; })
      .finally(() => { delete pending[k]; });
    return pending[k];
  }));
}

/** Các phần này đã nạp xong chưa */
export const has = (...keys) => keys.every((k) => data[k]);

/** Dữ liệu cần để dựng vòng quay của từng tab */
const TAB_DATA = { an: [], di: ["places"], lam: ["activities"] };
/** Dữ liệu cần thêm để hiện vé kết quả của từng tab */
export const RESULT_DATA = { an: ["famous"], di: [], lam: ["places", "venues"] };

export const tabReady = (mode) => has(...TAB_DATA[mode]);
export const loadTab = (mode) => need(...TAB_DATA[mode]);

/** Danh sách có sẵn của một tab (rỗng nếu chưa nạp) */
export function baseItems(mode) {
  return (mode === "an" ? data.foods : mode === "di" ? data.places : data.activities) || [];
}

/**
 * Trang đã ổn định: tải dần phần còn lại lúc trình duyệt rảnh, lần lượt từng phần
 * (thứ quan trọng trước: vé kết quả tab Ăn gì, bản đồ, rồi tới 2 tab còn lại).
 * @param {(key: string) => void} onLoaded gọi sau khi một phần nạp xong
 */
export function preloadAll(onLoaded = () => {}) {
  const order = ["famous", "osm", "places", "sightsVN", "activities", "venues"];
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 300));
  const next = () => {
    const k = order.shift();
    if (!k) return;
    need(k).then(() => onLoaded(k), () => {}).finally(() => idle(next, { timeout: 3000 }));
  };
  idle(next, { timeout: 3000 });
}
