// Các tạo hình capybara cho phần hướng dẫn (js/ui/guide.js).
// Capybara đứng nghiêng (đầu to quay sang trái, thân tròn, 4 chân thon), viền nâu, viewBox 0 0 220 170.
// Mỗi bước hướng dẫn mặc / đội / chở một món khác nhau, tự đổi theo thời gian trong năm:
//   Noel (1/12 → 6/1, ưu tiên trước mùa): mũ ông già Noel + chuông · bịt tai + khăn + hộp quà · sừng tuần lộc + cây thông
//   Xuân (tháng 1–3):   vòng hoa + hoa dưới chân · bao lì xì trên lưng · cành mai vàng trên lưng
//   Hạ   (tháng 4–6):   mũ rơm cài hoa + mặt trời, hướng dương, dưa hấu · kính râm · miếng dưa hấu trên lưng
//   Thu  (tháng 7–9):   mũ nồi + khăn cam + bí ngô, hạt dẻ, lá thu · nơ hồng + bí ngô · chiếc lá đội đầu
//   Đông (tháng 10–12): mũ len đỏ + khăn sọc + người tuyết · mũ len xanh + khăn xanh · cốc ca cao trên lưng
// Hình vẽ tay bằng SVG, không dùng ảnh ngoài. Đồ trên đầu / quanh cổ vẽ thẳng theo toạ độ của đầu (ôm theo đường viền đầu);
// đồ trên lưng vẽ quanh gốc (150, 48) rồi được dời xuống ngồi sát lưng (xem capyArt bên dưới).

// ---------- Capybara (vẽ theo thứ tự: sau → trước) ----------

const FUR = "#c98a5a";
const FUR_LIGHT = "#d59a68";
const FUR_DARK = "#a86c43";
const FEET = "#6e4026";
const OUT = "#7a4a2a";
const LINE = `stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"`;

/** Một chân thon: đùi rộng phía trên, nhỏ dần xuống, bàn chân tròn có 2 vạch ngón */
function leg(x, top, w, color) {
  const b = 156; // mặt đất
  return `<path d="M${x} ${top} C${x - 1} ${top + 18} ${x + 2} ${b - 12} ${x + 3} ${b - 3}
C${x + 4} ${b + 2} ${x + w - 3} ${b + 2} ${x + w - 2} ${b - 3} C${x + w} ${b - 14} ${x + w + 2} ${top + 16} ${x + w + 1} ${top} Z" fill="${color}" ${LINE}/>
<path d="M${x + 2.6} ${b - 5} C${x + 4} ${b + 2} ${x + w - 3} ${b + 2} ${x + w - 2.4} ${b - 5} C${x + w - 6} ${b - 3} ${x + 6} ${b - 3} ${x + 2.6} ${b - 5} Z" fill="${FEET}"/>
<path d="M${x + w * 0.38} ${b - 1} v-3 M${x + w * 0.62} ${b - 1} v-3" stroke="#a0704e" stroke-width="1.4" stroke-linecap="round"/>`;
}

/** 2 chân phía xa (đậm hơn, nằm sau thân) */
const LEGS_BACK = leg(102, 118, 14, FUR_DARK) + leg(172, 112, 16, FUR_DARK);

/** Đuôi nhỏ + thân tròn (có mảng sáng dưới bụng) + 2 chân phía gần */
const BODY = `<path d="M199 96 q9 -3 9 5 q-1 7 -9 5 Z" fill="${FUR_DARK}" ${LINE}/>
${leg(84, 120, 16, FUR)}${leg(150, 112, 20, FUR)}
<path d="M76 74 C96 54 170 50 194 76 C210 94 208 124 192 136 C176 147 112 148 92 140 C72 130 64 92 76 74 Z" fill="${FUR}" ${LINE}/>
<path d="M96 132 C120 142 168 142 186 128 C178 140 150 146 120 144 C108 143 100 138 96 132 Z" fill="${FUR_LIGHT}" opacity=".7"/>
<path d="M120 62 C150 52 180 60 194 78 C176 66 150 60 120 62 Z" fill="${FUR_DARK}" opacity=".35"/>
<path d="M148 120 C146 106 152 94 166 90" fill="none" stroke="${FUR_DARK}" stroke-width="2" stroke-linecap="round" opacity=".8"/>
<g fill="none" stroke="${FUR_DARK}" stroke-width="1.6" stroke-linecap="round" opacity=".8"><path d="M140 72 q5 3 9 1 M158 80 q5 3 9 1 M126 126 q4 3 8 1"/></g>`;

/** Tai (sau đầu) */
const EARS = `<path d="M71 44 C70 34 78 29 85 32 C90 35 90 42 86 46 Z" fill="${FUR}" ${LINE}/><path d="M76 42 C76 36 81 34 84 37 C86 40 84 43 82 44 Z" fill="${FUR_DARK}"/>
<path d="M95 49 C95 41 102 38 107 42 C110 46 108 51 104 53 Z" fill="${FUR_DARK}" ${LINE}/>`;

