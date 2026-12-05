// "📸 Lưu ảnh vé": vẽ vé kết quả thành ảnh PNG 1080×1350 bằng <canvas> (khung pastel, máy ảnh "Myou - Cam"),
// gồm tên món / chỗ / hoạt động, mô tả ngắn, ngày giờ chốt, và dòng ghi nguồn ảnh (bắt buộc theo giấy phép CC:
// tác giả + trang ảnh, lấy từ `credit` + `page` của dữ liệu, không bỏ).
// Điện thoại: mở khung chia sẻ của máy (gửi Zalo / Messenger). Máy tính: tải ảnh về, và sao chép vào
// clipboard nếu trình duyệt cho phép (dán thẳng vào ô chat).

import { TEXTS } from "../data/texts.js?v=202612051625";

const W = 1080, H = 1350;
const INK = "#4f2f42", SOFT = "#97707f", OUTLINE = "#6e3a52";
const CAM = { an: "#fbe7a1", di: "#cfe0fb", lam: "#ffd3dc" };
const EMOJI = { an: "🍜", di: "🛵", lam: "🎨" };
const FONT = `"Be Vietnam Pro", system-ui, sans-serif`;
const PIXEL = `"VT323", ui-monospace, monospace`;
const SITE = "myou10.github.io/hom-nay-quay-gi";

/** Hình chữ nhật bo góc (tự vẽ, vì roundRect chưa có trên mọi trình duyệt cũ) */
function round(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/** Ngắt chữ thành các dòng vừa `maxW`; quá `maxLines` dòng thì dòng cuối thêm "…" */
function wrap(c, text, maxW, maxLines) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (c.measureText(next).width <= maxW || !line) line = next;
    else { lines.push(line); line = w; }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    let last = lines[maxLines - 1];
    while (last && c.measureText(last + "…").width > maxW) last = last.slice(0, -1);
    lines[maxLines - 1] = last.trimEnd() + "…";
  }
  return lines;
}

/** Tải ảnh cho phép vẽ lên canvas (máy chủ ảnh phải cho CORS). Lỗi / quá 8 giây thì trả về null. */
function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) { resolve(null); return; }
    const img = new Image();
    const done = (v) => { clearTimeout(timer); resolve(v); };
    const timer = setTimeout(() => done(null), 8000);
    img.crossOrigin = "anonymous";
    img.referrerPolicy = "no-referrer";
    img.onload = () => done(img);
    img.onerror = () => done(null);
    img.src = src;
  });
}

/** Vẽ ảnh phủ kín khung (cắt bớt phần thừa, giữ tỉ lệ) */
function drawCover(c, img, x, y, w, h) {
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / s, sh = h / s;
  c.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
}

/** Ngôi sao 4 cánh lấp lánh trên nền */
function sparkle(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.quadraticCurveTo(x, y, x, y + r);
  c.quadraticCurveTo(x, y, x - r, y);
  c.quadraticCurveTo(x, y, x, y - r);
  c.fill();
}

/** Sticker tim / sao (cùng hình với khung máy ảnh trong vé, xem STICKERS ở result.js) */
const HEART = new Path2D("M16 28C6 20 2 15 2 9.5 2 5 5.5 2 9.5 2c2.8 0 5 1.6 6.5 4 1.5-2.4 3.7-4 6.5-4C26.5 2 30 5 30 9.5 30 15 26 20 16 28z");
const STAR = new Path2D("M16 2l4.2 8.6 9.4 1.4-6.8 6.6 1.6 9.4L16 23.6 7.6 28l1.6-9.4L2.4 12l9.4-1.4z");
function sticker(c, path, x, y, scale, angle, fill) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  c.translate(-16, -16);
  c.fillStyle = fill;
  c.strokeStyle = OUTLINE;
  c.lineWidth = 2.4;
  c.lineJoin = "round";
  c.fill(path);
  c.stroke(path);
  c.restore();
}

function stamp(now) {
  const two = (n) => String(n).padStart(2, "0");
  return `${two(now.getDate())} ${two(now.getMonth() + 1)} ${now.getFullYear()}`;
}

