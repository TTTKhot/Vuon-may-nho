# HANDOFF — Vườn Mây Nhỏ (game tỏ tình Cua 🦀 & Dê 🐐) — trạng thái 2026-11-28

Đọc file này + `docs/STYLE_GUIDE.md` trước khi làm gì. `docs/GDD.md` là ý tưởng gốc; chỗ nào khác file này thì **file này thắng**.
Bản HANDOFF cũ ("Option B", 3 phong cách cho 3 hồi) đã bỏ — xem lại trong git `0b462aa` nếu cần.

## 1. Bối cảnh & mục tiêu (người dùng đã chốt)
- Quà tỏ tình chạy trên điện thoại cho Hồng Anh (Bò/Cua). Bạn ấy **ngồi cạnh** người làm khi chơi, là gamer tay nhanh.
- Tổng thời gian **tối đa ~15 phút**. Nhịp **chậm, có thời gian ngắm**, hiểu mình đang chơi gì. Không game over.
- Vấn đề của bản cũ (người dùng chê): đồ họa "phèn kiểu web 2015", lệch phong cách, chữ dài rối mắt, chuyển màn quá nhanh.
- Ảnh/video/câu đùa cá nhân: **chưa có**, người dùng sẽ tự lục. Một số câu đùa cũ trong `storyContent.js` thấy hay → được giữ.

## 2. Hướng v2 (áp cho mọi màn)
- Hình: sticker chibi đồng bộ với `crab_idle.png` (viền `#3d2326`, highlight, mặt có má hồng). Sprite mới là **SVG `public/assets/sprites/v2_*.svg`**, khai báo trong `AssetManager.js` (tự rasterize).
- Chữ: chỉ động từ / từ tượng thanh ngắn (`HỨNG!`, `BÙM!`) + số điểm. **Âm thanh meme thay chữ**: khe trong `src/config/soundSlots.js`, người dùng thả file `public/assets/sounds/meme/<khe>.mp3` (+ `_2`, `_3` để xoay vòng). Thiếu file → tiếng tổng hợp + log `[Audio]`.
- Khuôn mỗi chặng: `ChapterCard.showIntro` (động từ + mục tiêu ẩn "?" + bản đồ hành trình, chạm để bắt đầu) → 3 đợt tăng dần → **sự kiện bất ngờ** (kiểu mưa bom) → cao trào → `ChapterCard.showReward` (Cua đi tiếp trên bản đồ, chạm để đi tiếp).
- Juice bắt buộc: nhún/nghiêng/bẹp-giãn, bóng dưới đất, vật bay lên thanh có vệt sáng, số +N/-N rõ, rung + chớp đỏ khi dính bẫy.

## 3. Cấu trúc game mới (bản đồ hành trình 4 điểm trong `storyContent.journey`)
Start → **Hứng rau** (xong v2) → **Cà rốt 200IQ** (v2, chưa người thật chơi) → **Rình trộm + Cat Mario gộp thành 1 chặng** → Đút Dê lắp súng → Boss → Bác sĩ vá tim + Thư tỏ tình.

## 4. Màn Hứng rau — đã xong (bản mẫu chuẩn để nhân ra)
`src/scenes/act1/CatchVeggiesScene.js`, số cân bằng ở `BALANCE.catchVeggies` (`gameConfig.js`; **người dùng đã tự chỉnh**: 36 ô, bẫy dày hơn, mưa bom 7 làn khe 2, bom mưa -3, miễn thương 0,5s — chú thích trong file còn ghi số cũ, người dùng bảo để vậy).
Yêu cầu người dùng đã nêu và đã làm: đồ to, **giỏ chỉ trái-phải**, kích thước/tốc độ ngẫu nhiên, nhanh dần trong đợt, món "rơi vèo", 2 trận mưa bom phải né, điểm riêng từng món có nhãn trên vật (+3 Oreo, +2 sữa chua, -2 ớt, -3 đồng hồ, -5 bom), rổ chất rau theo mốc 5 ô, thanh 30+ ô xịn (màu hồng→đỏ→vàng, ô sáng lần lượt, số đếm, mốc kim cương).
Đo bằng bot né có trễ phản xạ (cấu hình trước khi người dùng chỉnh): 61–69s/ván `[lạc quan]`; người thật: chưa đo.