/** Đầu to, mõm vuông tròn quay sang trái, có mảng sáng ở má */
const HEAD = `<path d="M20 84 C18 58 38 40 66 38 C92 36 112 50 114 74 C116 100 100 116 72 118 C42 120 22 108 20 84 Z" fill="${FUR_LIGHT}" ${LINE}/>
<path d="M40 104 C56 114 84 114 100 102 C92 112 78 116 64 116 C52 116 44 110 40 104 Z" fill="${FUR}" opacity=".6"/>
<path d="M36 52 C46 44 58 41 68 41" fill="none" stroke="#e8b585" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;

const EYE = `<ellipse cx="72" cy="62" rx="4.4" ry="5" fill="#2b1a14"/><circle cx="73.6" cy="60.2" r="1.5" fill="#fff"/>`;
/** Mắt cười híp lại */
const EYE_HAPPY = `<path d="M65 64 Q72 55 79 64" fill="none" stroke="#2b1a14" stroke-width="3" stroke-linecap="round"/>`;

/** Má hồng, mũi, miệng, ria */
const FACE = `<ellipse cx="80" cy="82" rx="9" ry="6" fill="#f4a0a4" opacity=".8"/>
<path d="M25 66 Q32 61 39 65 Q37 73 32 74 Q27 72 25 66 Z" fill="#4a2a1a"/><ellipse cx="30" cy="65.5" rx="2.4" ry="1.2" fill="#fff" opacity=".35"/>
<g fill="none" stroke="#4a2a1a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
<path d="M32 74 V79 Q28 85 22 83 M32 79 Q36 86 43 83"/></g>
<g fill="none" stroke="#4a2a1a" stroke-width="1.4" stroke-linecap="round" opacity=".8"><path d="M44 74 Q52 70 60 70 M45 79 Q53 79 61 81 M22 74 Q15 71 8 71 M22 79 Q15 80 8 83"/></g>`;

// ---------- Phụ kiện ----------

const RED = "#e0464e";
const RED_DARK = "#b8323b";
const GOLD = "#ffd966";
const WHITE = `fill="#fdf8f2" stroke="#e6d6c6" stroke-width="1.6"`;

/** Bông tuyết nhỏ tại (x, y) */
function flake(x, y, color = "#a9c8f5", s = 7) {
  return `<g stroke="${color}" stroke-width="2" stroke-linecap="round" transform="translate(${x} ${y})">
<path d="M0 -${s} V${s} M-${s * 0.87} -${s / 2} L${s * 0.87} ${s / 2} M-${s * 0.87} ${s / 2} L${s * 0.87} -${s / 2}"/></g>`;
}

/** Chiếc lá thu có răng cưa tại (x, y), xoay rot độ */
function leaf(x, y, color, rot, s = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
<path d="M0 -13 C4 -10 8 -8 7 -4 C10 -2 10 3 6 5 C8 8 5 12 0 14 C-5 12 -8 8 -6 5 C-10 3 -10 -2 -7 -4 C-8 -8 -4 -10 0 -13 Z" fill="${color}"/>
<path d="M0 -9 V18 M0 -2 L4 -5 M0 4 L-4 1" fill="none" stroke="#9a5a2a" stroke-width="1.2" stroke-linecap="round" opacity=".7"/></g>`;
}

/** Bông hoa 5 cánh tại (x, y) */
function bloom(x, y, petal, center, r = 4) {
  let out = "";
  for (let a = 0; a < 360; a += 72) {
    out += `<ellipse cx="${x}" cy="${y - r}" rx="${r * 0.62}" ry="${r}" fill="${petal}" transform="rotate(${a} ${x} ${y})"/>`;
  }
  return `${out}<circle cx="${x}" cy="${y}" r="${r * 0.55}" fill="${center}"/>`;
}

/** Hoa cúc trắng nhỏ */
function daisy(x, y, r = 3.6) {
  return `<g stroke="#e6d6c6" stroke-width=".8">${bloom(x, y, "#fffdf6", GOLD, r)}</g>`;
}

/** Cánh hoa đào bay */
function petal(x, y, rot) {
  return `<path d="M${x} ${y - 6} C${x + 5} ${y - 4} ${x + 4} ${y + 4} ${x} ${y + 6} C${x - 4} ${y + 4} ${x - 5} ${y - 4} ${x} ${y - 6} Z" fill="#f7a8bd" transform="rotate(${rot} ${x} ${y})"/>`;
}

/** Quả bông len xù (nhiều vòng tròn nhỏ chồng lên nhau) */
function pompom(x, y, r = 8) {
  let out = "";
  for (let a = 0; a < 360; a += 45) {
    const rad = (a * Math.PI) / 180;
    out += `<circle cx="${(x + Math.cos(rad) * r * 0.55).toFixed(1)}" cy="${(y + Math.sin(rad) * r * 0.55).toFixed(1)}" r="${r * 0.55}" ${WHITE}/>`;
  }
  return `${out}<circle cx="${x}" cy="${y}" r="${r * 0.7}" fill="#fdf8f2"/>`;
}

