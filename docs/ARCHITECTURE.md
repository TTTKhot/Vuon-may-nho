# 🏗️ TECHNICAL ARCHITECTURE & INTERFACE CONTRACTS

> **Bắt buộc mọi Worker Agent phải đọc và tuân thủ tuyệt đối tài liệu này.**  
> Mọi giao tiếp giữa Core Engine và các Scene phải đi qua đúng các Contract bên dưới để nhiều Worker code song song mà ghép vào chạy ngay không xung đột.

---

## 1. Tech Stack & Nguyên Tắc Kỹ Thuật

- **Build Tool:** **Vite** (Vanilla JavaScript + ES Modules — không cần framework UI nặng như React/Vue, build nhanh, tối ưu bundle nhẹ tải trong 1–2s trên 4G).
- **Rendering Hybrid (Lai tối ưu 60fps):**
  - **HTML5 Canvas 2D (`#game-canvas`):** Chạy toàn bộ gameplay hành động (Start Screen Digital Rain, Màn 1.1–1.4, Boss Fight 4 Phase, hiệu ứng particles, ánh sáng glow, vết xước bác sĩ). Hỗ trợ Retina `devicePixelRatio` (giới hạn max `2` để không lag trên máy đời cũ).
  - **HTML/CSS Overlay Layer (`#ui-layer`):** Chạy các giao diện sắc nét cần text/tương tác DOM như Start Button Glassmorphism, Interactive Storybook (Đút Dê ăn, Lắp súng, Hồi phục Oreo/Sữa chua, Thẻ Memory Video/Ảnh), Hộp thoại RPG, Phong thư tỏ tình, Bảng Thành Tựu, Easter Egg Modal và Dev Scene Switcher.
- **Viewport Mobile-First:**
  - Khóa khung tỷ lệ dọc chuẩn mobile (logic coordinate system cố định **`390 × 844`** — tỷ lệ iPhone tiêu chuẩn, tự scale vừa khít mọi màn hình điện thoại và căn giữa như khung điện thoại khi mở trên Desktop!).
  - CSS bắt buộc: `overflow: hidden`, `touch-action: manipulation`, `user-select: none`, `-webkit-user-select: none`, `-webkit-touch-callout: none`.
- **Deploy Target:** Static hosting miễn phí (**Vercel / Netlify / GitHub Pages**) từ thư mục `dist/`.

---

## 2. Cấu Trúc Thư Mục Dự Án (Folder Structure)