## 4b. Màn Cà rốt 200IQ — v2 (commit `8d5c826`, chưa người thật chơi)
`src/scenes/act1/Carrot200IQScene.js`, số ở `BALANCE.carrot200iq` (chỉ **thêm** khóa mới; số cũ giữ nguyên, `cloudsTapsNeeded` không còn dùng).
Người dùng chọn "Mức 1 – đủ 5 khóa" vì bản cũ quá dễ/ngắn. Nhổ được khi **đất còn ướt VÀ sâu không canh** (đang ăn/ngủ):
1. Cú lừa: nhổ bằng sức → thanh lên ~88% thì sâu kéo tụt về 20% (`HEHE!` + 1 câu thoại duy nhất lần đầu).
2. Mây rỗng: kéo xuống đất chỉ `PHÌ...`; phải giữ mây trên **ao** ~1s cho đầy nước rồi kéo vào đất → mưa.
3. Mặt trời đeo kính râm làm đất khô lại sau 7s (tia nắng + hơi nước); **dùng lại đám mây che mặt trời**.
4. Mồi: ớt → sâu bốc hỏa (thanh về 0), đồng hồ → sâu ngủ 4s rồi `DẬY!`, Oreo → sâu bỏ chốt. Đang ăn thì chê món mới (`Ứ!`).
5. Nhổ theo nhịp (vòng thu nhỏ khớp vạch, 6 nhịp, trượt -1). Tới nhịp 3 sâu ăn xong món ngon đầu và quay lại; **sữa chua giấu dưới chiếc lá** (lá không lộ manh mối — người dùng muốn tự đoán cho khó; chỉ thỉnh thoảng rung nhẹ, rung mạnh sau khi sâu quay lại).
Gợi ý chỉ bằng hình: phát sáng → bàn tay → tay mờ diễn mẫu đường kéo (theo thời gian kẹt `hintDelaySeconds + hintSteps` hoặc số lần sai `hintFails`).
Sprite mới: `v2_worm(_happy|_sleep|_angry)`, `v2_cloud_empty/full`, `v2_sun`, `v2_pond`, `v2_soil_dry/wet`, `v2_hole`, `v2_leaf`, `v2_tray`, `v2_carrot_200iq`, mồi không mặt `v2_{chili,clock,oreo,yogurt}_plain` (bản gốc có mặt vẫn dùng ở Hứng rau). Sửa tay trực tiếp file SVG.
Chỉnh đồ họa theo góp ý "rối mắt" (lựa chọn A): chỉ 4 nhân vật có mặt (Cua, cà rốt, sâu, mặt trời); nền mờ + nhạt; vùng sáng sau cà rốt; 3 mồi gom trên khay gỗ cạnh hang. Lựa chọn B cũng đã làm: viền đồ phụ `#7a5650` mỏng hơn; nền SVG riêng `v2_bg_carrot.svg` (trời, 2 lớp đồi, hàng rào ở 2 mép, cỏ) thay `bg_garden` — thiếu file thì tự lùi về `bg_garden` làm mờ.
Sâu gắn với gò đất (người dùng thấy sâu "không ăn nhập" với đất): hang là một lỗ trên **sườn phải gò** (`HOLE`, sprite `v2_hole` không viền đất riêng nên tự ăn màu gò). Khi sâu kéo tụt: sâu lặn xuống → ụ đất + vệt nứt chạy ngầm từ hang tới gốc cà rốt (`TUNNEL_SECONDS` 0,4s) → cà rốt mới giật xuống → sâu trồi lên cười. `AssetManager` có `SVG_RASTER_SIZE_BY_KEY` cho sprite vẽ to.
Khe âm thanh mới: 22 khe `ch2_*`, `carrot_*`, `worm_*`, `cloud_*`, `sun_*`, `bait_*`, `rhythm_*`, `leaf_reveal`, `soil_dry`.
Đo bằng bot (mô phỏng, `[lạc quan]`): biết lời giải 18,5s; mò sai theo kịch bản soạn sẵn 65s; bấm nhịp ẩu (±0,25s) phần nhịp 15–54 chạm, cả màn 27–72s. Ngồi yên 40s → gợi ý nấc 3. Người thật: **chưa biết** — rủi ro chính là kẹt ở khóa ao / che mặt trời.

## 5. Việc tiếp theo (thứ tự đề xuất)
1. Người dùng chơi thử Hứng rau **và Cà rốt** trên điện thoại thật (đóng vai người chưa biết lời giải), chỉnh `BALANCE.carrot200iq`.
2. Thả file âm thanh meme cho các khe chặng 2 (xem `idea` trong `soundSlots.js`).
3. Gộp Rình trộm + Cat Mario; vẽ lại Dê & Bác nông dân bằng SVG (hiện là hình ghép ellipse, lệch phong cách).
4. Boss / Bác sĩ / Thư theo v2. Thu thập ảnh/video cá nhân rồi gắn vào `public/media-manifest.json`.

## 6. Cách chạy & kiểm
- `npm.cmd run dev` → `http://localhost:5173/?dev=1&scene=catchVeggies` (`?dev=1` hiện menu nhảy màn và gắn `window.__app`).
- Pane trình duyệt của app bị ẩn thì `requestAnimationFrame` đứng: mô phỏng bằng `__app.engine.update(1/60)` trong vòng lặp + bot đặt `scene.crab.targetX`.
- Cổng 5173 bận (phiên khác) → `.claude/launch.json` có `game-dev-2` chạy cổng 5174.
- Build: `npm.cmd run build`. Cà rốt v2: `8d5c826`; Hứng rau v2: `26aec45`; baseline `0b462aa`.