/**
 * Khăn len quàng quanh cổ: { neck } là đoạn vòng sau gáy (vẽ trước đầu),
 * { chin } là đoạn ôm dưới cằm + đuôi khăn thả trước ngực (vẽ sau đầu). Có vân đan, tua rua.
 * stripe: màu sọc (không bắt buộc).
 */
function scarf(color, dark, stripe = "") {
  const edge = `stroke="${dark}" stroke-width="1.6" stroke-linejoin="round"`;
  const st = (d) => (stripe ? `<path d="${d}" fill="none" stroke="${stripe}" stroke-width="4"/>` : "");
  const knit = (d) => `<path d="${d}" fill="none" stroke="${dark}" stroke-width="1.2" stroke-linecap="round" opacity=".5"/>`;
  return {
    neck: `<path d="M98 50 C116 58 128 80 124 106 C122 114 116 118 110 118 L104 108 C112 88 108 70 92 58 Z" fill="${color}" ${edge}/>
${st("M108 66 L120 72 M114 94 L125 95")}${knit("M116 80 q3 3 0 6 M118 102 q3 3 0 6")}`,
    chin: `<path d="M38 108 C56 120 94 118 112 96 L122 102 C106 128 58 134 36 120 C33 116 34 110 38 108 Z" fill="${color}" ${edge}/>
<path d="M82 120 C86 132 84 144 82 152 C88 155 94 155 98 152 C98 142 100 130 98 118 Z" fill="${color}" ${edge}/>
${st("M56 117 L55 129 M80 117 L80 128 M102 108 L106 118 M83 134 L97 134 M83 145 L97 145")}
${knit("M46 114 q2 4 -1 7 M68 119 q2 4 -1 7 M92 114 q2 4 -1 7 M88 126 q3 3 0 6 M89 139 q3 3 0 6")}
<g stroke="${dark}" stroke-width="2.4" stroke-linecap="round"><path d="M84 153 l-1 5 M88 154 l0 5 M92 154 l.5 5 M96 153 l1 5"/></g>`,
  };
}

// --- Noel ---
const SANTA_HAT = `<path d="M38 50 C42 24 64 10 88 12 C112 14 128 32 130 58 C124 54 118 52 110 52 C92 42 62 40 38 50 Z" fill="${RED}"/>
<path d="M94 18 C110 24 120 38 124 54" fill="none" stroke="${RED_DARK}" stroke-width="3" stroke-linecap="round" opacity=".7"/>
<path d="M56 22 C64 16 74 14 82 15" fill="none" stroke="#f07a80" stroke-width="3" stroke-linecap="round"/>
${pompom(130, 62, 9)}
<path d="M34 53 C48 38 90 32 112 56" fill="none" stroke="#e6d6c6" stroke-width="15" stroke-linecap="round"/>
<path d="M34 53 C48 38 90 32 112 56" fill="none" stroke="#fdf8f2" stroke-width="12" stroke-linecap="round"/>
<g fill="#ece2d6"><circle cx="46" cy="45" r="1.6"/><circle cx="64" cy="39" r="1.6"/><circle cx="84" cy="39" r="1.6"/><circle cx="100" cy="45" r="1.6"/></g>`;

/** Vòng cổ ruy băng đỏ ôm dưới cằm, có chuông vàng (vẽ sau đầu) */
const BELL_COLLAR = `<path d="M40 110 C58 120 94 118 112 98 L116 104 C100 124 60 128 40 118 C37 116 37 112 40 110 Z" fill="${RED}" stroke="${RED_DARK}" stroke-width="1.4"/>
<path d="M78 122 c-6 0 -8 8 -7 12 h14 c1 -4 -1 -12 -7 -12 Z" fill="${GOLD}" stroke="#c9a032" stroke-width="1.4"/>
<circle cx="78" cy="135" r="2" fill="#b58a1e"/><path d="M75 126 q-1 3 0 5" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>`;

const EARMUFFS = `<path d="M84 30 C74 18 50 20 40 46" fill="none" stroke="${RED}" stroke-width="6" stroke-linecap="round"/>
<path d="M84 30 C74 18 50 20 40 46" fill="none" stroke="#f07a80" stroke-width="2" stroke-linecap="round" opacity=".6"/>
${pompom(82, 40, 13)}${flake(82, 40, RED, 5)}`;

const SCARF_RED = scarf(RED, RED_DARK);

/** Hộp quà ngồi trên lưng (vẽ quanh gốc 150,48) */
const GIFT_BACK = `<g transform="rotate(-6 148 34)"><rect x="130" y="22" width="36" height="26" rx="4" fill="${RED}" stroke="${RED_DARK}" stroke-width="1.4"/>
<rect x="128" y="18" width="40" height="8" rx="3" fill="#ef5a62" stroke="${RED_DARK}" stroke-width="1.4"/>
<rect x="145" y="18" width="6" height="30" fill="${GOLD}"/>
<path d="M148 18 C140 6 130 10 136 16 C138 18 144 18 148 18 C152 18 158 18 160 16 C166 10 156 6 148 18 Z" fill="${GOLD}" stroke="#c9a032" stroke-width="1.2"/></g>`;

