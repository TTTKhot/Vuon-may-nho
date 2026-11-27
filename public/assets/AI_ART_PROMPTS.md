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