/** Vẽ vé lên canvas mới và trả về canvas đó */
export async function drawTicket(item, mode) {
  const [img] = await Promise.all([
    loadImage(item.img?.src),
    document.fonts?.load(`800 60px "Be Vietnam Pro"`).catch(() => {}),
    document.fonts?.load(`40px "VT323"`).catch(() => {}),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d");
  const now = new Date();

  // Nền trời lavender → hồng → kem, rải vài ngôi sao
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#c9d0f3");
  sky.addColorStop(0.45, "#f7d0da");
  sky.addColorStop(1, "#fff7ef");
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  [[60, 40, 16, "#f29bb2"], [1010, 120, 20, "#9cc7f0"], [36, 700, 14, "#f5c84c"], [1040, 860, 16, "#f29bb2"], [980, 1300, 18, "#97c459"], [90, 1290, 12, "#9cc7f0"]]
    .forEach(([x, y, r, col]) => sparkle(c, x, y, r, col));

  // Thân vé: thẻ kem viền tím mận dày, bóng đặc phía dưới kiểu sticker
  const X = 70, Y = 70, CW = W - 140, CH = H - 140;
  round(c, X, Y + 14, CW, CH, 48);
  c.fillStyle = "rgba(110, 58, 82, .22)";
  c.fill();
  round(c, X, Y, CW, CH, 48);
  c.fillStyle = "#fffdf8";
  c.fill();
  c.lineWidth = 8;
  c.strokeStyle = OUTLINE;
  c.stroke();

  // Dải đầu vé: "VÉ CHỐT KÈO" + câu hỏi của tab
  c.save();
  round(c, X, Y, CW, CH, 48);
  c.clip();
  c.fillStyle = "#ffd3dc";
  c.fillRect(X, Y, CW, 96);
  const stripe = ["#ffd3dc", "#cfe0fb", "#d5ecc2", "#ffe0cc"];
  stripe.forEach((col, i) => { c.fillStyle = col; c.fillRect(X, Y + 96 + i * 7, CW, 7); });
  c.restore();
  c.beginPath();
  c.moveTo(X, Y + 124);
  c.lineTo(X + CW, Y + 124);
  c.lineWidth = 5;
  c.stroke();
  c.fillStyle = INK;
  c.textBaseline = "middle";
  c.font = `52px ${PIXEL}`;
  c.textAlign = "left";
  c.fillText("★ VÉ CHỐT KÈO", X + 40, Y + 50);
  c.font = `700 32px ${FONT}`;
  c.textAlign = "right";
  c.fillText(TEXTS[mode].title, X + CW - 40, Y + 50);

  // Máy ảnh số "Myou - Cam": thân pastel theo tab, màn hình tối chứa ảnh
  const BX = 140, BY = 230, BW = W - 280, BH = 560;
  round(c, BX, BY + 10, BW, BH, 40);
  c.fillStyle = "rgba(110, 58, 82, .25)";
  c.fill();
  round(c, BX, BY, BW, BH, 40);
  c.fillStyle = CAM[mode];
  c.fill();
  c.lineWidth = 6;
  c.stroke();
  round(c, BX + 34, BY + 22, 70, 30, 8); // đèn flash
  c.fillStyle = "#fffdf8";
  c.fill();
  c.lineWidth = 4;
  c.stroke();
  c.fillStyle = INK;
  c.font = `40px ${PIXEL}`;
  c.textAlign = "center";
  c.fillText("Myou - Cam", W / 2, BY + 38);
  c.beginPath(); // đèn LED
  c.arc(BX + BW - 60, BY + 38, 11, 0, Math.PI * 2);
  c.fillStyle = "#97c459";
  c.fill();
  c.stroke();

  const SX = BX + 34, SY = BY + 72, SW = BW - 68, SH = BH - 106;
  round(c, SX, SY, SW, SH, 22);
  c.fillStyle = "#3a2b33";
  c.fill();
  c.save();
  round(c, SX + 10, SY + 10, SW - 20, SH - 20, 14);
  c.clip();
  if (img) {
    drawCover(c, img, SX + 10, SY + 10, SW - 20, SH - 20);
  } else {
    // Không có ảnh (hoặc máy chủ ảnh không cho vẽ lại): nền pastel + biểu tượng của tab
    const g = c.createLinearGradient(SX, SY, SX + SW, SY + SH);
    g.addColorStop(0, "#ffd3dc");
    g.addColorStop(1, "#cfe0fb");
    c.fillStyle = g;
    c.fillRect(SX, SY, SW, SH);
    c.font = `160px ${FONT}`;
    c.textAlign = "center";
    c.fillText(EMOJI[mode], W / 2, SY + SH / 2 + 8);
  }
  c.restore();
  c.font = `36px ${PIXEL}`;
  c.textAlign = "left";
  c.fillStyle = "#ff6b6b";
  c.fillText("● REC", SX + 30, SY + 40);
  c.textAlign = "right";
  c.fillStyle = "#ffb347";
  c.font = `44px ${PIXEL}`;
  c.fillText(stamp(now), SX + SW - 30, SY + SH - 36);
  sticker(c, HEART, BX - 6, BY + BH - 20, 2.4, -0.3, "#f7a8bd");
  sticker(c, STAR, BX + BW + 4, BY + 12, 2.2, 0.25, "#ffe27a");

  // Tên + mô tả
  let y = BY + BH + 70;
  c.fillStyle = INK;
  c.textAlign = "center";
  c.font = `800 62px ${FONT}`;
  for (const line of wrap(c, item.name, CW - 120, 2)) { c.fillText(line, W / 2, y); y += 74; }
  c.font = `500 30px ${FONT}`;
  c.fillStyle = SOFT;
  y += 4;
  for (const line of wrap(c, item.desc || "", CW - 140, 3)) { c.fillText(line, W / 2, y); y += 42; }

  // Đường răng cưa xé vé + 2 lỗ tròn hai bên
  const cutY = H - 70 - 190;
  c.setLineDash([18, 14]);
  c.strokeStyle = "#ecd6c7";
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(X + 50, cutY);
  c.lineTo(X + CW - 50, cutY);
  c.stroke();
  c.setLineDash([]);
  for (const cx of [X, X + CW]) {
    c.beginPath();
    c.arc(cx, cutY, 26, 0, Math.PI * 2);
    c.fillStyle = "#f3dbe0";
    c.fill();
    c.strokeStyle = OUTLINE;
    c.lineWidth = 6;
    c.stroke();
  }

  // Cuống vé: ngày giờ chốt, nguồn ảnh, địa chỉ web
  const day = now.toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "numeric", year: "numeric" });
  const time = now.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  c.fillStyle = INK;
  c.font = `700 30px ${FONT}`;
  c.fillText(`🗓️ Chốt lúc ${time} · ${day.charAt(0).toUpperCase() + day.slice(1)}`, W / 2, cutY + 52);
  c.font = `400 20px ${FONT}`;
  c.fillStyle = SOFT;
  if (img && item.img) {
    const host = /flickr\.com/.test(item.img.page || "") ? "Flickr" : "Wikimedia Commons";
    const lines = wrap(c, `Ảnh: ${item.img.credit || host}, ${host} · ${item.img.page || ""}`, CW - 120, 2);
    lines.forEach((line, i) => c.fillText(line, W / 2, cutY + 92 + i * 26));
  } else if (!img && item.img) {
    c.fillText("(Không tải được ảnh để in lên vé)", W / 2, cutY + 92);
  }
  c.fillStyle = INK;
  c.font = `34px ${PIXEL}`;
  c.fillText(`♥ ${SITE}`, W / 2, H - 70 - 30);
  return canvas;
}