const ANTLERS = `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
<path d="M80 36 C78 26 74 18 66 12 M76 24 C70 22 64 22 58 24 M70 15 C70 10 72 6 76 4" stroke="#8a5a35" stroke-width="5"/>
<path d="M100 42 C102 32 106 24 114 18 M104 30 C110 28 116 28 122 30 M110 21 C110 16 108 12 104 10" stroke="#8a5a35" stroke-width="5"/>
<path d="M80 34 C78 26 75 20 70 15" stroke="#b07c52" stroke-width="1.6"/></g>`;

const RED_NOSE = `<circle cx="32" cy="67" r="8.5" fill="${RED}" stroke="${RED_DARK}" stroke-width="1.2"/><ellipse cx="29" cy="64" rx="2.6" ry="1.8" fill="#fff" opacity=".8"/>`;

/** Cây thông nhỏ (có chậu) ngồi trên lưng */
const TREE_BACK = `<path d="M140 38 h18 l-2 11 h-14 Z" fill="${RED}" stroke="${RED_DARK}" stroke-width="1.2"/>
<path d="M149 4 C153 12 160 20 166 26 C160 27 152 27 132 26 C138 20 145 12 149 4 Z" fill="#4f9a54"/>
<path d="M149 14 C154 24 162 32 171 39 C160 41 140 41 127 39 C136 32 144 24 149 14 Z" fill="#3f8646"/>
<path d="M149 -3 l2.6 5.4 l6 .6 l-4.5 4 l1.4 6 l-5.5 -3 l-5.5 3 l1.4 -6 l-4.5 -4 l6 -.6 Z" fill="${GOLD}" stroke="#c9a032" stroke-width="1"/>
<path d="M136 24 Q150 30 162 22 M131 37 Q150 44 167 36" fill="none" stroke="${GOLD}" stroke-width="1.4"/>
<g fill="${GOLD}"><circle cx="141" cy="26" r="2.2"/><circle cx="156" cy="25" r="2.2"/><circle cx="138" cy="38" r="2.2"/><circle cx="152" cy="40" r="2.2"/><circle cx="163" cy="37" r="2.2"/></g>
<g fill="${RED}"><circle cx="147" cy="31" r="2.8"/><circle cx="159" cy="31" r="2.8"/></g>`;

// --- Xuân ---
/** Vòng hoa đội đầu ôm theo đỉnh đầu */
const FLOWER_CROWN = `<path d="M34 54 C48 38 86 32 110 52" fill="none" stroke="#6faa52" stroke-width="3" stroke-linecap="round"/>
<g fill="#7bb662"><ellipse cx="43" cy="45" rx="5" ry="2.4" transform="rotate(-35 43 45)"/><ellipse cx="68" cy="37" rx="5" ry="2.4" transform="rotate(-10 68 37)"/><ellipse cx="95" cy="42" rx="5" ry="2.4" transform="rotate(25 95 42)"/></g>
${bloom(36, 52, "#f7a8bd", GOLD, 4.4)}${bloom(48, 43, GOLD, "#f0913a", 4)}${bloom(60, 38, "#f48fb1", GOLD, 4.6)}${daisy(75, 36, 4)}${bloom(89, 38, "#f7a8bd", GOLD, 4.4)}${bloom(101, 44, GOLD, "#f0913a", 3.8)}${daisy(109, 51, 3.4)}`;
const PETALS = petal(18, 24, 30) + petal(126, 16, -20) + petal(188, 30, 50) + petal(206, 66, 10) + petal(156, 20, 70);
/** Hoa nhỏ và cỏ ba lá dưới chân */
const GROUND_FLOWERS = `<g fill="none" stroke="#6faa52" stroke-width="2" stroke-linecap="round"><path d="M16 160 Q14 152 16 146 M30 162 Q32 156 30 150 M206 160 Q208 154 206 148"/></g>
<ellipse cx="20" cy="154" rx="4" ry="2" fill="#7bb662" transform="rotate(-30 20 154)"/>
${bloom(16, 144, "#f7a8bd", GOLD, 4.4)}${bloom(30, 148, GOLD, "#f0913a", 3.6)}${bloom(206, 146, "#f7a8bd", GOLD, 4.4)}
<g fill="#6faa52"><path d="M128 160 c-5 -2 -5 -8 0 -7 c5 -1 5 5 0 7 Z M128 160 c2 -5 8 -5 7 0 c1 5 -5 5 -7 0 Z M128 160 c-2 -5 -8 -5 -7 0 c-1 5 5 5 7 0 Z"/></g>`;

