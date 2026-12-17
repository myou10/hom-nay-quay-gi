// Gộp dữ liệu có sẵn + mục người dùng tự thêm, và lọc theo bộ lọc đang chọn.

import { baseItems } from "./data.js?v=202612172141";
import { state } from "./state.js?v=202612172141";
import { NEAR_KM, XA_KM, provinceAt, specialTier } from "../data/labels.js?v=202612172141";
import { savedLocation } from "../utils/location.js?v=202612172141";
import { distanceKm } from "../utils/geo.js?v=202612172141";
import { nearSightItems } from "./nearSights.js?v=202612172141";

/**
 * Khoảng cách (km) từ người dùng tới một địa điểm. Địa điểm chung chung không có toạ độ
 * (rạp phim, trung tâm thương mại, quán board game...) thì ở đâu cũng có, tính là 0 km.
 */
export function placeKm(item, me) {
  return item.geo ? distanceKm(me, item.geo) : 0;
}

/** Mục người dùng tự thêm chỉ có tên + giá; các trường còn lại lấy mặc định ở đây */
const CUSTOM_DEFAULTS = {
  an: { meals: "stxck", rainy: true, desc: "Món bạn tự thêm." },
  di: { types: [], area: "", indoor: true, desc: "Chỗ bạn tự thêm." },
  lam: { cat: "", who: [], indoor: true, desc: "Hoạt động bạn tự thêm." },
};

/** Chuẩn hoá tên để so trùng: chữ thường, gộp khoảng trắng */
export const sameName = (s) => String(s).normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("vi");

/** Mục người dùng tự thêm của một tab, đủ trường như mục có sẵn */
function customItems(mode) {
  return (state.custom[mode] || []).map((c) => ({ ...CUSTOM_DEFAULTS[mode], name: c.n, price: c.p, custom: true }));
}

/**
 * Tất cả lựa chọn của một tab (chưa lọc), mặc định là tab đang mở.
 * Dữ liệu của tab chưa nạp xong (xem core/data.js) thì chỉ có mục tự thêm.
 */
export function allItems(mode = state.mode, near = state.filters.di.near) {
  const custom = customItems(mode);
  // Chế độ "Danh sách của tôi": chỉ quay các mục người dùng tự nhập
  if (state.source[mode] === "mine") return custom;
  // Tab Đi đâu, "📍 Gần tôi": trộn thêm chỗ thật quanh người dùng lấy từ bản đồ (nearSights.js)
  const base = mode === "di" && near === "near"
    ? [...baseItems("di"), ...nearSightItems(savedLocation())] : baseItems(mode);
  // Mục tự thêm trùng tên mục có sẵn thì bỏ, để vòng quay không có 2 ô giống nhau
  const names = new Set(base.map((x) => sameName(x.name)));
  return [...base, ...custom.filter((c) => !names.has(sameName(c.name)))];
}

/** Tìm một mục theo tên ở mọi nguồn của tab (có sẵn, lấy từ bản đồ, tự thêm), kể cả mục đã loại. */
export function findItem(name, mode = state.mode) {
  const pools = [baseItems(mode), mode === "di" ? nearSightItems(savedLocation()) : [], customItems(mode)];
  for (const pool of pools) {
    const hit = pool.find((x) => x.name === name);
    if (hit) return hit;
  }
  return null;
}

/** Tỉnh / miền của vị trí người dùng ({ old, now, region }, xem provinceAt), hoặc null nếu chưa có vị trí. Lưu tạm theo toạ độ. */
let homeCache = { key: "", home: null };
function homeProvince() {
  const me = savedLocation();
  if (!me) return null;
  const key = `${me.lat},${me.lng}`;
  if (homeCache.key !== key) homeCache = { key, home: provinceAt(me) };
  return homeCache.home;
}

/**
 * Món đặc sản gần người dùng tới đâu: "province" (đặc sản tỉnh mình) | "area" (vùng, vd Miền Tây)
 * | "region" (tỉnh khác cùng miền) | "other" (miền khác). Không phải đặc sản hoặc chưa có vị trí: null.
 */
