# 🚀 ORCHESTRATOR EXECUTION PLAN (DAG & PARALLEL WORKFLOW)

> **Tài liệu điều hành dành riêng cho Orchestrator.**  
> Thiết kế theo mô hình **Wave-based DAG** với **Zero-Overlap File Ownership** để chạy tối đa **5 Worker song song** mà không bị mất ngữ cảnh hay xung đột code.

---

## 1. Sơ Đồ Luồng Thực Thi (Execution DAG)

```text
[WAVE 0: FOUNDATION - TUẦN TỰ (1 Worker)]
  └── Khởi tạo Vite + Core Engine + Shared UI + Dev Scene Switcher + Placeholder Assets
        │
        ├──▶ [WAVE 1A: Worker Act1-Mini] ── CatchVeggies + Carrot200IQ + SneakyFarmer
        ├──▶ [WAVE 1B: Worker Act1-End ] ── TrapMario + FeedGoatStory (Đút Dê + Lắp súng)
        ├──▶ [WAVE 1C: Worker Act2-Boss] ── BossFight (4 Phase) + HealStory (Oreo/Sữa chua)
        ├──▶ [WAVE 1D: Worker Act3-End ] ── DoctorHeart (3 Memories + Bác sĩ) + EndingLetter
        └──▶ [WAVE 1E: Worker Art/SFX  ] ── Tạo Sprite Chibi PNG + Sinh SFX fallback & Audio
        │
        ▼ (Đợi tất cả Wave 1 hoàn tất & pass smoke test)
[WAVE 2: INTEGRATION & POLISH - TUẦN TỰ (1 Worker)]
  └── Nối liền mạch 10 Scene, ghép StartScene, kiểm tra cân bằng độ khó, thành tựu, Easter Egg
        │
        ▼
[WAVE 2.5: CREATIVE CHECKPOINTS - HỎI USER TỪNG CHỦ ĐỀ NGẮN (Human-in-the-Loop)]
  └── User chơi thử bản chạy được -> Orchestrator lần lượt đề xuất 2-3 option cho từng chủ đề nhỏ
      (Hồi 1 Troll -> Hồi 2 Boss -> Hồi 3 Tâm sự & Thư) để User chọn nhanh -> Cập nhật storyContent.js
        │
        ▼
[WAVE 3: PERSONALIZATION, MOBILE QA & DEPLOY]
  └── User thả ảnh meme/video/mp3 thật vào public/assets/personal/ & sounds/ -> QA Mobile 390x844 -> Build & Deploy
```

---

## 2. Quyền Sở Hữu File (Zero-Overlap File Ownership Matrix)

Orchestrator **BẮT BUỘC** áp dụng luật sở hữu file dưới đây. Không có 2 Worker song song nào được phép ghi vào cùng 1 file!

| Worker | Files ĐƯỢC PHÉP Tạo / Sửa | Files CHỈ ĐƯỢC ĐỌC (Read-Only) |
|---|---|---|
| **Wave 0 (Core Architect)** | `package.json`, `vite.config.js`, `index.html`, `public/media-manifest.json`, `src/main.js`, `src/config/gameConfig.js`, `src/config/storyContent.js`, `src/core/*`, `src/ui/*`, `src/styles/*`, `src/scenes/StartScene.js` | `docs/*` |
| **Worker 1A (Act 1 Minis)** | `src/scenes/act1/CatchVeggiesScene.js`, `src/scenes/act1/Carrot200IQScene.js`, `src/scenes/act1/SneakyFarmerScene.js` | `docs/*`, `src/core/*`, `src/ui/*`, `src/config/*` |
| **Worker 1B (Act 1 Finale)** | `src/scenes/act1/TrapMarioScene.js`, `src/scenes/act1/FeedGoatStoryScene.js` | `docs/*`, `src/core/*`, `src/ui/*`, `src/config/*` |
| **Worker 1C (Act 2 Boss)** | `src/scenes/act2/BossFightScene.js`, `src/scenes/act2/HealStoryScene.js` | `docs/*`, `src/core/*`, `src/ui/*`, `src/config/*` |
| **Worker 1D (Act 3 Ending)** | `src/scenes/act3/DoctorHeartScene.js`, `src/scenes/act3/EndingLetterScene.js` | `docs/*`, `src/core/*`, `src/ui/*`, `src/config/*` |
| **Worker 1E (Art & Audio)** | `public/assets/sprites/*.png`, `public/assets/sounds/*.mp3` (hoặc script tạo SFX synth ban đầu) | `docs/ASSETS_MANIFEST.md`, `docs/GDD.md` |
| **Worker 2 (Integrator)** | `src/main.js`, `src/config/gameConfig.js`, tinh chỉnh bug/transition ở mọi Scene nếu cần | Toàn bộ dự án |

