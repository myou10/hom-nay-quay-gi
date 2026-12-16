// Vòng quay kiểu đĩa than: vẽ các ô bằng SVG và xử lý hiệu ứng quay.

import { $, esc } from "../utils/dom.js?v=202612162154";
import { state } from "../core/state.js?v=202612162154";
import { filteredItems, localTier } from "../core/catalog.js?v=202612162154";
import { pickOne, pickMany } from "../core/picker.js?v=202612162154";
import { tabReady } from "../core/data.js?v=202612162154";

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

let rotation = 0;
let spinning = false;
let poolSize = 0; // số lựa chọn hợp bộ lọc lần dựng vòng quay gần nhất

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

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
 *
 * Đo ít nhất có thể (mỗi lần getComputedTextLength() bắt trình duyệt tính lại chữ):
 *   - đo 1 lần ở cỡ gốc; bề dài chữ tỉ lệ với cỡ chữ nên tính thẳng ra cỡ cần, đo lại 1 lần cho chắc;
 *   - vẫn dài ở cỡ nhỏ nhất thì tìm nhị phân số ký tự giữ lại (~log2(độ dài tên) lần đo);
 *   - nhớ kết quả theo tên + cỡ gốc, lần dựng vòng quay sau (đổi đĩa, đổi bộ lọc) không phải đo lại.
 */
const fitCache = new Map(); // "cỡ|tên" -> { size, text }

function fitOne(t, full, base) {
  const node = t.lastChild; // chữ nằm sau thẻ <title>
  const len = () => t.getComputedTextLength();
  t.setAttribute("font-size", base);
  node.textContent = full;
  const w = len();
  if (w <= LABEL_ROOM) return { size: base, text: full };
  let size = Math.max(FONT_MIN, Math.floor((base * LABEL_ROOM) / w));
  t.setAttribute("font-size", size);
  if (len() > LABEL_ROOM && size > FONT_MIN) t.setAttribute("font-size", --size);
  if (len() <= LABEL_ROOM) return { size, text: full };
  let lo = 1, hi = full.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    node.textContent = full.slice(0, mid).trimEnd() + "…";
    if (len() <= LABEL_ROOM) lo = mid; else hi = mid - 1;
  }
  return { size, text: full.slice(0, lo).trimEnd() + "…" };
}

function fitLabels() {
  for (const t of document.querySelectorAll("#w text[data-full]")) {
    const full = t.dataset.full;
    const base = Number(t.dataset.size);
    const key = `${base}|${full}`;
    let fit = fitCache.get(key);
    if (!fit) fitCache.set(key, (fit = fitOne(t, full, base)));
    t.setAttribute("font-size", fit.size);
    t.lastChild.textContent = fit.text;
  }
}

// Phông chữ tải xong có thể làm chữ rộng ra, nên quên số đo cũ và canh lại một lần nữa
document.fonts?.ready.then(() => { fitCache.clear(); fitLabels(); });

/** Đĩa trống có 2 dòng chữ (không có lựa chọn, đang tải, lỗi tải) */
const messageSvg = (title, sub) => `<circle cx="200" cy="200" r="${RADIUS}" fill="#fff6ec"/>
  <text x="200" y="140" text-anchor="middle" font-size="18" font-weight="700" fill="${INK}">${esc(title)}</text>
  <text x="200" y="272" text-anchor="middle" font-size="15" fill="#97707f">${esc(sub)}</text>`;

/** Đưa vòng quay về góc 0 ngay lập tức (không có hiệu ứng). */
function resetRotation(g) {
  g.style.transition = "none";
  rotation = 0;
  g.style.transform = "rotate(0deg)";
  g.getBoundingClientRect(); // ép trình duyệt áp dụng ngay trước khi bật lại transition
  g.style.transition = "";
}

/** Hiện một thông báo trên đĩa trống (vd lỗi tải dữ liệu) và khoá nút quay. */
export function showWheelMessage(title, sub) {
  state.slots = [];
  poolSize = 0;
  const g = $("w");
  resetRotation(g);
  g.innerHTML = messageSvg(title, sub);
  g.closest("svg")?.setAttribute("aria-label", `Vòng quay: ${title} ${sub}`);
  $("spin").disabled = true;
}

/** Số lựa chọn hợp bộ lọc (lần dựng vòng quay gần nhất); > MAX_SLOTS thì "Đổi đĩa" mới có ý nghĩa */
export const wheelPoolSize = () => poolSize;
export { MAX_SLOTS };

/**
 * Chọn lại các ô theo bộ lọc hiện tại và vẽ vòng quay.
 * @param {{ fresh?: boolean }} options fresh: "🎲 Đổi đĩa" — ưu tiên các lựa chọn chưa có trên đĩa đang hiện
 */
