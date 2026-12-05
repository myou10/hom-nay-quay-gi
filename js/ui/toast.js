// Thông báo nhỏ hiện ở cuối màn hình rồi tự ẩn.

import { $ } from "../utils/dom.js?v=202612051825";

const SHOW_MS = 1800;
let timer;

export function toast(text) {
  const el = $("toast");
  el.textContent = text;
  el.classList.add("on");
  clearTimeout(timer);
  // Câu dài (vd lý do không lấy được vị trí) hiện lâu hơn cho kịp đọc: ~60 ms mỗi ký tự
  timer = setTimeout(() => el.classList.remove("on"), Math.max(SHOW_MS, text.length * 60));
}