```text
e:\Game tình yêu\
├── docs/                           # Bộ tài liệu chuyển giao (Read-only cho Worker)
│   ├── GDD.md
│   ├── ARCHITECTURE.md
│   ├── ASSETS_MANIFEST.md
│   └── ORCHESTRATOR_PLAN.md
├── public/                         # Tài nguyên tĩnh (không bị hash tên, User dễ thả ảnh/mp3 vào)
│   ├── assets/
│   │   ├── sprites/                # Nhân vật Chibi, rau củ, súng, dụng cụ bác sĩ (AI vẽ)
│   │   ├── personal/
│   │   │   ├── memes/              # Ảnh meme mặt bựa tự chụp của 2 đứa (bao nhiêu cũng được)
│   │   │   └── memories/           # 3 Video hoặc Ảnh kỷ niệm cho 3 mảnh tim Hồi 3
│   │   └── sounds/                 # Các file .mp3 SFX, meme sound, nhạc nền lofi
│   └── media-manifest.json         # File JSON cấu hình danh sách meme & 3 mảnh kỷ niệm
├── src/
│   ├── main.js                     # Entry point: boot Engine, đăng ký Scene, khởi chạy
│   ├── config/
│   │   ├── gameConfig.js           # Các hằng số điều chỉnh độ khó, màu sắc, thông số vật lý
│   │   └── storyContent.js         # [QUAN TRỌNG] Toàn bộ lời thoại, chữ troll, tâm sự, thư (tách khỏi code!)
│   ├── core/                       # [CORE - CHỈ WAVE 0 & ORCHESTRATOR ĐƯỢC SỬA]
│   │   ├── Engine.js               # Vòng lặp requestAnimationFrame (dt clamp <= 0.05s), resize 390x844
│   │   ├── SceneManager.js         # Quản lý chuyển cảnh, push/pop overlay scene (dùng cho Heal Storybook)
│   │   ├── InputManager.js         # Chuẩn hóa Pointer Events (touch/mouse) sang tọa độ logic 390x844
│   │   ├── AssetManager.js         # Preload ảnh/video + Procedural Placeholder Fallback tự động
│   │   ├── AudioManager.js         # Quản lý thẻ <audio> + Web Audio synth fallback khi thiếu .mp3
│   │   ├── GameState.js            # Trạng thái toàn cục (HP, điểm, stats, achievements, localStorage)
│   │   ├── AchievementManager.js   # Tự động lắng nghe sự kiện & hiện Toast mở khóa thành tựu
│   │   ├── ParticleSystem.js       # Hệ thống hạt tái sử dụng (tim, sao, mảnh giáp vỡ, bong bóng)
│   │   └── DevTools.js             # Thanh Dev Scene Switcher ẩn (bật bằng ?dev=1 hoặc phím tắt)
│   ├── ui/                         # [SHARED UI HELPERS - WAVE 0]
│   │   ├── DialogBox.js            # Hộp thoại RPG chữ chạy + avatar biểu cảm Cua/Dê/Boss
│   │   ├── MemePopup.js            # Hiện sticker meme bay ra + rung màn hình khi dính bẫy/đạn
│   │   ├── AchievementModal.js     # UI Nút Cúp Vàng + Panel danh sách thành tựu
│   │   └── EasterEggModal.js       # Vùng chạm 3 lần góc trên trái 50x50px + Modal kho ảnh/video
│   ├── scenes/                     # [WAVE 1 - MỖI WORKER SỞ HỮU RIÊNG FILE CỦA MÌNH]
│   │   ├── StartScene.js           # Màn hình chờ + Digital Rain + Rainbow Start + 3-2-1
│   │   ├── act1/
│   │   │   ├── CatchVeggiesScene.js    # Màn 1.1: Hứng rau né bẫy (30 ô năng lượng)
│   │   │   ├── Carrot200IQScene.js     # Màn 1.2: Nhổ cà rốt 200IQ troll
│   │   │   ├── SneakyFarmerScene.js    # Màn 1.3: Rình trộm rau bác nông dân bựa
│   │   │   ├── TrapMarioScene.js       # Màn 1.4: Cat Mario tìm con Dê
│   │   │   └── FeedGoatStoryScene.js   # Màn 1.5: Storybook đút Dê ăn -> ị linh kiện -> lắp súng
│   │   ├── act2/
│   │   │   ├── BossFightScene.js       # Màn 2.1: Boss 4 Phase + Skill + Phase 3 chơi bẩn + Phase 4 QTE
│   │   │   └── HealStoryScene.js       # Màn 2.2: Overlay Storybook ăn Oreo / uống Sữa Chua hồi 3 HP
│   │   └── act3/
│   │       ├── DoctorHeartScene.js     # Màn 3.1 + 3.2: Nhặt 3 mảnh kỷ niệm + Game Bác Sĩ chữa tim
│   │       └── EndingLetterScene.js    # Màn 3.3: Phong thư 2 chạm + Nút "Chê" chạy trốn + Trophy
│   └── styles/
│       ├── base.css                # Reset, mobile lock, color variables, glassmorphism utilities
│       ├── storybook.css           # Style chung cho các màn Storybook & thẻ Memory
│       └── ending.css              # Style riêng cho phong bì 3D, thư, achievement panel
├── index.html                      # Khung HTML tối giản chứa <audio> tags, #game-canvas, #ui-layer
└── package.json
```

---

## 3. Các Hợp Đồng Giao Diện Bắt Buộc (Interface Contracts)

### 3.1. Logical Coordinate System (Hệ tọa độ cố định)
- Mọi tính toán vật lý, vị trí vẽ Canvas, hitbox đều dùng hệ tọa độ ảo:
  - `GAME_WIDTH = 390`
  - `GAME_HEIGHT = 844`
- `Engine.js` tự động scale Canvas sao cho vừa khít viewport và `InputManager.js` tự động chuyển tọa độ chạm `(clientX, clientY)` sang tọa độ logic `(x, y)` nằm trong `[0..390, 0..844]`.
- **Quy tắc Offset Mobile:** Ở các màn kéo nhân vật (`CatchVeggiesScene`, `BossFightScene`), nhân vật phải đặt ở `y = pointer.y - 70` (hoặc bám theo `pointer.x` ở hàng cố định `y = 700` trong khi vùng kéo nằm ở `y = 650..844`) để **ngón tay không bao giờ che nhân vật**.

### 3.2. Scene Contract (Hợp đồng cho mọi Scene)
Mọi file trong `src/scenes/` phải export một class tuân theo đúng interface sau:

