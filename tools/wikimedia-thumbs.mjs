// Đổi link ảnh GỐC trên Wikimedia Commons sang link ảnh thu nhỏ 960px (nhẹ hơn nhiều, tải nhanh hơn).
//
//   Ảnh gốc:  https://upload.wikimedia.org/wikipedia/commons/a/ab/Ten_anh.jpg
//   Ảnh 960px: https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Ten_anh.jpg/960px-Ten_anh.jpg
//
// Chỉ đổi link nào kiểm tra thấy ảnh 960px tải được (HTTP 200, đúng là ảnh). Ảnh SVG / TIFF... thì giữ nguyên.
// Không đụng tới `credit` và `page` (bắt buộc theo giấy phép CC).
//
// Cách dùng (chạy ở thư mục gốc dự án):
//   node tools/wikimedia-thumbs.mjs                 → kiểm tra bằng Node, in ra link nào đổi được (không sửa file)
//   node tools/wikimedia-thumbs.mjs --write         → kiểm tra rồi sửa luôn các file dữ liệu
//   node tools/wikimedia-thumbs.mjs --list > a.json → chỉ in danh sách link 960px cần thử (JSON), không gọi mạng
//   node tools/wikimedia-thumbs.mjs --write --ok=b.json → sửa theo danh sách link 960px ĐÃ kiểm tra tải được
//                                                       (vd kiểm tra trong trình duyệt), không gọi mạng
//
// Lưu ý: Wikimedia chặn (HTTP 429) script không ghi thông tin liên hệ trong User-Agent
// (https://meta.wikimedia.org/wiki/User-Agent_policy). Khi kiểm tra bằng Node, đặt biến môi trường
//   WIKIMEDIA_UA="TenCongCu/1.0 (email-hoac-trang-web-cua-ban)"
// Không đặt thì nên dùng cách --list / --ok ở trên.

import { readFileSync, writeFileSync } from "node:fs";

const FILES = ["js/data/foods.js", "js/data/places.js", "js/data/placesMore.js"];
const WIDTH = 960;
const args = process.argv.slice(2);
const WRITE = args.includes("--write");
const LIST = args.includes("--list");
const OK_FILE = args.find((a) => a.startsWith("--ok="))?.slice(5);
const UA = process.env.WIKIMEDIA_UA || "HomNayQuayGi-thumb-check/1.0";

// Link ảnh gốc: /wikipedia/commons/<a>/<ab>/<tên file>, có thể kèm ?utm_... phía sau
const RAW = /https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/([0-9a-f])\/([0-9a-f]{2})\/([^"?\s]+)(\?[^"\s]*)?/g;

/** Chỉ đổi ảnh chụp (jpg / png / webp); SVG, TIFF, PDF... cần đuôi riêng nên bỏ qua */
const OK_EXT = /\.(jpe?g|png|webp)$/i;

const thumbOf = (a, ab, file) => `https://upload.wikimedia.org/wikipedia/commons/thumb/${a}/${ab}/${file}/${WIDTH}px-${file}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Ảnh 960px có tải được không. Máy chủ báo bận (503) thì chờ rồi thử lại vài lần. */
async function works(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(url, { method: "HEAD", headers: { "User-Agent": UA } });
      if (res.status === 429) throw new Error("Wikimedia từ chối (429): đặt WIKIMEDIA_UA có thông tin liên hệ, hoặc dùng --list / --ok");
      if (res.status === 503) { await sleep(1500 * (i + 1)); continue; }
      return res.status === 200 && (res.headers.get("content-type") || "").startsWith("image/");
    } catch (err) {
      if (err.message.includes("429")) throw err;
      await sleep(1000);
    }
  }
  return false;
}

/** Mọi link gốc trong các file dữ liệu: [{ path, raw, thumb }] (thumb = null nếu đuôi không đổi được) */
function candidates() {
  return FILES.flatMap((path) => {
    const text = readFileSync(path, "utf8");
    return [...new Set([...text.matchAll(RAW)].map((m) => m[0]))].map((raw) => {
      const [, a, ab, file] = raw.match(new RegExp(RAW.source));
      return { path, raw, thumb: OK_EXT.test(file) ? thumbOf(a, ab, file) : null };
    });
  });
}

const all = candidates();
if (LIST) {
  console.log(JSON.stringify(all.filter((c) => c.thumb).map((c) => c.thumb), null, 1));
  process.exit(0);
}

const okList = OK_FILE ? new Set(JSON.parse(readFileSync(OK_FILE, "utf8"))) : null;
let changed = 0, kept = 0;
for (const path of FILES) {
  let text = readFileSync(path, "utf8");
  const mine = all.filter((c) => c.path === path);
  let n = 0;
  for (const { raw, thumb } of mine) {
    const ok = thumb && (okList ? okList.has(thumb) : await works(thumb));
    if (ok) { text = text.split(raw).join(thumb); n++; changed++; }
    else { kept++; console.log(`  giữ: ${decodeURIComponent(raw.split("/").pop().split("?")[0])}`); }
    if (!okList) await sleep(150); // nhẹ nhàng với máy chủ Wikimedia
  }
  console.log(`${path}: ${mine.length} link gốc, đổi được ${n}`);
  if (WRITE && n) writeFileSync(path, text);
}
console.log(`\nTổng: đổi ${changed}, giữ nguyên ${kept}.${WRITE ? " Đã ghi vào file." : " (Chạy thử — thêm --write để sửa file.)"}`);
