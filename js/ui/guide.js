// Hướng dẫn cho người mới vào web: capybara chỉ cho cách dùng.
//
// Màn hình rộng (còn khoảng trống hai bên khung chính): capybara đứng ở lề, đi qua 3 bước
//   1. lề trái, ngang hàng tab: bấm để đổi Ăn gì / Đi đâu / Làm gì
//   2. lề phải, ngang phần lựa chọn: chọn vài mục cho hợp ý
//   3. lề trái, ngang vòng quay: bấm nút giữa để quay
//   Mỗi bước có nút "Tiếp" và "Bỏ qua". Bấm đúng chỗ đang chỉ cũng tính là xong bước đó.
// Màn hình hẹp (điện thoại, laptop nhỏ): không có lề, nên hiện 2 dòng chỉ dẫn ngay trong trang
//   (trên hàng tab và trên phần lựa chọn), mỗi dòng có nút "Đã hiểu".
//
// Đã xem bước nào thì nhớ trong localStorage ("sgq-guide"), lần sau không hiện lại.
// Nút 🔄 "Làm mới dữ liệu" xoá mọi khoá "sgq-" nên hướng dẫn sẽ hiện lại.

import { $ } from "../utils/dom.js";
import { load, save } from "../core/storage.js";
import { capyArt } from "./capyArt.js";

const STEPS = [
  { key: "tabs", side: "left", text: "Bấm vào đây để đổi <b>Ăn gì</b>, <b>Đi đâu</b> hay <b>Làm gì</b> nha!" },
  { key: "filters", side: "right", text: "Chọn vài mục ở đây để vòng quay hợp ý bạn hơn" },
  { key: "spin", side: "left", text: "Xong rồi thì bấm nút giữa vòng quay để quay thôi!" },
];

/** Bề rộng chỗ trống cần có ở mỗi bên khung chính để capybara đứng vừa */
const SIDE_ROOM = 212;

let seen = load("guide", {}); // { tabs: true, filters: true, spin: true }
let tour = null;   // khối capybara ở lề (màn hình rộng)
let step = -1;     // bước đang hiện, -1 = không hiện
let wide = null;   // đang ở chế độ màn hình rộng?

function markSeen(...keys) {
  for (const k of keys) seen[k] = true;
  save("guide", seen);
}

/** Phần tử mà mỗi bước chỉ vào */
function target(key) {
  if (key === "tabs") return document.querySelector(".tabs");
  if (key === "filters") return $("filters");
  return document.querySelector(".wheelbox");
}

/** Chỗ được tô sáng ở mỗi bước (nút quay thay vì cả vòng quay) */
function focusEl(key) {
  return key === "spin" ? $("spin") : target(key);
}

// ---------- Màn hình rộng: capybara đi dọc hai bên lề ----------

function buildTour() {
  tour = document.createElement("div");
  tour.className = "guide";
  tour.setAttribute("role", "dialog");
  tour.setAttribute("aria-label", "Hướng dẫn sử dụng");
  tour.innerHTML = `
    <div class="guide-bubble">
      <span class="guide-arrow" aria-hidden="true"></span>
      <p class="guide-text" id="guideText"></p>
      <div class="guide-acts">
        <span class="guide-count" id="guideCount"></span>
        <button class="guide-skip" type="button" data-guide="skip">Bỏ qua</button>
        <button class="guide-next" type="button" data-guide="next">Tiếp</button>
      </div>
    </div>
    <div class="guide-capy-box" id="guideCapy"></div>`;
  tour.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-guide]");
    if (!btn) return;
    if (btn.dataset.guide === "skip") { markSeen(...STEPS.map((s) => s.key)); showStep(-1); return; }
    finishStep(STEPS[step].key);
  });
  document.body.append(tour);
}

/** Bước đầu tiên chưa xem (hoặc -1 nếu đã xem hết) */
function firstUnseen() {
  return STEPS.findIndex((s) => !seen[s.key]);
}

