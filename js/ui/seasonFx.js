// Hiệu ứng theo mùa ở trang chủ (vẽ bằng canvas, không dùng thư viện):
//   • Tuyết rơi: 01/11 → 31/12.
//   • Hoa mai + hoa đào rơi: 01/01 → hết Mùng 5 Tết âm lịch (TET_LAST_DAY).
//   • Pháo hoa (~8 giây lúc mở trang): Mùng 1 Tết dương (01/01) và Mùng 1 Tết âm lịch.
// Ý tưởng lấy từ các bài "tuyết rơi / hoa mai đào rơi / pháo hoa cho website"; code tự viết, không chép
// (các đoạn code trong bài không ghi giấy phép).
//
// Nhẹ cho điện thoại: chờ trang tải xong mới cho rơi (rồi hiện dần), điện thoại vẽ ở độ nét thấp hơn và ít bông hơn,
// máy vẽ không kịp thì tự bớt bông.
// Tự tắt khi máy bật "giảm chuyển động"; người xem bấm nút ❄️/🌸 để tắt / bật (nhớ trong localStorage).
// Thử ngày khác: thêm ?fxdate=2027-02-06 vào địa chỉ trang.
//
// File này giống hệt bản trong CorkBoard (src/ui/seasonFx.js); màu và chỗ đặt nút do nơi gọi truyền vào.
// Sửa một bên thì chép sang bên kia.

/**
 * Mùng 1 Tết (dương lịch) theo lịch Việt Nam (UTC+7), tính bằng thuật toán âm lịch Hồ Ngọc Đức ngày 16/12/2026.
 * Lưu ý 2030: Việt Nam là 02/02, Trung Quốc là 03/02 → không lấy lịch Trung Quốc để thêm năm mới.
 * Hết bảng thì hoa chỉ rơi trong tháng 1 và không có pháo hoa Tết: nhớ thêm năm mới vào đây.
 */
const TET = {
  2026: [2, 17], 2027: [2, 6], 2028: [1, 26], 2029: [2, 13], 2030: [2, 2],
  2031: [1, 23], 2032: [2, 11], 2033: [1, 31], 2034: [2, 19], 2035: [2, 8], 2036: [1, 28],
};

const DAY = 864e5;
/** Hoa rơi tới hết ngày Mùng (1 + TET_LAST_DAY): 4 = hết Mùng 5 (chủ dự án: "hết Tết là hết Mùng 5") */
const TET_LAST_DAY = 4;
const FIREWORKS_SECONDS = 8;
const FADE_IN = 1.2; // giây tuyết / hoa hiện dần lúc bắt đầu
const SETTLE_MAX = 3; // chờ trang tải tối đa bấy nhiêu giây rồi vẫn cho rơi

/** Hôm nay có hiệu ứng gì: { fall: 'snow' | 'blossom' | null, fireworks: boolean } */
export function seasonFor(now = new Date()) {
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  const today = new Date(y, m - 1, d);
  let fall = null;
  let fireworks = false;

  if (m === 11 || m === 12) fall = 'snow';
  if (m === 1 && d === 1) fireworks = true; // Mùng 1 Tết dương lịch

  const tet = TET[y];
  if (tet) {
    const diff = Math.round((today - new Date(y, tet[0] - 1, tet[1])) / DAY);
    if (m <= 2 && diff <= TET_LAST_DAY) fall = 'blossom';
    if (diff === 0) fireworks = true; // Mùng 1 Tết âm lịch
  } else if (m === 1) {
    fall = 'blossom';
  }
  return { fall, fireworks };
}

/** Mùa của hôm nay (có tính ?fxdate) – để trang đổi phần trang trí theo mùa, vd đồi phủ tuyết */
export function currentSeason() {
  return seasonFor(dateFromUrl() || new Date());
}