> ⚠️ **Cơ chế xử lý khi Worker cần sửa Core:** Nếu Worker 1A–1D phát hiện thiếu helper hoặc bug trong `src/core/*`, Worker **KHÔNG tự sửa** mà ghi rõ đề xuất vào phần `CORE_REQUESTS` ở báo cáo kết thúc để Orchestrator xử lý tập trung trước Wave 2.

---

## 3. Chi Tiết Tác Vụ & Tiêu Chí Nghiệm Thu (Definition of Done)

### 🧱 WAVE 0: Core Engine & Dev Harness (Chạy trước tiên)
- **Nhiệm vụ:**
  1. Khởi tạo dự án Vite Vanilla JS tại `e:\Game tình yêu`.
  2. Xây dựng đủ 9 module trong `src/core/` và 4 module trong `src/ui/` đúng theo `docs/ARCHITECTURE.md`.
  3. Xây dựng `StartScene.js` hoàn chỉnh (Digital Rain + Chibi Cua/Dê + Nút Start Rainbow Glow Glassmorphism + Đếm ngược 3-2-1).
  4. Tạo stub/placeholder cho 9 scene còn lại đăng ký sẵn trong `src/main.js` để **Dev Scene Switcher (`?dev=1`)** hoạt động ngay từ ngày đầu.
  5. Tạo sẵn `public/media-manifest.json` với cấu trúc mẫu hợp lệ (chạy mượt ngay cả khi chưa có file ảnh/video thật).
- **DoD (Tiêu chí nghiệm thu Wave 0):**
  - `npm run dev` & `npm run build` thành công không lỗi.
  - Mở `http://localhost:5173/?dev=1` thấy khung mobile `390×844` sắc nét, nút Start có Rainbow Glow, Dev Switcher nhảy qua lại các scene mượt, Achievement Toast & Easter Egg góc trên trái (3 taps) hoạt động.

---

### ⚡ WAVE 1: 5 Worker Chạy Song Song Hoàn Toàn

#### 🥬 Worker 1A: Act 1 Mini-Games (`CatchVeggies`, `Carrot200IQ`, `SneakyFarmer`)
- **Context đầu vào:** `docs/ARCHITECTURE.md`, `docs/GDD.md` (Mục 4: Màn 1.1, 1.2, 1.3), `docs/ASSETS_MANIFEST.md`.
- **Chi tiết bàn giao:**
  - `CatchVeggiesScene.js`: 4 quỹ đạo rơi (Zigzag, Spiral, Leaf, Wave), thanh năng lượng 30 ô Grid + shimmer, điều khiển offset +70px, Oreo/Sữa chua (+3), bẫy nổ meme popup, check combo 10 (`perfect`), chuyển sang `'carrot200iq'`.
  - `Carrot200IQScene.js`: Tap thường bị sâu/đất kéo tụt về 20%; kéo/tap Mây làm mưa mềm đất + kéo Oreo/Sữa chua dụ sâu ra ngoài → nhổ thành công; có nút Gợi ý ẩn sau 15s; chuyển sang `'sneakyFarmer'`.
  - `SneakyFarmerScene.js`: Giữ tay chạy / thả tay núp bụi cỏ; Bác nông dân có tối thiểu 4 hành động bựa kèm thoại trước khi cảnh báo `?!` quay lại soi đèn; chạm bó bông cải → chuyển sang `'trapMario'`.
- **DoD:** Chơi mượt cả 3 màn qua `?dev=1`, không lỗi console, `exit()` dọn sạch DOM/listeners, gọi đúng `app.state.recordTap` & `app.audio.play`.

