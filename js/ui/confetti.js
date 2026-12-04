// Bắn giấy màu pastel nhỏ khi ra kết quả. Vẽ trên một <canvas> tạm phủ màn hình (không chặn bấm),
// chạy ~1,4 giây rồi tự gỡ. Tắt hẳn khi người dùng bật "giảm chuyển động".

const COLORS = ["#ffd3dc", "#cfe0fb", "#ffe0cc", "#d5ecc2", "#fff2bf", "#f29bb2"];
const COUNT = 46;
const LIFE_MS = 1400;

/** Bắn giấy màu từ điểm (x, y) trên màn hình (toạ độ trong khung nhìn) */
export function confetti(x, y) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = document.createElement("canvas");
  canvas.className = "confetti";
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  document.body.append(canvas);
  const c = canvas.getContext("2d");
  c.scale(dpr, dpr);

  const bits = Array.from({ length: COUNT }, () => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2; // tung lên, toả hai bên
    const v = 5 + Math.random() * 6;
    return {
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      w: 6 + Math.random() * 6, h: 4 + Math.random() * 4,
      r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      round: Math.random() < 0.3,
    };
  });

  const start = performance.now();
  let prev = start;
  const frame = (now) => {
    const t = now - start;
    const k = Math.min(2, (now - prev) / 16.7); // giữ tốc độ đều khi máy chậm
    prev = now;
    c.clearRect(0, 0, innerWidth, innerHeight);
    c.globalAlpha = Math.max(0, 1 - t / LIFE_MS);
    for (const b of bits) {
      b.vy += 0.28 * k;
      b.vx *= 0.985;
      b.x += b.vx * k;
      b.y += b.vy * k;
      b.r += b.vr * k;
      c.save();
      c.translate(b.x, b.y);
      c.rotate(b.r);
      c.fillStyle = b.color;
      c.strokeStyle = "rgba(110, 58, 82, .55)";
      c.lineWidth = 1;
      c.beginPath();
      if (b.round) c.arc(0, 0, b.h / 1.4, 0, Math.PI * 2);
      else c.rect(-b.w / 2, -b.h / 2, b.w, b.h);
      c.fill();
      c.stroke();
      c.restore();
    }
    if (t < LIFE_MS) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}
