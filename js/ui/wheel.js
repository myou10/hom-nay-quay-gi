// Vòng quay: vẽ các ô bằng SVG và xử lý hiệu ứng quay.

import { $, esc } from "../utils/dom.js";
import { state } from "../core/state.js";
import { filteredItems } from "../core/catalog.js";
import { pickOne, pickMany } from "../core/picker.js";

const MAX_SLOTS = 10;            // số ô tối đa trên vòng quay
const CENTER = 200;              // tâm vòng quay trong viewBox 400x400
const RADIUS = 190;
const LABEL_MAX = 17;            // tên dài hơn sẽ bị cắt và thêm "…"
const SPIN_TURNS = 6;            // số vòng quay đủ trước khi dừng
const SPIN_MS = 4300;            // khớp với thời gian transition trong components.css
const SPIN_MS_REDUCED = 450;     // khi người dùng bật "giảm chuyển động"
const COLORS = ["#e2361f", "#ffc21a", "#fff3d6"];
const RED = COLORS[0];
const INK = "#1f1a14";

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

/** Màu ô: xoay vòng đỏ-vàng-kem, tránh 2 ô cạnh nhau cùng màu ở chỗ nối. */
function sliceColor(i, n) {
  if (n % 3 === 1 && i === n - 1) return COLORS[1];
  return COLORS[i % 3];
}

function sliceSvg(item, i, n) {
  const color = sliceColor(i, n);
  const textColor = color === RED ? "#fff" : INK;
  const angle = ((i + 0.5) / n) * 360;
  const label = item.name.length > LABEL_MAX ? item.name.slice(0, LABEL_MAX - 1) + "…" : item.name;
  const fontSize = n > 8 ? 14 : 16;
  return `<path d="${slicePath(i, n)}" fill="${color}" stroke="${INK}" stroke-width="2"/>
    <text transform="rotate(${angle - 90} ${CENTER} ${CENTER})" x="372" y="${CENTER}"
      text-anchor="end" dominant-baseline="middle" font-size="${fontSize}" font-weight="700"
      fill="${textColor}">${esc(label)}</text>`;
}

const EMPTY_SVG = `<circle cx="200" cy="200" r="190" fill="#fff3d6"/>
  <text x="200" y="150" text-anchor="middle" font-size="18" font-weight="700" fill="${INK}">Không có lựa chọn nào</text>
  <text x="200" y="262" text-anchor="middle" font-size="15" fill="#5b4a33">Thử nới bộ lọc ra nhé</text>`;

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
  const counter = $("cnt"); // chỉ có khi vé đang hiện "Bấm quay đi"
  if (counter) counter.textContent = items.length;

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
  g.innerHTML = state.slots.map((item, i) => sliceSvg(item, i, n)).join("");
}

/**
 * Quay và gọi onDone(item) khi dừng.
 * Kết quả được chọn trước theo trọng số, rồi vòng quay xoay tới đúng ô đó.
 */
export function spin(onDone) {
  if (spinning || !state.slots.length) return;
  spinning = true;
  $("spin").disabled = true;

  const n = state.slots.length;
  const winner = state.slots.indexOf(pickOne(state.slots));
  const target = (360 - ((winner + 0.5) / n) * 360) % 360;
  rotation += 360 * SPIN_TURNS + (((target - (rotation % 360)) + 360) % 360);
  $("w").style.transform = `rotate(${rotation}deg)`;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  setTimeout(() => {
    spinning = false;
    $("spin").disabled = false;
    onDone(state.slots[winner]);
  }, reduced ? SPIN_MS_REDUCED : SPIN_MS);
}
