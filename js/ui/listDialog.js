// Khung "Xem toàn bộ danh sách": hiện mọi lựa chọn hợp bộ lọc đang chọn,
// kể cả những món không nằm trên vòng quay (vòng quay chỉ hiện tối đa 10 ô).

import { $, esc } from "../utils/dom.js?v=202612060045";
import { mapsUrl } from "../utils/maps.js?v=202612060045";
import { state, persist, currentFilters } from "../core/state.js?v=202612060045";
import { toast } from "./toast.js?v=202612060045";
import { savedLocation } from "../utils/location.js?v=202612060045";
import { filteredItems } from "../core/catalog.js?v=202612060045";
import { tabReady, loadTab } from "../core/data.js?v=202612060045";
import { addCustomNames, addedMessage, removeCustom, splitLines } from "../core/custom.js?v=202612060045";
import { shareUrl, MAX_SHARE } from "../core/share.js?v=202612060045";
import { MEAL, PLACE_TYPE, specialLabel, whereLabel, ACT_CAT, WHO } from "../data/labels.js?v=202612060045";
import { TEXTS } from "../data/texts.js?v=202612060045";

/** Bỏ dấu tiếng Việt để tìm "pho" cũng ra "Phở". */
function plain(text) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
}

function tagsHtml(item) {
  // Mục người dùng tự thêm: không có dữ liệu bữa / trời mưa / trong nhà… nên không hiện nhãn nào
  if (item.custom) return "";
  // Không ghi giá cho món ăn và hoạt động; địa điểm ghi giá vé (nếu có)
  const tags = [];
  if (state.mode === "di" && item.ticket) tags.push("🎟️ " + item.ticket);
  if (state.mode === "an") {
    if (item.special) tags.push("⭐ Đặc sản " + specialLabel(item.special));
    if (item.meals) tags.push([...item.meals].map((m) => MEAL[m]).join(" · "));
    if (item.area) tags.push("Gợi ý khu " + item.area);
    if (item.rainy) tags.push("Hợp trời mưa");
  } else if (state.mode === "di") {
    const where = whereLabel(item);
    if (where) tags.push(where);
    else if (!item.custom && !item.osm) tags.push("Có ở nhiều quận");
    if (item.types?.length) tags.push(item.types.map((t) => PLACE_TYPE[t]).join(" · "));
    tags.push(item.indoor ? "Trong nhà" : "Ngoài trời");
  } else {
    if (item.cat) tags.push(ACT_CAT[item.cat]);
    if (item.who?.length) tags.push(item.who.map((w) => WHO[w]).join(" · "));
    tags.push(item.indoor ? "Làm được khi mưa" : "Ngoài trời");
  }
  return tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("");
}

function itemHtml(item, onWheel) {
  const banned = state.ban.includes(item.name);
  const fav = state.fav.includes(item.name);
  const marks = (onWheel.has(item.name) ? "🎡 " : "") + (fav ? "⭐ " : "") + (item.custom ? "✍️ " : "");
  const maps = state.mode !== "lam" || item.nearby?.length
    ? `<a class="btn" href="${mapsUrl(item, state.mode, { coords: savedLocation() })}" target="_blank" rel="noopener">Google Maps</a>` : "";
  // Thích / Loại ngay trên từng dòng; mục người dùng tự thêm thì có thêm nút xoá
  const name = esc(item.name);
  const favBtn = `<button class="btn" data-fav="${name}" aria-pressed="${fav}" title="${fav ? "Bỏ thích" : "Thích: ra nhiều hơn"}">${fav ? "💛 Bỏ thích" : "⭐ Thích"}</button>`;
  const banBtn = `<button class="btn" data-ban="${name}" title="${banned ? "Cho ra lại trên vòng quay" : "Không ra trên vòng quay nữa"}">${banned ? "↺ Bỏ loại" : "🚫 Loại"}</button>`;
  const del = item.custom ? `<button class="btn" data-del-custom="${name}">Xoá</button>` : "";
  return `<li class="li ${banned ? "banned" : ""}">
    <div>
      <p class="li-name">${marks}${esc(item.name)}${banned ? " · Đã loại" : ""}</p>
      <p class="li-desc">${esc(item.desc)}</p>
      ${item.todo?.length ? `<p class="li-todo">✨ ${esc(item.todo.join(" · "))}</p>` : ""}
      <div class="tags">${tagsHtml(item)}</div>
    </div>
    <div class="li-acts">${favBtn}${banBtn}${maps}${del}</div>
  </li>`;
}