```javascript
export class ExampleScene {
  /**
   * @param {Object} app - Context chứa các service cốt lõi từ Engine
   * @param {import('../core/SceneManager').SceneManager} app.scenes
   * @param {import('../core/InputManager').InputManager} app.input
   * @param {import('../core/AssetManager').AssetManager} app.assets
   * @param {import('../core/AudioManager').AudioManager} app.audio
   * @param {import('../core/GameState').GameState} app.state
   * @param {import('../core/AchievementManager').AchievementManager} app.achievements
   * @param {import('../core/ParticleSystem').ParticleSystem} app.particles
   * @param {HTMLElement} app.uiLayer - Container DOM để gắn UI/Storybook riêng của Scene
   * @param {Object} app.ui - Shared UI helpers: { dialog, memePopup }
   */
  constructor(app) {
    this.app = app;
  }

  /** Chạy 1 lần khi Scene bắt đầu. Có thể nhận dữ liệu từ Scene trước qua params. */
  enter(params = {}) {}

  /** Chạy khi Scene bị tạm dừng bởi Overlay Scene (vd: HealStoryScene đè lên BossFightScene). */
  pause() {}

  /** Chạy khi Overlay Scene đóng lại (vd: sau khi hồi 3 HP, tiếp tục bắn Boss). */
  resume(result = {}) {}

  /** Cập nhật logic mỗi frame. dt tính bằng giây (đã được clamp <= 0.05). */
  update(dt) {}

  /** Vẽ lên Canvas 2D ở hệ tọa độ 390x844. */
  render(ctx) {}

  /** Dọn sạch mọi DOM node đã gắn vào app.uiLayer, timers, listeners để tránh rò rỉ bộ nhớ. */
  exit() {}
}
```

### 3.3. SceneManager & Overlay Flow Contract
- `app.scenes.goTo(sceneKey, params)` — Thoát Scene hiện tại (`exit()`), chuyển sang Scene mới (`enter(params)`) với hiệu ứng fade mượt.
- `app.scenes.pushOverlay(sceneKey, params)` — Gọi `pause()` trên Scene hiện tại (giữ nguyên toàn bộ trạng thái trong RAM!), mở Scene phụ đè lên trên (ví dụ: `BossFightScene` gọi `app.scenes.pushOverlay('healStory')` khi HP = 0).
- `app.scenes.popOverlay(result)` — Thoát Scene phụ (`exit()`) và gọi `resume(result)` trên Scene bên dưới (ví dụ: `HealStoryScene` trả về `{ healed: true, hp: 3 }`).

**Danh sách `sceneKey` chuẩn hóa (KHÔNG tự ý đổi tên):**
1. `'start'` → `StartScene`
2. `'catchVeggies'` → `CatchVeggiesScene`
3. `'carrot200iq'` → `Carrot200IQScene`
4. `'sneakyFarmer'` → `SneakyFarmerScene`
5. `'trapMario'` → `TrapMarioScene`
6. `'feedGoatStory'` → `FeedGoatStoryScene`
7. `'bossFight'` → `BossFightScene`
8. `'healStory'` → `HealStoryScene` *(Overlay Scene)*
9. `'doctorHeart'` → `DoctorHeartScene`
10. `'endingLetter'` → `EndingLetterScene`

### 3.4. AssetManager & Procedural Fallback Contract
Worker **KHÔNG BAO GIỜ** viết `new Image()` trực tiếp với đường dẫn cứng mà luôn gọi qua `app.assets`:
- `app.assets.getImage(key)` → Trả về `HTMLImageElement` nếu file tồn tại, hoặc trả về **Offscreen Canvas / Placeholder đã vẽ đẹp** (có màu, hình khối, nhãn dễ nhận biết) nếu file thật chưa được tạo/chèn!
- `app.assets.getRandomMeme()` → Trả về 1 item ngẫu nhiên từ mảng `personal/memes` trong `public/media-manifest.json` (tự tránh lặp 2 lần liên tiếp). Nếu mảng rỗng → trả về placeholder sticker mặt cười bựa tự vẽ.
- `app.assets.getMemories()` → Trả về mảng 3 object cho 3 mảnh tim Hồi 3:
  ```json
  [
    { "id": "shard_1", "type": "video", "src": "assets/personal/memories/memory_1.mp4", "caption": "..." },
    { "id": "shard_2", "type": "image", "src": "assets/personal/memories/memory_2.jpg", "caption": "..." },
    { "id": "shard_3", "type": "image", "src": "assets/personal/memories/memory_3.jpg", "caption": "..." }
  ]
  ```
  *(Hỗ trợ linh hoạt cả `video` và `image` — nếu file lỗi/chưa có, hiển thị thẻ kỷ niệm mẫu dễ thương kèm thông báo placeholder).*