export function localTier(item) {
  const home = item.special ? homeProvince() : null;
  return home ? specialTier(item.special, home) : null;
}

/** Một lựa chọn có hợp bộ lọc hiện tại không. */
function matches(item, f, includeBanned, mode) {
  if (!includeBanned && state.ban.includes(item.name)) return false;
  if (f.price !== "all" && item.price !== Number(f.price)) return false;
  // Mục tự thêm không có bữa/kiểu/khu vực/nhóm nên chỉ lọc theo giá
  if (item.custom) return true;

  if (mode === "an") {
    // Trời mưa ở tab Ăn gì không loại món nào, chỉ ưu tiên món nóng (xem picker.js)
    if (f.kind && f.kind !== "all" && item.kind !== f.kind) return false;
    // Chip đặc sản: "local" = đặc sản của khu vực quanh người dùng, "other" = đặc sản vùng miền khác.
    // Chưa có vị trí, hoặc Khu vực đang là "🎲 Khác" (không theo vị trí), thì lấy mọi món đặc sản.
    if (f.special) {
      if (!item.special) return false;
      // "Quanh bạn" = đặc sản tỉnh mình + vùng + cả miền (Bắc / Trung / Nam); món tỉnh mình ra nhiều hơn (picker.js).
      // "Vùng khác" = đặc sản các miền còn lại.
      const tier = f.near === "far" ? null : localTier(item);
      if (tier && f.special === "local" && tier === "other") return false;
      if (tier && f.special === "other" && tier !== "other") return false;
      // Mỗi tỉnh chỉ có vài món đặc sản: lọc thêm theo bữa dễ làm vòng quay trống, nên bỏ qua bữa
      if (tier && f.special === "local") return true;
    }
    // "c" = Tối: món hợp tối ("c") hoặc khuya ("k") đều được
    if (f.meal === "c") return item.meals.includes("c") || item.meals.includes("k");
    return f.meal === "all" || item.meals.includes(f.meal);
  }

  if (f.rain && !item.indoor) return false;

  if (mode === "di") {
    if (f.type !== "all" && !item.types.includes(f.type)) return false;
    // "📍 Gần tôi": chỉ địa điểm trong NEAR_KM quanh người dùng (chỗ "Đi xa" trong ngày: XA_KM).
    // "🎲 Khác": không lọc khoảng cách, gần hay xa tuỳ vòng quay. Chưa có vị trí thì không lọc.
    const me = savedLocation();
    // Chỗ lấy từ bản đồ (item.osm) đã được chọn theo bán kính đủ MIN_NEAR chỗ ở nearSights.js nên không lọc lại
    if (me && f.near === "near" && !item.osm && placeKm(item, me) > (item.types.includes("xa") ? XA_KM : NEAR_KM)) return false;
    // Đi với ai: địa điểm không ghi `who` thì hợp mọi kiểu (một mình, hẹn hò, nhóm bạn)
    if (f.who && f.who !== "all" && item.who && !item.who.includes(f.who)) return false;
    return true;
  }

  // Tab "Làm gì"
  if (f.cat !== "all" && item.cat !== f.cat) return false;
  if (f.who !== "all" && !item.who.includes(f.who)) return false;
  return true;
}

/**
 * Các lựa chọn hợp bộ lọc hiện tại của một tab (mặc định tab đang mở).
 * @param {{ includeBanned?: boolean, mode?: string, near?: string }} options includeBanned: giữ cả mục đã loại (dùng cho khung danh sách);
 *   near: dùng Khu vực này thay cho Khu vực đang chọn ở tab đó (Combo lấy theo tab đang mở)
 */
export function filteredItems({ includeBanned = false, mode = state.mode, near } = {}) {
  const f = near ? { ...state.filters[mode], near } : state.filters[mode];
  return allItems(mode, f.near ?? state.filters.di.near).filter((item) => matches(item, f, includeBanned, mode));
}
