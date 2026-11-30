// Các câu chữ trên trang. Sửa câu chữ ở đây, không cần đụng code giao diện.

/** Câu chữ thay đổi theo tab */
export const TEXTS = {
  an: {
    title: "Sài Gòn, hôm nay ăn gì?",
    // Câu bé thỏ nói khi đang rảnh (chọn ngẫu nhiên) và khi đã chốt
    mascotIdle: ["Đói bụng quá à…", "Hôm nay ăn gì ta?", "Bấm quay giùm tui đi!"],
    mascotPicked: (name) => `Chốt ${name} nha! 😋`,
    resultLabel: "Hôm nay ăn",
    placeholder: "Bấm “Quay ngay” để xem hôm nay ăn món gì.",
    rainChip: "Trời đang mưa (ưu tiên món nóng)",
    copyPrefix: "Chốt ăn: ",
    mapsSuffix: " gần đây",
  },
  di: {
    title: "Sài Gòn, hôm nay đi đâu?",
    mascotIdle: ["Đi đâu chơi ta?", "Ở nhà hoài chán quá à…", "Bấm quay giùm tui đi!"],
    mascotPicked: (name) => `Đi ${name} thôi! 🛵`,
    resultLabel: "Hôm nay đi",
    placeholder: "Bấm “Quay ngay” để xem hôm nay đi đâu chơi.",
    rainChip: "Trời đang mưa (chỉ chỗ trong nhà)",
    copyPrefix: "Chốt đi: ",
    mapsSuffix: " TP.HCM",
  },
};

/** Câu bé thỏ nói không phụ thuộc tab */
export const MASCOT_TEXT = {
  spinning: "Quay quay quay…",
  empty: "Hết lựa chọn rồi, nới bộ lọc ra nha!",
};

/** Lời chào theo giờ trong ngày */
export function greeting(hour) {
  if (hour >= 5 && hour < 11) return "Chào buổi sáng ☀️";
  if (hour >= 11 && hour < 13) return "Chào buổi trưa 🌤️";
  if (hour >= 13 && hour < 18) return "Chào buổi chiều 🌇";
  return "Chào buổi tối 🌙";
}
