// Chia sẻ "Danh sách của tôi" qua link: các mục tự thêm của một tab được ghi vào phần # của địa chỉ,
// vd  https://.../hom-nay-quay-gi/#tab=an&ds=Bún+mắm%0ALẩu+thái
// Phần sau dấu # không gửi lên máy chủ, chỉ trình duyệt của người mở link đọc được.
// Bạn bè mở link: web hỏi có thêm các mục đó vào danh sách của họ và chỉ quay các mục đó không.

import { state } from "./state.js?v=202612051910";
import { splitLines } from "./custom.js?v=202612051910";

const MODES = ["an", "di", "lam"];
/** Tối đa chừng này mục trong một link (link quá dài có app chat sẽ cắt mất) */
export const MAX_SHARE = 50;

/** Link chia sẻ các mục tự thêm của tab `mode` (null nếu chưa có mục nào) */
export function shareUrl(mode) {
  const names = state.custom[mode].map((c) => c.n).slice(0, MAX_SHARE);
  if (!names.length) return null;
  const params = new URLSearchParams({ tab: mode, ds: names.join("\n") });
  return `${location.origin}${location.pathname}#${params}`;
}

/** Đọc danh sách được chia sẻ trong địa chỉ trang lúc mở: { mode, names } hoặc null */
export function readSharedList() {
  const hash = location.hash.slice(1);
  if (!hash.includes("ds=")) return null;
  try {
    const params = new URLSearchParams(hash);
    const mode = params.get("tab");
    if (!MODES.includes(mode)) return null;
    const names = [...new Set(splitLines(params.get("ds") || ""))].slice(0, MAX_SHARE);
    return names.length ? { mode, names } : null;
  } catch {
    return null;
  }
}

/** Xoá phần # khỏi địa chỉ (tải lại trang không hỏi lại) */
export function clearShareHash() {
  history.replaceState(null, "", location.pathname + location.search);
}