/** ?fxdate=YYYY-MM-DD để xem thử hiệu ứng của ngày khác */
function dateFromUrl() {
  const v = new URLSearchParams(location.search).get('fxdate');
  const p = v && /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  return p ? new Date(+p[1], +p[2] - 1, +p[3], 20) : null;
}

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ---------- Hình vẽ sẵn (vẽ 1 lần vào canvas nhỏ, mỗi khung hình chỉ dán lại → nhẹ máy) ----------

const SPRITE = 64; // cỡ gốc; khi vẽ thì thu nhỏ

function makeSprite(draw) {
  const c = document.createElement('canvas');
  c.width = c.height = SPRITE;
  const g = c.getContext('2d');
  g.translate(SPRITE / 2, SPRITE / 2);
  draw(g);
  return c;
}

/** Bóng nhẹ hoặc viền sticker quanh hình, tùy bảng màu từng web */
function withEdge(g, p, paint, lineWidth = 2.5) {
  if (p.shadow) {
    g.save();
    g.shadowColor = p.shadow;
    g.shadowBlur = 3;
    g.shadowOffsetY = 1.5;
    paint();
    g.restore();
  } else paint();
  if (p.outline) {
    g.lineWidth = lineWidth;
    g.strokeStyle = p.outline;
    g.stroke();
  }
}

function snowDot(p) {
  return makeSprite((g) => {
    g.beginPath();
    g.arc(0, 0, 24, 0, Math.PI * 2);
    g.fillStyle = p.fill;
    withEdge(g, p.dotOutline === false ? { ...p, outline: null } : p, () => g.fill(), 8); // hình thu nhỏ ~8px nên viền phải dày mới còn thấy
  });
}

/** Bông tuyết 6 cánh có nhánh nhỏ (p.detailed: kiểu ❄ nhiều tầng nhánh + lục giác ở tâm) */
function snowCrystal(p) {
  if (p.detailed) return snowCrystalDetailed(p);
  return makeSprite((g) => {
    g.lineCap = 'round';
    const arms = () => {
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        g.save();
        g.rotate((i * Math.PI) / 3);
        g.moveTo(0, 0); g.lineTo(0, -26);
        g.moveTo(0, -13); g.lineTo(-8, -20);
        g.moveTo(0, -13); g.lineTo(8, -20);
        g.restore();
      }
    };
    if (p.outline && p.crystalOutline !== false) { // viền sticker: nét to màu viền, rồi nét nhỏ màu tuyết đè lên
      arms(); g.lineWidth = 12; g.strokeStyle = p.outline; g.stroke();
    }
    arms(); g.lineWidth = 6; g.strokeStyle = p.crystal || p.fill;
    if (p.shadow) { g.shadowColor = p.shadow; g.shadowBlur = 3; g.shadowOffsetY = 1.5; }
    g.stroke();
  });
}

function snowCrystalDetailed(p) {
  return makeSprite((g) => {
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    const s60 = Math.sin(Math.PI / 3), c60 = Math.cos(Math.PI / 3);
    for (let i = 0; i < 6; i++) {
      g.save();
      g.rotate((i * Math.PI) / 3);
      g.moveTo(0, -5); g.lineTo(0, -28);
      // 3 tầng nhánh chếch 60° ra ngoài, càng gần đầu càng ngắn
      for (const [d, l] of [[10, 9], [17, 7.5], [23, 4.5]]) {
        g.moveTo(0, -d); g.lineTo(-l * s60, -d - l * c60);
        g.moveTo(0, -d); g.lineTo(l * s60, -d - l * c60);
      }
      g.restore();
    }
    // lục giác nhỏ ở tâm
    for (let i = 0; i <= 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 2;
      if (i === 0) g.moveTo(Math.cos(a) * 5, Math.sin(a) * 5);
      else g.lineTo(Math.cos(a) * 5, Math.sin(a) * 5);
    }
    g.lineWidth = 3.6;
    g.strokeStyle = p.crystal || p.fill;
    if (p.shadow) { g.shadowColor = p.shadow; g.shadowBlur = 3; g.shadowOffsetY = 1.5; }
    g.stroke();
  });
}