function showStep(i) {
  document.querySelector(".guide-focus")?.classList.remove("guide-focus");
  step = i;
  if (i < 0) { tour?.classList.remove("on"); return; }
  if (!tour) buildTour();
  const s = STEPS[i];
  $("guideText").innerHTML = s.text;
  $("guideCount").textContent = `${i + 1}/${STEPS.length}`;
  tour.querySelector(".guide-next").textContent = i === STEPS.length - 1 ? "Xong 🎉" : "Tiếp";
  tour.dataset.side = s.side;
  $("guideCapy").innerHTML = capyArt(i, "guide-capy"); // mỗi bước một tạo hình (mùa Noel: đồ Noel)
  focusEl(s.key)?.classList.add("guide-focus");
  place();
  tour.classList.add("on");
  tour.classList.remove("hop");
  void tour.offsetWidth;
  tour.classList.add("hop");
}

/** Đặt capybara ở lề, ngang với chỗ đang chỉ */
function place() {
  if (!tour || step < 0) return;
  const card = document.querySelector(".win").getBoundingClientRect();
  const t = target(STEPS[step].key).getBoundingClientRect();
  const w = tour.offsetWidth;
  const gap = 30; // chừa chỗ cho ngón tay chỉ vào khung
  const left = STEPS[step].side === "left" ? card.left - w - gap : card.right + gap;
  // Mũi tên trên bong bóng nằm ngang giữa chỗ đang chỉ
  const top = Math.max(8, t.top + window.scrollY + Math.min(t.height, 260) / 2 - 40);
  tour.style.left = `${left + window.scrollX}px`;
  tour.style.top = `${top}px`;
}

/** Xong một bước: ghi nhớ rồi sang bước chưa xem tiếp theo */
function finishStep(key) {
  if (seen[key]) return;
  markSeen(key);
  if (wide) showStep(firstUnseen());
  else renderHints();
}

// ---------- Màn hình hẹp: 2 dòng chỉ dẫn trong trang ----------

function hintHtml(key, icon, text) {
  return `<span class="hint-capy"></span><span class="hint-ico" aria-hidden="true">${icon}</span>
    <span class="hint-text">${text}</span>
    <button class="hint-ok" type="button" data-hint="${key}">Đã hiểu</button>`;
}

function ensureHint(id, key, icon, text, put) {
  const i = STEPS.findIndex((st) => st.key === key);
  let el = $(id);
  if (seen[key]) { el?.remove(); return; }
  if (el) return;
  el = document.createElement("p");
  el.className = "hint";
  el.id = id;
  el.innerHTML = hintHtml(key, icon, text);
  el.querySelector(".hint-capy").innerHTML = capyArt(i, "hint-capy-svg");
  el.querySelector(".hint-ok").addEventListener("click", () => finishStep(key));
  put(el);
}

function renderHints() {
  ensureHint("hintTabs", "tabs", "👇", "Bấm tab để đổi: ăn gì, đi đâu hay làm gì",
    (el) => document.querySelector(".win").before(el));
  ensureHint("hintFilters", "filters", "👇", "Chọn vài mục bên dưới cho hợp ý bạn",
    (el) => $("filters").before(el));
}

function removeHints() {
  $("hintTabs")?.remove();
  $("hintFilters")?.remove();
}

// ---------- Chọn chế độ theo bề rộng màn hình ----------

function update() {
  const card = document.querySelector(".win").getBoundingClientRect();
  const nowWide = card.left >= SIDE_ROOM && window.innerWidth - card.right >= SIDE_ROOM;
  if (nowWide !== wide) {
    wide = nowWide;
    if (wide) { removeHints(); showStep(firstUnseen()); }
    else { showStep(-1); renderHints(); }
  } else if (wide) {
    place();
  }
}

/** Khởi động hướng dẫn (gọi một lần lúc mở trang). */
export function startGuide() {
  if (STEPS.every((s) => seen[s.key])) return;

  // Bấm đúng chỗ đang chỉ cũng tính là đã hiểu bước đó
  for (const btn of document.querySelectorAll(".tab")) btn.addEventListener("click", () => finishStep("tabs"));
  $("filters").addEventListener("click", (e) => { if (e.target.closest(".chip")) finishStep("filters"); });
  $("spin").addEventListener("click", () => finishStep("spin"));

  // Chờ các phần trang hiện xong (hiệu ứng "rise") rồi mới cho capybara ra
  setTimeout(() => {
    update();
    let raf = 0;
    const again = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    window.addEventListener("resize", again);
    new ResizeObserver(again).observe(document.querySelector(".app"));
  }, 700);
}