/** Tên file từ tên món, bỏ dấu: "ve-chot-keo-pho-bo.png" */
function fileName(item) {
  const slug = item.name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  return `ve-chot-keo-${slug || "hom-nay"}.png`;
}

/**
 * Vẽ vé rồi chia sẻ (điện thoại) hoặc tải về + sao chép (máy tính).
 * Trả về câu thông báo cho người dùng.
 */
export async function saveTicketImage(item, mode) {
  const canvas = await drawTicket(item, mode);
  const blob = await new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/png"));
  const name = fileName(item);
  const file = new File([blob], name, { type: "image/png" });

  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "Vé chốt kèo" });
      return "Đã gửi ảnh vé 📸";
    } catch (err) {
      if (err.name === "AbortError") return "Đã đóng khung chia sẻ";
      // Trình duyệt không cho chia sẻ (vd chờ vẽ quá lâu): tải về thay thế
    }
  }

  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);

  let copied = false;
  try {
    if (window.ClipboardItem && navigator.clipboard?.write) {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      copied = true;
    }
  } catch { /* không có quyền ghi clipboard: chỉ tải về */ }
  return copied ? "Đã lưu ảnh vé và sao chép, dán vào Zalo / Messenger được luôn 📸" : "Đã lưu ảnh vé 📸";
}