/** Bao lì xì đỏ trên lưng */
const LIXI = `<g transform="rotate(-10 146 32)"><rect x="132" y="12" width="28" height="36" rx="4" fill="${RED}" stroke="${RED_DARK}" stroke-width="1.4"/>
<path d="M132 16 Q146 30 160 16" fill="none" stroke="${RED_DARK}" stroke-width="1.6"/>
<circle cx="146" cy="34" r="7" fill="${GOLD}" stroke="#c9a032" stroke-width="1.2"/><path d="M143 34 h6 M146 31 v6" stroke="${RED}" stroke-width="1.6" stroke-linecap="round"/></g>`;

/** Cành mai vàng cắm trên lưng */
const MAI = `<g fill="none" stroke="#7a4a2a" stroke-linecap="round"><path d="M152 48 C150 36 144 22 136 10" stroke-width="3.4"/><path d="M147 30 C156 24 164 18 172 14 M141 19 C134 16 128 17 124 20" stroke-width="2.4"/></g>
${bloom(136, 9, "#ffd23f", "#f0913a", 4)}${bloom(172, 13, "#ffd23f", "#f0913a", 4)}${bloom(124, 20, "#ffd23f", "#f0913a", 3.4)}${bloom(158, 22, "#ffd23f", "#f0913a", 3.6)}
<g fill="#8fc46a"><ellipse cx="150" cy="38" rx="3.4" ry="1.8" transform="rotate(-40 150 38)"/><ellipse cx="164" cy="20" rx="3" ry="1.6" transform="rotate(-20 164 20)"/></g>`;

// --- Hạ ---
/** Mũ rơm vành rộng hơi cong, dải nâu cài hoa */
const STRAW_HAT = `<path d="M10 48 C26 34 112 26 130 40 C132 46 122 50 106 48 C82 44 46 48 22 54 C12 56 6 52 10 48 Z" fill="#e8b46e" stroke="#c98f4a" stroke-width="1.4"/>
<path d="M42 44 C40 22 50 10 68 10 C88 10 98 22 96 40 C82 36 58 38 42 44 Z" fill="#f2c98a" stroke="#c98f4a" stroke-width="1.4"/>
<g fill="none" stroke="#d9a75e" stroke-width="1.1" opacity=".9"><path d="M46 26 Q68 18 94 24 M44 34 Q68 26 95 31 M56 14 Q68 10 82 13"/><path d="M24 48 Q60 40 104 42 M40 50 Q72 44 120 44" opacity=".6"/></g>
<path d="M42 44 C58 38 82 36 96 40 L96 33 C82 29 58 31 43 37 Z" fill="#8a6a55"/>
${daisy(52, 38, 4)}${daisy(64, 35, 4.4)}${bloom(78, 34, "#ffd23f", "#f0913a", 3.6)}
<g fill="#7bb662"><ellipse cx="86" cy="35" rx="3.4" ry="1.6" transform="rotate(20 86 35)"/></g>`;

/** Ông mặt trời có mặt cười */
const SUN = `<g stroke="#f5b83d" stroke-width="3" stroke-linecap="round"><path d="M192 4 V9 M192 43 V48 M170 26 H175 M209 26 H214 M176 10 L179.5 13.5 M208 10 L204.5 13.5 M176 42 L179.5 38.5 M208 42 L204.5 38.5"/></g>
<circle cx="192" cy="26" r="12" fill="#ffd23f" stroke="#f5b83d" stroke-width="1.4"/>
<g fill="#b8791f"><circle cx="188" cy="24" r="1.4"/><circle cx="196" cy="24" r="1.4"/></g>
<ellipse cx="185" cy="28" rx="2.4" ry="1.4" fill="#f7a8bd"/><ellipse cx="199" cy="28" rx="2.4" ry="1.4" fill="#f7a8bd"/>
<path d="M188 29 Q192 32.5 196 29" fill="none" stroke="#b8791f" stroke-width="1.6" stroke-linecap="round"/>`;

/** Hoa hướng dương mọc dưới chân */
function sunflower(x, y, r = 7) {
  let petals = "";
  for (let a = 0; a < 360; a += 30) {
    petals += `<path d="M${x} ${y - r * 0.4} C${x + r * 0.35} ${y - r * 0.9} ${x + r * 0.2} ${y - r * 1.4} ${x} ${y - r * 1.6} C${x - r * 0.2} ${y - r * 1.4} ${x - r * 0.35} ${y - r * 0.9} ${x} ${y - r * 0.4} Z" fill="#ffc83d" transform="rotate(${a} ${x} ${y})"/>`;
  }
  return `<path d="M${x} ${y} C${x + 1} ${y + 10} ${x - 1} ${y + 18} ${x} ${y + 26}" fill="none" stroke="#5c9a4a" stroke-width="2.6" stroke-linecap="round"/>
<path d="M${x} ${y + 16} C${x + 6} ${y + 10} ${x + 12} ${y + 12} ${x + 12} ${y + 12} C${x + 8} ${y + 18} ${x + 4} ${y + 18} ${x} ${y + 16} Z" fill="#7bb662"/>${petals}
<circle cx="${x}" cy="${y}" r="${r * 0.6}" fill="#7a4a2a"/><g fill="#5a3418"><circle cx="${x - 1.5}" cy="${y - 1}" r=".9"/><circle cx="${x + 1.5}" cy="${y + 1}" r=".9"/></g>`;
}

