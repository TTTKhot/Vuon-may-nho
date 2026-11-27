# 🎨 ASSETS MANIFEST — DANH MỤC TÀI NGUYÊN & SLOT CÁ NHÂN

> Tài liệu quy định **mã khóa cố định (Asset Key)** và **đường dẫn file** để Coder, Art Worker và Người Dùng (thả ảnh/video/meme thật) làm việc hoàn toàn độc lập mà ghép vào ăn khớp 100%.

---

## 1. Tài Nguyên Do Bạn Tự Thả Vào (Personal Media — Linh Hoạt Tuyệt Đối)

Mọi file cá nhân của bạn đặt trong `public/assets/personal/` và khai báo trong file **`public/media-manifest.json`**.  
> 💡 **Tin vui:** Bạn **không bắt buộc** phải làm đủ 3 video nặng công chỉnh sửa! Hệ thống hỗ trợ linh hoạt: mỗi mảnh tim có thể là **Video ngắn (5–10s từ điện thoại)** HOẶC **Ảnh chụp đẹp**, còn kho **Meme** thì có bao nhiêu bạn thả bấy nhiêu (3 tấm cũng chạy, 30 tấm càng vui!).

### Cấu trúc file `public/media-manifest.json`:
```json
{
  "memes": [
    { "src": "assets/personal/memes/meme_01.jpg", "caption": "Ủa alo?" },
    { "src": "assets/personal/memes/meme_02.png", "caption": "Đồ con Dê!" }
  ],
  "memories": [
    {
      "id": "shard_1",
      "type": "image",
      "src": "assets/personal/memories/memory_1.jpg",
      "title": "Mảnh ký ức #1",
      "caption": "Ghi chú ngắn hài hước/dễ thương của bạn ở đây..."
    },
    {
      "id": "shard_2",
      "type": "video",
      "src": "assets/personal/memories/memory_2.mp4",
      "poster": "assets/personal/memories/memory_2_poster.jpg",
      "title": "Mảnh ký ức #2",
      "caption": "Một khoảnh khắc siêu cưng của tụi mình..."
    },
    {
      "id": "shard_3",
      "type": "image",
      "src": "assets/personal/memories/memory_3.jpg",
      "title": "Mảnh ký ức #3",
      "caption": "Và mảnh cuối cùng nè cục cưng..."
    }
  ],
  "easterEgg": {
    "title": "Kho Tàng Bí Mật Của Dê & Cua 🤫",
    "description": "Chỗ này dành riêng cho Hồng Anh coi lại mấy pha dìm hàng!",
    "featuredVideo": "assets/personal/memories/secret_clip.mp4"
  },
  "endingPhoto": "assets/personal/memories/couple_best.jpg"
}
```

### Quy ước tối ưu dung lượng cho Mobile (Khuyến nghị):
- **Ảnh Meme (`public/assets/personal/memes/`):** Định dạng `.jpg` hoặc `.webp` (hoặc `.png` nếu đã tách nền thành sticker), chiều ngang nên nén khoảng `400–600px` (< 150KB/ảnh).
- **Video Kỷ Niệm (`public/assets/personal/memories/`):** Định dạng `.mp4` (H.264 + AAC để chạy tốt trên Safari iOS), thời lượng khuyến nghị `5–15 giây`, độ phân giải `720p`, dung lượng `< 5MB/clip` để load mượt trên 4G. Luôn đặt thuộc tính `playsinline` trên thẻ `<video>`!

---

## 2. Bộ Sprite Chibi HD (`public/assets/sprites/`) — Do Art Worker / AI Tạo

> **Nguyên tắc đồng bộ style:** Nét viền mềm đậm vừa phải (dark-plum `#3d1e36` thay vì đen gắt), tô màu cel-shading mềm pastel tươi sáng, nền **trong suốt (PNG transparent)**, kích thước chuẩn `256×256px` hoặc `512×512px` cho Boss.