/** Một cánh hoa dọc theo trục -y; notch = đầu cánh khía chữ V (hoa đào) */
function petalPath(g, l, w, notch) {
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(-w * 0.9, -l * 0.25, -w, -l * 0.85, notch ? -w * 0.32 : 0, -l);
  if (notch) { g.lineTo(0, -l * 0.86); g.lineTo(w * 0.32, -l); }
  g.bezierCurveTo(w, -l * 0.85, w * 0.9, -l * 0.25, 0, 0);
  g.closePath();
}

function flower(p, f) {
  return makeSprite((g) => {
    for (let i = 0; i < 5; i++) {
      g.save();
      g.rotate((i * 2 * Math.PI) / 5);
      petalPath(g, 27, 13, f.notch);
      const grad = g.createLinearGradient(0, 0, 0, -27);
      grad.addColorStop(0, f.inner);
      grad.addColorStop(1, f.petal);
      g.fillStyle = grad;
      withEdge(g, p, () => g.fill(), 3.5);
      g.restore();
    }
    // nhụy: các tia mảnh + chấm ở đầu
    g.strokeStyle = f.stamen;
    g.fillStyle = f.stamen;
    g.lineWidth = 1.4;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.3;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 11, Math.sin(a) * 11); g.stroke();
      g.beginPath(); g.arc(Math.cos(a) * 11, Math.sin(a) * 11, 1.8, 0, Math.PI * 2); g.fill();
    }
    g.beginPath(); g.arc(0, 0, 5, 0, Math.PI * 2); g.fillStyle = f.center; g.fill();
  });
}

function loosePetal(p, f) {
  return makeSprite((g) => {
    g.translate(0, 14);
    petalPath(g, 30, 15, f.notch);
    const grad = g.createLinearGradient(0, 0, 0, -30);
    grad.addColorStop(0, f.inner);
    grad.addColorStop(1, f.petal);
    g.fillStyle = grad;
    withEdge(g, p, () => g.fill());
  });
}

const MAI = { petal: '#ffcf33', inner: '#ffe98a', stamen: '#e08a00', center: '#f29a00', notch: false };
const DAO = { petal: '#ff9fbb', inner: '#ffe1ea', stamen: '#d64f7a', center: '#e2577f', notch: true };

/** Danh sách hình + cỡ (px) cho từng mùa */
function buildSprites(kind, palette) {
  if (kind === 'snow') {
    const p = palette.snow;
    return [
      { img: snowDot(p), size: [6, 11], weight: 5, flip: false },
      // detailed: bông tuyết to nhỏ đủ cỡ, bông nhỏ nhạt hơn (như ở xa) – depth
      { img: snowCrystal(p), size: p.crystalSize || [15, 24], weight: p.crystalWeight || 2, flip: false, depth: !!p.detailed },
    ];
  }
  const p = palette.blossom;
  return [
    { img: flower(p, MAI), size: [22, 30], weight: 2, flip: true },
    { img: flower(p, DAO), size: [22, 30], weight: 2, flip: true },
    { img: loosePetal(p, MAI), size: [12, 17], weight: 2, flip: true },
    { img: loosePetal(p, DAO), size: [12, 17], weight: 2, flip: true },
  ];
}

function pickWeighted(list) {
  let r = Math.random() * list.reduce((s, x) => s + x.weight, 0);
  for (const x of list) if ((r -= x.weight) < 0) return x;
  return list[0];
}

// ---------- Chạy hiệu ứng ----------

