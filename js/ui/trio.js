// "Đi nhóm, không ai chịu chọn?": bốc 3 lựa chọn, loại dần tới khi còn 1.
// (Tab Làm gì chọn "Một mình" thì câu hướng dẫn đổi thành tự loại dần.)

import { $, esc } from "../utils/dom.js?v=202612042252";
import { filteredItems } from "../core/catalog.js?v=202612042252";
import { state } from "../core/state.js?v=202612042252";
import { pickMany } from "../core/picker.js?v=202612042252";
import { toast } from "./toast.js?v=202612042252";

const TRIO_SIZE = 3;
let options = []; // [{...item, out: boolean}]

function render(onPicked) {
  const left = options.filter((o) => !o.out);
  const decided = left.length === 1;

  // Tab Làm gì đang chọn "Một mình": không có "mỗi người", tự loại dần cái ít thích
  const alone = state.mode === "lam" && state.filters.lam.who === "mot";
  const hint = decided
    ? (alone ? "🙋 Chốt rồi nha!" : "👥 Cả nhóm đã chốt")
    : (alone ? "🙋 Loại dần cái bạn ít thích, còn lại là chốt" : "👥 Mỗi người lần lượt loại một cái");
  $("trio").innerHTML = `<p class="todo-lbl">${hint}</p>` + options
    .map((o, i) => {
      const isWinner = decided && !o.out;
      let action = "";
      if (!o.out && !decided) action = `<button class="btn" data-veto="${i}">Loại</button>`;
      if (isWinner) action = "<span>Chốt!</span>";
      return `<div class="opt ${o.out ? "out" : ""} ${isWinner ? "win" : ""}">
        <span>${esc(o.name)}</span>${action}</div>`;
    })
    .join("");

  if (decided && options.length > 1) onPicked(left[0]);
}

/** Xoá danh sách bốc 3 (khi đổi tab). */
export function resetTrio() {
  options = [];
  $("trio").innerHTML = "";
}

/**
 * @param {(item) => void} onPicked gọi khi chỉ còn 1 lựa chọn
 */
export function bindTrio(onPicked) {
  $("trioBtn").addEventListener("click", () => {
    const items = filteredItems();
    if (items.length < 2) {
      toast("Cần ít nhất 2 lựa chọn, nới bộ lọc nhé");
      return;
    }
    options = pickMany(items, TRIO_SIZE).map((x) => ({ ...x, out: false }));
    render(onPicked);
  });

  $("trio").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-veto]");
    if (!btn) return;
    options[Number(btn.dataset.veto)].out = true;
    render(onPicked);
  });
}
