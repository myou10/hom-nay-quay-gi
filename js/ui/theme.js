// Nút chuyển chế độ sáng / tối (🌙 / ☀️ ở đầu trang).
// Chưa bấm lần nào: web theo cài đặt sáng / tối của máy. Đã bấm: nhớ lựa chọn trong localStorage ("sgq-theme").
// Màu của từng chế độ nằm trong styles/theme.css (light-dark(...)); ở đây chỉ đặt data-theme trên thẻ <html>.
// Đoạn script nhỏ trong <head> của index.html đặt data-theme trước khi trang hiện ra để không bị nháy màu.

import { $ } from "../utils/dom.js?v=202612041706";
import { load, save } from "../core/storage.js?v=202612041706";

const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

/** Chế độ đang hiển thị: "light" hoặc "dark" */
function currentTheme() {
  return document.documentElement.dataset.theme || (systemDark.matches ? "dark" : "light");
}

/** Vẽ lại nút theo chế độ đang hiển thị: đang tối thì nút mời chuyển sang sáng và ngược lại */
function renderButton() {
  const dark = currentTheme() === "dark";
  const btn = $("themeBtn");
  btn.innerHTML = `<span class="ib-ico" aria-hidden="true">${dark ? "☀️" : "🌙"}</span>`;
  const label = dark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối";
  btn.title = label;
  btn.setAttribute("aria-label", label);
}

export function bindTheme() {
  const saved = load("theme", null);
  if (saved === "light" || saved === "dark") document.documentElement.dataset.theme = saved;
  renderButton();
  $("themeBtn").addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    save("theme", next);
    renderButton();
    // Biểu tượng mới lật vào (hiệu ứng trong components.css, tắt khi máy bật "giảm chuyển động")
    $("themeBtn").classList.remove("flip");
    void $("themeBtn").offsetWidth;
    $("themeBtn").classList.add("flip");
  });
  // Chưa tự chọn mà máy đổi sáng / tối (vd tự tối khi đêm xuống): cập nhật biểu tượng nút
  systemDark.addEventListener("change", renderButton);
}
