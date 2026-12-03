// Capybara linh vật: đổi câu trong bong bóng thoại (câu chọn ngẫu nhiên từ js/data/texts.js) và kiểu nhún nhảy theo tình huống.
// Câu chữ nằm ở js/data/texts.js, kiểu chuyển động nằm ở styles/components.css.

import { $ } from "../utils/dom.js?v=202612040027";
import { state } from "../core/state.js?v=202612040027";
import { TEXTS, MASCOT_TEXT } from "../data/texts.js?v=202612040027";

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
