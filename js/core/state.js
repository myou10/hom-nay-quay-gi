// Trạng thái chung của ứng dụng: đang ở tab nào, bộ lọc, danh sách thích/loại...
// Các module khác đọc/sửa `state`, rồi gọi `persist(...)` cho phần cần lưu lại.

import { load, save } from "./storage.js?v=202612042207";

/** Đoán bữa ăn theo giờ hiện tại để chọn sẵn bộ lọc "Bữa". */
function mealByHour(hour) {
  if (hour >= 5 && hour < 10) return "s";
  if (hour < 14) return "t";
  if (hour < 17) return "x";
  return "c"; // từ 17 giờ tới sáng: "Tối" (món khuya cũng tính vào mục này)
}

export const state = {
  /** "an" = tab Ăn gì, "di" = tab Đi đâu, "lam" = tab Làm gì */
  mode: "an",

  /** Bộ lọc riêng cho từng tab. "all" nghĩa là không lọc. */
  filters: {
    // near: "near" = 📍 Gần tôi, "far" = 🎲 Khác (ngẫu nhiên gần / xa vị trí người dùng)
    // Ở tab Ăn gì, near không loại món nào, chỉ đổi chỗ tìm quán. special = false | "local" (đặc sản khu vực người dùng) | "other" (đặc sản vùng khác).
    an: { price: "all", meal: mealByHour(new Date().getHours()), kind: "all", near: "near", special: false, rain: false },
    // Ở tab Đi đâu, near lọc địa điểm theo khoảng cách tới người dùng (NEAR_KM)
    di: { price: "all", type: "all", near: "near", who: "all", rain: false },
    lam: { price: "all", cat: "all", who: "all", rain: false },
  },

  // ----- Dữ liệu người dùng, được lưu lại giữa các lần mở trang -----
  /** Tên các món/chỗ đã bấm "Thích" (ra nhiều hơn) */
  fav: load("fav", []),
  /** Tên các món/chỗ đã bấm "Không bao giờ ra nữa" */
  ban: load("ban", []),
  /** Lịch sử kết quả gần nhất, mới nhất đứng đầu */
  hist: load("hist", []),
  /** Mục người dùng tự thêm: { an: [{n, p}], di: [...], lam: [...] } */
  custom: { an: [], di: [], lam: [], ...load("custom", {}) },
  /**
   * Vòng quay của từng tab lấy từ đâu: "web" = danh sách web gợi ý + mục tự thêm,
   * "mine" = chỉ các mục người dùng tự nhập (chọn trong khung Danh sách)
   */
  source: { an: "web", di: "web", lam: "web", ...load("source", {}) },
  /** Bật thì các kết quả vừa ra gần đây sẽ ít ra lại */
  noRepeat: load("norep", true),
  /** Tổng số lần đã chốt được kết quả (vòng quay + bốc 3) */
  picks: load("picks", 0),

  // ----- Trạng thái tạm thời trên màn hình -----
  /** Các ô đang hiện trên vòng quay */
  slots: [],
  /** Kết quả đang hiện trong vé */
  current: null,
  /** Tab Ăn gì, chế độ "Khác": điểm ngẫu nhiên quanh người dùng để tìm quán cho kết quả đang hiện */
  farCenter: null,
};

// Tên khoá trong localStorage (giữ nguyên tên cũ để không mất dữ liệu đã lưu)
const STORAGE_KEY = { fav: "fav", ban: "ban", hist: "hist", custom: "custom", noRepeat: "norep", picks: "picks", source: "source" };

/** Lưu một phần của state vào localStorage. Ví dụ: persist("fav") */
export function persist(field) {
  save(STORAGE_KEY[field], state[field]);
}

/** Bộ lọc của tab đang mở */
export function currentFilters() {
  return state.filters[state.mode];
}