/**
 * Bật hiệu ứng mùa trên trang. Trả về { stop, refresh, button }:
 *   stop()    gỡ canvas + nút (gọi khi rời trang chủ),
 *   refresh() vẽ lại chữ trên nút (vd sau khi đổi ngôn ngữ),
 *   button    nút bật/tắt (null nếu hôm nay không có hiệu ứng) – để gắn lại khi nơi chứa nút bị vẽ lại.
 * opts:
 *   palette     { snow: {fill, crystal?, outline?, crystalOutline?: false = bông tuyết không viền, shadow?,
 *                        dotOutline?: false = hạt tròn không viền, detailed?: kiểu ❄ nhiều nhánh, crystalSize?: [min, max] px, crystalWeight?}, blossom: {outline?, shadow?}, fireworks: [màu...],
 *                 sparkle?: true = pháo hoa có dải sáng (vệt dài phát sáng theo tia, đầu tia sáng trắng, chớp lúc nổ) }
 *   storageKey  khóa localStorage nhớ lựa chọn tắt
 *   label(kind, on)  chữ cho nút (kind 'snow' | 'blossom'; on = đang bật)
 *   mountButton(btn) đặt nút vào trang (mặc định: cuối <body>)
 *   buttonClass, buttonHtml(icon)  kiểu nút cho hợp thiết kế từng web
 *   zIndex      lớp của canvas (dưới hộp thông báo / hộp thoại của web)
 */