| Asset Key | Đường dẫn file | Mô tả hình ảnh | Dùng ở màn |
|---|---|---|---|
| `crab_idle` | `assets/sprites/crab_idle.png` | Bé Cua Chibi 🦀 má hồng, biểu cảm tinh nghịch (đại diện Hồng Anh) | Toàn game |
| `crab_happy` | `assets/sprites/crab_happy.png` | Bé Cua cười tít mắt, giơ 2 càng ăn mừng | Thắng màn / Ending |
| `crab_hurt` | `assets/sprites/crab_hurt.png` | Bé Cua choáng váng / mếu máo bựa khi dính đạn/bẫy | 1.1, 1.4, Boss |
| `crab_hide` | `assets/sprites/crab_hide.png` | Bé Cua núp trong bụi cỏ / giả làm cục đá ngó mắt ra | Màn 1.3 |
| `goat_lazy` | `assets/sprites/goat_lazy.png` | Con Dê Ma Kết Chibi 🐐 nằm ườn lười biếng, mặt nhây | Start, 1.4, 1.5 |
| `goat_eat` | `assets/sprites/goat_eat.png` | Con Dê há to miệng nhai rau phồng má | Màn 1.5 |
| `goat_strain` | `assets/sprites/goat_strain.png` | Con Dê mặt đỏ bừng gồng rặn siêu bựa (chuẩn bị "ị" linh kiện) | Màn 1.5 |
| `farmer_idle` | `assets/sprites/farmer_idle.png` | Bác Nông Dân Chibi quay lưng lướt điện thoại / tấu hài | Màn 1.3 |
| `farmer_alert` | `assets/sprites/farmer_alert.png` | Bác Nông Dân quay phắt mặt lại, mắt trợn tròn soi đèn pin | Màn 1.3 |
| `veggie_lettuce` | `assets/sprites/veggie_lettuce.png` | Bắp Xà Lách xanh mướt lấp lánh | 1.1, 1.5 |
| `veggie_carrot` | `assets/sprites/veggie_carrot.png` | Củ Cà Rốt Khổng Lồ có mặt biểu cảm lì lợm | 1.2, 1.5 |
| `veggie_broccoli` | `assets/sprites/veggie_broccoli.png` | Bó Bông Cải Xanh Hoàng Kim phát sáng | 1.3, 1.5 |
| `worm_troll` | `assets/sprites/worm_troll.png` | Con Sâu mặt cười đểu thò đầu lên từ đất | Màn 1.2 |
| `snack_oreo` | `assets/sprites/snack_oreo.png` | Bánh quy Oreo Chibi dễ thương | 1.1, 1.2, Heal |
| `snack_yogurt` | `assets/sprites/snack_yogurt.png` | Hộp Sữa Chua màu pastel kèm ống hút | 1.1, 1.2, Heal |
| `trap_bomb` | `assets/sprites/trap_bomb.png` | Quả bom đen/ớt cay bốc khói | 1.1 |
| `gun_body` | `assets/sprites/gun_body.png` | Thân súng hồng-trắng (bọc hào quang vàng bựa sau khi Dê "ị" ra) | 1.5 |
| `gun_barrel` | `assets/sprites/gun_barrel.png` | Nòng súng hình mũi tên trái tim | 1.5 |
| `gun_core` | `assets/sprites/gun_core.png` | Lõi năng lượng trái tim pha lê phát sáng | 1.5 |
| `gun_full` | `assets/sprites/gun_full.png` | Khẩu Siêu Súng Tình Yêu MK-1 hoàn chỉnh | 1.5, Boss |
| `tool_tweezers` | `assets/sprites/tool_tweezers.png` | Cây nhíp y tế màu hồng pastel | Màn 3.2 |
| `tool_swab` | `assets/sprites/tool_swab.png` | Bông gòn / tuýp kem sữa chua phép thuật | Màn 3.2 |
| `tool_bandaid` | `assets/sprites/tool_bandaid.png` | Miếng băng keo cá nhân màu hồng in hình tim nhỏ | Màn 3.2 |

> 💡 **Lưu ý kỹ thuật cho Trái Tim Boss (Phase 1–4) & 3 Mảnh Vỡ:**  
> Thay vì chỉ dùng 1 ảnh tĩnh, Boss Trái Tim sẽ được **vẽ bằng Canvas 2D Procedural Vector/Layer** (hoặc sprite gốc + lớp giáp đen/vết nứt/băng keo vẽ động bằng code) để làm hiệu ứng **giáp đen vỡ tung từng mảnh, vết nứt lan rộng theo từng cú tap, và lau sạch muội bẩn mượt mà 60fps**!

---

## 3. Danh Mục Âm Thanh (`public/assets/sounds/`)

