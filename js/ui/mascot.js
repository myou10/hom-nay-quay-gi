// Capybara linh vật: đổi câu trong bong bóng thoại (câu chọn ngẫu nhiên từ js/data/texts.js) và kiểu nhún nhảy theo tình huống.
// Câu chữ nằm ở js/data/texts.js, kiểu chuyển động nằm ở styles/components.css.

import { $ } from "../utils/dom.js?v=202612041706";
import { state } from "../core/state.js?v=202612041706";
import { TEXTS, MASCOT_TEXT } from "../data/texts.js?v=202612041706";

const HAPPY_MS = 1100; // thời gian nhảy mừng trước khi về nhún nhẹ

let moodTimer;

/** Đổi câu nói (có hiệu ứng bật nhẹ). Dùng textContent nên tên món không chèn được HTML. */
function say(text) {
  const bubble = $("bubble");
  bubble.textContent = text;
  bubble.classList.remove("pop");
  void bubble.offsetWidth; // chạy lại hiệu ứng
  bubble.classList.add("pop");
}

/** mood: "" (nhún nhẹ) | "excited" (lắc lư khi quay) | "happy" (nhảy mừng) */
function setMood(mood) {
  const el = $("mascot");
  clearTimeout(moodTimer);
  el.classList.remove("excited", "happy");
  if (mood) el.classList.add(mood);
  if (mood === "happy") moodTimer = setTimeout(() => el.classList.remove("happy"), HAPPY_MS);
}

/** Chọn ngẫu nhiên một phần tử; nếu không phải mảng thì trả lại chính nó. */
const pick = (x) => (Array.isArray(x) ? x[Math.floor(Math.random() * x.length)] : x);

export function mascotIdle() {
  say(pick(TEXTS[state.mode].mascotIdle));
  setMood("");
}

export function mascotSpinning() {
  say(pick([...MASCOT_TEXT.spinning, ...(MASCOT_TEXT.spinningByMode[state.mode] || [])]));
  setMood("excited");
}

export function mascotPicked(item) {
  say(pick(TEXTS[state.mode].mascotPicked)(item.name, item));
  setMood("happy");
}

/** Gọi khi danh sách lựa chọn đổi: báo hết lựa chọn, hoặc thôi báo khi đã có lại. */
export function mascotOptionsChanged(hasOptions) {
  const showingEmpty = $("bubble").textContent === MASCOT_TEXT.empty;
  if (!hasOptions && !showingEmpty) {
    say(MASCOT_TEXT.empty);
    setMood("");
  } else if (hasOptions && showingEmpty) {
    mascotIdle();
  }
}

/* ---------- Chọc capybara: đổi biểu cảm + câu nói ---------- */
const FACE_MS = 2600; // giữ biểu cảm chừng này rồi về mặt thường
let faceTimer;
let lastPoke = -1;
let pokes = []; // thời điểm các lần chọc gần đây (để biết đang chọc liên tục)

function poke() {
  const el = $("mascot");
  const now = Date.now();
  pokes = [...pokes.filter((t) => now - t < 4000), now];
  let face, text;
  if (pokes.length >= 6) {
    // Chọc dồn dập: giận dỗi
    face = "grumpy";
    text = pick(MASCOT_TEXT.pokeAngry);
  } else {
    // Không lặp lại đúng câu vừa nói
    let i;
    do { i = Math.floor(Math.random() * MASCOT_TEXT.poke.length); } while (i === lastPoke && MASCOT_TEXT.poke.length > 1);
    lastPoke = i;
    [face, text] = MASCOT_TEXT.poke[i];
  }
  el.dataset.face = face;
  say(text);
  el.classList.remove("poked");
  void el.getBoundingClientRect(); // chạy lại hiệu ứng co giãn
  el.classList.add("poked");
  clearTimeout(faceTimer);
  faceTimer = setTimeout(() => { el.dataset.face = "normal"; }, FACE_MS);
}

/** Gắn sự kiện chọc (bấm / chạm / Enter / Space) cho capybara. Gọi một lần lúc mở trang. */
export function bindMascotPoke() {
  const el = $("mascot");
  // Bấm chuột / chạm: không cho capybara nhận focus, để không hiện viền focus quanh hình
  // (viền chỉ hiện khi dùng phím Tab, cho người dùng bàn phím biết đang ở đâu)
  el.addEventListener("mousedown", (e) => e.preventDefault());
  el.addEventListener("click", (e) => { if (e.detail > 0) el.blur(); poke(); });
  el.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); poke(); }
  });
  el.addEventListener("animationend", (e) => { if (e.animationName === "poke") el.classList.remove("poked"); });
}
