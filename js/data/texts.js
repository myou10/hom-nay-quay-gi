// Các câu chữ trên trang. Sửa câu chữ ở đây, không cần đụng code giao diện.

/** Viết thường chữ cái đầu, để ghép câu: "Nhớ " + "ăn bánh tráng nướng" */
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);

/** Câu chữ thay đổi theo tab */
export const TEXTS = {
  an: {
    title: "Sài Gòn, hôm nay ăn gì?",
    // Câu bé thỏ nói khi đang rảnh (chọn ngẫu nhiên) và khi đã chốt
    mascotIdle: ["Đói bụng quá à…", "Hôm nay ăn gì ta?", "Bấm quay giùm tui đi!"],
    mascotPicked: (name) => `Chốt ${name} nha! 😋`,
    unit: "món",
    resultLabel: "Hôm nay ăn",
    placeholder: "Bấm mũi tên giữa vòng quay để xem hôm nay ăn món gì.",
    rainChip: "Trời đang mưa (ưu tiên món nóng)",
    copyPrefix: "Chốt ăn: ",
    mapsSuffix: " gần đây",
  },
  di: {
    title: "Sài Gòn, hôm nay đi đâu?",
    mascotIdle: ["Đi đâu chơi ta?", "Ở nhà hoài chán quá à…", "Bấm quay giùm tui đi!"],
    mascotPicked: (name, item) => (item.todo?.length
      ? `Đi ${name} thôi! Nhớ ${lowerFirst(item.todo[0])} nha 🛵`
      : `Đi ${name} thôi! 🛵`),
    todoLabel: "✨ Làm gì ở đây",
    unit: "địa điểm",
    resultLabel: "Hôm nay đi",
    placeholder: "Bấm mũi tên giữa vòng quay để xem hôm nay đi đâu chơi.",
    rainChip: "Trời đang mưa (chỉ chỗ trong nhà)",
    copyPrefix: "Chốt đi: ",
    mapsSuffix: " TP.HCM",
  },
  lam: {
    title: "Sài Gòn, hôm nay làm gì?",
    mascotIdle: ["Chán quá, làm gì vui vui đi!", "Hôm nay thử cái gì mới ta?", "Bấm quay giùm tui đi!"],
    mascotPicked: (name) => `Làm “${name}” nha! ✨`,
    todoLabel: "✨ Gợi ý cách làm",
    unit: "hoạt động",
    resultLabel: "Hôm nay làm",
    placeholder: "Bấm mũi tên giữa vòng quay để xem hôm nay làm gì vui.",
    rainChip: "Trời đang mưa (chỉ việc làm trong nhà)",
    copyPrefix: "Chốt làm: ",
    mapsSuffix: " gần đây",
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