/** Miếng dưa hấu đặt dưới đất */
const MELON_GROUND = `<path d="M184 162 A16 16 0 0 1 216 162 Z" fill="#4f9a54"/><path d="M186.5 162 A13.5 13.5 0 0 1 213.5 162 Z" fill="#c8e6a0"/><path d="M188.5 162 A11.5 11.5 0 0 1 211.5 162 Z" fill="#f0566a"/>
<g fill="#2b1a14"><ellipse cx="195" cy="157" rx="1" ry="1.6"/><ellipse cx="200" cy="154" rx="1" ry="1.6"/><ellipse cx="205" cy="157" rx="1" ry="1.6"/></g>`;

/** Kính râm tròn (thấy 1 tròng từ bên hông) */
const SUNGLASSES = `<path d="M84 60 C92 58 98 55 104 52" fill="none" stroke="#2b2b3a" stroke-width="2.6" stroke-linecap="round"/>
<path d="M60 56 C64 53 80 53 85 56 C86 66 80 72 72 72 C64 72 59 66 60 56 Z" fill="#2b2b3a"/>
<path d="M64 58 C67 57 70 57 72 58" fill="none" stroke="#8fa3c7" stroke-width="2" stroke-linecap="round"/>`;

/** Miếng dưa hấu trên lưng */
const WATERMELON = `<path d="M126 48 C130 24 142 8 150 6 C158 8 170 24 174 48 Z" fill="#4f9a54"/><path d="M130 47 C134 26 144 12 150 10 C156 12 166 26 170 47 Z" fill="#c8e6a0"/>
<path d="M134 47 C138 28 146 16 150 14 C154 16 162 28 166 47 Z" fill="#f0566a"/>
<g fill="#2b1a14"><ellipse cx="145" cy="34" rx="1.4" ry="2.4"/><ellipse cx="155" cy="34" rx="1.4" ry="2.4"/><ellipse cx="150" cy="25" rx="1.4" ry="2.4"/><ellipse cx="142" cy="42" rx="1.4" ry="2.4"/><ellipse cx="158" cy="42" rx="1.4" ry="2.4"/></g>`;

// --- Thu ---
/** Mũ nồi cam mềm, nghiêng, có núm */
const BERET = `<path d="M34 54 C26 36 50 22 78 24 C106 26 122 38 114 52 C110 56 104 56 98 54 C76 46 54 48 34 54 Z" fill="#d9772f" stroke="#b85f22" stroke-width="1.4"/>
<path d="M36 53 C56 44 84 42 110 55" fill="none" stroke="#b85f22" stroke-width="4" stroke-linecap="round"/>
<path d="M54 30 C62 26 72 25 80 26" fill="none" stroke="#ec9a55" stroke-width="3" stroke-linecap="round"/>
<path d="M76 24 C77 19 80 16 84 15" fill="none" stroke="#7a4a2a" stroke-width="3" stroke-linecap="round"/>`;
const SCARF_ORANGE = scarf("#f0913a", "#c96a22", "#e07c2c");

/** Quả bí ngô */
function pumpkin(x, y) {
  return `<path d="M${x} ${y - 12} C${x} ${y - 16} ${x + 2} ${y - 19} ${x + 6} ${y - 20}" fill="none" stroke="#3f7d3a" stroke-width="3.2" stroke-linecap="round"/>
<path d="M${x + 3} ${y - 17} C${x + 8} ${y - 24} ${x + 16} ${y - 20} ${x + 17} ${y - 16} C${x + 12} ${y - 13} ${x + 6} ${y - 13} ${x + 3} ${y - 17} Z" fill="#4f9a54"/>
<path d="M${x - 15} ${y} C${x - 15} ${y - 10} ${x - 6} ${y - 13} ${x} ${y - 12} C${x + 6} ${y - 13} ${x + 15} ${y - 10} ${x + 15} ${y} C${x + 15} ${y + 10} ${x + 6} ${y + 13} ${x} ${y + 12} C${x - 6} ${y + 13} ${x - 15} ${y + 10} ${x - 15} ${y} Z" fill="#f0913a" stroke="#d06f22" stroke-width="1.4"/>
<g fill="none" stroke="#d06f22" stroke-width="1.8"><path d="M${x - 6} ${y - 11} Q${x - 11} ${y} ${x - 6} ${y + 11}"/><path d="M${x + 6} ${y - 11} Q${x + 11} ${y} ${x + 6} ${y + 11}"/></g>
<path d="M${x - 10} ${y - 4} Q${x - 11} ${y} ${x - 9} ${y + 4}" fill="none" stroke="#f7b46a" stroke-width="2" stroke-linecap="round"/>`;
}