Khai báo sẵn thẻ `<audio id="...">` trong `index.html`. Nếu bạn chưa kịp thả file `.mp3` meme vào, `AudioManager` sẽ tự phát âm thanh tổng hợp nhẹ để game vẫn chạy bình thường.

### 3.1. Nhóm SFX Cốt Lõi (Giữ đúng ID từ thiết kế gốc + mở rộng)

| Audio ID | File đường dẫn | Vai trò & Gợi ý phong cách âm thanh |
|---|---|---|
| `soundStart` | `assets/sounds/start.mp3` | Bấm nút Start (ting lấp lánh Cute-Tech) |
| `soundCountdown` | `assets/sounds/countdown.mp3` | Đếm 3 - 2 - 1 (bíp vui nhộn) |
| `soundHeartHit` | `assets/sounds/heart_hit.mp3` | Hứng trúng rau/tim, bấm trúng (pop ngọt) |
| `soundEnergyFull` | `assets/sounds/energy_full.mp3` | Đầy 30/30 năng lượng / Hoàn thành mini-game |
| `soundBossWarning` | `assets/sounds/boss_warning.mp3` | Còi báo động 2 giây trước khi Boss xuất hiện |
| `soundBossHit` | `assets/sounds/boss_hit.mp3` | Đạn trúng Boss / Phá giáp đen |
| `soundBossTeleport` | `assets/sounds/boss_teleport.mp3` | Tiếng dịch chuyển tức thời ("vút!") |
| `soundVictory` | `assets/sounds/victory.mp3` | Chiến thắng / Hồi sinh trái tim / Đồng ý tỏ tình |
| `soundAchievement` | `assets/sounds/achievement.mp3` | Tiếng mở khóa thành tựu (kiểu PS/Xbox/RPG) |
| `musicLofi` | `assets/sounds/lofi_bgm.mp3` | Nhạc nền Lofi dịu êm (Start Screen, Hồi 3 & Thư tỏ tình) — *loop* |

### 3.2. Nhóm SFX Mở Rộng & Meme Bựa (Bạn có thể thả clip meme TikTok VN/EN vào đây!)

| Audio ID | File đường dẫn | Gợi ý tiếng Meme bựa để bạn chọn từ Myinstants / CapCut |
|---|---|---|
| `musicAct1` | `assets/sounds/act1_bgm.mp3` | Nhạc nền vui nhộn nhắng nhít kiểu Nintendo / WarioWare — *loop* |
| `musicBoss` | `assets/sounds/boss_bgm.mp3` | Nhạc Boss kịch tính tốc độ cao (Chiptune/Synthwave) — *loop* |
| `soundTrollHit` | `assets/sounds/troll_hit.mp3` | Dính bom / Dính bẫy Cat Mario / Dính đạn Boss *(gợi ý: "Á đù!", "Ủa alo?", tiếng bonk, tiếng vịt kêu)* |
| `soundGoatEat` | `assets/sounds/goat_eat.mp3` | Tiếng Dê nhai rau rộp rộp (*minecraft eat / nom nom*) |
| `soundGoatPoop` | `assets/sounds/goat_poop.mp3` | Tiếng Dê rặn "póc!" / "bủm!" ra linh kiện súng *(meme fart / pop)* |
| `soundJump` | `assets/sounds/jump.mp3` | Tiếng nhảy ở màn Cat Mario (`boing`) |
| `soundFarmerAlert` | `assets/sounds/farmer_alert.mp3` | Tiếng giật mình khi Bác Nông Dân quay lại (`Metal Gear Solid !` hoặc tiếng còi hú) |
| `soundBossSkill` | `assets/sounds/boss_skill.mp3` | Kích hoạt Skill đặc biệt Bão Rau Xanh |
| `soundGlitch` | `assets/sounds/glitch_whisper.mp3` | Tiếng rè nhiễu nhẹ ở Boss Phase 4 |
| `soundHeal` | `assets/sounds/heal_sparkle.mp3` | Tiếng uống sữa chua / ăn Oreo hồi máu & dán băng keo |
| `soundHeartbeat` | `assets/sounds/heartbeat.mp3` | Tiếng nhịp tim đập ("thình thịch") ở màn giữ tay 3 giây Hồi 3 |
| `soundRunawayBtn` | `assets/sounds/runaway_btn.mp3` | Tiếng trượt/vuốt hài hước khi nút "Chê" chạy trốn |
