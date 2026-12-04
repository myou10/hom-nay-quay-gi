// Các câu chữ trên trang. Sửa câu chữ ở đây, không cần đụng code giao diện.

/** Viết thường chữ cái đầu, để ghép câu: "Nhớ " + "ăn bánh tráng nướng" */
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);

/** Câu chữ thay đổi theo tab */
export const TEXTS = {
  an: {
    title: "Hôm nay ăn gì?",
    // Câu bé thỏ nói khi đang rảnh (chọn ngẫu nhiên) và khi đã chốt
    mascotIdle: [
      "Đói bụng quá à…", "Hôm nay ăn gì ta?", "Bấm quay giùm tui đi!",
      "Bụng tui đang biểu tình nè 🥺", "Ăn gì cũng được… mà đừng hỏi tui 😶",
      "Calo hôm nay để mai tính!", "Ăn no rồi mới có sức giảm cân chứ!",
      "Tui nghe mùi đồ nướng đâu đây…", "Đừng để tui đói, tui hay dỗi lắm đó 😤",
    ],
    mascotPicked: [
      (name) => `Chốt ${name} nha! 😋`,
      (name) => `${name}! Nghe thôi đã chảy nước miếng 🤤`,
      (name) => `Vòng quay đã phán: ${name}. Không cãi nha!`,
      (name) => `${name} hả? Hợp gu tui ghê 💕`,
      (name) => `Đi ăn ${name} liền, kẻo hết món 🏃‍♀️`,
    ],
    unit: "món",
    resultLabel: "Hôm nay ăn",
    placeholder: "Bấm mũi tên giữa vòng quay để xem hôm nay ăn món gì.",
    rainChip: "Trời đang mưa (ưu tiên món nóng)",
    copyPrefix: "Chốt ăn: ",
    mapsSuffix: " gần đây",
  },
  di: {
    title: "Hôm nay đi đâu?",
    mascotIdle: [
      "Đi đâu chơi ta?", "Ở nhà hoài mọc rêu luôn rồi nè…", "Bấm quay giùm tui đi!",
      "Xách balo lên và đi thôi! 🎒", "Cuối tuần mà nằm nhà là phí lắm á!",
      "Tui muốn đi đâu đó chụp hình sống ảo 📸", "Nhớ sạc pin điện thoại trước khi đi nha!",
    ],
    mascotPicked: [
      (name, item) => (item.todo?.length
        ? `Đi ${name} thôi! Nhớ ${lowerFirst(item.todo[0])} nha 🛵`
        : `Đi ${name} thôi! 🛵`),
      (name) => `${name}! Mặc đồ đẹp vào, mình đi chụp hình 📸`,
      (name) => `Lên đồ, đổ xăng, thẳng tiến ${name}! 🛵💨`,
      (name) => `${name} hả? Nhớ rủ tui theo nha 🥰`,
    ],
    todoLabel: "✨ Làm gì ở đây",
    unit: "địa điểm",
    resultLabel: "Hôm nay đi",
    placeholder: "Bấm mũi tên giữa vòng quay để xem hôm nay đi đâu chơi.",
    rainChip: "Trời đang mưa (chỉ chỗ trong nhà)",
    copyPrefix: "Chốt đi: ",
    mapsSuffix: "", // tab Đi đâu: maps.js tự thêm tên thành phố của địa điểm
  },
  lam: {
    title: "Hôm nay làm gì?",
    mascotIdle: [
      "Chán quá, làm gì vui vui đi!", "Hôm nay thử cái gì mới ta?", "Bấm quay giùm tui đi!",
      "Lướt điện thoại cả ngày mỏi mắt quá à 😵‍💫", "Làm gì đó để tối nay có chuyện kể nè!",
      "Thử một điều chưa làm bao giờ đi 🌟", "Tui cấm bạn nằm dài nguyên ngày nha 🙅‍♀️",
    ],
    mascotPicked: [
      (name) => `Làm “${name}” nha! ✨`,
      (name) => `“${name}” — nghe là thấy vui rồi 🥳`,
      (name) => `Quyết vậy đi: ${name}! Xong nhớ kể tui nghe 💬`,
      (name) => `${name}? Ý hay đó, đi liền! 🚀`,
    ],
    todoLabel: "✨ Gợi ý cách làm",
    unit: "hoạt động",
    resultLabel: "Hôm nay làm",
    placeholder: "Bấm mũi tên giữa vòng quay để xem hôm nay làm gì vui.",
    rainChip: "Trời đang mưa (chỉ việc làm trong nhà)",
    copyPrefix: "Chốt làm: ",
    mapsSuffix: " gần đây",
  },
};

/** Câu linh vật nói không phụ thuộc tab (mảng = chọn ngẫu nhiên một câu) */
export const MASCOT_TEXT = {
  // Câu chung lúc đang quay; mỗi tab có thêm câu riêng (spinningByMode) để không lệch chủ đề
  spinning: ["Quay quay quay…", "Chóng mặt quá à 😵", "Hồi hộp ghê…", "Xoay xoay xoay… sắp ra rồi!"],
  spinningByMode: {
    an: ["Cầu trời ra món ngon 🙏", "Bụng ơi ráng chờ chút nha…"],
    di: ["Cầu trời ra chỗ đẹp 🙏", "Đi đâu đây ta… hồi hộp quá!"],
    lam: ["Cầu trời ra trò vui 🙏", "Hôm nay mình sẽ làm gì đây ta…"],
  },
  empty: "Hết lựa chọn rồi, nới bộ lọc ra nha!",
  // Bị chọc: [biểu cảm, câu nói]. Biểu cảm: happy, surprised, wink, sleepy, love (xem index.html, .face)
  poke: [
    ["happy", "Hihi nhột quá à!"], ["surprised", "Ui da! Ai chọc tui đó 😳"], ["wink", "Bấm nút quay đi rồi tính 😉"],
    ["sleepy", "Đang ngủ trưa mà… zzz"], ["love", "Thương bạn ghê á 💕"], ["happy", "Chọc nữa là tui lăn ra cười!"],
    ["surprised", "Bóng bay suýt bay mất!"], ["wink", "Psst… món ngon đang chờ đó"], ["love", "Ăn gì cũng được, miễn đi với bạn 🥰"],
    ["sleepy", "Capybara chill lắm, chọc nhẹ thôi…"], ["happy", "Yayyy có người chơi với tui!"],
  ],
  // Chọc liên tục nhiều lần
  pokeAngry: ["Chọc hoài, giận á 😤", "Thôi mà, đi quay vòng quay đi!", "Hứ! Không chơi nữa đâu 😾"],
};

/** Lời chào theo giờ trong ngày */
export function greeting(hour) {
  if (hour >= 5 && hour < 11) return "Chào buổi sáng ☀️";
  if (hour >= 11 && hour < 13) return "Chào buổi trưa 🌤️";
  if (hour >= 13 && hour < 18) return "Chào buổi chiều 🌇";
  return "Chào buổi tối 🌙";
}
