// Điểm khởi động: nối các phần giao diện lại với nhau.
// File này chỉ điều phối, không chứa logic chi tiết.

import { $ } from "./utils/dom.js?v=202612162154";
import { state, currentFilters, persist } from "./core/state.js?v=202612162154";
import { clearAll } from "./core/storage.js?v=202612162154";
import { addToHistory, absorbLegacy } from "./core/history.js?v=202612162154";
import { tabReady, loadTab, preloadAll } from "./core/data.js?v=202612162154";
import { findItem } from "./core/catalog.js?v=202612162154";
import { addCustomNames } from "./core/custom.js?v=202612162154";
import { readSharedList, clearShareHash } from "./core/share.js?v=202612162154";
import { TEXTS, greeting } from "./data/texts.js?v=202612162154";
import { setSightsNote, renderFilters, bindFilters } from "./ui/filters.js?v=202612162154";
import { buildWheel, spin, showWheelMessage, wheelPoolSize, MAX_SLOTS, isSpinning } from "./ui/wheel.js?v=202612162154";
import { showResult, showPlaceholder, bindResultActions } from "./ui/result.js?v=202612162154";
import { resetTrio, bindTrio } from "./ui/trio.js?v=202612162154";
import { renderHistory, renderLists, bindLists } from "./ui/lists.js?v=202612162154";
import { renderStats } from "./ui/stats.js?v=202612162154";
import { openList, bindListDialog } from "./ui/listDialog.js?v=202612162154";
import { mascotIdle, mascotSpinning, mascotPicked, mascotOptionsChanged, bindMascotPoke } from "./ui/mascot.js?v=202612162154";
import { toast, announce } from "./ui/toast.js?v=202612162154";
import { savedLocation, onLocationChange } from "./utils/location.js?v=202612162154";
import { bindTheme } from "./ui/theme.js?v=202612162154";
import { startGuide, openGuide } from "./ui/guide.js?v=202612162154";
import { spinCombo, bindCombo } from "./ui/combo.js?v=202612162154";
import { confetti } from "./ui/confetti.js?v=202612162154";
import { unlock, tick, ting, soundOn, setSound } from "./utils/sound.js?v=202612162154";
import { bindWinControls } from "./ui/winControls.js?v=202612162154";
import { loadNearSights, hasNearSights } from "./core/nearSights.js?v=202612162154";
import { startSeasonFx } from "./ui/seasonFx.js?v=202612162154";
import { addSeasonGround } from "./ui/seasonGround.js?v=202612162154";

/** Danh sách lựa chọn đổi (bộ lọc, thêm/xoá, loại): vẽ lại vòng quay và số liệu. */
function refreshWheel() {
  buildWheel();
  afterWheel();
}

/** Sau khi dựng vòng quay: số liệu, linh vật, nút "Đổi đĩa" (chỉ bật khi có hơn 10 lựa chọn) */
function afterWheel() {
  renderStats();
  if (tabReady(state.mode)) mascotOptionsChanged(state.slots.length > 0);
  const more = wheelPoolSize() > MAX_SLOTS;
  $("shuffleBtn").disabled = !more;
  $("shuffleBtn").title = more ? `Bốc ${MAX_SLOTS} ô khác trong ${wheelPoolSize()} lựa chọn` : `Chỉ có ${wheelPoolSize()} lựa chọn, đĩa đã hiện hết`;
}

/** Bắn giấy màu từ kim chỉ của vòng quay */
function celebrate() {
  const pin = document.querySelector(".pin").getBoundingClientRect();
  confetti(pin.left + pin.width / 2, pin.top + pin.height);
}

/** Khi có kết quả (từ vòng quay hoặc bốc 3): hiện vé, ghi lịch sử, cập nhật số liệu. */
function onPicked(item) {
  announce(`${TEXTS[state.mode].resultLabel}: ${item.name}. ${item.desc || ""}`);
  ting();
  celebrate();
  mascotPicked(item);
  showResult(item);
  addToHistory(item);
  renderHistory();
  renderStats();
  revealResultOnPhone();
}

/**
 * Điện thoại / máy tính bảng (xếp dọc): kết quả nằm ngay dưới vòng quay. Nếu nó còn khuất dưới mép màn hình
 * thì cuộn lên vừa đủ để thấy tên kết quả, vẫn chừa một phần vòng quay ở trên.
 */
