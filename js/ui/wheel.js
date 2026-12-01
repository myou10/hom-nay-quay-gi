// Vòng quay kiểu đĩa than: vẽ các ô bằng SVG và xử lý hiệu ứng quay.

import { $, esc } from "../utils/dom.js";
import { state } from "../core/state.js";
import { filteredItems } from "../core/catalog.js";
import { pickOne, pickMany } from "../core/picker.js";

const MAX_SLOTS = 10;            // số ô tối đa trên vòng quay
const CENTER = 200;              // tâm vòng quay trong viewBox 400x400
const RADIUS = 184;              // bán kính phần có màu (chừa viền đĩa than bên ngoài)
const LABEL_X = 366;             // vị trí cuối chữ tên món, tính từ trái viewBox
const LABEL_MAX = 17;            // tên dài hơn sẽ bị cắt và thêm "…"
const HUB_CLEAR = 46;            // chữ phải dừng cách tâm ít nhất chừng này (nút quay ở giữa + khoảng hở)
const LABEL_ROOM = LABEL_X - CENTER - HUB_CLEAR; // chiều dài tối đa của chữ
const FONT_MIN = 12;             // chữ dài thì thu nhỏ dần tới cỡ này, vẫn dài nữa mới cắt
const SPIN_TURNS = 6;            // số vòng quay đủ trước khi dừng
const SPIN_MS = 4300;            // khớp với thời gian transition của #w trong components.css
const SPIN_MS_REDUCED = 450;     // khi người dùng bật "giảm chuyển động"

// Màu các ô: hồng, xanh baby, đào, xanh cỏ (lặp lại theo vòng)
const COLORS = ["#ffd3dc", "#cfe0fb", "#ffe0cc", "#d5ecc2"];
const INK = "#4f2f42";
const OUTLINE = "#6e3a52"; // viền tím mận kiểu sticker
const GROOVES = [160, 132, 104, 76]; // các rãnh mờ như đĩa than

let rotation = 0;
let spinning = false;

/** Đường SVG cho ô thứ i trong n ô. */
function slicePath(i, n) {
  const c = CENTER, r = RADIUS;
  if (n === 1) return `M${c} ${c - r}A${r} ${r} 0 1 1 ${c - 0.01} ${c - r}Z`;
  const a0 = (i / n) * 2 * Math.PI;
  const a1 = ((i + 1) / n) * 2 * Math.PI;
  const point = (a) => [c + r * Math.sin(a), c - r * Math.cos(a)];
  const [x0, y0] = point(a0);
  const [x1, y1] = point(a1);
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${c} ${c}L${x0} ${y0}A${r} ${r} 0 ${large} 1 ${x1} ${y1}Z`;
}

/** Màu ô: xoay vòng theo COLORS, tránh ô cuối trùng màu ô đầu (2 ô này nằm cạnh nhau). */
function sliceColor(i, n) {
  const k = COLORS.length;
  if (n > 1 && i === n - 1 && i % k === 0) return COLORS[1];
  return COLORS[i % k];
}

function sliceSvg(item, i, n) {
  const angle = ((i + 0.5) / n) * 360;
  const label = item.name.length > LABEL_MAX ? item.name.slice(0, LABEL_MAX - 1) + "…" : item.name;
  const fontSize = n > 8 ? 14 : 15;
  return `<path d="${slicePath(i, n)}" fill="${sliceColor(i, n)}" stroke="${OUTLINE}" stroke-width="3" stroke-linejoin="round"/>
    <text transform="rotate(${angle - 90} ${CENTER} ${CENTER})" x="${LABEL_X}" y="${CENTER}"
      text-anchor="end" dominant-baseline="middle" font-size="${fontSize}" font-weight="700"
      fill="${INK}" data-full="${esc(item.name)}" data-size="${fontSize}"><title>${esc(item.name)}</title>${esc(label)}</text>`;
}

/**
 * Cho tên món vừa khoảng trống giữa viền và nút quay ở tâm:
 * thu nhỏ chữ trước, vẫn dài thì cắt bớt và thêm "…". Rê chuột vào ô để xem tên đầy đủ.
 */
function fitLabels() {
  for (const t of document.querySelectorAll("#w text[data-full]")) {
    const full = t.dataset.full;
    const title = t.querySelector("title");
    const setText = (s) => { t.lastChild.textContent = s; };
    let size = Number(t.dataset.size);
    t.setAttribute("font-size", size);
    setText(full);
    while (t.getComputedTextLength() > LABEL_ROOM && size > FONT_MIN) {
      size -= 1;
      t.setAttribute("font-size", size);
    }
    let cut = full.length;
    while (t.getComputedTextLength() > LABEL_ROOM && cut > 1) {
      cut -= 1;
      setText(full.slice(0, cut).trimEnd() + "…");
    }
    if (title) title.textContent = full;
  }
}

// Phông chữ tải xong có thể làm chữ rộng ra, nên canh lại một lần nữa
document.fonts?.ready.then(() => fitLabels());

const GROOVES_SVG = GROOVES
  .map((r) => `<circle cx="${CENTER}" cy="${CENTER}" r="${r}" fill="none" stroke="${INK}" stroke-opacity=".07" stroke-width="1.2"/>`)
  .join("");

const EMPTY_SVG = `<circle cx="200" cy="200" r="${RADIUS}" fill="#fff6ec"/>
  <text x="200" y="140" text-anchor="middle" font-size="18" font-weight="700" fill="${INK}">Không có lựa chọn nào</text>
  <text x="200" y="272" text-anchor="middle" font-size="15" fill="#97707f">Thử nới bộ lọc ra nhé</text>`;

/** Đưa vòng quay về góc 0 ngay lập tức (không có hiệu ứng). */
function resetRotation(g) {
  g.style.transition = "none";
  rotation = 0;
  g.style.transform = "rotate(0deg)";
  g.getBoundingClientRect(); // ép trình duyệt áp dụng ngay trước khi bật lại transition
  g.style.transition = "";
}

/** Chọn lại các ô theo bộ lọc hiện tại và vẽ vòng quay. */
export function buildWheel() {
  const items = filteredItems();
  state.slots = pickMany(items, Math.min(MAX_SLOTS, items.length));
  const g = $("w");
  resetRotation(g);

  if (!state.slots.length) {
    g.innerHTML = EMPTY_SVG;
    $("spin").disabled = true;
    return;
  }
  $("spin").disabled = false;
  const n = state.slots.length;
  g.innerHTML = state.slots.map((item, i) => sliceSvg(item, i, n)).join("") + GROOVES_SVG;
  fitLabels();
}

/**
 * Quay và gọi onDone(item) khi dừng.
 * Kết quả được chọn trước theo trọng số, rồi vòng quay xoay tới đúng ô đó.
 */
export function spin(onDone) {
  if (spinning || !state.slots.length) return;
  spinning = true;
  $("spin").disabled = true;
  $("spin").classList.add("is-spinning");

  const n = state.slots.length;
  const winner = state.slots.indexOf(pickOne(state.slots));
  const target = (360 - ((winner + 0.5) / n) * 360) % 360;
  rotation += 360 * SPIN_TURNS + (((target - (rotation % 360)) + 360) % 360);
  $("w").style.transform = `rotate(${rotation}deg)`;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  setTimeout(() => {
    spinning = false;
    $("spin").disabled = false;
    $("spin").classList.remove("is-spinning");
    onDone(state.slots[winner]);
  }, reduced ? SPIN_MS_REDUCED : SPIN_MS);
}
