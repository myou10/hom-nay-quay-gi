// Dải trang trí cuối trang theo mùa (lịch trong js/ui/seasonFx.js), viền tím mận kiểu sticker:
//   • mùa tuyết (01/11 → 31/12): đụn tuyết, 2 cây thông đội tuyết, người tuyết tay cành củi;
//   • mùa hoa (01/01 → hết Mùng 5 Tết): bãi cỏ, cây mai (trái) + cây đào (phải).
// Hình tĩnh (không chuyển động) nên vẫn hiện khi máy bật "giảm chuyển động" và khi người xem tắt hiệu ứng rơi.
// Màu lấy từ biến trong styles/theme.css (--snow, --snow-shade, --pine, --green, --outline...).

import { currentSeason } from "./seasonFx.js?v=202612172141";
import { blossomTreeSvg } from "./blossomTree.js?v=202612172141";

const PINE = `<g class="sg-pine">
    <rect x="-4" y="-14" width="8" height="22" rx="2"/>
    <path d="M0 -62 L22 -30 H-22Z M0 -44 L28 -8 H-28Z"/>
    <path class="sg-cap" d="M0 -62 L10 -47 Q0 -42 -10 -47Z M0 -44 L12 -29 Q0 -24 -12 -29Z"/>
  </g>`;

// Đụn tuyết co giãn theo bề ngang (preserveAspectRatio none); cây thông + người tuyết là hình riêng giữ tỉ lệ,
// đặt ở 2 góc → khổ hẹp không bị cắt mất
const SVG = `<svg class="sg-land" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
    <path class="sg-back" d="M0 32 C120 10 230 14 340 28 S560 44 700 26 S960 2 1200 24 V60 H0Z" vector-effect="non-scaling-stroke"/>
    <path class="sg-front" d="M0 44 C160 30 300 34 440 42 S760 54 900 40 S1100 30 1200 38 V60 H0Z" vector-effect="non-scaling-stroke"/>
  </svg>
  <svg class="sg-trees" viewBox="-34 -66 110 78" aria-hidden="true">
    ${PINE}<g transform="translate(46 4) scale(.7)">${PINE}</g>
  </svg>
  <svg class="sg-man" viewBox="-38 -48 76 72" aria-hidden="true">
    <path class="sg-arm-edge" d="M-17 -6 L-29 -14 M-29 -14 L-31 -21 M-29 -14 L-35 -15 M-23 -10 L-24 -15 M17 -6 L29 -14 M29 -14 L31 -21 M29 -14 L35 -15 M23 -10 L24 -15"/><path class="sg-arm" d="M-17 -6 L-29 -14 M-29 -14 L-31 -21 M-29 -14 L-35 -15 M-23 -10 L-24 -15 M17 -6 L29 -14 M29 -14 L31 -21 M29 -14 L35 -15 M23 -10 L24 -15"/>
    <circle cx="0" cy="0" r="20"/>
    <circle cx="0" cy="-30" r="14"/>
    <path class="sg-scarf" d="M-13 -19 Q0 -13 13 -19 L13 -14 Q0 -8 -13 -14Z M6 -16 l4 14 h-7z"/>
    <circle class="sg-eye" cx="-5" cy="-33" r="2"/><circle class="sg-eye" cx="5" cy="-33" r="2"/>
    <path class="sg-nose" d="M0 -29 l12 3 l-12 2z"/>
    <circle class="sg-eye" cx="0" cy="-4" r="2"/><circle class="sg-eye" cx="0" cy="6" r="2"/>
  </svg>`;

const BLOSSOM = `<svg class="sg-land" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
    <path class="sg-grass-back" d="M0 32 C120 10 230 14 340 28 S560 44 700 26 S960 2 1200 24 V60 H0Z" vector-effect="non-scaling-stroke"/>
    <path class="sg-grass" d="M0 44 C160 30 300 34 440 42 S760 54 900 40 S1100 30 1200 38 V60 H0Z" vector-effect="non-scaling-stroke"/>
  </svg>
  ${blossomTreeSvg("mai", { className: "sg-tree mai", outline: "var(--outline)" })}
  ${blossomTreeSvg("dao", { className: "sg-tree dao", outline: "var(--outline)", flip: true })}`;

/** Gắn dải trang trí sau khung .app nếu đang mùa tuyết hoặc mùa hoa */
export function addSeasonGround() {
  const fall = currentSeason().fall;
  if (!fall) return;
  const el = document.createElement("div");
  el.className = `snow-ground ${fall === "snow" ? "is-snow" : "is-blossom"}`;
  el.innerHTML = fall === "snow" ? SVG : BLOSSOM;
  document.querySelector(".app").after(el);
}