export function buildWheel({ fresh = false } = {}) {
  // Dữ liệu tab chưa nạp xong (core/data.js): hiện đĩa "đang tải", main.js dựng lại khi nạp xong
  if (!tabReady(state.mode)) { showWheelMessage("Đang tải danh sách…", "Chờ xíu nha"); return; }
  const items = filteredItems();
  poolSize = items.length;
  const n = Math.min(MAX_SLOTS, items.length);
  // "⭐ Đặc sản quanh bạn": đặc sản chính tỉnh người dùng luôn có mặt trên đĩa (tối đa nửa đĩa),
  // phần còn lại là đặc sản cùng miền. Chỉ dựa vào trọng số thì có lúc đĩa không có món nào của tỉnh mình.
  const f = state.filters.an;
  const pinned = state.mode === "an" && f.special === "local" && f.near !== "far"
    ? pickMany(items.filter((x) => localTier(x) === "province"), Math.ceil(n / 2)) : [];
  const pinnedNames = new Set(pinned.map((x) => x.name));
  const rest = items.filter((x) => !pinnedNames.has(x.name));
  const m = n - pinned.length;
  let others;
  if (fresh && rest.length > m) {
    const old = new Set(state.slots.map((x) => x.name));
    const fresher = pickMany(rest.filter((x) => !old.has(x.name)), m);
    // Không đủ mục mới thì lấy thêm vài mục cũ cho đủ ô
    others = fresher.length < m
      ? [...fresher, ...pickMany(rest.filter((x) => old.has(x.name)), m - fresher.length)]
      : fresher;
  } else {
    others = pickMany(rest, m);
  }
  // Trộn để các món ghim không nằm liền một cụm
  state.slots = [...pinned, ...others].map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
  const g = $("w");
  resetRotation(g);

  const svg = g.closest("svg");
  if (!state.slots.length) {
    g.innerHTML = messageSvg("Không có lựa chọn nào", "Bỏ bớt lọc hoặc bấm ↺ Đặt lại");
    svg?.setAttribute("aria-label", "Vòng quay trống: không có lựa chọn nào hợp bộ lọc. Bỏ bớt lọc hoặc bấm Đặt lại.");
    $("spin").disabled = true;
    return;
  }
  // Trình đọc màn hình: nói vòng quay đang có những gì
  svg?.setAttribute("aria-label", `Vòng quay ${state.slots.length} ô: ${state.slots.map((x) => x.name).join(", ")}`);
  $("spin").disabled = false;
  g.innerHTML = state.slots.map((item, i) => sliceSvg(item, i, state.slots.length)).join("");
  fitLabels();
}

/** Góc đang hiện của vòng quay (0–360), đọc từ transform thật trong lúc hiệu ứng chạy */
function currentAngle(g) {
  const m = getComputedStyle(g).transform;
  if (!m || m === "none") return 0;
  const [a, b] = m.slice(m.indexOf("(") + 1, -1).split(",").map(Number);
  return ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
}

/** Kim chỉ rung nhẹ mỗi lần một vạch ngăn ô lướt qua (tắt khi "giảm chuyển động") */
function wigglePin() {
  if (reducedMotion()) return;
  document.querySelector(".pin")?.animate(
    [{ rotate: "0deg" }, { rotate: "-18deg", offset: 0.35 }, { rotate: "0deg" }],
    { duration: 140, easing: "ease-out" },
  );
}

/**
 * Theo dõi vòng quay từng khung hình: mỗi lần vạch ngăn giữa 2 ô đi qua kim chỉ (ở đỉnh đĩa)
 * thì gọi onTick. Vạch ngăn nằm ở các góc là bội số của 360/n, nên đếm số lần góc quay tổng
 * vượt qua một bội số. Nhịp tự chậm dần đúng theo vòng quay.
 */
function trackTicks(g, from, n, onTick) {
  const seg = 360 / n;
  let total = from;
  let prev = ((from % 360) + 360) % 360;
  let last = Math.floor(total / seg);
  const frame = () => {
    if (!spinning) return;
    const ang = currentAngle(g);
    const d = ((ang - prev + 540) % 360) - 180; // phần quay thêm từ khung trước (đĩa chỉ quay một chiều)
    prev = ang;
    if (d > 0) total += d;
    const idx = Math.floor(total / seg);
    if (idx > last) { last = idx; wigglePin(); onTick?.(); }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/**
 * Quay và gọi onDone(item) khi dừng; onTick() mỗi lần kim gạt qua một ô (để phát tiếng "tạch").
 * Kết quả được chọn trước theo trọng số, rồi vòng quay xoay tới đúng ô đó.
 */
export function spin(onDone, onTick) {
  if (spinning || !state.slots.length) return;
  spinning = true;
  // aria-disabled thay vì disabled: nút bị disabled sẽ mất focus, người dùng bàn phím phải Tab lại từ đầu trang
  $("spin").setAttribute("aria-disabled", "true");
  $("spin").classList.add("is-spinning");

  const n = state.slots.length;
  const winner = state.slots.indexOf(pickOne(state.slots));
  const target = (360 - ((winner + 0.5) / n) * 360) % 360;
  const from = rotation;
  rotation += 360 * SPIN_TURNS + (((target - (rotation % 360)) + 360) % 360);
  const g = $("w");
  g.style.transform = `rotate(${rotation}deg)`;
  if (n > 1) trackTicks(g, from, n, onTick);

  setTimeout(() => {
    spinning = false;
    $("spin").removeAttribute("aria-disabled");
    $("spin").classList.remove("is-spinning");
    onDone(state.slots[winner]);
  }, reducedMotion() ? SPIN_MS_REDUCED : SPIN_MS);
}

/** Vòng quay đang quay? (phím tắt Space không quay chồng) */
export const isSpinning = () => spinning;
