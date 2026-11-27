# HANDOFF — Dự án Web Game Tỏ Tình: **Vườn Mây Nhỏ** (*Chiến Dịch Cua Nuôi Dê*)

> **CẬP NHẬT 2026-11-28 — hướng v2 thay cho "Option B" bên dưới.**
> - Luật hình ảnh/chữ/âm thanh/nhịp: `docs/STYLE_GUIDE.md` (ưu tiên hơn mục 2 của file này).
> - Bản mẫu đã làm: màn Hứng rau (`src/scenes/act1/CatchVeggiesScene.js`) — sprite SVG `v2_*`, thẻ mở/kết chặng `src/ui/ChapterCard.js`, khe âm thanh meme `src/config/soundSlots.js` (file thả vào `public/assets/sounds/meme/`).
> - Kế hoạch: tổng ≤ 15 phút; gộp Rình trộm + Cat Mario thành một chặng; các màn khác chưa chuyển sang v2.

> Tài liệu bàn giao đầy đủ để AI hoặc developer tiếp theo có thể đọc 1 file duy nhất và làm tiếp ngay **Wave 3** (chèn ảnh/video/âm thanh cá nhân, nâng cấp sprite AI tùy chọn, QA trên điện thoại thật và deploy) mà không bị mất ngữ cảnh.

---

## 1. Tổng quan & Trạng thái hiện tại

- **Tên hiển thị (ngụy trang):** `Vườn Mây Nhỏ` (giữ bí mật tỏ tình đến tận Act 3).
- **Tên dự án nội bộ:** Chiến Dịch Cua Nuôi Dê (quà tỏ tình mobile-first cho **Hồng Anh / Bò**).
- **Mục tiêu kỹ thuật:** Mobile-first `390×844` logical coordinate system (`#app-shell > #game-stage > #game-canvas + #ui-layer + #hud-layer`), chạy mượt trên iPhone Safari & Android Chrome.
- **Tiến độ đã hoàn thành (100% trước Wave 3):**
  - **Wave 0 (Foundation):** Hoàn tất Engine 60fps, SceneManager (tách `uiLayer` theo từng scene + `pushOverlay`/`popOverlay`), InputManager (`390×844` multi-touch pointer mapping), AssetManager (`HEAD` + `content-type` probing), AudioManager (`.mp3` -> `.wav` -> Web Audio synth fallback + random meme rotation), GameState (`localStorage`), AchievementManager (7 danh hiệu + Toast), ParticleSystem, DevTools (`?dev=1` hoặc giữ nút Mute 2s).
  - **Wave 1 & Wave 2 (Toàn bộ 10 scenes):** Đã code, tích hợp và QA xong toàn bộ StartScene, 5 màn Act 1, 2 màn Act 2 (BossFight 4 phases + HealStory), 2 màn Act 3 (DoctorHeart + EndingLetter).
  - **Wave 2.5 (Creative Checkpoints 1–3):** Đã chốt và lưu toàn bộ lời thoại, meme SFX, kịch bản boss & thư tỏ tình trong `src/config/storyContent.js`.
  - **Option B Visual Direction Overhaul:** Đã đồng bộ lại giao diện 3 hồi, tối giản chữ ("Show, Don't Tell"), thêm `VisualCoach` hướng dẫn bằng tay cử chỉ và đợi người chơi chạm lần đầu trước khi thả bẫy.
  - **Build & QA gần nhất:** `npm.cmd run build` exit `0` (34 modules bundled vào `dist/`), kiểm tra mobile `390×844` trên trình duyệt không còn console error hay lỗi chồng chéo HUD.

---

## 2. Định hướng đồ họa, UX & Nội dung đã chốt (BẮT BUỘC GIỮ NGUYÊN)

