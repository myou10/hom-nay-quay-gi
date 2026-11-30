// Thông báo nhỏ hiện ở cuối màn hình rồi tự ẩn.

import { $ } from "../utils/dom.js";

const SHOW_MS = 1800;
let timer;

export function toast(text) {
  const el = $("toast");
  el.textContent = text;
  el.classList.add("on");
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove("on"), SHOW_MS);
}
