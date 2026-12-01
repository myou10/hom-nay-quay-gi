// Trạng thái chung của ứng dụng: đang ở tab nào, bộ lọc, danh sách thích/loại...
// Các module khác đọc/sửa `state`, rồi gọi `persist(...)` cho phần cần lưu lại.

import { load, save } from "./storage.js";

/** Đoán bữa ăn theo giờ hiện tại để chọn sẵn bộ lọc "Bữa". */
function mealByHour(hour) {
  if (hour >= 5 && hour < 10) return "s";
  if (hour < 14) return "t";
  if (hour < 17) return "x";
  if (hour < 21) return "c";
  return "k";
}

export const state = {
  /** "an" = tab Ăn gì, "di" = tab Đi đâu, "lam" = tab Làm gì */
  mode: "an",

  /** Bộ lọc riêng cho từng tab. "all" nghĩa là không lọc. */
  filters: {
    // city ở tab Ăn gì không loại món nào, chỉ đổi chỗ tìm quán: "all" = 📍 Gần tôi, còn lại là mã trong CITY
    an: { price: "all", meal: mealByHour(new Date().getHours()), city: "all", rain: false },
    // city ở tab Đi đâu lọc địa điểm theo thành phố (mặc định TP.HCM)
    di: { price: "all", type: "all", city: "hcm", rain: false },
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
  /** Bật thì các kết quả vừa ra gần đây sẽ ít ra lại */
  noRepeat: load("norep", true),
  /** Tổng số lần đã chốt được kết quả (vòng quay + bốc 3) */
  picks: load("picks", 0),

  // ----- Trạng thái tạm thời trên màn hình -----
  /** Các ô đang hiện trên vòng quay */
  slots: [],
  /** Kết quả đang hiện trong vé */
  current: null,
};

// Tên khoá trong localStorage (giữ nguyên tên cũ để không mất dữ liệu đã lưu)
const STORAGE_KEY = { fav: "fav", ban: "ban", hist: "hist", custom: "custom", noRepeat: "norep", picks: "picks" };

/** Lưu một phần của state vào localStorage. Ví dụ: persist("fav") */
export function persist(field) {
  save(STORAGE_KEY[field], state[field]);
}

/** Bộ lọc của tab đang mở */
export function currentFilters() {
  return state.filters[state.mode];
}