### A. Mỹ thuật 3 hồi — **Option B**
1. **Start & Act 1 — Chubby Glowing Childhood Game** (*Cut the Rope / Toca Boca*):
   - Thanh tiến trình gỗ 3D có icon tim/lá (`drawWoodenProgressBar` trong `src/ui/GameWidgets.js`), nút kẹo 3D nổi khối.
   - Không hiển thị số liệu rối mắt (`0/22`, `%`, v.v.) và không dùng thuật ngữ GDD lộ liễu.
   - `VisualCoach` (`src/ui/VisualCoach.js`) hiển thị bàn tay hướng dẫn trực quan, đợi chạm đầu tiên mới bắt đầu tính hazard; giỏ rau 3 ô chuyển tiếp.
2. **Act 2 — *Undertale* Minimalist Battle**:
   - Nền đen tuyền `#000000`, hộp chiến đấu viền trắng nét căng `4px solid #ffffff` ở tọa độ `(30, 382, 330×344)`.
   - Boss Heart trắng/đỏ tương phản cao; góc dưới trái hiện `HP ♥♥♥` dùng font `Chakra Petch`; góc dưới phải là nút `[ ⚡ BÃO RAU ]` viền cam.
3. **Act 3 — *Florence* Watercolor Cream Paper**:
   - Giấy kem màu nước `#fcf7ef` (`drawFlorencePaper` trong `src/ui/GameWidgets.js`).
   - 3 mảnh ký ức dạng Polaroid dán washi tape (hỗ trợ cả `image` và `video` có `playsinline`).
   - Khay 5 dụng cụ bác sĩ gỗ/kem chỉ dùng icon (không nhồi chữ).
   - Phong bì vải kem đóng sáp đỏ mở trong 2 chạm + giấy thư kẻ dòng viết tay bằng font `Mali`.

### B. Quy tắc ngụy trang, Font chữ & Icon
- **Ngụy trang:** Giữ nguyên tên **`Vườn Mây Nhỏ`** ở StartScreen, không spoil bất kỳ chi tiết tỏ tình nào trước khi vào phần ký ức ở Act 3.
- **Font chữ:**
  - `Coiny`: Tiêu đề, nút bấm nổi khối.
  - `Mali`: Lời thoại, dẫn chuyện, thư tay tỏ tình.
  - `Chakra Petch`: HUD chiến đấu Undertale ở Act 2.
- **Icon:** Dùng SVG inline từ `src/ui/Icons.js`, **không** dùng emoji mặc định của Windows.

### C. Lời thoại & SFX đã chốt (Checkpoints 1–3 trong `src/config/storyContent.js`)
- **Checkpoint 1 — Act 1 (hài TikTok/Threads + SFX kiểu YouTube trẻ con):**
  - Bác nông dân (`sneakyFarmer`): `"Má phim slime hay dữ trời, coi nốt phần này thôi..."`, `"Góc hỏi thật: Tuổi này còn đứng canh bông cải có phải là thất bại?"`, `"Ủa nãy ra đồng khóa cửa tắt bếp chưa ta..."`, nhảy giật giật nhạc công viên lãm làng; câu bắt tại trận: `"Red flag to đùng nha!! Bắt tại trận!"`.
  - Câu khịa trúng bom/bẫy (1.1 & 1.4): `"Pha xử lý đi vào lòng đất"`, `"Tôi năm nay hơn 20 tuổi mà chưa gặp cái bẫy nào mất dạy thế này"`, `"Quê chữ ê kéo dài =))))"`.
  - Đút dê ăn & rặn súng (1.5): `"Nằm thở thôi cũng mệt, ai đút gì ăn nấy..."`, `"Há sẵn mồm rồi nè, phục vụ tới bến đi sếp"`, câu rặn `"Khoan từ từ, khoan từ từ..."` (`soundKhoanTuTu`), câu rặn ra bộ phận súng `"Ê đau bụng ngang nha... BỦM!! Nhặt [...] lẹ đi còn nóng hổi!"`.
  - Xoay vòng meme SFX khi `soundTrollHit`: `meme_fart.wav`, `meme_duck.wav`, `meme_taunt.wav`, `troll_hit.wav`, kèm `khoan_tu_tu.wav` và `goat_poop.wav`.
