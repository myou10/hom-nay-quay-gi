// Điểm khởi động: nối các phần giao diện lại với nhau.
// File này chỉ điều phối, không chứa logic chi tiết.

import { $ } from "./utils/dom.js?v=202612042207";
import { state, currentFilters } from "./core/state.js?v=202612042207";
import { clearAll } from "./core/storage.js?v=202612042207";
import { addToHistory } from "./core/history.js?v=202612042207";
import { TEXTS, greeting } from "./data/texts.js?v=202612042207";
import { renderFilters, bindFilters } from "./ui/filters.js?v=202612042207";
import { buildWheel, spin } from "./ui/wheel.js?v=202612042207";
import { showResult, showPlaceholder, bindResultActions } from "./ui/result.js?v=202612042207";
import { resetTrio, bindTrio } from "./ui/trio.js?v=202612042207";
import { renderHistory, renderLists, bindLists } from "./ui/lists.js?v=202612042207";
import { renderStats } from "./ui/stats.js?v=202612042207";
import { openList, bindListDialog } from "./ui/listDialog.js?v=202612042207";
import { mascotIdle, mascotSpinning, mascotPicked, mascotOptionsChanged, bindMascotPoke } from "./ui/mascot.js?v=202612042207";
import { toast } from "./ui/toast.js?v=202612042207";
import { savedLocation, onLocationChange } from "./utils/location.js?v=202612042207";
import { bindTheme } from "./ui/theme.js?v=202612042207";
import { startGuide } from "./ui/guide.js?v=202612042207";
import { bindWinControls } from "./ui/winControls.js?v=202612042207";
import { loadNearSights, hasNearSights } from "./core/nearSights.js?v=202612042207";

/** Danh sách lựa chọn đổi (bộ lọc, thêm/xoá, loại): vẽ lại vòng quay và số liệu. */
function refreshWheel() {
  buildWheel();
  renderStats();
  mascotOptionsChanged(state.slots.length > 0);
}

/** Khi có kết quả (từ vòng quay hoặc bốc 3): hiện vé, ghi lịch sử, cập nhật số liệu. */
function onPicked(item) {
  mascotPicked(item);
  showResult(item);
  addToHistory(item);
  renderHistory();
  renderStats();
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
  loadNearSights(me)
    .then((n) => {
      if (state.mode !== "di") return;
      refreshWheel();
      renderLists();
      toast(n ? `Đã thêm ${n} chỗ đi chơi quanh bạn từ bản đồ 🗺️` : "Bản đồ chưa có chỗ đi chơi nào gần bạn, dùng gợi ý có sẵn nha");
    })
    .catch(() => { if (state.mode === "di") toast("Bản đồ đang bận, tạm dùng gợi ý có sẵn nha"); })
    .finally(() => { sightsBusy = false; });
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
  for (const m of MODES) $("t-" + m).setAttribute("aria-selected", m === mode);
  renderTitle();
  showPlaceholder();
  mascotIdle();
  resetTrio();
  renderFilters();
  refreshWheel();
  renderLists();
  loadSightsIfNeeded();
}

/**
 * Đổi tab: nội dung đổi ngay lập tức, sau đó chạy hiệu ứng hiện dần.
 * (Không dùng View Transitions vì nó chờ trình duyệt vẽ khung hình mới mới đổi nội dung,
 *  có lúc làm tab chuyển chậm vài giây.)
 */
function switchMode(mode) {
  if (mode === state.mode) return;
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
  box.scrollIntoView({ block: "center", behavior: "smooth" });
  box.classList.remove("shake");
  void box.offsetWidth; // chạy lại hiệu ứng
  box.classList.add("shake");
  $("locInput")?.focus({ preventScroll: true });
}

// Chặn quay / bốc 3 khi cần vị trí. Gắn trước bindTrio để chạy trước và dừng được cú bấm.
for (const id of ["spin", "trioBtn"]) {
  $(id).addEventListener("click", (e) => {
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

for (const m of MODES) $("t-" + m).addEventListener("click", () => switchMode(m));
$("spin").addEventListener("click", () => {
  if (!state.slots.length) return;
  resetTrio(); // bốc 3 và vòng quay dùng chung cột kết quả
  mascotSpinning();
  spin(onPicked);
});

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
bindListDialog(() => { refreshWheel(); renderLists(); loadSightsIfNeeded(); });
$("listBtn").addEventListener("click", openList);
$("statPoolBtn").addEventListener("click", openList);
bindLists(refreshWheel);

renderGreeting();
renderHistory();
setMode("an");
bindWinControls(MODES, () => state.mode, switchMode);
startGuide();