#### 🍄 Worker 1B: Act 1 Finale (`TrapMario`, `FeedGoatStory`)
- **Context đầu vào:** `docs/ARCHITECTURE.md`, `docs/GDD.md` (Mục 4: Màn 1.4, 1.5), `docs/ASSETS_MANIFEST.md`.
- **Chi tiết bàn giao:**
  - `TrapMarioScene.js`: Side-scrolling platformer 3–4 đoạn màn hình, 3 nút cảm ứng đa điểm (`◀`, `▶`, `NHẢY`), đủ 4 loại bẫy vô hình troll (gạch tàng hình, sàn sập, mây rơi mặt quỷ, Dê trượt né 1 lần), hồi sinh 0.8s + meme popup + đếm số lần chết (`recordMarioDeath()`), chạm Dê → chuyển sang `'feedGoatStory'`.
  - `FeedGoatStoryScene.js`: Interactive Storybook 2 giai đoạn: (1) Kéo thả 3 loại rau đút vào miệng Dê → animation Dê nhai + gồng đỏ mặt + "ị" bắn ra từng linh kiện súng; (2) Kéo thả 3 linh kiện lắp thành Khẩu Súng Tình Yêu MK-1 (có snap nam châm) → chuyển cảnh kịch tính sang `'bossFight'`.
- **DoD:** Điều khiển cảm ứng đa điểm (vừa giữ phải vừa bấm nhảy) không bị dính phím trên mobile; kéo thả rau & lắp súng mượt trên cả touch và chuột; `exit()` dọn sạch DOM.

#### 👾 Worker 1C: Act 2 Boss Fight (`BossFight`, `HealStory`)
- **Context đầu vào:** `docs/ARCHITECTURE.md`, `docs/GDD.md` (Mục 4: Hồi 2), `docs/ASSETS_MANIFEST.md`.
- **Chi tiết bàn giao:**
  - `BossFightScene.js`:
    - Cảnh báo 2 giây `"QUÁI VẬT TRÁI TIM ĐANG ĐẾN!"` trước khi Boss ra.
    - Cua cầm súng di chuyển offset +70px, auto-fire, nút Skill đặc biệt nạp từ combo, 3 HP + i-frames + meme popup khi trúng đạn.
    - Hỗ trợ tham số `enter({ startPhase: 1..4 })` để DevTools test từng Phase độc lập!
    - **Phase 1:** Giáp đen vẽ động vỡ từng mảnh + teleport + đo thời gian gọi `recordBossPhase1Time(sec)`.
    - **Phase 2:** Lõi đỏ nứt dán băng keo + Bullet Hell (đạn vòng, tia laser có cảnh báo, dash).
    - **Phase 3 (2A):** Dán sticker meme lên màn hình phải vuốt gạt đi, bắn đạn chữ troll, đảo chiều điều khiển 3 giây có cảnh báo rõ.
    - **Phase 4:** Boss đứng giữa thở dốc với thoại **Glitch Whisper** không nghe rõ + chữ `"KẾT LIỄU NÓ ĐI"` → tap dồn dập làm tim vỡ thành 3 mảnh → dừng nhạc, Cua thương cảm → chuyển sang `'doctorHeart'`.
    - Khi HP = 0: gọi `app.scenes.pushOverlay('healStory')`, giữ nguyên Phase & HP Boss; khi `resume()` hồi đầy 3/3 HP.
  - `HealStoryScene.js`: Overlay Storybook nhanh (~5s), random 1 trong 2 tương tác: (1) Tách & chấm bánh Oreo đút Cua, hoặc (2) Cắm ống hút hộp Sữa chua & tap hút 3 cái → gọi `app.state.recordHealTriggered()` và `app.scenes.popOverlay({ healed: true, hp: 3 })`.
- **DoD:** Cả 4 Phase chạy ổn định 60fps trên Canvas, không bị đứng khi push/pop Overlay `healStory`, không bao giờ Game Over.

#### 🩺 Worker 1D: Act 3 Doctor Heart & Ending (`DoctorHeart`, `EndingLetter`)
- **Context đầu vào:** `docs/ARCHITECTURE.md`, `docs/GDD.md` (Mục 4: Hồi 3 & Mục 5 Achievements), `docs/ASSETS_MANIFEST.md`.
- **Chi tiết bàn giao:**
  - `DoctorHeartScene.js`:
    - **Part 1:** 3 mảnh tim phát sáng; chạm mỗi mảnh mở Memory Card hiển thị đúng loại `video` (`playsinline`, controls/autoplay muted fallback) hoặc `image` từ `app.assets.getMemories()` kèm caption.
    - **Part 2 (Game Bác Sĩ):** Khay dụng cụ 5 bước tuần tự (Nhíp nhổ gai → Bông/Kem Sữa Chua chà lau sạch vết bẩn trên canvas → Kéo ghép 3 mảnh vào khung → Dán 3 miếng băng keo hồng → Giữ ngón tay 3 giây truyền nhịp tim kèm sóng sáng & rung nhẹ). Mỗi bước hiện 1 câu tâm sự ấm dần → Nổ ánh sáng hồi sinh → chuyển sang `'endingLetter'`.
  - `EndingLetterScene.js`:
    - Nhạc `musicLofi`. Phong bì 2 bước chạm (chạm 1 hé ra, chạm 2 rút hẳn thư toàn màn hình).
    - Nội dung thư đọc từ `src/config/storyContent.js` (qua `app.content`, để User chỉnh 1 chỗ là đổi luôn lời tỏ tình).
    - Hộp hỏi cuối thư: Nút **"Đồng ý ❤️"** (pháo hoa + chứng nhận + ảnh đẹp nhất) & nút **"Chê 😒"** chạy trốn/thu nhỏ/đổi text troll.
    - Gọi `app.state.markGameCompleted()` (mở khóa thành tựu **🧘 Kiên Nhẫn**) và bật sáng nút Cúp Vàng 🏆.
