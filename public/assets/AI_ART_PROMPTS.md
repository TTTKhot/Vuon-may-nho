# 🎯 BOSS v2 — Tim Hắc Hóa (làm trước, 2026-11-28)

Hướng đã chốt: **AI vẽ tranh, code ghép + cho cử động**. Boss là con tim tsundere kiểu hoạt hình cao su thập niên 1930
(mắt cắt kiểu bánh pie, găng tay trắng) nhưng viền mực dày + tô cel giống sticker Cua (`crab_idle.png`).
Hiệu ứng đòn đánh, vòng sóng, chữ, ánh sáng do code vẽ — **ảnh không cần có hiệu ứng**.

## Cách làm (6 ảnh, ~30–60 phút)
1. Dùng ChatGPT (tạo ảnh) hoặc Gemini. **Đính kèm `public/assets/sprites/crab_idle.png`** làm mẫu nét/viền cho mọi ảnh.
2. Làm **ảnh 1 trước** tới khi ưng. Ảnh 2, 3, 4, 5 tạo bằng cách **gửi lại ảnh 1 và bảo sửa** (giữ y hình dáng) — đừng tạo mới từng ảnh, AI sẽ ra mỗi lần một con khác.
3. Nền **xanh lá phẳng `#00FF00`** (hoặc nền trong suốt nếu công cụ làm được). Không bóng đổ dưới đất, không chữ.
4. Lưu ảnh gốc (png/jpg/webp, cỡ nào cũng được) vào `art_raw/boss/` ở gốc repo với đúng tên dưới đây.
   Claude chạy `tools/boss-cutout.html` để tách nền, cắt lưới, thu nhỏ → `public/assets/sprites/boss/`. Game tự nhận.
5. Không ghi tên game/nhân vật có bản quyền vào prompt (prompt dưới đây chỉ tả kiểu chung).

## Ảnh 1 — `art_raw/boss/body.png` (thân, KHÔNG mặt, KHÔNG tay chân)
```
A cute but menacing HEART boss character for a mobile game, front view, centered, symmetrical, full body.
Style: 1930s rubber-hose cartoon mixed with clean modern chibi sticker art. Match the outline and shading of the
attached crab sticker: very thick, uniform dark plum ink outline (#3D2326), flat cel shading with ONE darker shade band
on the lower-right side, ONE glossy white highlight shape on the upper-left lobe, tiny subtle paper grain.
Body: a classic plump, slightly squishy heart shape, deep crimson (#E8344F) with shade (#9E1435).
The face area must be BLANK (no eyes, no mouth). No arms, no legs.
Plain solid #00FF00 green background, no ground shadow, no text, no border.
```

## Ảnh 2 — `art_raw/boss/armor.png` (sửa từ ảnh 1: mặc giáp gai)
```
Edit the attached heart: keep the exact same shape, size, position and outline. Add dark purple crystalline armor:
6–8 faceted plates (#2A1830 to #46284F) covering the top lobes, sides and bottom, each plate edge glowing thin hot pink
(#FF4D6D), and 8 short sharp dark spikes poking out of the silhouette. Leave the CENTER face area uncovered (plain crimson),
so a face can be placed there later. A thin glowing red crack runs down the middle top. Same #00FF00 background.
```

## Ảnh 3 — `art_raw/boss/pink.png` (sửa từ ảnh 1: lõi thật, hồng)
```
Edit the attached heart: same shape and outline, but now soft glossy pastel pink (#FFC6D6 top to #FF6B9D bottom),
extra shiny highlight, a few tiny sparkles around it, looks cute and shy. Still no face. Same #00FF00 background.
```

## Ảnh 4 — `art_raw/boss/faces.png` (lưới 3×3 biểu cảm — CHỈ mắt/lông mày/miệng)
```
A 3x3 grid sprite sheet of FACIAL FEATURES ONLY for the attached heart character (eyes, eyebrows, mouth, blush, tears,
sweat — NO head, NO face outline, NO body). Same thick dark plum ink style. Eyes are 1930s pie-cut cartoon eyes.
Every face centered in its cell and drawn at the SAME scale. Solid #00FF00 background with clear gaps between cells.
Row 1: (1) smug evil grin with one fang, angry slanted brows; (2) furious shouting, open mouth with teeth;
       (3) hurt wincing, eyes squeezed shut like > <, wavy mouth.
Row 2: (4) tantrum crying, eyes squeezed, huge wide-open bawling mouth, two streams of blue tears;
       (5) shocked, big round white eyes with tiny pupils, small O mouth;
       (6) exhausted panting, half-closed eyes, open mouth with tongue out, sweat drop.
Row 3: (7) dizzy defeated, X X eyes, flat mouth;
       (8) evil laughing, closed happy eyes ^ ^, huge open grin;
       (9) tsundere embarrassed: looking away to the side, heavy pink blush with hatching lines, small pouting mouth, sweat drop.
```

## Ảnh 5 — `art_raw/boss/gloves.png` (lưới 2×2 găng tay)
```
A 2x2 sprite sheet of white 1930s rubber-hose cartoon gloves (four fingers, three black stitch lines on the back,
rolled cuff), same thick dark plum ink outline and cel shading as the attached image. All gloves point to the RIGHT,
cuff on the left, same size: (1) closed fist, (2) pointing index finger, (3) open palm waving, (4) gripping pose
(as if holding a gun handle). Solid #00FF00 background with clear gaps.
```

