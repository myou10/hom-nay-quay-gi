// Mục người dùng tự thêm (món / chỗ / hoạt động): thêm, xoá, kiểm tra trùng tên.
// Dùng chung cho ô "Thêm" dưới trang (ui/lists.js), khung Danh sách (ui/listDialog.js)
// và danh sách bạn bè gửi qua link (core/share.js), để cả ba kiểm tra trùng giống hệt nhau.

import { state, persist } from "./state.js?v=202612051625";
import { baseItems } from "./data.js?v=202612051625";
import { sameName } from "./catalog.js?v=202612051625";

/** Tên dài nhất cho một mục (khớp maxlength của ô nhập) */
export const MAX_NAME = 60;

/** Gọn tên: gộp khoảng trắng, cắt bớt nếu quá dài */
const tidy = (s) => String(s).replace(/\s+/g, " ").trim().slice(0, MAX_NAME).trim();

/**
 * Tách chữ dán vào thành từng mục: mỗi dòng một mục, bỏ gạch đầu dòng / số thứ tự ("- ", "• ", "1. ").
 */
export function splitLines(text) {
  return String(text).split(/\r?\n/)
    .map((s) => tidy(s.replace(/^\s*(?:[-*•+·]|\d+[.)])\s+/, "")))
    .filter(Boolean);
}

/**
 * Thêm các mục tự nhập vào tab `mode`. Bỏ qua tên trùng (không phân biệt hoa thường, khoảng trắng):
 *   - trùng mục đã tự thêm trước đó;
 *   - đang "🔀 Gộp vào danh sách web" mà trùng mục có sẵn của web (vòng quay đã có rồi).
 *     Ở chế độ "✍️ Chỉ quay mục của tôi" thì vẫn cho thêm tên giống mục của web.
 * @returns {{ added: string[], dup: string[] }}
 */
export function addCustomNames(mode, names) {
  const taken = new Set(state.custom[mode].map((c) => sameName(c.n)));
  const web = state.source[mode] === "mine" ? new Set() : new Set(baseItems(mode).map((x) => sameName(x.name)));
  const added = [], dup = [];
  for (const raw of names) {
    const name = tidy(raw);
    if (!name) continue;
    const key = sameName(name);
    if (taken.has(key) || web.has(key)) { dup.push(name); continue; }
    taken.add(key);
    added.push(name);
    // Không còn chọn mức giá: lưu p = 2 (mức giữa) để dữ liệu cũ / mới cùng dạng
    state.custom[mode].push({ n: name, p: 2 });
  }
  if (added.length) persist("custom");
  return { added, dup };
}

/** Câu thông báo sau khi thêm, vd "Đã thêm Bún mắm · gộp vào danh sách web" */
export function addedMessage(mode, { added, dup }, unit) {
  if (!added.length) return dup.length > 1 ? `Các ${unit} này đã có trong danh sách rồi` : `${dup[0] || "Mục này"} đã có trong danh sách rồi`;
  const what = added.length === 1 ? added[0] : `${added.length} ${unit}`;
  const where = state.source[mode] === "mine" ? "vòng quay chỉ quay mục của bạn" : "gộp vào danh sách web";
  return `Đã thêm ${what} · ${where}${dup.length ? ` (bỏ ${dup.length} mục trùng)` : ""}`;
}

/** Xoá một mục tự thêm theo tên. Trả về true nếu có xoá. */
export function removeCustom(mode, name) {
  const list = state.custom[mode];
  const i = list.findIndex((x) => x.n === name);
  if (i < 0) return false;
  list.splice(i, 1);
  persist("custom");
  return true;
}
