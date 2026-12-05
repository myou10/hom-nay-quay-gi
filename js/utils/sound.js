// Âm thanh vòng quay, tạo bằng Web Audio API (không dùng file mp3):
//   tick() – tiếng gạt kim "tạch" ngắn mỗi khi một ô lướt qua kim chỉ
//   ting() – tiếng "ting!" khi vòng quay dừng / chốt kết quả
// Bật / tắt bằng nút 🔊 / 🔇 (lưu ở localStorage, khoá "sgq-sound"; mặc định bật).
// Trình duyệt chỉ cho phát tiếng sau khi người dùng bấm / chạm, nên bộ phát âm thanh chỉ được tạo
// ở cú bấm đầu tiên (unlock), không tạo lúc mở trang.

import { load, save } from "../core/storage.js?v=202612051910";

let on = load("sound", true) !== false;
let ctx = null;
let lastTick = 0;

export const soundOn = () => on;

export function setSound(value) {
  on = Boolean(value);
  save("sound", on);
  if (on) unlock();
}

/** Tạo / đánh thức bộ phát âm thanh. Gọi trong một cú bấm của người dùng. */
export function unlock() {
  if (!on) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

/** Một nốt ngắn: tần số đầu → cuối, âm lượng vọt lên rồi tắt dần trong `dur` giây */
function blip(c, { type = "sine", from, to = from, gain, dur, at = 0 }) {
  const t = c.currentTime + at;
  const osc = c.createOscillator();
  const vol = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  vol.gain.setValueAtTime(0.0001, t);
  vol.gain.exponentialRampToValueAtTime(gain, t + 0.004);
  vol.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(vol).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** Tiếng "tạch" của kim gạt qua chốt ngăn ô */
export function tick() {
  if (!on || !ctx || ctx.state !== "running") return;
  // Đĩa quay nhanh có thể lướt qua vài ô trong cùng một khung hình: gộp lại, không kêu dồn dập
  const now = performance.now();
  if (now - lastTick < 28) return;
  lastTick = now;
  blip(ctx, { type: "triangle", from: 1900, to: 700, gain: 0.16, dur: 0.035 });
  blip(ctx, { type: "square", from: 320, to: 180, gain: 0.03, dur: 0.025 });
}

/** Tiếng "ting!" khi chốt: 2 nốt chuông cao, nốt sau ngân lâu hơn */
export function ting() {
  if (!on || !ctx || ctx.state !== "running") return;
  blip(ctx, { from: 1318.5, gain: 0.16, dur: 0.35 });          // Mi
  blip(ctx, { from: 1975.5, gain: 0.13, dur: 0.9, at: 0.09 }); // Si
  blip(ctx, { from: 3951, gain: 0.025, dur: 0.5, at: 0.09 });  // bồi âm cho trong
}