### 3.5. AudioManager Contract (Ưu tiên `<audio>` tag + Fallback an toàn)
- Khai báo sẵn các thẻ `<audio id="...">` ở đầu `<body>` trong `index.html` đúng theo quy chuẩn ban đầu (`soundStart`, `soundCountdown`, `soundHeartHit`, `soundEnergyFull`, `soundBossWarning`, `soundBossHit`, `soundBossTeleport`, `soundVictory`, `soundAchievement`, cộng thêm các slot mới trong `ASSETS_MANIFEST.md`).
- BGM tách riêng ở `src/config/bgmTracks.js`: một HTMLAudioElement stream bài hiện tại, fade-out rồi giải phóng nguồn cũ trước khi đổi bài. Không preload/decode cả bộ; GainNode chỉnh volume/ducking trên iOS. Xem [BGM.md](BGM.md).
- API gọi âm thanh thống nhất:
  - `app.audio.play(soundId, { volume = 1, rate = 1 } = {})`
  - `app.audio.playBgm(bgmId)` / `app.audio.stopBgm()`
  - `app.audio.toggleMute()` (đồng bộ SFX/video thư); tự pause/resume khi `visibilitychange`.
  - `app.audio.setBgmLevel(reason, level, seconds)` / `setBgmRate(rate)` / `getBgmReport()`
- **Cơ chế chống lỗi Mobile & Thiếu file:** Nếu thẻ `<audio>` chưa có file `.mp3` thật (404) hoặc chưa decode được, `AudioManager` **không throw error** mà tự fallback nhẹ sang tín hiệu âm thanh ngắn an toàn (hoặc im lặng có log debug), đảm bảo game không bao giờ đứng hình.

### 3.6. GameState & Achievement Events Contract
Worker cập nhật chỉ số toàn cục thông qua các phương thức chuẩn để `AchievementManager` tự động bắt sự kiện:
- `app.state.recordTap(x, y)` → Tự động tăng `totalTaps` (check `click_god` ≥ 100) và kiểm tra bán kính 50px quanh tâm `(195, 422)` (check `sniper` ≥ 5).
- `app.state.recordCombo(count)` → Check `perfect` (≥ 10 ở Màn 1.1).
- `app.state.recordMarioDeath()` → Tăng bộ đếm chết ở Màn 1.4, check `cat_mario` (≥ 5).
- `app.state.recordBossPhase1Time(seconds)` → Check `speedrun` (< 15s).
- `app.state.recordHealTriggered()` → Check `snack_lover` (≥ 1).
- `app.state.markGameCompleted()` → Check `patient`.
- `app.achievements.unlock(achievementId)` → Cho phép gọi trực tiếp nếu có điều kiện đặc thù.

### 3.7. StoryContent Contract (Tách Toàn Bộ Lời Thoại & Chi Tiết Hài Khỏi Code)
- **KHÔNG BAO GIỜ hardcode** câu thoại của Cua/Dê/Nông dân/Boss, đạn chữ troll Phase 3, câu tâm sự Game Bác Sĩ, hay nội dung thư tỏ tình trực tiếp trong file Scene.
- Toàn bộ văn bản nội dung phải nằm trong `src/config/storyContent.js` (truy cập qua `app.content`), được điền sẵn **nội dung mặc định vui nhộn từ `GDD.md`** để game chạy hoàn chỉnh ngay từ đầu.
- Nhờ tách hoàn toàn như vậy, khi Orchestrator hỏi ý kiến User ở từng chủ đề nhỏ (hoặc User muốn tự đổi câu cửa miệng sau khi chơi thử), chỉ cần sửa duy nhất `storyContent.js` mà **không phải đụng vào logic bất kỳ Scene nào**.

---

## 4. Dev Scene Switcher (Bắt Buộc Ở Wave 0 Để Chạy Song Song)

Để 5 Worker chạy song song và tự kiểm thử màn chơi của mình mà **không phải chơi lại từ Màn 1.1**:
- Khi mở URL kèm `?dev=1` (hoặc bấm giữ góc trên bên phải 2 giây), một thanh nhỏ nửa trong suốt hiện ra cho phép nhảy tức thì vào bất kỳ `sceneKey` nào trong danh sách 10 scene (kể cả nhảy thẳng vào `bossFight` với tham số `{ startPhase: 1 | 2 | 3 | 4 }`!).
- Khi deploy bản chính thức gửi cho Cự Giải (URL bình thường không có `?dev=1`), thanh này ẩn hoàn toàn.

---

## 5. Luật Cấm Cho Worker (Guardrails)

1. **KHÔNG** chỉnh sửa bất kỳ file nào trong `src/core/`, `src/ui/`, hoặc `index.html` trong Wave 1. Nếu phát hiện thiếu tính năng ở Core, ghi rõ vào mục `BLOCKERS / REQUESTS` trong báo cáo trả về Orchestrator.
2. **KHÔNG** để rò rỉ DOM hoặc `setInterval` / `window.addEventListener`: mọi DOM gắn vào `app.uiLayer` phải được dọn sạch trong `exit()`.
3. **KHÔNG** dùng `alert()`, `confirm()`, `prompt()` của trình duyệt (phá vỡ trải nghiệm mobile).
4. **KHÔNG** tạo màn hình Game Over chặn người chơi. Mọi cơ chế khó đều phải có cách hồi sinh nhanh hoặc Storybook hồi phục.
