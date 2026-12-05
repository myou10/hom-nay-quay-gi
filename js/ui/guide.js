// Hướng dẫn sử dụng web.
//
// Lần đầu vào web: hiện hộp nhỏ hỏi "Bạn có cần hướng dẫn không?" với 2 nút
//   "📖 Hướng dẫn sử dụng" (bắt đầu hướng dẫn) và "Không cần" (đóng hộp).
// Bấm nút nào cũng ghi nhớ (localStorage "sgq-guide-seen") nên lần sau không hỏi lại.
// Muốn xem lại lúc nào cũng được: nút "?" trên hàng tab (openGuide).
//
// Màn hình rộng (còn khoảng trống hai bên khung chính): bong bóng chỉ dẫn đứng ở lề, đi qua 4 bước
//   1. lề trái, ngang hàng tab: bấm để đổi Ăn gì / Đi đâu / Làm gì
//   2. lề phải, ngang phần lựa chọn: chọn vài mục cho hợp ý
//   3. lề trái, ngang vòng quay: bấm nút giữa để quay
//   4. lề trái, ngang hàng nút Bốc 3 / Danh sách: đi nhóm thì Bốc 3, muốn thêm món riêng thì Danh sách
//   Mỗi bước có nút "Tiếp" và "Bỏ qua". Bấm đúng chỗ đang chỉ cũng tính là xong bước đó.
//   Nếu lề chưa đủ chỗ (laptop nhỏ, hoặc khung đang ở cỡ to mặc định) mà màn hình vẫn đủ rộng (≥ ROOM_MIN),
//   khung chính tạm thu nhỏ lại (lớp .guide-room) để bong bóng vẫn đứng hai bên; xong hướng dẫn thì trả lại.
// Màn hình hẹp (điện thoại, máy tính bảng): không có lề, nên hiện 2 dòng chỉ dẫn ngay trong trang
//   (trên hàng tab và trên phần lựa chọn), mỗi dòng có nút "Đã hiểu".
//
import { $ } from "../utils/dom.js?v=202612051643";
import { load, save } from "../core/storage.js?v=202612051643";

const markSeen = () => save("guide-seen", true);

const STEPS = [
  { key: "tabs", side: "left", text: "Bấm vào đây để đổi <b>Ăn gì</b>, <b>Đi đâu</b> hay <b>Làm gì</b> nha!" },
  { key: "filters", side: "right", text: "Chọn vài mục ở đây để vòng quay hợp ý bạn hơn" },
  { key: "spin", side: "left", text: "Xong rồi thì bấm nút giữa vòng quay để quay thôi!" },
  { key: "extras", side: "left", text: "<b>👥 Bốc 3</b>: đi nhóm thì mỗi người loại 1 cái, còn lại là chốt.<br><b>📋 Danh sách</b>: xem và thêm món của bạn." },
];

/** Bề rộng chỗ trống cần có ở mỗi bên khung chính để bong bóng đứng vừa */
const SIDE_ROOM = 212;
/** Màn hình rộng ít nhất chừng này thì tạm thu nhỏ khung để có lề cho bong bóng */
const ROOM_MIN = 1200;

let running = false; // đang chạy hướng dẫn?
let seen = {};       // bước đã xong trong lần hướng dẫn này: { tabs: true, ... }
let tour = null;     // bong bóng ở lề (màn hình rộng)
let step = -1;       // bước đang hiện, -1 = không hiện
let wide = null;     // đang ở chế độ màn hình rộng?
let watching = false;

/** Phần tử mà mỗi bước chỉ vào */
function target(key) {
  if (key === "tabs") return document.querySelector(".tabs");
  if (key === "filters") return $("filters");
  if (key === "extras") return document.querySelector(".stage-wheel .actions");
  return document.querySelector(".wheelbox");
}

/** Chỗ được tô sáng ở mỗi bước (nút quay thay vì cả vòng quay) */
function focusEl(key) {
  return key === "spin" ? $("spin") : target(key);
}

// ---------- Hộp hỏi lúc vào web ----------

function askNeedGuide() {
  if (running || load("guide-seen", false)) return; // đã bấm "?" trong lúc chờ
  const box = document.createElement("div");
  box.className = "guide-ask";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-labelledby", "guideAskText");
  box.innerHTML = `
    <p class="guide-ask-text" id="guideAskText">👋 Chào bạn! Bạn có cần hướng dẫn cách dùng không?</p>
    <div class="guide-ask-acts">
      <button class="guide-skip" type="button" data-ask="no">Không cần</button>
      <button class="guide-next" type="button" data-ask="yes">📖 Hướng dẫn sử dụng</button>
    </div>`;
  box.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-ask]");
    if (!btn) return;
    box.remove();
    markSeen();
    if (btn.dataset.ask === "yes") runGuide();
  });
  document.body.append(box);
  requestAnimationFrame(() => box.classList.add("on"));
}