function revealResultOnPhone() {
  if (!matchMedia("(max-width: 860px)").matches) return;
  const top = $("result").getBoundingClientRect().top;
  if (top < innerHeight * 0.6) return;
  scrollBy({ top: top - innerHeight * 0.3, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

/**
 * Nạp dữ liệu của tab (core/data.js), xong thì xếp lịch sử bản cũ về đúng tab.
 * Tab Ăn gì có sẵn (foods.js nạp cùng trang) nên xong ngay.
 */
function ensureTab(mode) {
  return loadTab(mode).then(() => {
    if (absorbLegacy(mode) && state.mode === mode) renderHistory();
  });
}

/** Tab vừa mở chưa có dữ liệu: vòng quay hiện "đang tải", nạp xong thì dựng lại. */
function loadTabThenRefresh(mode) {
  ensureTab(mode).then(
    () => {
      if (state.mode !== mode) return;
      refreshWheel();
      renderLists();
      loadSightsIfNeeded();
    },
    () => {
      if (state.mode !== mode) return;
      showWheelMessage("Không tải được danh sách", "Kiểm tra mạng rồi bấm lại tab nhé");
      afterWheel();
      toast("Không tải được dữ liệu, kiểm tra mạng rồi bấm lại tab nhé");
    },
  );
}

/**
 * Tab Đi đâu + "📍 Gần tôi" + đã có vị trí: tải thêm chỗ đi chơi thật quanh người dùng từ bản đồ
 * (chạy nền, không chặn quay). Tải xong thì vẽ lại vòng quay. Lỗi thì vẫn dùng địa điểm soạn sẵn.
 */
let sightsBusy = false;
function loadSightsIfNeeded() {
  const me = savedLocation();
  if (sightsBusy || !me || state.mode !== "di" || state.source.di === "mine" || currentFilters().near !== "near") return;
  if (hasNearSights(me)) return;
  sightsBusy = true;
  setSightsNote("🗺️ Đang tìm thêm chỗ đi chơi quanh bạn trên bản đồ… (vẫn quay được)");
  // Máy chủ bản đồ có lúc không trả lời cả phút: báo trước là đang dùng gợi ý có sẵn, tìm xong sẽ tự thêm
  const slow = setTimeout(() => {
    if (sightsBusy) setSightsNote("🗺️ Bản đồ đang chậm, tạm dùng gợi ý có sẵn. Tìm xong sẽ tự thêm chỗ quanh bạn vào vòng quay.");
  }, 15000);
  loadNearSights(me)
    .then((n) => {
      setSightsNote(n ? `🗺️ Đã thêm ${n} chỗ thật quanh bạn từ bản đồ` : "🗺️ Bản đồ chưa có chỗ đi chơi nào gần bạn, đang dùng gợi ý có sẵn");
      if (state.mode !== "di") return;
      refreshWheel();
      renderLists();
    })
    .catch(() => setSightsNote("🗺️ Bản đồ đang bận nên tạm dùng gợi ý có sẵn. Đổi tab rồi quay lại để thử lại."))
    .finally(() => { sightsBusy = false; clearTimeout(slow); });
}

const MODES = ["an", "di", "lam"];

/** Tên trên thanh tiêu đề cửa sổ của khung chính, theo tab */
const WIN_TITLES = { an: "an_gi_hom_nay.exe", di: "di_dau_hom_nay.exe", lam: "lam_gi_hom_nay.exe" };

/** Tiêu đề theo tab, vd "Hôm nay ăn gì?" */
function renderTitle() {
  $("title").textContent = TEXTS[state.mode].title;
  $("winTitle").textContent = WIN_TITLES[state.mode];
}

/** Chuyển giữa tab "Ăn gì", "Đi đâu" và "Làm gì". */
function setMode(mode) {
  state.mode = mode;
  for (const m of MODES) {
    $("t-" + m).setAttribute("aria-selected", m === mode);
    $("t-" + m).tabIndex = m === mode ? 0 : -1; // chỉ tab đang chọn nằm trong thứ tự phím Tab; chuyển tab bằng ← →
  }
  renderTitle();
  showPlaceholder();
  mascotIdle();
  resetTrio();
  renderFilters();
  refreshWheel();
  renderLists();
  renderHistory();
  if (tabReady(mode)) loadSightsIfNeeded();
  else loadTabThenRefresh(mode);
}

/**
 * Đổi tab: nội dung đổi ngay lập tức, sau đó chạy hiệu ứng hiện dần.
 * (Không dùng View Transitions vì nó chờ trình duyệt vẽ khung hình mới mới đổi nội dung,
 *  có lúc làm tab chuyển chậm vài giây.)
 */
function switchMode(mode) {
  if (mode === state.mode) {
    // Bấm lại tab đang mở sau khi tải lỗi: thử tải lại
    if (!tabReady(mode)) loadTabThenRefresh(mode);
    return;
  }
  setMode(mode);
  for (const el of document.querySelectorAll(".filters, .stage")) {
    el.classList.remove("swap");
    void el.offsetWidth; // chạy lại hiệu ứng
    el.classList.add("swap");
  }
}

/** Lời chào và ngày hôm nay ở đầu trang. */
function renderGreeting() {
  const now = new Date();
  $("hello").textContent = greeting(now.getHours());
  // vd "Thứ Sáu, 4 tháng 12 năm 2026" (tự ghép "năm" cho đúng kiểu viết tiếng Việt)
  const date = `${now.toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "long" })} năm ${now.getFullYear()}`;
  $("today").textContent = date.charAt(0).toUpperCase() + date.slice(1);
}

/** Tab Ăn gì / Đi đâu, chế độ "📍 Gần tôi" mà chưa có vị trí: phải hỏi vị trí trước khi quay / bốc 3.
 *  Chế độ "🎲 Khác" không cần vị trí (không có thì chọn ngẫu nhiên một thành phố). */
function needsLocation() {
  return (state.mode === "an" || state.mode === "di") && state.source[state.mode] !== "mine"
    && currentFilters().near !== "far" && !savedLocation();
}

/** Nhắc người dùng cho biết vị trí: rung khung vị trí và đưa con trỏ vào ô địa chỉ. */
function askLocation() {
  toast("Cho mình biết bạn đang ở đâu trước đã nhé 📍");
  const box = $("locBox");
  if (!box) return;
  box.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  box.classList.remove("shake");
  void box.offsetWidth; // chạy lại hiệu ứng
  box.classList.add("shake");
  $("locInput")?.focus({ preventScroll: true });
}

// Chặn quay / bốc 3 khi cần vị trí, hoặc khi dữ liệu tab còn đang tải.
// Gắn trước bindTrio để chạy trước và dừng được cú bấm.
for (const id of ["spin", "trioBtn"]) {
  $(id).addEventListener("click", (e) => {
    unlock(); // cú bấm đầu tiên: cho phép phát âm thanh (trình duyệt chặn nếu chưa có tương tác)
    if (!tabReady(state.mode)) { e.stopImmediatePropagation(); toast("Đang tải danh sách, chờ xíu nha"); return; }
    if (!needsLocation()) return;
    e.stopImmediatePropagation();
    askLocation();
  });
}

// Có / đổi vị trí: vẽ lại khung vị trí và danh sách quán của kết quả đang hiện
onLocationChange(() => {
  renderFilters();
  if (state.mode === "an" && currentFilters().special) refreshWheel(); // đặc sản theo khu vực đổi theo vị trí
  if (state.current && state.mode === "an") showResult(state.current);
  if (state.mode === "di") { refreshWheel(); loadSightsIfNeeded(); }
});

for (const m of MODES) {
  $("t-" + m).addEventListener("click", () => switchMode(m));
  // Rê chuột / chạm vào tab: tải sẵn dữ liệu của tab đó (thường đã có nhờ preloadAll)
  for (const ev of ["pointerenter", "focus"]) $("t-" + m).addEventListener(ev, () => { loadTab(m).catch(() => {}); }, { passive: true });
}
$("spin").addEventListener("click", () => {
  if (!state.slots.length || isSpinning()) return; // đang quay: bỏ qua cú bấm (nút vẫn giữ focus, xem wheel.js)
  resetTrio(); // bốc 3 và vòng quay dùng chung cột kết quả
  mascotSpinning();
  announce("Đang quay…");
  spin(onPicked, tick);
});

/** Thanh tab: ← → chuyển tab (vòng tròn), Home / End về tab đầu / cuối, như thanh tab chuẩn */
document.querySelector(".tabs").addEventListener("keydown", (e) => {
  const i = MODES.indexOf(state.mode);
  const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: MODES.length - 1 }[e.key];
  if (next === undefined) return;
  e.preventDefault();
  const tab = $("t-" + MODES[(next + MODES.length) % MODES.length]);
  tab.focus();
  tab.click();
});

/** Phím Space: quay (khi không đang gõ chữ, không mở khung Danh sách / hướng dẫn, không đứng trên nút khác) */
document.addEventListener("keydown", (e) => {
  if (e.code !== "Space" || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const el = e.target instanceof Element && e.target !== document.body ? e.target : document.activeElement;
  if (el?.closest("input, textarea, select, button, a, [contenteditable], [role=button], summary, dialog")) return;
  if (document.querySelector("dialog[open], .guide-ask")) return;
  e.preventDefault(); // không cuộn trang
  if (isSpinning() || $("spin").disabled) return;
  $("spin").click();
});

/** 🎲 Đổi đĩa: bốc 10 ô khác trong các lựa chọn hợp bộ lọc */
$("shuffleBtn").addEventListener("click", () => {
  if (isSpinning() || wheelPoolSize() <= MAX_SLOTS) return;
  buildWheel({ fresh: true });
  afterWheel();
  toast("Đã đổi đĩa mới 🎲");
});

/** ✨ Combo 1 buổi: 1 món ăn + 1 chỗ đi chơi (tab Làm gì: 1 hoạt động) */
async function combo() {
  unlock();
  resetTrio();
  if (await spinCombo()) {
    announce("Combo 1 buổi: " + [...document.querySelectorAll("#result .combo-name")].map((el) => el.textContent).join(" và "));
    ting();
    celebrate();
    renderHistory();
    renderStats();
    if (matchMedia("(max-width: 860px)").matches) $("result").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
}
$("comboBtn").addEventListener("click", combo);
bindCombo(combo);

/** Nút 🔊 / 🔇: bật tắt âm thanh vòng quay (nhớ lựa chọn) */
function renderSoundBtn() {
  const on = soundOn();
  $("soundBtn").textContent = on ? "🔊" : "🔇";
  $("soundBtn").setAttribute("aria-pressed", String(on));
  $("soundBtn").title = on ? "Đang bật âm thanh (bấm để tắt)" : "Đang tắt âm thanh (bấm để bật)";
}
$("soundBtn").addEventListener("click", () => {
  setSound(!soundOn());
  renderSoundBtn();
  if (soundOn()) ting();
  toast(soundOn() ? "Đã bật âm thanh 🔊" : "Đã tắt âm thanh 🔇");
});
renderSoundBtn();
$("guideBtn").addEventListener("click", openGuide);

/** Nút 🔄: xoá toàn bộ dữ liệu đã lưu rồi tải lại trang như mới (hỏi lại trước khi xoá). */
$("resetBtn").addEventListener("click", () => {
  const ok = confirm(
    "Làm mới toàn bộ dữ liệu?\n\nSẽ xoá: món/chỗ đã thích, đã loại, lịch sử đã ra, " +
    "các mục bạn tự thêm và số lần đã chốt.\nKhông khôi phục lại được.",
  );
  if (!ok) return;
  clearAll();
  location.reload();
});

bindTheme();
// Hiệu ứng mùa (tuyết / hoa mai đào / pháo hoa) – nút bật/tắt nằm cạnh nút sáng/tối
startSeasonFx({
  storageKey: "sgq-season-fx",
  zIndex: 45, // dưới thông báo (50–60) và giấy màu (70)
  // Bông tuyết 6 cánh viền tím mận như sticker, hạt tròn trắng không viền; hoa viền mảnh (xem DESIGN.md › Hiệu ứng mùa)
  palette: {
    snow: { fill: "#ffffff", crystal: "#ffffff", outline: "rgba(110, 58, 82, 0.55)", dotOutline: false }, // hạt tròn không viền (chủ dự án chọn)
    blossom: { outline: "rgba(110, 58, 82, 0.4)" },
    fireworks: ["#ff3b5c", "#ffb000", "#ff5fa2", "#3f86f0", "#2fbf64", "#a35cf2"], // màu đậm để nổi trên nền trời pastel
  },
  label: (kind, on) => `${on ? "Tắt" : "Bật"} ${kind === "snow" ? "tuyết rơi" : "hoa mai, hoa đào rơi"}`,
  buttonClass: "icon-btn fx-btn",
  buttonHtml: (icon) => `<span class="ib-ico" aria-hidden="true">${icon}</span>`,
  mountButton: (btn) => $("themeBtn").before(btn),
});
addSeasonGround(); // cuối trang: dải tuyết + người tuyết (mùa tuyết) / cỏ + cây mai, cây đào (mùa hoa)
bindMascotPoke(); // chọc capybara đổi biểu cảm, câu nói
bindFilters((key) => {
  renderTitle();
  refreshWheel();
  loadSightsIfNeeded();
  if (key === "near") {
    // Đổi Gần tôi / Khác: kết quả / bốc 3 cũ thuộc chỗ cũ nên xoá đi, quay lại từ đầu
    state.farCenter = null;
    showPlaceholder();
    resetTrio();
    mascotIdle();
  } else if (state.current && state.mode === "an") {
    // Đổi bộ lọc khác ở tab Ăn gì: giữ món, cập nhật lại danh sách quán và link Google Maps
    showResult(state.current);
  }
});
bindResultActions({
  onBan: () => { refreshWheel(); renderLists(); },
  onFav: renderStats,
});
bindTrio(onPicked);
bindListDialog({
  onListChange: () => { refreshWheel(); renderLists(); loadSightsIfNeeded(); },
  onFav: () => {
    renderStats();
    // Vé đang hiện đúng mục vừa thích / bỏ thích: đổi chữ trên nút Thích của vé
    const btn = document.querySelector('#result [data-action="fav"]');
    if (btn && state.current) {
      const fav = state.fav.includes(state.current.name);
      btn.textContent = fav ? "💛 Bỏ thích" : "🤍 Thích";
      btn.setAttribute("aria-pressed", String(fav));
    }
  },
});
$("listBtn").addEventListener("click", openList);
$("statPoolBtn").addEventListener("click", openList);
/** Bấm một mục trong "Gần đây đã ra": xem lại vé của mục đó (không tính thêm lần chốt) */
bindLists(refreshWheel, (name) => {
  const item = findItem(name);
  if (!item) { toast("Mục này không còn trong danh sách (đã xoá, hoặc là chỗ lấy từ bản đồ lần trước)"); return; }
  resetTrio();
  mascotPicked(item);
  showResult(item);
  $("result").scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
});

/**
 * Mở link bạn bè chia sẻ (#tab=an&ds=...): hỏi trước, đồng ý thì thêm các mục vào "Danh sách của tôi"
 * của tab đó và chỉ quay các mục này. Không đồng ý thì thôi, không lưu gì.
 */
function openSharedList() {
  const shared = readSharedList();
  if (!shared) return false;
  clearShareHash();
  const { mode, names } = shared;
  const tab = { an: "Ăn gì", di: "Đi đâu", lam: "Làm gì" }[mode];
  const preview = names.slice(0, 8).join(", ") + (names.length > 8 ? `, … (${names.length} mục)` : "");
  if (!confirm(`Bạn được gửi một danh sách ${names.length} mục cho tab ${tab}:\n${preview}\n\nThêm vào "Danh sách của tôi" và chỉ quay các mục này?`)) return false;
  state.source[mode] = "mine";
  persist("source");
  addCustomNames(mode, names);
  if (mode === state.mode) { refreshWheel(); renderLists(); } else switchMode(mode);
  toast(`Đã nhận danh sách ${names.length} mục · vòng quay chỉ quay các mục này 🎡`);
  return true;
}

renderGreeting();
setMode("an");
ensureTab("an");
bindWinControls(MODES, () => state.mode, switchMode);
openSharedList();
startGuide(); // hộp hỏi hướng dẫn chỉ hiện lần đầu (sgq-guide-seen)

// Trang ổn định rồi thì tải dần dữ liệu còn lại ở chế độ nền (đổi tab, ra vé không phải chờ)
const startPreload = () => preloadAll((key) => {
  if (key === "places") ensureTab("di");
  if (key === "activities") ensureTab("lam");
});
if (document.readyState === "complete") startPreload();
else addEventListener("load", startPreload, { once: true });