/** Hạt dẻ (quả sồi) */
function acorn(x, y) {
  return `<path d="M${x - 5} ${y - 2} C${x - 5} ${y + 5} ${x} ${y + 8} ${x} ${y + 8} C${x} ${y + 8} ${x + 5} ${y + 5} ${x + 5} ${y - 2} Z" fill="#c98250"/>
<path d="M${x - 6.5} ${y - 1} C${x - 6} ${y - 8} ${x + 6} ${y - 8} ${x + 6.5} ${y - 1} Z" fill="#7a4a2a"/><path d="M${x} ${y - 7} q1 -3 3 -4" fill="none" stroke="#7a4a2a" stroke-width="1.8" stroke-linecap="round"/>`;
}

const LEAVES = leaf(20, 22, RED, -25) + leaf(122, 12, "#f0b13a", 20) + leaf(176, 20, RED, 35)
  + leaf(208, 56, "#f0913a", -15) + leaf(152, 16, "#d9772f", 60, 0.8);

/** Nơ hồng trên đầu */
const BOW = `<path d="M70 38 C62 30 52 28 50 34 C48 40 52 46 58 46 C62 46 66 42 70 38 Z" fill="#f48fb1" stroke="#e0709a" stroke-width="1.4"/>
<path d="M70 38 C78 30 88 28 90 34 C92 40 88 46 82 46 C78 46 74 42 70 38 Z" fill="#f48fb1" stroke="#e0709a" stroke-width="1.4"/>
<path d="M56 36 Q60 37 63 40 M84 36 Q80 37 77 40" fill="none" stroke="#e0709a" stroke-width="1.2" stroke-linecap="round"/>
<ellipse cx="70" cy="39" rx="4.6" ry="5" fill="#e0709a"/>`;

/** Chiếc lá to đội trên đầu */
const LEAF_HAT = leaf(70, 32, "#f0913a", 78, 1.7);

// --- Đông ---
/** Mũ len ôm đầu có vạch đan, viền gấp và quả bông */
function beanie(main, band, dots) {
  return `<path d="M36 52 C32 24 56 12 74 12 C96 12 114 28 110 56 C88 44 56 42 36 52 Z" fill="${main}"/>
<g fill="none" stroke="#000" stroke-width="1.4" opacity=".12"><path d="M50 44 C48 34 50 26 56 20 M66 40 C64 30 66 22 70 16 M82 40 C82 30 84 22 88 18 M98 46 C100 36 100 28 98 22"/></g>
<g fill="${dots}"><circle cx="54" cy="32" r="1.8"/><circle cx="70" cy="26" r="1.8"/><circle cx="86" cy="30" r="1.8"/><circle cx="62" cy="38" r="1.8"/><circle cx="78" cy="36" r="1.8"/><circle cx="94" cy="40" r="1.8"/></g>
<path d="M32 58 C50 42 90 38 114 60 L112 50 C88 30 52 34 33 48 Z" fill="${band}"/>
<path d="M36 50 C54 38 86 36 108 52" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".3"/>
${pompom(74, 16, 9)}`;
}
const WOOL_HAT = beanie("#d9394a", "#3f8646", "#fdf8f2");
const BEANIE_BLUE = beanie("#6c8fd6", "#5577c2", "#dce6f8");
const SCARF_STRIPED = scarf("#d9394a", "#2f6e36", "#3f8646");
const SCARF_BLUE = scarf("#6c8fd6", "#4a6ab4");

/** Người tuyết nhỏ đứng cạnh */
const SNOWMAN = `<circle cx="22" cy="146" r="13" ${WHITE}/><circle cx="22" cy="124" r="9" ${WHITE}/>
<g fill="#2b1a14"><circle cx="19" cy="122" r="1.3"/><circle cx="25" cy="122" r="1.3"/><circle cx="22" cy="142" r="1.4"/><circle cx="22" cy="149" r="1.4"/></g>
<path d="M22 125 l-8 2 l8 1.4 Z" fill="#f0913a"/>
<path d="M13 131 Q22 136 31 131" fill="none" stroke="${RED}" stroke-width="3.6" stroke-linecap="round"/>
<path d="M28 132 l3 7" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>
<g fill="none" stroke="#7a4a2a" stroke-width="1.6" stroke-linecap="round"><path d="M10 140 l-7 -6 M34 140 l7 -6"/></g>`;

/** Cốc ca cao nóng trên lưng */
const COCOA = `<g fill="none" stroke="#c9b0bd" stroke-width="2.2" stroke-linecap="round"><path d="M142 14 C138 10 146 7 142 2 M152 14 C148 10 156 7 152 2"/></g>
<path d="M162 26 C172 26 174 34 170 38 C167 42 164 42 162 42" fill="none" stroke="#e6d6c6" stroke-width="5" stroke-linecap="round"/>
<path d="M134 20 h30 l-2 24 c0 3 -2 5 -5 5 h-16 c-3 0 -5 -2 -5 -5 Z" ${WHITE}/>
<ellipse cx="149" cy="21" rx="14" ry="3.6" fill="#7a4a2a"/>
<rect x="141" y="16.5" width="6" height="5" rx="2" fill="#fdf8f2"/><rect x="149" y="15.5" width="6" height="5" rx="2" fill="#f7d0da"/>
<path d="M138 33 Q149 37 160 33" fill="none" stroke="${RED}" stroke-width="3" stroke-linecap="round"/>`;