- **Checkpoint 2 — Act 2 (Boss Fight):**
  - Câu khịa của Boss: `"Ra đường anh là cá mập, vô game anh chấp hết!"`, `"Né bằng niềm tin đi!"`.
  - Phase 4 QTE thì thầm 2 chặng: nửa đầu `"...ơ kìa... anh em mình... có gì từ từ nói..."` -> nửa sau `"...anh... đừng đập... thật ra... anh chỉ muốn..."`.
- **Checkpoint 3 — Act 3 (Bác sĩ & Thư tỏ tình):**
  - 5 câu thoại bác sĩ: kiểu sến bựa chung chung (không gượng ép chi tiết cá nhân).
  - Thư tỏ tình phong cách **2A** (nửa tấu hài nửa chân thành, có nhắc cú lừa tên `"Vườn Mây Nhỏ"`).
  - Nút `Chê` chạy trốn: `"Không có cửa đâu nha!"`, `"Bấm nút bên trên kìa Bò ơi!"`.

---

## 3. Kiến trúc mã nguồn & Bản đồ file

- **Stack:** Vite + Vanilla JS + HTML5 Canvas 2D (`390×844`) + CSS Overlay.
- **Tài liệu gốc (read-only, không chỉnh sửa):** `docs/GDD.md`, `docs/ARCHITECTURE.md`, `docs/ASSETS_MANIFEST.md`, `docs/ORCHESTRATOR_PLAN.md`.
- **Cấu trúc code (`src/`):**
  - `src/main.js`, `index.html`, `vite.config.js` (`base: './'`, port `5173`), `package.json`.
  - `src/config/`: `gameConfig.js`, `storyContent.js` (toàn bộ text/thoại).
  - `src/core/`: `Engine.js`, `SceneManager.js`, `InputManager.js`, `AssetManager.js`, `AudioManager.js`, `GameState.js`, `AchievementManager.js`, `ParticleSystem.js`, `DevTools.js`.
  - `src/ui/`: `DialogBox.js`, `MemePopup.js`, `AchievementModal.js`, `EasterEggModal.js`, `Icons.js`, `VisualCoach.js`, `GameWidgets.js`.
  - `src/scenes/`: `StartScene.js`, `act1/` (`CatchVeggiesScene.js`, `Carrot200IQScene.js`, `SneakyFarmerScene.js`, `TrapMarioScene.js`, `FeedGoatStoryScene.js`), `act2/` (`BossFightScene.js`, `HealStoryScene.js`), `act3/` (`DoctorHeartScene.js`, `EndingLetterScene.js`).
  - `src/styles/`: `base.css`, `storybook.css`, `ending.css`.
- **Tài nguyên hiện tại (`public/`):**
  - `public/media-manifest.json`: Khai báo danh sách meme & 3 mảnh ký ức + ảnh đôi.
  - `public/assets/backgrounds/`: Đã có 3 nền AI (`bg_start.jpg`, `bg_garden.jpg`, `bg_farm.jpg`).
  - `public/assets/sprites/`: Đã có 1 sprite AI tách nền chuẩn (`crab_idle.png`) + **22 sprite vẽ bóng 3D glossy bằng C# `PathGradientBrush`** để chạy ngay.
  - `public/assets/sounds/`: Đã có **26 file `.wav`** (22 âm thanh gốc theo manifest + 4 meme sounds: `meme_fart.wav`, `meme_duck.wav`, `meme_taunt.wav`, `khoan_tu_tu.wav`). *Lưu ý:* `AudioManager.js` ưu tiên `.mp3` trước `.wav`, nên chỉ cần thả file `.mp3` trùng tên vào thư mục này là tự động ghi đè không cần sửa code.
  - `public/assets/AI_ART_PROMPTS.md`: Bộ prompt sẵn cho 22 sprite & 4 nền còn lại nếu muốn thay bằng ảnh AI.

---

## 4. Cách chạy trên Windows (quan trọng)

- PowerShell trên máy user chặn `npm.ps1` bởi ExecutionPolicy. **Luôn dùng `npm.cmd`** hoặc gọi trực tiếp Node:
  - Cài gói (nếu cần): `npm.cmd install`
  - Chạy dev server: `node node_modules/vite/bin/vite.js --port 5173 --host 127.0.0.1`
  - Build production: `npm.cmd run build`