## Ảnh 6 — `art_raw/boss/bg.png` (nền sân khấu dọc 9:16)
```
Vertical 9:16 mobile game background (1080x1920), NO characters, NO text, NO UI.
A dramatic night theater stage seen from the audience: deep plum-to-black night (#150B1A to #4A1C46),
heavy crimson velvet curtains framing the far left and right edges, a scalloped valance with gold trim at the top,
a big heart-shaped marquee frame of warm light bulbs in the upper center (empty inside — a boss will float there),
a soft volumetric spotlight beam from the top, light haze, a glossy dark wooden stage floor in the bottom 15%
with pink light reflections, subtle film grain and vignette. Clean cartoon shapes with ink outlines, same style as the
attached image. Keep the middle area darker and simple so characters read clearly.
```

## Đợt 2 (bổ sung, 2026-11-28) — đính kèm `faces.png` (ảnh 7) / `armor.png` (ảnh 8) đã làm để giữ đúng nét

## Ảnh 7 — `art_raw/boss/faces2.png` (2 biểu cảm thêm, xếp ngang 1×2)
Dùng cho: lõi hồng nói cứng lúc kết ("hông phải cho đâu!") và miệng mấp máy khi boss nói.
```
Using the attached facial-features sheet as the exact style reference (same eye shape, line weight, colors, scale),
draw 2 more FACIAL FEATURES ONLY (no head, no face outline), side by side in a 1x2 row, same size as the attached ones,
solid #00FF00 background with a clear gap between them:
(1) shy tsundere: eyes looking away to the side, soft worried brows, big pink blush with hatching lines,
    tiny wobbly pouting mouth, one small sweat drop — embarrassed, NOT angry;
(2) smug talking: same angry slanted brows and pie-cut eyes as the smug grin face, but the mouth is open mid-word
    (small open mouth showing one fang), as if saying something cocky.
```

## Ảnh 8 — `art_raw/boss/thorns.png` (lưới 2×2 đạn & mảnh vỡ cùng chất liệu giáp)
```
A 2x2 sprite sheet matching the attached armored heart (same dark purple crystal material #2A1830–#46284F,
thin glowing hot-pink edges #FF4D6D, thick dark plum ink outline), solid #00FF00 background with clear gaps:
(1) a single thrown crystal thorn spike, pointing straight UP, slim and sharp;
(2) a cluster of 4–5 crystal spikes bursting up from the ground, flat bottom edge, wide (about 2:1 width to height);
(3) one small broken armor plate fragment / chip, faceted;
(4) a glossy golden heart pickup (#FFF0B3 → #FFD166 → #FFB703) with a white highlight and tiny sparkle, cute and friendly.
```

---

# 🎨 Danh Sách Ảnh AI Còn Chờ Quota (26 Tấm)

Hiện đã tích hợp sẵn **3 ảnh AI** sinh thành công đợt 1:
- `public/assets/backgrounds/bg_garden.jpg`
- `public/assets/backgrounds/bg_farm.jpg`
- `public/assets/sprites/crab_idle.png` (đã tách nền RGBA 256×256)

Khi quota sinh ảnh reset (hoặc nếu bạn tự tạo bằng ChatGPT / Gemini / Midjourney và muốn thay đè), chỉ cần lưu đúng tên file hoặc thả ảnh gốc vào một thư mục rồi chạy script `process_ai_assets.ps1` để tự tách nền & resize chuẩn mobile `9:16`.

---

## 1. 4 Tranh Nền Còn Lại (`public/assets/backgrounds/`, tỷ lệ `9:16`, KHÔNG chữ/nhân vật)

Style chung: *2D Cute-Tech Pastel Anime/Chibi Mobile Game Illustration (Cats & Soup / Cookie Run / Genshin Web Event), soft cel-shading, warm volumetric lighting, gentle bokeh, NO text, NO UI, NO characters.*

1. **`bg_start.jpg`**: Dreamy sunlit pastel-pink cloud meadow at morning, floating sakura petals, soft fluffy grass hill along the bottom edge, warm cozy sky gradient above.
2. **`bg_boss.jpg`**: Magical cute-tech dark-violet night arena (`#1a1025` to `#361b54`), glowing lavender crystal pillars framing the edges, starry nebula & floating heart-shaped magic particles in the center sky.
3. **`bg_clinic.jpg`**: Cozy warm pastel wooden desk from top-down/slightly angled view, soft glowing firefly bokeh lights, delicate cream silk cloth and pastel medical sparkles around the border, clean center table area.
4. **`bg_ending.jpg`**: Romantic warm pink-and-apricot sunset sky with soft glowing bokeh lights, gentle drifting flower petals, and dreamy pastel clouds.

---

## 2. 22 Sprite Nhân Vật & Đạo Cụ Còn Lại (`public/assets/sprites/`, `256×256` PNG nền trong suốt)

Style chung: *Clean 2D mobile game cel-shaded Chibi vector art, crisp dark-plum `#3d1e36` closed outline, glossy pastel cel-shading, pure `#FFFFFF` solid background (nếu chưa tách nền).*

- **Nhân vật chính:** `crab_happy.png`, `crab_hurt.png`, `crab_hide.png`, `goat_lazy.png`, `goat_eat.png`, `goat_strain.png`
- **NPC & Vật phẩm:** `farmer_idle.png`, `farmer_alert.png`, `worm_troll.png`, `veggie_lettuce.png`, `veggie_carrot.png`, `veggie_broccoli.png`, `snack_oreo.png`, `snack_yogurt.png`, `trap_bomb.png`
- **Vũ khí & Dụng cụ:** `gun_body.png`, `gun_barrel.png`, `gun_core.png`, `gun_full.png`, `tool_tweezers.png`, `tool_swab.png`, `tool_bandaid.png`