export function startSeasonFx(opts) {
  const season = currentSeason();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!season.fall || reduce.matches) return { stop() {}, refresh() {}, button: null };

  const kind = season.fall;
  const icon = kind === 'snow' ? '❄️' : '🌸';
  let on = readOn();

  const cvs = document.createElement('canvas');
  cvs.className = 'season-fx';
  cvs.setAttribute('aria-hidden', 'true');
  Object.assign(cvs.style, {
    position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: String(opts.zIndex ?? 40),
  });
  const ctx = cvs.getContext('2d');
  document.body.append(cvs);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `${opts.buttonClass || 'season-fx-btn'}`;
  btn.innerHTML = opts.buttonHtml ? opts.buttonHtml(icon) : `<span aria-hidden="true">${icon}</span>`;
  (opts.mountButton || ((b) => document.body.append(b)))(btn);

  const sprites = buildSprites(kind, opts.palette);
  let w = 0, h = 0, dpr = 1;
  let flakes = [];
  let rockets = [];
  let sparks = [];
  let flashes = []; // chớp sáng lúc nổ (chỉ khi palette.sparkle)
  let fwLeft = 0; // còn bao nhiêu giây bắn pháo hoa
  let nextRocket = 0;
  let raf = 0;
  let last = 0;
  let time = 0;
  let ready = false; // chờ trang tải xong mới chạy (lúc mở trang điện thoại đang bận tải ảnh, phông → tuyết giật)
  let fadeIn = 0; // 0 → 1 trong FADE_IN giây đầu: tuyết hiện dần, không bật ra đột ngột
  let slow = 0; // thời gian khung hình trung bình (giây), để biết máy có vẽ kịp không
  let slowFor = 0; // đã chậm liên tục bao lâu
  let maxFlakes = Infinity; // trần số bông, hạ dần nếu máy yếu
  let settleTimer = 0;

  function readOn() {
    try { return localStorage.getItem(opts.storageKey) !== 'off'; } catch { return true; }
  }

  function renderButton() {
    btn.classList.toggle('is-off', !on);
    btn.setAttribute('aria-pressed', String(on));
    const label = opts.label ? opts.label(kind, on) : on ? 'Tắt hiệu ứng' : 'Bật hiệu ứng';
    btn.title = label;
    btn.setAttribute('aria-label', label);
  }

  function targetCount() {
    const area = w * h;
    const phone = w < 600;
    // điện thoại: thưa hơn một chút (~16 bông thay vì ~20) – màn nhỏ nhìn vẫn đủ
    const n = kind === 'snow' ? area / (phone ? 19000 : 15000) : area / (phone ? 34000 : 28000);
    const count = Math.round(Math.min(kind === 'snow' ? 75 : 40, Math.max(phone ? 12 : 20, n)));
    return Math.min(count, maxFlakes);
  }

  function newFlake(anywhere) {
    const s = pickWeighted(sprites);
    const size = rand(s.size[0], s.size[1]);
    const snow = kind === 'snow';
    return {
      s, size,
      x: rand(0, w),
      y: anywhere ? rand(-h * 0.2, h) : rand(-60, -size),
      vy: snow ? rand(22, 48) * (size / 12 + 0.4) : rand(30, 55),
      sway: rand(10, snow ? 30 : 45), // biên độ đung đưa ngang (px/s)
      freq: rand(0.4, 1.1),
      phase: rand(0, Math.PI * 2),
      rot: rand(0, Math.PI * 2),
      vrot: rand(-1.2, 1.2) * (snow ? 0.4 : 1),
      flipPhase: rand(0, Math.PI * 2),
      flipSpeed: rand(1.5, 3.2),
      alpha: s.depth ? 0.45 + 0.55 * ((size - s.size[0]) / (s.size[1] - s.size[0])) : snow ? rand(0.75, 1) : rand(0.85, 1),
    };
  }

  function resize() {
    w = innerWidth;
    h = innerHeight;
    // điện thoại màn nét (dpr 3) vẽ ở 1.5: bông tuyết nhỏ, mờ nhẹ không thấy khác nhưng đỡ ~3/4 số điểm ảnh phải vẽ
    dpr = Math.min(w < 600 ? 1.5 : 2, devicePixelRatio || 1);
    cvs.width = Math.round(w * dpr);
    cvs.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = targetCount();
    while (flakes.length < n) flakes.push(newFlake(true));
    flakes.length = n;
  }

  // ---- pháo hoa ----
  const fwColors = opts.palette.fireworks || ['#ff4d4d', '#ffcf3f', '#ff8ac0', '#7fd6ff', '#9dff8a'];
  const sparkle = !!opts.palette.sparkle;
  const ribbonLen = () => (w < 600 ? 8 : 12); // số điểm nhớ cho mỗi dải sáng

  function launch() {
    const tx = rand(w * 0.12, w * 0.88);
    rockets.push({
      x0: tx + rand(-40, 40), y0: h + 10, tx, ty: rand(h * 0.1, h * 0.36), // nổ ở phần trên trang
      t: 0, dur: rand(0.8, 1.15), trail: [], color: pick(fwColors),
    });
  }

  function explode(x, y, color) {
    const n = w < 600 ? Math.round(rand(28, 40)) : Math.round(rand(45, 70));
    const ring = Math.random() < 0.4;
    const second = Math.random() < 0.35 ? pick(fwColors) : null;
    const speed = rand(150, 230) * (w < 600 ? 0.75 : 1);
    if (sparkle) flashes.push({ x, y, r: speed * 0.4, life: 0, max: 0.35, color });
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand(-0.05, 0.05);
      const v = ring ? speed * rand(0.95, 1.05) : speed * Math.sqrt(Math.random());
      sparks.push({
        x, y, px: x, py: y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        life: 0, max: rand(1.2, 1.8),
        color: second && i % 2 ? second : color,
        width: rand(2.2, 3.2),
        glitter: Math.random() < 0.3,
        trail: [],
      });
    }
  }

  function stepFireworks(dt) {
    if (fwLeft > 0) {
      fwLeft -= dt;
      nextRocket -= dt;
      if (nextRocket <= 0) {
        launch();
        if (w > 700 && Math.random() < 0.35) launch();
        nextRocket = rand(0.35, 0.8);
      }
    }
    ctx.lineCap = 'round';
    rockets = rockets.filter((r) => {
      r.t += dt;
      const p = Math.min(1, r.t / r.dur);
      const e = 1 - (1 - p) * (1 - p); // chậm dần khi lên cao
      const x = r.x0 + (r.tx - r.x0) * e;
      const y = r.y0 + (r.ty - r.y0) * e;
      r.trail.push([x, y]);
      if (r.trail.length > 8) r.trail.shift();
      ctx.strokeStyle = r.color;
      for (let i = 1; i < r.trail.length; i++) {
        ctx.globalAlpha = i / r.trail.length;
        ctx.lineWidth = 1 + (i / r.trail.length) * 1.6;
        ctx.beginPath();
        ctx.moveTo(r.trail[i - 1][0], r.trail[i - 1][1]);
        ctx.lineTo(r.trail[i][0], r.trail[i][1]);
        ctx.stroke();
      }
      if (p >= 1) { explode(x, y, r.color); return false; }
      return true;
    });
    const drag = Math.pow(0.955, dt * 60);
    sparks = sparks.filter((s) => {
      s.life += dt;
      if (s.life >= s.max) return false;
      s.px = s.x; s.py = s.y;
      s.vx *= drag; s.vy = s.vy * drag + 85 * dt; // lực cản + rơi xuống
      s.x += s.vx * dt; s.y += s.vy * dt;
      const fade = 1 - s.life / s.max;
      const twinkle = s.glitter && fade < 0.5 ? (Math.random() < 0.5 ? 0.3 : 1) : 1;
      if (sparkle) {
        s.trail.push([s.px, s.py]);
        if (s.trail.length > ribbonLen()) s.trail.shift();
        ribbon(s, fade, twinkle);
        return true;
      }
      ctx.globalAlpha = fade * twinkle;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width;
      ctx.beginPath();
      ctx.moveTo(s.px - s.vx * 0.05, s.py - s.vy * 0.05); // vệt ngắn theo hướng bay
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
      return true;
    });
    if (sparkle) drawSparkle(dt);
    ctx.globalAlpha = 1;
  }

  /** Màu hex pha với trắng (k = 0 → giữ màu, 1 → trắng) + độ trong a → chuỗi rgba */
  function tint(hex, k, a) {
    const n = parseInt(hex.slice(1), 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * k));
    return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
  }

  /** Dải sáng của một tia: quầng màu rộng mờ + lõi mảnh, cả hai nhạt dần về đuôi; đầu tia sáng gần trắng */
  function ribbon(s, fade, twinkle) {
    const t = s.trail;
    if (t.length < 2) return;
    const [tx, ty] = t[0];
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    for (let i = 1; i < t.length; i++) ctx.lineTo(t[i][0], t[i][1]);
    ctx.lineTo(s.x, s.y);

    const glow = ctx.createLinearGradient(tx, ty, s.x, s.y);
    glow.addColorStop(0, tint(s.color, 0, 0));
    glow.addColorStop(1, tint(s.color, 0.1, 1));
    ctx.globalAlpha = fade * 0.32;
    ctx.lineWidth = s.width * 3.4;
    ctx.strokeStyle = glow;
    ctx.stroke();

    const core = ctx.createLinearGradient(tx, ty, s.x, s.y);
    core.addColorStop(0, tint(s.color, 0, 0));
    core.addColorStop(0.6, tint(s.color, 0, 1));
    core.addColorStop(1, tint(s.color, 0.65, 1));
    ctx.globalAlpha = fade * twinkle;
    ctx.lineWidth = s.width * 0.95;
    ctx.strokeStyle = core;
    ctx.stroke();
  }

  /** Chớp sáng tròn ngay lúc pháo nổ */
  function drawSparkle(dt) {
    flashes = flashes.filter((f) => {
      f.life += dt;
      if (f.life >= f.max) return false;
      const k = f.life / f.max;
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * (0.6 + k * 0.6));
      g.addColorStop(0, 'rgba(255, 253, 240, 0.9)');
      g.addColorStop(0.35, f.color);
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.globalAlpha = (1 - k) * 0.45;
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.6 + k * 0.6), 0, Math.PI * 2); ctx.fill();
      return true;
    });
  }

  /** Xóa cả canvas theo điểm ảnh thật (tỉ lệ màn hình lẻ thì w × dpr bị làm tròn, xóa theo w còn sót mép) */
  function clearAll() {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    ctx.restore();
  }

  // ---- vòng lặp vẽ ----
  function frame(now) {
    const raw = (now - last) / 1000 || 0;
    const dt = Math.min(0.05, raw);
    last = now;
    time += dt;
    fadeIn = Math.min(1, fadeIn + dt / FADE_IN);
    watchSpeed(raw);
    clearAll();

    for (const f of flakes) {
      f.y += f.vy * dt;
      f.x += Math.sin(f.phase + time * f.freq) * f.sway * dt;
      f.rot += f.vrot * dt;
      if (f.y > h + f.size) Object.assign(f, newFlake(false));
      if (f.x < -f.size) f.x = w + f.size;
      else if (f.x > w + f.size) f.x = -f.size;
      ctx.globalAlpha = f.alpha * fadeIn;
      // dời + xoay (+ lật cánh hoa như đang xoay trong gió) gộp thành 1 phép biến đổi – nhẹ hơn save/translate/rotate/restore
      const sy = f.s.flip ? Math.max(0.25, Math.abs(Math.cos(f.flipPhase + time * f.flipSpeed))) : 1;
      const cos = Math.cos(f.rot) * dpr, sin = Math.sin(f.rot) * dpr;
      ctx.setTransform(cos, sin, -sin * sy, cos * sy, f.x * dpr, f.y * dpr);
      ctx.drawImage(f.s.img, -f.size / 2, -f.size / 2, f.size, f.size);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;

    if (fwLeft > 0 || rockets.length || sparks.length || flashes.length) stepFireworks(dt);
    raf = requestAnimationFrame(frame);
  }

  /** Máy vẽ không kịp (dưới ~40 khung hình/giây suốt 2 giây) → bớt 1/4 số bông, tối thiểu 8. */
  function watchSpeed(raw) {
    if (raw <= 0 || raw > 0.25 || fadeIn < 1) return; // bỏ qua lúc mới hiện và khi trang vừa quay lại từ nền
    slow = slow ? slow * 0.9 + raw * 0.1 : raw;
    slowFor = slow > 1 / 40 ? slowFor + raw : 0;
    if (slowFor < 2 || flakes.length <= 8) return;
    maxFlakes = Math.max(8, Math.round(flakes.length * 0.75));
    flakes.length = Math.min(flakes.length, maxFlakes);
    slowFor = 0;
  }

  function play() {
    if (raf || !on || !ready || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function setOn(v) {
    on = v;
    try { localStorage.setItem(opts.storageKey, on ? 'on' : 'off'); } catch { /* chế độ riêng tư: chỉ nhớ trong lần xem này */ }
    renderButton();
    if (on) {
      if (season.fireworks) { fwLeft = FIREWORKS_SECONDS; nextRocket = 0.3; }
      play();
    } else {
      pause();
      rockets = [];
      sparks = [];
      flashes = [];
      fwLeft = 0;
      clearAll();
    }
  }

  const onVisibility = () => (document.hidden ? pause() : play());
  const onReduce = () => { if (reduce.matches) stop(); };
  const onClick = () => setOn(!on);

  function stop() {
    pause();
    clearTimeout(settleTimer);
    removeEventListener('load', settle);
    removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', onVisibility);
    reduce.removeEventListener?.('change', onReduce);
    cvs.remove();
    btn.remove();
  }

  resize();
  renderButton();
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', onVisibility);
  reduce.addEventListener?.('change', onReduce);
  btn.addEventListener('click', onClick);
  if (season.fireworks && on) { fwLeft = FIREWORKS_SECONDS; nextRocket = 0.6; }
  // Chờ trang tải xong (tối đa SETTLE_MAX giây nếu mạng chậm) rồi thêm một nhịp nghỉ mới bắt đầu rơi
  function settle() {
    if (ready) return;
    clearTimeout(settleTimer);
    removeEventListener('load', settle);
    const go = () => { ready = true; play(); };
    if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 800 });
    else settleTimer = setTimeout(go, 300);
  }
  if (document.readyState === 'complete') settle();
  else {
    addEventListener('load', settle);
    settleTimer = setTimeout(settle, SETTLE_MAX * 1000);
  }

  return { stop, refresh: renderButton, button: btn };
}