- **DoD:** Video/Image Memory fallback đẹp ngay cả khi chưa thả file thật; thao tác chà lau vết bẩn & kéo thả hoạt động trơn tru trên màn hình cảm ứng.

#### 🎨 Worker 1E: Art Sprites & Audio Assets
- **Context đầu vào:** `docs/ASSETS_MANIFEST.md`, `docs/GDD.md` (Mục 2).
- **Chi tiết bàn giao:**
  - Sinh đầy đủ bộ sprite Chibi PNG nền trong suốt theo đúng bảng tên file trong `ASSETS_MANIFEST.md` (đồng bộ 1 bảng màu pastel & nét viền `#3d1e36`).
  - Tạo sẵn bộ SFX cơ bản (`.mp3` hoặc `.wav` nhẹ) cho các slot kỹ thuật (`start`, `countdown`, `heart_hit`, `boss_warning`, `boss_hit`, `boss_teleport`, `jump`, `victory`, `achievement`, `heartbeat`) để game có tiếng sống động ngay lập tức trước khi User thay thế các slot meme TikTok theo gu riêng.
- **DoD:** Tất cả file đúng đường dẫn và tên trong `ASSETS_MANIFEST.md`, dung lượng tối ưu cho web mobile.

---

### 🔗 WAVE 2: Integration & Balancing (1 Worker)
- **Nhiệm vụ:**
  1. Xử lý các `CORE_REQUESTS` (nếu có từ Wave 1).
  2. Gỡ bỏ stub, nối hoàn chỉnh chuỗi chuyển cảnh `start → catchVeggies → carrot200iq → sneakyFarmer → trapMario → feedGoatStory → bossFight (+ healStory) → doctorHeart → endingLetter`.
  3. Chơi xuyên suốt (End-to-end walkthrough) ở kích thước mobile `390×844` để cân chỉnh tốc độ rơi, độ khó Boss 4 Phase, vị trí hộp thoại không che nút bấm, và xác minh đủ 7 Achievements + Easter Egg 3 chạm góc trên trái.
  4. Chạy `npm run build` kiểm tra bundle sạch lỗi.

---

### 🎭 WAVE 2.5: Creative Checkpoints — Đề Xuất & Hỏi User Từng Chủ Đề Nhỏ (Human-in-the-Loop)
> **Nguyên tắc UX cho User:** User KHÔNG cần phải đọc trước cả file `GDD.md` dài. Trong Wave 0–2, toàn bộ game dùng **nội dung mặc định** đặt tập trung trong `src/config/storyContent.js`. Khi game đã chạy được (hoặc ngay khi hoàn thành từng Hồi nếu User muốn chốt sớm), Orchestrator mở **3 Checkpoint cực gọn (hỏi từng chủ đề một, mỗi lần đề xuất sẵn 2–3 phương án để User chỉ cần chọn nhanh hoặc chế thêm)**:

1. **Checkpoint A — Độ bựa Hồi 1 (Cua, Dê, Bác Nông Dân & Bẫy Cat Mario):**
   - Orchestrator gửi User xem nhanh các câu thoại mặc định của Hồi 1 + đề xuất thêm 2–3 ý tưởng bựa hơn cho:
     - Trò bựa của Bác Nông Dân lúc quay lưng
     - Câu troll khi dính bẫy Cat Mario
     - Phản ứng của Dê lúc ăn rau & "ị" linh kiện súng
   - User chọn hoặc ném thêm 1–2 câu cửa miệng của 2 đứa → Orchestrator cập nhật `src/config/storyContent.js`.