// ---------- Ghép tạo hình ----------

/** Mỗi tạo hình: nền phía sau, sừng, trên lưng, sau gáy (neck), dưới cằm (chin), mắt, trên mặt, trên đầu, phía trước (dưới đất) */
const LOOKS = {
  noel: [
    { back: flake(150, 18) + flake(196, 40) + flake(14, 20, "#a9c8f5", 6), chin: BELL_COLLAR, top: SANTA_HAT, eye: EYE },
    { back: flake(128, 10) + flake(196, 40) + flake(16, 22, "#a9c8f5", 6), onBack: GIFT_BACK, neck: SCARF_RED.neck, chin: SCARF_RED.chin, top: EARMUFFS, eye: EYE },
    { back: flake(20, 26) + flake(204, 44), horns: ANTLERS, onBack: TREE_BACK, face: RED_NOSE, eye: EYE_HAPPY },
  ],
  xuan: [
    { back: PETALS, top: FLOWER_CROWN, front: GROUND_FLOWERS, eye: EYE },
    { back: petal(124, 16, 20) + petal(196, 34, -30) + petal(14, 26, 40), onBack: LIXI, eye: EYE },
    { back: petal(112, 12, -10) + petal(200, 60, 30), onBack: MAI, eye: EYE_HAPPY },
  ],
  ha: [
    { back: SUN, top: STRAW_HAT, front: sunflower(18, 132) + MELON_GROUND, eye: EYE },
    { back: SUN, face: SUNGLASSES, front: sunflower(206, 134, 6), eye: EYE },
    { back: SUN, onBack: WATERMELON, eye: EYE_HAPPY },
  ],
  thu: [
    { back: LEAVES, top: BERET, neck: SCARF_ORANGE.neck, chin: SCARF_ORANGE.chin, front: pumpkin(20, 150) + acorn(196, 156) + acorn(208, 158), eye: EYE },
    { top: BOW, front: pumpkin(20, 150) + pumpkin(202, 150), eye: EYE },
    { back: leaf(176, 20, RED, 35) + leaf(208, 56, "#f0b13a", -15), top: LEAF_HAT, eye: EYE_HAPPY },
  ],
  dong: [
    { back: flake(150, 20) + flake(196, 44) + flake(128, 8, "#a9c8f5", 5), top: WOOL_HAT, neck: SCARF_STRIPED.neck, chin: SCARF_STRIPED.chin, front: SNOWMAN, eye: EYE },
    { back: flake(128, 10) + flake(170, 26) + flake(200, 56) + flake(16, 22, "#a9c8f5", 6), top: BEANIE_BLUE, neck: SCARF_BLUE.neck, chin: SCARF_BLUE.chin, eye: EYE },
    { back: flake(196, 40) + flake(16, 24, "#a9c8f5", 6), onBack: COCOA, eye: EYE_HAPPY },
  ],
};

/** Đang trong dịp Noel? (từ 1/12 tới hết 6/1) */
export function isNoelSeason(d = new Date()) {
  return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
}

/** Bộ tạo hình theo ngày: dịp Noel trước, còn lại theo mùa (xuân 1–3, hạ 4–6, thu 7–9, đông 10–12) */
export function lookSet(d = new Date()) {
  if (isNoelSeason(d)) return "noel";
  return ["xuan", "ha", "thu", "dong"][Math.floor(d.getMonth() / 3)];
}

/**
 * Trả về thẻ <svg> capybara cho bước hướng dẫn thứ i (0, 1, 2).
 * @param {number} i bước
 * @param {string} cls class đặt cho thẻ svg
 * @param {string} set bộ tạo hình: noel / xuan / ha / thu / dong (mặc định: theo ngày hôm nay)
 */
export function capyArt(i, cls, set = lookSet()) {
  const look = (LOOKS[set] || LOOKS.xuan)[i] || LOOKS.xuan[0];
  // Đồ trên lưng vẽ quanh gốc (150, 48): dời xuống ngồi sát lưng
  const onBack = look.onBack ? `<g transform="translate(10 12)">${look.onBack}</g>` : "";
  return `<svg class="${cls}" viewBox="0 0 220 170" aria-hidden="true">
${look.back || ""}${LEGS_BACK}${look.horns || ""}${BODY}${onBack}${EARS}${look.neck || ""}${HEAD}${look.chin || ""}
${look.eye}${FACE}${look.face || ""}${look.top || ""}${look.front || ""}</svg>`;
}