/** Thanh chọn nguồn vòng quay + dòng giải thích. */
function renderSource() {
  const src = state.source[state.mode];
  for (const b of document.querySelectorAll(".src-btn")) b.setAttribute("aria-checked", b.dataset.source === src);
  const unit = TEXTS[state.mode].unit;
  const n = state.custom[state.mode].length;
  $("srcNote").textContent = src === "mine"
    ? `Vòng quay chỉ random trong ${n} ${unit} bạn tự thêm. Thêm ở ô bên dưới.`
    : `Vòng quay random cả danh sách web lẫn ${n} ${unit} bạn tự thêm (đánh dấu ✍️).`;
}

function render() {
  const tabName = { an: "Ăn gì", di: "Đi đâu", lam: "Làm gì" }[state.mode];
  renderSource();
  // Dữ liệu tab chưa nạp xong (core/data.js): openList nạp rồi vẽ lại
  if (!tabReady(state.mode)) {
    $("listMode").textContent = tabName;
    $("listTitle").textContent = "Đang tải…";
    $("listItems").innerHTML = `<li class="li-empty">Đang tải danh sách…</li>`;
    return;
  }
  const search = plain($("listSearch").value.trim());
  const items = filteredItems({ includeBanned: $("listShowBanned").checked })
    .filter((x) => !search || plain(x.name).includes(search))
    .sort((a, b) => a.name.localeCompare(b.name, "vi"));
  const onWheel = new Set(state.slots.map((x) => x.name));
  const unit = TEXTS[state.mode].unit;
  const mine = state.source[state.mode] === "mine";
  $("listMode").textContent = tabName + (mine ? " · chỉ mục của tôi" : " · web + mục của tôi, theo bộ lọc");
  $("listTitle").textContent = `${items.length} ${unit}`;
  // Trạng thái rỗng: nói rõ vì sao và cho nút làm tiếp
  const empty = search
    ? `Không có ${unit} nào tên “${esc($("listSearch").value.trim())}”.<br><button class="btn" type="button" data-empty="clear">Xoá ô tìm</button>`
    : mine ? `Chưa có mục nào của bạn. Gõ tên vào ô “Thêm” phía trên rồi bấm ＋ Thêm, hoặc dán nhiều dòng một lúc.<br><button class="btn" type="button" data-empty="add">✍️ Thêm mục</button>`
    : `Không có lựa chọn nào hợp bộ lọc đang chọn.<br><button class="btn" type="button" data-empty="filters">Đóng để chỉnh bộ lọc</button>`;
  $("listItems").innerHTML = items.length
    ? items.map((x) => itemHtml(x, onWheel)).join("")
    : `<li class="li-empty">${empty}</li>`;
}

/** Thêm các mục người dùng tự nhập vào tab đang mở (một hoặc nhiều tên). */
function addNames(names, onListChange) {
  if (!names.length) return;
  const res = addCustomNames(state.mode, names);
  toast(addedMessage(state.mode, res, TEXTS[state.mode].unit));
  if (!res.added.length) return;
  onListChange();
  render();
}

/** Gửi link "Danh sách của tôi" của tab đang mở cho bạn bè (khung chia sẻ của máy, hoặc sao chép link). */
async function shareList() {
  const url = shareUrl(state.mode);
  if (!url) { toast("Thêm vài mục của bạn trước rồi mới chia sẻ được nha"); return; }
  const n = Math.min(state.custom[state.mode].length, MAX_SHARE);
  const text = `Quay cùng mình ${n} ${TEXTS[state.mode].unit} này nha 🎡`;
  if (navigator.share && matchMedia("(pointer: coarse)").matches) {
    try { await navigator.share({ title: "Hôm Nay Quay Gì", text, url }); return; }
    catch (err) { if (err.name === "AbortError") return; } // người dùng đóng khung chia sẻ
  }
  try {
    await navigator.clipboard.writeText(url);
    toast(`Đã sao chép link ${n} ${TEXTS[state.mode].unit}, dán gửi bạn bè nha 🔗`);
  } catch {
    prompt("Sao chép link này gửi bạn bè:", url);
  }
}

export function openList() {
  $("listSearch").value = "";
  render();
  $("listDialog").showModal();
  $("listDialog").scrollTop = 0;
  // Ô tìm kiếm dính ngay dưới thanh tiêu đề (cao thấp tuỳ màn hình nên đo lúc mở)
  $("listDialog").style.setProperty("--head-h", `${$("listDialog").querySelector(".dlg-head").offsetHeight}px`);
  if (!tabReady(state.mode)) {
    const mode = state.mode;
    loadTab(mode).then(
      () => { if (state.mode === mode && $("listDialog").open) render(); },
      () => {
        if (!$("listDialog").open) return;
        $("listTitle").textContent = "Chưa tải được";
        $("listItems").innerHTML = `<li class="li-empty" role="alert">Không tải được danh sách (mạng chập chờn).<br><button class="btn" type="button" data-empty="retry">↻ Thử lại</button></li>`;
      },
    );
  }
}

