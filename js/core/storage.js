// Đọc/ghi dữ liệu người dùng vào localStorage của trình duyệt.
// Mọi khoá đều có tiền tố "sgq-" để không đụng dữ liệu trang khác.
// Nếu trình duyệt chặn localStorage (chế độ ẩn danh...), trang vẫn chạy, chỉ không nhớ.

const PREFIX = "sgq-";

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* bỏ qua: không lưu được thì thôi */
  }
}

/** Xoá mọi dữ liệu của trang này (chỉ các khoá có tiền tố "sgq-"). */
export function clearAll() {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k));
  } catch {
    /* bỏ qua */
  }
}
