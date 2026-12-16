// Cây hoa mai / hoa đào vẽ bằng SVG cho phần trang trí cuối trang trong mùa hoa (01/01 → hết Mùng 5 Tết âm lịch).
// Thân thon, cành uốn cong mềm, nhiều nhánh con; hoa 5 cánh có nhụy, nụ, lá xanh; cả 2 cây treo bao lì xì đỏ.
// Tự vẽ (tham khảo bố cục từ ảnh mẫu chủ dự án gửi, không dùng hình ngoài). Vị trí hoa/lá rải bằng số ngẫu nhiên có
// "hạt giống" cố định → lần nào vẽ cũng ra cùng một cây.
// File này giống hệt bản trong CorkBoard (src/ui/blossomTree.js) – sửa bên nào thì chép sang bên kia.

const KINDS = {
  mai: {
    petal: '#ffd23f', inner: '#ffe98a', center: '#f29a00', stamen: '#c45a00', bud: '#ffcf33', budCap: '#7fae5a',
    leaf: '#8cc56b', leafVein: '#6a9f4e', seed: 7, flowers: 62, buds: 18, leaves: 52, lixi: 4,
  },
  dao: {
    petal: '#ffb6ca', inner: '#ffe3ea', center: '#e2577f', stamen: '#f2c14e', bud: '#f47c9f', budCap: '#8a4a3c',
    leaf: '#9cc97a', leafVein: '#76a95a', seed: 11, flowers: 66, buds: 26, leaves: 22, lixi: 4,
  },
};

const WOOD = '#8a5a44';
const WOOD_DARK = '#6e4535';

// Thân cây (khung 200 × 180, gốc ở giữa đáy): thon, uốn chữ S nhẹ, hơi loe ở gốc
const TRUNK = 'M90 180 C96 166 100 154 96 140 C92 126 96 112 100 102 C104 112 102 126 105 140 C108 154 104 166 112 180 Z';
const TRUNK_LINES = 'M100 174 C102 160 100 150 99 140 C98 130 99 122 100 116';

// Cành lớn: [x0, y0, c1x, c1y, c2x, c2y, x1, y1, độ dày] – điểm điều khiển lệch nhau để cành uốn cong mềm (chữ S)
const MAIN = [
  [100, 104, 78, 78, 56, 98, 30, 68, 4],
  [101, 102, 116, 74, 140, 84, 164, 52, 4],
  [100, 102, 92, 76, 110, 56, 97, 24, 3.6],
  [102, 122, 124, 104, 146, 130, 174, 100, 3.4],
  [98, 126, 76, 108, 56, 134, 30, 106, 3.4],
];
// Cành con mọc từ cành lớn: [cành mẹ, vị trí t trên cành mẹ, 3 điểm tương đối dx/dy, độ dày]
const SUB = [
  [0, 0.62, -4, -14, -14, -18, -16, -32, 2],
  [0, 0.85, -8, 4, -14, 14, -20, 14, 1.8],
  [1, 0.55, 2, -14, 12, -16, 14, -30, 2],
  [1, 0.8, 10, 0, 16, 10, 26, 10, 1.8],
  [2, 0.5, -10, -4, -14, -16, -26, -22, 2],
  [2, 0.72, 10, -4, 12, -16, 24, -22, 1.8],
  [3, 0.68, 6, 10, 14, 4, 22, 16, 1.6],
  [4, 0.68, -6, 10, -14, 4, -22, 16, 1.6],
];

/** Số ngẫu nhiên có hạt giống (mulberry32) */
function rng(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Điểm + góc tiếp tuyến tại t trên nhánh (đường cong Bezier bậc 3) */
function onBranch(b, t) {
  const u = 1 - t;
  const x = u * u * u * b[0] + 3 * u * u * t * b[2] + 3 * u * t * t * b[4] + t * t * t * b[6];
  const y = u * u * u * b[1] + 3 * u * u * t * b[3] + 3 * u * t * t * b[5] + t * t * t * b[7];
  const dx = 3 * u * u * (b[2] - b[0]) + 6 * u * t * (b[4] - b[2]) + 3 * t * t * (b[6] - b[4]);
  const dy = 3 * u * u * (b[3] - b[1]) + 6 * u * t * (b[5] - b[3]) + 3 * t * t * (b[7] - b[5]);
  return { x, y, a: Math.atan2(dy, dx) };
}

const BRANCHES = [
  ...MAIN,
  ...SUB.map(([m, t, a, b, c, d, e, f, w]) => {
    const p = onBranch(MAIN[m], t);
    return [p.x, p.y, p.x + a, p.y + b, p.x + c, p.y + d, p.x + e, p.y + f, w];
  }),
];

const f1 = (n) => Math.round(n * 10) / 10;
const deg = (r) => f1((r * 180) / Math.PI);

/** Chọn ngẫu nhiên một nhánh; t hơi lệch về đầu nhánh (ngọn dày hơn) nhưng vẫn rải dọc cả nhánh */
function spot(rand, minT = 0.3) {
  const b = BRANCHES[Math.floor(rand() * BRANCHES.length)];
  return { b, ...onBranch(b, minT + (1 - minT) * Math.pow(rand(), 0.75)) };
}

function flowerSvg(x, y, r, rot, c, edge) {
  let s = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})">`;
  for (let k = 0; k < 5; k++) {
    s += `<ellipse cx="0" cy="${f1(-r * 0.52)}" rx="${f1(r * 0.44)}" ry="${f1(r * 0.56)}" transform="rotate(${k * 72})" fill="${c.petal}"${edge(0.7)}/>`;
  }
  s += `<circle r="${f1(r * 0.42)}" fill="${c.inner}"/>`;
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2;
    s += `<circle cx="${f1(Math.cos(a) * r * 0.32)}" cy="${f1(Math.sin(a) * r * 0.32)}" r="${f1(r * 0.09)}" fill="${c.stamen}"/>`;
  }
  return s + `<circle r="${f1(r * 0.16)}" fill="${c.center}"/></g>`;
}

