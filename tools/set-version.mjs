// Gắn số phiên bản (?v=...) cho MỌI file CSS/JS để trình duyệt tải bản mới ngay sau mỗi lần đưa lên web.
//
// Vì sao cần: GitHub Pages cho trình duyệt giữ file khoảng 10 phút. Nếu chỉ file chính có ?v,
// các file con (vd js/ui/guide.js) vẫn bị dùng bản cũ đã lưu → web chạy lẫn bản mới và bản cũ.
//
// Cách dùng (chạy ở thư mục gốc dự án, trước khi commit để đưa lên web):
//   node tools/set-version.mjs              → số phiên bản theo giờ hiện tại, vd 202612031930
//   node tools/set-version.mjs 2026120331   → tự chọn số
//
// Lưu ý: mọi file phải dùng CÙNG một số, nếu không trình duyệt sẽ nạp một file hai lần
// (hai bản khác nhau, mỗi bản giữ dữ liệu riêng). Script này luôn đổi tất cả cùng lúc.

import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const pad = (n) => String(n).padStart(2, "0");
const d = new Date();
const v = process.argv[2] || `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}`;
if (!/^[0-9A-Za-z._-]+$/.test(v)) throw new Error("Số phiên bản chỉ gồm chữ, số, . _ -");

/** Thêm hoặc thay ?v=... sau đường dẫn file .js/.css */
const tag = (path) => `${path.replace(/\?v=[^"']*$/, "")}?v=${v}`;

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".js") ? [p] : [];
  });
}

let files = 0, links = 0;
function rewrite(path, re) {
  const old = readFileSync(path, "utf8");
  const s = old.replace(re, (_, a, p, b) => { links++; return a + tag(p) + b; });
  if (s !== old) { writeFileSync(path, s); files++; }
}

// index.html: <link href="styles/x.css?v=..."> và <script src="js/main.js?v=...">
rewrite("index.html", /((?:href|src)=")((?:styles|js)\/[^"]+\.(?:css|js)(?:\?v=[^"]*)?)(")/g);
// Mọi file JS: import ... from "./x.js" / "../x.js", và import("../x.js") nạp theo nhu cầu (js/core/data.js)
for (const f of walk("js")) rewrite(f, /((?:from\s*|import\(\s*)["'])(\.{1,2}\/[^"']+\.js(?:\?v=[^"']*)?)(["'])/g);

console.log(`Phiên bản ${v}: đã gắn cho ${links} chỗ trong ${files} file.`);