- **URL test dev có thanh nhảy màn nhanh:** `http://127.0.0.1:5173/?dev=1` (hoặc ấn giữ nút Mute 2 giây ở góc trên phải).
- **URL gửi cho người chơi (production):** Không gắn `?dev=1`.
- **Cơ chế Vite SPA fallback:** Vite trả `200 text/html` cho file tĩnh chưa tồn tại trong `public/`. `AssetManager.js` và `AudioManager.js` đã xử lý sẵn bằng request `HEAD` + kiểm tra `content-type` (`image/*`, `video/*`, `audio/*`) để không bao giờ văng lỗi console khi chưa chèn ảnh/mp3 cá nhân.

---

## 5. Checklist việc còn lại (Wave 3)

1. **Chèn media cá nhân & âm thanh thật:**
   - User thả ảnh meme dìm/hài vào `public/assets/personal/memes/`.
   - User thả 3 kỷ niệm (`image` hoặc `.mp4` 720p `<5MB`) + `couple_best.jpg` vào `public/assets/personal/memories/`.
   - Cập nhật đúng tên file, `type` (`"image"` / `"video"`), `caption` vào `public/media-manifest.json`.
   - *(Tùy chọn)* User thả file `.mp3` meme/nhạc nền thật vào `public/assets/sounds/` trùng tên với manifest (ví dụ: `khoan_tu_tu.mp3`, `meme_fart.mp3`, `meme_duck.mp3`, `meme_taunt.mp3`, `lofi_bgm.mp3`, `act1_bgm.mp3`, `boss_bgm.mp3`) để tự động thay thế `.wav` synth.
2. **(Tùy chọn) Nâng cấp 22 sprite còn lại bằng AI Art:**
   - Dùng prompt trong `public/assets/AI_ART_PROMPTS.md` để tạo ảnh trên nền trắng đặc `#FFFFFF`.
   - Khi tách nền, **chỉ flood-fill BFS từ viền ngoài ảnh** (không xóa toàn cục màu trắng) để giữ nguyên lòng trắng mắt, lông dê trắng, Oreo, sữa chua, rồi resize về `256×256` RGBA PNG ghi đè vào `public/assets/sprites/`.
3. **QA trên điện thoại thật:**
   - Test trực tiếp trên iPhone Safari và Android Chrome: cảm ứng kéo thả mượt không bị scroll trang, âm thanh mở khóa ngay từ cú chạm đầu tiên, `<video playsinline>` chạy mượt trong Polaroid modal, mở URL sạch không có `?dev=1`.
4. **Build & Deploy:**
   - Chạy `npm.cmd run build` và deploy thư mục `dist/` lên **Vercel**, **Netlify** hoặc **GitHub Pages**.

---

## 6. Guardrails bắt buộc cho AI tiếp theo

- **Không sửa** 4 file tài liệu gốc: `docs/GDD.md`, `docs/ARCHITECTURE.md`, `docs/ASSETS_MANIFEST.md`, `docs/ORCHESTRATOR_PLAN.md`.
- **Không hardcode lời thoại/text** trong file scene — mọi text phải nằm trong `src/config/storyContent.js`.
- **Giữ nguyên hệ tọa độ `390×844`** và vùng HUD chống đè hiện tại:
  - Góc trên trái `50×50px` là hotspot bí mật (`EasterEggModal`), không đặt nút khác đè lên.
  - Nút Trophy (`AchievementModal`) ở dạng `top-bar` khi đang chơi (ẩn nếu chưa mở danh hiệu nào) và chỉ chuyển xuống góc dưới phải ở màn `endingLetter`.
- **Không thêm Game Over:** Game không bao giờ chặn người chơi thua luôn; thua mini-game hoặc dính bẫy chỉ tung meme/SFX rồi chơi tiếp mượt mà.
- **Không làm rối giao diện:** Không quay lại style khung CSS kiểu web 2015, không nhồi lại số đếm hay emoji Windows thay SVG.