function budSvg(x, y, r, rot, c, edge) {
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})"><ellipse cy="${f1(-r)}" rx="${f1(r * 0.62)}" ry="${f1(r)}" fill="${c.bud}"${edge(0.6)}/><path d="M${f1(-r * 0.6)} 0 Q0 ${f1(-r * 0.9)} ${f1(r * 0.6)} 0 Z" fill="${c.budCap}"/></g>`;
}

function leafSvg(x, y, len, rot, c, edge) {
  const w = len * 0.36;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})"><path d="M0 0 Q${f1(w)} ${f1(-len * 0.5)} 0 ${f1(-len)} Q${f1(-w)} ${f1(-len * 0.5)} 0 0Z" fill="${c.leaf}"${edge(0.6)}/><path d="M0 ${f1(-len * 0.1)} L0 ${f1(-len * 0.85)}" stroke="${c.leafVein}" stroke-width="0.6"/></g>`;
}

/** Bao lì xì treo: sợi chỉ + phong bao đỏ viền vàng */
function lixiSvg(x, y, drop, edge) {
  const top = y + drop;
  return `<path d="M${f1(x)} ${f1(y)} L${f1(x)} ${f1(top)}" stroke="#c9302c" stroke-width="0.7"/><g transform="translate(${f1(x)} ${f1(top)}) rotate(-4)"><rect x="-4" y="0" width="8" height="12" rx="1.2" fill="#e23b3b"${edge(0.7)}/><rect x="-4" y="2.2" width="8" height="1.6" fill="#ffd23f"/><circle cx="0" cy="7.4" r="1.8" fill="#ffd23f"/></g>`;
}

/**
 * Trả về chuỗi <svg> một cây hoa.
 * kind: 'mai' | 'dao' · opts.outline: màu viền kiểu sticker (Hôm Nay Quay Gì, nhận được var(--outline)) hoặc bỏ trống
 * opts.className: class gắn vào <svg> · opts.flip: lật ngang cho 2 cây đối xứng
 */
export function blossomTreeSvg(kind, opts = {}) {
  const c = KINDS[kind];
  const rand = rng(c.seed);
  const ol = opts.outline;
  // style="stroke:…" (không phải thuộc tính stroke=) để nhận được biến CSS như var(--outline)
  const edge = (w) => (ol ? ` style="stroke:${ol}" stroke-width="${w}"` : '');
  const path = (b) => `M${f1(b[0])} ${f1(b[1])} C${f1(b[2])} ${f1(b[3])} ${f1(b[4])} ${f1(b[5])} ${f1(b[6])} ${f1(b[7])}`;

  const branchesOutline = ol
    ? `<g fill="none" style="stroke:${ol}" stroke-linecap="round">${BRANCHES.map((b) => `<path d="${path(b)}" stroke-width="${b[8] + 2.4}"/>`).join('')}</g>`
    : '';
  const branches = `<g fill="none" stroke="${WOOD}" stroke-linecap="round">${BRANCHES.map((b) => `<path d="${path(b)}" stroke-width="${b[8]}"/>`).join('')}</g>`;
  const trunk = `<path d="${TRUNK}" fill="${WOOD}"${edge(2)}/><path d="${TRUNK_LINES}" fill="none" stroke="${WOOD_DARK}" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>`;

  let leaves = '';
  for (let i = 0; i < c.leaves; i++) {
    const p = spot(rand, 0.08);
    const side = rand() < 0.5 ? -1 : 1;
    leaves += leafSvg(p.x, p.y, 10 + rand() * 6, deg(p.a) + 90 + side * (45 + rand() * 25), c, edge);
  }

  let lixi = '';
  for (let i = 0; i < c.lixi; i++) {
    const b = MAIN[[0, 1, 3, 4][i % 4]];
    const p = onBranch(b, 0.55 + 0.1 * (i % 2));
    lixi += lixiSvg(p.x, p.y, 6 + (i % 3) * 3, edge);
  }

  // mỗi ngọn cành luôn có một chùm hoa (không để đầu cành gỗ trơ)
  let flowers = BRANCHES.map((b) => {
    const tip = onBranch(b, 1);
    const near = onBranch(b, 0.86);
    return flowerSvg(tip.x, tip.y, 6.4, rand() * 72, c, edge) + flowerSvg(near.x + 2, near.y - 2, 5.4, rand() * 72, c, edge);
  }).join('');
  for (let i = 0; i < c.flowers; i++) {
    const p = spot(rand, 0.12);
    const off = (rand() - 0.5) * 7;
    flowers += flowerSvg(p.x - Math.sin(p.a) * off, p.y + Math.cos(p.a) * off, 4.6 + rand() * 2.6, rand() * 72, c, edge);
  }
  let buds = '';
  for (let i = 0; i < c.buds; i++) {
    const p = spot(rand, 0.55);
    const side = rand() < 0.5 ? -1 : 1;
    buds += budSvg(p.x, p.y, 2.2 + rand() * 1.2, deg(p.a) + 90 + side * (30 + rand() * 30), c, edge);
  }

  const flip = opts.flip ? ' transform="translate(200 0) scale(-1 1)"' : '';
  return `<svg class="${opts.className || ''}" viewBox="6 14 188 168" aria-hidden="true"><g${flip}>${branchesOutline}${trunk}${branches}${leaves}${lixi}${buds}${flowers}</g></svg>`;
}