/**
 * @param {{ onListChange: () => void, onFav: () => void }} handlers
 *   onListChange: danh sách lựa chọn đổi (thêm / xoá / loại / đổi nguồn): dựng lại vòng quay, khung "bạn tự thêm"
 *   onFav: thích / bỏ thích một mục (cập nhật số liệu, nút Thích trong vé)
 */
export function bindListDialog({ onListChange, onFav }) {
  const dialog = $("listDialog");
  // Chọn nguồn vòng quay: Web gợi ý / Danh sách của tôi (lưu riêng cho từng tab)
  for (const b of document.querySelectorAll(".src-btn")) {
    b.addEventListener("click", () => {
      if (state.source[state.mode] === b.dataset.source) return;
      state.source[state.mode] = b.dataset.source;
      persist("source");
      onListChange();
      render();
    });
  }
  $("listAddForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("listNewName");
    addNames(splitLines(input.value), onListChange);
    input.value = "";
  });
  // Dán nhiều dòng một lúc (mỗi dòng một mục): thêm hết luôn, không cần bấm Thêm
  $("listNewName").addEventListener("paste", (e) => {
    const text = e.clipboardData?.getData("text") || "";
    if (!/\r?\n/.test(text.trim())) return; // một dòng: dán bình thường vào ô
    e.preventDefault();
    addNames(splitLines(text), onListChange);
  });
  $("shareList").addEventListener("click", shareList);

  $("listItems").addEventListener("click", (e) => {
    const act = e.target.closest("button[data-empty]");
    if (act) {
      const what = act.dataset.empty;
      if (what === "clear") { $("listSearch").value = ""; render(); $("listSearch").focus(); }
      if (what === "add") { dialog.scrollTop = 0; $("listNewName").focus(); }
      if (what === "filters") { dialog.close(); $("filters").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
      if (what === "retry") openList();
      return;
    }
    const btn = e.target.closest("[data-del-custom], [data-fav], [data-ban]");
    if (!btn) return;
    // Vẽ lại danh sách làm mất nút đang focus: ghi nhớ để đưa focus về đúng nút đó (người dùng bàn phím)
    const keepFocus = (attr, name) => {
      const again = [...$("listItems").querySelectorAll(`[${attr}]`)].find((b) => b.getAttribute(attr) === name);
      (again || $("listSearch")).focus({ preventScroll: true });
    };
    if (btn.dataset.delCustom != null) {
      if (!removeCustom(state.mode, btn.dataset.delCustom)) return;
      onListChange();
      render();
      toast("Đã xoá");
    } else if (btn.dataset.fav != null) {
      const name = btn.dataset.fav;
      const was = state.fav.includes(name);
      state.fav = was ? state.fav.filter((n) => n !== name) : [...state.fav, name];
      persist("fav");
      onFav();
      render();
      keepFocus("data-fav", name);
      toast(was ? `Đã bỏ thích ${name}` : `Đã thích ${name}, sẽ ra nhiều hơn`);
    } else {
      const name = btn.dataset.ban;
      const was = state.ban.includes(name);
      state.ban = was ? state.ban.filter((n) => n !== name) : [...state.ban, name];
      persist("ban");
      onListChange();
      render();
      keepFocus("data-ban", name);
      toast(was ? `Đã trả lại ${name}` : `Đã loại ${name}`);
    }
  });
  $("listClose").addEventListener("click", () => dialog.close());
  // Cuộn xuống: hiện nét ngăn dưới ô tìm kiếm đang dính
  dialog.addEventListener("scroll", () => dialog.classList.toggle("scrolled", dialog.scrollTop > 40), { passive: true });
  // Bấm ra vùng tối bên ngoài khung thì đóng
  // (so toạ độ với khung: bấm vào khoảng trống giữa các phần bên trong khung cũng trúng chính dialog)
  dialog.addEventListener("click", (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
  // Gõ tìm: chờ ngừng gõ ~150ms mới lọc lại (danh sách vài trăm dòng, vẽ lại mỗi phím thì bị giật)
  let timer = 0;
  $("listSearch").addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(render, 150);
  });
  $("listShowBanned").addEventListener("change", render);
}
