// Hàm tiện ích nhỏ cho thao tác DOM.

/** Lấy phần tử theo id. */
export const $ = (id) => document.getElementById(id);

/** Thoát ký tự HTML để chèn chữ do người dùng nhập vào trang một cách an toàn. */
export function esc(value) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value).replace(/[&<>"']/g, (c) => map[c]);
}