2. **Checkpoint B — Độ "cà khịa" Hồi 2 (Boss 4 Phase & Hồi Phục Oreo/Sữa Chua):**
   - Orchestrator đề xuất 2–3 bộ thoại cà khịa cho Boss Phase 1–3, danh sách **Đạn Chữ Troll** (Phase 3), câu **Glitch Whisper** (Phase 4) và lời cổ vũ lúc ăn Oreo/Sữa chua → User chọn nhanh → Cập nhật `storyContent.js`.
3. **Checkpoint C — Tâm Sự Hồi 3 & Bức Thư Tỏ Tình:**
   - Orchestrator đề xuất 2–3 phong cách cho **5 dòng tâm sự ngắn trong Game Bác Sĩ**, **3 phiên bản giọng văn Bức Thư Tỏ Tình** (nửa đùa nửa thật, bắt trend), và bộ câu troll cho **nút "Chê" chạy trốn** → User chọn/chỉnh sửa câu chữ riêng tư nhất → Cập nhật `storyContent.js`.

---

### 🎁 WAVE 3: Personalization & Deploy (Cùng User)
1. Bạn thả ảnh meme tự chụp vào `public/assets/personal/memes/`, thả 1–3 video/ảnh kỷ niệm vào `public/assets/personal/memories/`, thả các file `.mp3` meme TikTok (nếu thích) vào `public/assets/sounds/`.
2. Cập nhật `public/media-manifest.json` và tinh chỉnh lần cuối lời thư tỏ tình trong `src/config/storyContent.js` (nếu cần).
3. Kiểm tra thực tế trên điện thoại thật (iPhone Safari + Android Chrome).
4. Deploy lên **Vercel / Netlify / GitHub Pages** → Nhận link gửi cho Hồng Anh!

---

## 4. Mẫu Prompt Giao Việc Cho Orchestrator (Copy-Paste Dùng Ngay)

Khi bạn chuyển giao dự án này sang **Orchestrator**, chỉ cần đưa đúng prompt ngắn gọn sau:

```text
Bạn là Orchestrator điều hành dự án web game mobile-first tại workspace `e:\Game tình yêu`.
Hãy đọc toàn bộ 4 tài liệu nguồn sự thật trong thư mục `docs/`:
1. `docs/GDD.md`
2. `docs/ARCHITECTURE.md`
3. `docs/ASSETS_MANIFEST.md`
4. `docs/ORCHESTRATOR_PLAN.md`

Quy tắc vận hành bắt buộc:
- Thực thi nghiêm ngặt theo các Wave trong `docs/ORCHESTRATOR_PLAN.md`.
- **Cơ chế Default-First & Hỏi Riêng Từng Chủ Đề:** Toàn bộ lời thoại, chi tiết troll, tâm sự và nội dung thư trong `GDD.md` chỉ là **giá trị mặc định ban đầu** và BẮT BUỘC phải tách tập trung vào `src/config/storyContent.js` (không hardcode trong Scene). Trong Wave 0–2 cứ dùng bản mặc định để code chạy mượt, KHÔNG bắt tôi đọc tài liệu dài.
- Bước đầu tiên, hoàn thành và nghiệm thu WAVE 0 (Core Engine + Contracts + `storyContent.js` mặc định + Dev Scene Switcher) trước khi khởi chạy bất kỳ Worker song song nào.
- Sang WAVE 1, khởi chạy song song các Worker 1A, 1B, 1C, 1D (và 1E nếu tạo assets), áp dụng Context Slicing (chỉ giao đúng phần GDD liên quan + ARCHITECTURE.md + ASSETS_MANIFEST.md) và tuyệt đối tuân thủ File Ownership Matrix để không xảy ra xung đột file.
- Sau khi toàn bộ Wave 1 đạt DoD, chạy WAVE 2 để tích hợp toàn bộ luồng game và kiểm thử giao diện mobile 390x844.
- Sang WAVE 2.5, chủ động mở lần lượt **3 Creative Checkpoints nhỏ** (Hồi 1 Bựa -> Hồi 2 Boss -> Hồi 3 Tâm sự & Thư), mỗi checkpoint hãy đưa ra 2–3 gợi ý sát chủ đề và hỏi tôi chốt nhanh trước khi cập nhật `src/config/storyContent.js` rồi mới chuyển sang WAVE 3 chèn ảnh/video cá nhân.
```
