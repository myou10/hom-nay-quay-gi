// Tương tác cho các nút trang trí trên khung chính (kiểu trình duyệt cổ):
//   ‹ ›  chuyển sang tab trước / sau (vòng tròn: Làm gì → Ăn gì)
//   _    thu gọn khung, chỉ còn hàng tab + thanh địa chỉ; bấm lần nữa để mở lại
//   □    đổi giao diện to ↔ nhỏ (mặc định nhỏ, cỡ cũ)
//   ×    khung lắc đầu, không chịu đóng
//   ♥    bay vài trái tim nhỏ
//   ★    xoay và toé sao
// Hiệu ứng chuyển động tắt khi máy bật "giảm chuyển động" (xem components.css).

import { $ } from "../utils/dom.js?v=202612041803";
import { toast } from "./toast.js?v=202612041803";

/** Chạy lại một lớp hiệu ứng CSS trên phần tử */
function replay(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  el.addEventListener("animationend", () => el.classList.remove(cls), { once: true });
}

/** Bắn vài ký tự nhỏ (♥, ✦) toả ra từ một nút */
function burst(btn, chars, up) {
  const n = 6;
  for (let i = 0; i < n; i++) {
    const fx = document.createElement("span");
    fx.className = "pop-fx";
    fx.setAttribute("aria-hidden", "true");
    fx.textContent = chars[i % chars.length];
    const a = up ? -Math.PI / 2 + (i - (n - 1) / 2) * 0.35 : (i / n) * Math.PI * 2;
    const r = up ? 30 + Math.random() * 14 : 26;
    fx.style.setProperty("--dx", `${Math.cos(a) * r}px`);
    fx.style.setProperty("--dy", `${Math.sin(a) * r}px`);
    btn.append(fx);
    setTimeout(() => fx.remove(), 900);
  }
}

const X_LINES = [
  "Đóng sao được, hôm nay còn chưa quay mà 😆",
  "Khoan đã, quay thêm một vòng nữa đi!",
  "Nút này chỉ để trang trí thôi nha 🙈",
];

/**
 * @param {string[]} modes   các tab theo thứ tự, vd ["an", "di", "lam"]
 * @param {() => string} getMode   tab đang mở
 * @param {(m: string) => void} switchMode   chuyển tab
 */
export function bindWinControls(modes, getMode, switchMode) {
  const win = document.querySelector(".win");

  const go = (step, btn, cls) => {
    const i = modes.indexOf(getMode());
    switchMode(modes[(i + step + modes.length) % modes.length]);
    replay(btn, cls);
  };
  $("navPrev").addEventListener("click", (e) => go(-1, e.currentTarget, "go-l"));
  $("navNext").addEventListener("click", (e) => go(1, e.currentTarget, "go-r"));

  $("wbMin").addEventListener("click", (e) => {
    const on = win.classList.toggle("is-min");
    e.currentTarget.setAttribute("aria-pressed", on);
    e.currentTarget.setAttribute("aria-label", on ? "Mở lại khung" : "Thu nhỏ khung");
    replay(win, "pop");
    if (on) toast("Thu gọn rồi, bấm _ lần nữa để mở lại");
  });

  // □ đổi khung to ↔ nhỏ. Mặc định to (cỡ ban đầu); nhỏ thì hai bên lề còn chỗ cho hướng dẫn.
  const app = document.querySelector(".app");
  $("wbMax").addEventListener("click", (e) => {
    const on = app.classList.toggle("is-small");
    e.currentTarget.setAttribute("aria-pressed", on);
    e.currentTarget.setAttribute("aria-label", on ? "Phóng to giao diện" : "Thu nhỏ giao diện");
    replay(win, "pop");
    toast(on ? "Đã thu nhỏ, bấm □ lần nữa để phóng to" : "Đã phóng to về cỡ ban đầu");
    window.dispatchEvent(new Event("resize")); // để hướng dẫn (nếu đang hiện) đặt lại chỗ
  });

  let xi = 0;
  $("wbX").addEventListener("click", () => {
    replay(win, "shake");
    toast(X_LINES[xi++ % X_LINES.length]);
  });

  $("winHeart").addEventListener("click", (e) => {
    replay(e.currentTarget, "beat");
    burst(e.currentTarget, ["♥", "♡"], true);
  });

  $("winStar").addEventListener("click", (e) => {
    replay(e.currentTarget, "spin");
    burst(e.currentTarget, ["✦", "★", "✧"], false);
  });
}