// ---------- Màn hình rộng: bong bóng đi dọc hai bên lề ----------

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
    </div>`;
  tour.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-guide]");
    if (!btn) return;
    if (btn.dataset.guide === "skip") { endGuide(); return; }
    finishStep(STEPS[step].key);
  });
  document.body.append(tour);
}

/** Bước đầu tiên chưa xong (hoặc -1 nếu đã xong hết) */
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
  focusEl(s.key)?.classList.add("guide-focus");
  place();
  tour.classList.add("on");
  tour.classList.remove("hop");
  void tour.offsetWidth;
  tour.classList.add("hop");
}

/** Đặt bong bóng ở lề, ngang với chỗ đang chỉ */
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

/** Xong một bước: sang bước chưa xong tiếp theo */
function finishStep(key) {
  if (!running || seen[key]) return;
  seen[key] = true;
  if (firstUnseen() < 0) { endGuide(); return; }
  if (wide) showStep(firstUnseen());
  else if (seen.tabs && seen.filters) endGuide(); // điện thoại chỉ có 2 dòng chỉ dẫn
  else renderHints();
}

// ---------- Màn hình hẹp: 2 dòng chỉ dẫn trong trang ----------

function ensureHint(id, key, text, put) {
  let el = $(id);
  if (seen[key]) { el?.remove(); return; }
  if (el) return;
  el = document.createElement("p");
  el.className = "hint";
  el.id = id;
  el.innerHTML = `<span class="hint-ico" aria-hidden="true">👇</span>
    <span class="hint-text">${text}</span>
    <button class="hint-ok" type="button">Đã hiểu</button>`;
  el.querySelector(".hint-ok").addEventListener("click", () => {
    seen[key] = true;
    el.remove();
    // Điện thoại chỉ có 2 dòng (tabs, filters): hiểu cả 2 là xong
    if (seen.tabs && seen.filters) endGuide();
  });
  put(el);
}

function renderHints() {
  ensureHint("hintTabs", "tabs", "Bấm tab để đổi: ăn gì, đi đâu hay làm gì",
    (el) => document.querySelector(".win").before(el));
  ensureHint("hintFilters", "filters", "Chọn vài mục bên dưới cho hợp ý bạn",
    (el) => $("filters").before(el));
}

function removeHints() {
  $("hintTabs")?.remove();
  $("hintFilters")?.remove();
}

// ---------- Chọn chế độ theo bề rộng màn hình ----------

function update() {
  if (!running) return;
  document.querySelector(".app").classList.toggle("guide-room", window.innerWidth >= ROOM_MIN);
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

function runGuide() {
  if (running) endGuide();
  running = true;
  seen = {};
  wide = null;
  update();
  if (watching) return;
  watching = true;
  let raf = 0;
  const again = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
  window.addEventListener("resize", again);
  new ResizeObserver(again).observe(document.querySelector(".app"));
}

function endGuide() {
  running = false;
  markSeen();
  document.querySelector(".app").classList.remove("guide-room");
  showStep(-1);
  removeHints();
}

/** Khởi động hướng dẫn (gọi một lần lúc mở trang). */
export function startGuide() {
  // Bấm đúng chỗ đang chỉ cũng tính là đã hiểu bước đó
  for (const btn of document.querySelectorAll(".tab")) btn.addEventListener("click", () => finishStep("tabs"));
  $("filters").addEventListener("click", (e) => { if (e.target.closest(".chip")) finishStep("filters"); });
  $("spin").addEventListener("click", () => finishStep("spin"));
  $("trioBtn").addEventListener("click", () => finishStep("extras"));
  $("listBtn").addEventListener("click", () => finishStep("extras"));

  // Chỉ hỏi lần đầu. Chờ các phần trang hiện xong (hiệu ứng "rise") rồi mới hỏi
  if (!load("guide-seen", false)) setTimeout(askNeedGuide, 700);
}

/** Nút "?": mở lại hướng dẫn từ đầu (đóng hộp hỏi nếu đang hiện). */
export function openGuide() {
  document.querySelector(".guide-ask")?.remove();
  runGuide();
}
