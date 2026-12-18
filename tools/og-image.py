"""Vẽ og-image.png 1200x630 cho Hôm Nay Quay Gì (vẽ 2x rồi thu nhỏ cho mịn).
Dùng (trong thư mục dự án): python -I tools/og-image.py <thư mục @fontsource/be-vietnam-pro/files> og-image.png
Font Be Vietnam Pro (OFL) lấy từ gói @fontsource có sẵn trong CorkBoard/code/node_modules."""
import sys
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont

FONT_DIR, OUT = sys.argv[1], sys.argv[2]
S = 2
W, H = 1200 * S, 630 * S

INK, SOFT, OUTLINE = "#4f2f42", "#97707f", "#6e3a52"
CARD, BAR = "#fffdf8", "#ffd3dc"
STRIPES = ["#ffd3dc", "#cfe0fb", "#d5ecc2", "#ffe0cc"]


def fonts(weight, size):
    # Fontsource chia font theo bảng chữ; chọn file nào có ký tự đó.
    out = []
    for sub in ("latin", "latin-ext", "vietnamese"):
        p = f"{FONT_DIR}/be-vietnam-pro-{sub}-{weight}-normal.woff"
        out.append((set(TTFont(p).getBestCmap()), ImageFont.truetype(p, size * S)))
    return out


def text(d, xy, s, fs, fill):
    x, y = xy
    for ch in s:
        f = next((f for cm, f in fs if ord(ch) in cm), fs[0][1])
        d.text((x, y), ch, font=f, fill=fill)
        x += f.getlength(ch)
    return x


def width(s, fs):
    return sum(next((f for cm, f in fs if ord(c) in cm), fs[0][1]).getlength(c) for c in s)


img = Image.new("RGB", (W, H))
d = ImageDraw.Draw(img)
# Nền trời: lavender -> hồng -> kem (theo --sky-top, --sky-mid, --bg).
top, mid, bot = (0xC9, 0xD0, 0xF3), (0xF7, 0xD0, 0xDA), (0xFF, 0xF7, 0xEF)
for y in range(H):
    t = y / H
    a, b, u = (top, mid, t / 0.6) if t < 0.6 else (mid, bot, (t - 0.6) / 0.4)
    d.line([(0, y), (W, y)], fill=tuple(round(a[i] + (b[i] - a[i]) * u) for i in range(3)))

# Sao pixel trang trí.
def star(cx, cy, p, col):
    for dx, dy in [(0, -2), (0, -1), (-2, 0), (-1, 0), (0, 0), (1, 0), (2, 0), (0, 1), (0, 2)]:
        d.rectangle([cx + dx * p, cy + dy * p, cx + dx * p + p - 1, cy + dy * p + p - 1], fill=col)

for cx, cy, p in [(35, 160, 5), (1165, 250, 5), (36, 470, 4), (600, 34, 5), (330, 608, 4), (880, 608, 4)]:
    star(cx * S, cy * S, p * S, "#ffffff")

# Cửa sổ: bóng đặc phía dưới như sticker.
L, T, R, B = 70 * S, 70 * S, 1130 * S, 570 * S
r, ow = 32 * S, 5 * S
d.rounded_rectangle([L, T + 12 * S, R, B + 12 * S], r, fill=OUTLINE)
d.rounded_rectangle([L, T, R, B], r, fill=CARD, outline=OUTLINE, width=ow)
# Thanh tiêu đề + 3 nút + dải sọc 4 màu.
bar_b = T + 62 * S
d.rounded_rectangle([L, T, R, bar_b + r], r, fill=BAR, outline=OUTLINE, width=ow)
d.rectangle([L + ow, bar_b, R - ow, bar_b + r + ow], fill=CARD)
sw = (R - L - 2 * ow) / 4
for i, c in enumerate(STRIPES):
    d.rectangle([L + ow + i * sw, bar_b, L + ow + (i + 1) * sw, bar_b + 12 * S], fill=c)
d.line([(L + ow, bar_b), (R - ow, bar_b)], fill=OUTLINE, width=ow)
d.line([(L + ow, bar_b + 12 * S), (R - ow, bar_b + 12 * S)], fill=OUTLINE, width=3 * S)
for i, c in enumerate(["#f29bb2", "#fff2bf", "#d5ecc2"]):
    cx, cy, rr = R - (50 + i * 44) * S, T + 31 * S, 13 * S
    d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=c, outline=OUTLINE, width=3 * S)
small = fonts(700, 26)
text(d, (L + 36 * S, T + 14 * S), "hom-nay-quay-gi.vercel.app", small, INK)

# Vòng quay: chép tọa độ từ icon.svg (viewBox 512) rồi co lại.
k = 360 * S / 512
ox, oy = L + 70 * S, T + 100 * S
def P(x, y): return (ox + x * k, oy + y * k)
def circ(cx, cy, rad, **kw):
    a, b = P(cx - rad, cy - rad), P(cx + rad, cy + rad)
    d.ellipse([a, b], **kw)
circ(256, 268, 236, fill=OUTLINE)
for start, col in [(-90, "#ffc2d0"), (0, "#bcd5fa"), (90, "#ffd6b8"), (180, "#c8e6b0")]:
    d.pieslice([P(52, 64), P(460, 472)], start, start + 90, fill=col, outline=OUTLINE, width=round(20 * k))
circ(256, 268, 62, fill="#f28aa6", outline=OUTLINE, width=round(20 * k))
d.polygon([P(256, 156), P(196, 22), P(316, 22)], fill="#ffd966", outline=OUTLINE, width=round(18 * k))

# Chữ.
tx = L + 480 * S
text(d, (tx, T + 150 * S), "Hôm Nay", fonts(800, 84), INK)
text(d, (tx, T + 245 * S), "Quay Gì?", fonts(800, 84), INK)
text(d, (tx, T + 360 * S), "Ăn gì · Đi đâu · Làm gì", fonts(700, 36), INK)
text(d, (tx, T + 414 * S), "Quay một vòng là có kèo!", fonts(700, 28), SOFT)

img.resize((1200, 630), Image.LANCZOS).save(OUT, optimize=True)
print("ok", OUT)
