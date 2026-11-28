// Boss v2: tranh vẽ bằng AI rồi tách nền bằng tools/boss-cutout.html (xem public/assets/AI_ART_PROMPTS.md).
// Chưa có file nào thì màn Boss tự vẽ trái tim bằng canvas (không hiện hình giữ chỗ).
// Cắt ảnh meme phủ kín khung w×h, giữ điểm canh mặt theo chiều dọc (focus 0..1 trong manifest)
export function memeCrop(img, w, h, focus = 0.5) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const s = Math.max(w / iw, h / ih);
  const sw = w / s;
  const sh = h / s;
  const sx = (iw - sw) / 2;
  const sy = Math.max(0, Math.min(ih - sh, ih * focus - sh / 2));
  return { sx, sy, sw, sh };
}

export const BOSS_FACES = ['smug', 'angry', 'hurt', 'tantrum', 'shock', 'pant', 'x', 'laugh', 'fluster', 'shy', 'talk'];
export const BOSS_GLOVES = ['fist', 'point', 'open', 'grip'];
export const BOSS_PROPS = ['thorn', 'spikes', 'chip', 'gold'];
const BOSS_ART_PATHS = {
  boss_body: 'assets/sprites/boss/boss_body.png',
  boss_body_armor: 'assets/sprites/boss/boss_body_armor.png',
  boss_body_pink: 'assets/sprites/boss/boss_body_pink.png',
  bg_boss_stage: 'assets/sprites/boss/bg_boss_stage.jpg',
  ...Object.fromEntries(BOSS_FACES.map((f) => [`boss_face_${f}`, `assets/sprites/boss/boss_face_${f}.png`])),
  ...Object.fromEntries(BOSS_GLOVES.map((g) => [`boss_glove_${g}`, `assets/sprites/boss/boss_glove_${g}.png`])),
  ...Object.fromEntries(BOSS_PROPS.map((k) => [`boss_${k}`, `assets/sprites/boss/boss_${k}.png`]))
};

const SPRITE_PATHS = {
  crab_idle: 'assets/sprites/crab_idle.png',
  crab_happy: 'assets/sprites/crab_happy.png',
  crab_hurt: 'assets/sprites/crab_hurt.png',
  crab_hide: 'assets/sprites/crab_hide.png',
  // Dê vẽ lại bằng SVG (v2) cho toàn game — giữ nguyên tên khóa để mọi màn tự đổi theo
  goat_lazy: 'assets/sprites/v2_goat_lazy.svg',
  goat_eat: 'assets/sprites/v2_goat_eat.svg',
  goat_strain: 'assets/sprites/v2_goat_strain.svg',
  // Súng Tình Yêu vẽ lại bằng SVG (v2, chặng 4) — giữ tên khóa để màn Boss tự đổi theo
  gun_body: 'assets/sprites/v2_gun_body.svg',
  gun_barrel: 'assets/sprites/v2_gun_barrel.svg',
  gun_core: 'assets/sprites/v2_gun_core.svg',
  gun_full: 'assets/sprites/v2_gun_full.svg',

  // v2 — bộ sticker chibi đồng bộ với crab_idle (xem docs/STYLE_GUIDE.md)
  v2_lettuce: 'assets/sprites/v2_lettuce.svg',
  v2_lettuce_god: 'assets/sprites/v2_lettuce_god.svg',
  v2_carrot: 'assets/sprites/v2_carrot.svg',
  v2_oreo: 'assets/sprites/v2_oreo.svg',
  v2_yogurt: 'assets/sprites/v2_yogurt.svg',
  v2_bomb: 'assets/sprites/v2_bomb.svg',
  v2_chili: 'assets/sprites/v2_chili.svg',
  v2_clock: 'assets/sprites/v2_clock.svg',
  v2_heart: 'assets/sprites/v2_heart.svg',
  v2_basket: 'assets/sprites/v2_basket.svg',
  v2_basket_back: 'assets/sprites/v2_basket_back.svg',
  v2_basket_front: 'assets/sprites/v2_basket_front.svg',
  // chặng 2 — Cà rốt 200IQ
  v2_carrot_200iq: 'assets/sprites/v2_carrot_200iq.svg',
  v2_worm: 'assets/sprites/v2_worm.svg',
  v2_worm_happy: 'assets/sprites/v2_worm_happy.svg',
  v2_worm_sleep: 'assets/sprites/v2_worm_sleep.svg',
  v2_worm_angry: 'assets/sprites/v2_worm_angry.svg',
  v2_cloud_empty: 'assets/sprites/v2_cloud_empty.svg',
  v2_cloud_full: 'assets/sprites/v2_cloud_full.svg',
  v2_sun: 'assets/sprites/v2_sun.svg',
  v2_pond: 'assets/sprites/v2_pond.svg',
  v2_soil_dry: 'assets/sprites/v2_soil_dry.svg',
  v2_soil_wet: 'assets/sprites/v2_soil_wet.svg',
  v2_hole: 'assets/sprites/v2_hole.svg',
  v2_leaf: 'assets/sprites/v2_leaf.svg',
  v2_tray: 'assets/sprites/v2_tray.svg',
  // bản không mặt của mồi, dùng ở chặng 2 (chỉ nhân vật có mặt — xem STYLE_GUIDE)
  v2_chili_plain: 'assets/sprites/v2_chili_plain.svg',
  v2_clock_plain: 'assets/sprites/v2_clock_plain.svg',
  v2_oreo_plain: 'assets/sprites/v2_oreo_plain.svg',
  v2_yogurt_plain: 'assets/sprites/v2_yogurt_plain.svg',
  v2_bg_carrot: 'assets/sprites/v2_bg_carrot.svg', // nền chặng 2 (390×844)
  v2_bg_start: 'assets/sprites/v2_bg_start.svg', // nền mở đầu: sân nhà Dê + vườn mây
  v2_bg_catch: 'assets/sprites/v2_bg_catch.svg', // nền chặng 1: rau rơi từ dải vườn mây
  // chặng 3 — Rình đêm (sân khấu giấy cắt + đèn pin)
  // Dê Trộm: nhân vật phản diện chặng 3, KHÁC Dê của Cua (lông xám tím, mặt nạ đen, khăn đỏ)
  v2_thief_run: 'assets/sprites/v2_thief_run.svg',
  v2_thief_sit: 'assets/sprites/v2_thief_sit.svg',
  v2_thief_bush: 'assets/sprites/v2_thief_bush.svg',
  v2_paper_shirt: 'assets/sprites/v2_paper_shirt.svg',
  v2_paper_pants: 'assets/sprites/v2_paper_pants.svg',
  v2_paper_peel: 'assets/sprites/v2_paper_peel.svg',
  v2_hen_sleep: 'assets/sprites/v2_hen_sleep.svg',
  v2_hen_awake: 'assets/sprites/v2_hen_awake.svg',
  v2_farmer: 'assets/sprites/v2_farmer.svg',
  v2_farmer_alert: 'assets/sprites/v2_farmer_alert.svg',
  v2_broccoli_gold: 'assets/sprites/v2_broccoli_gold.svg',
  v2_paper_bush: 'assets/sprites/v2_paper_bush.svg',
  v2_paper_hay: 'assets/sprites/v2_paper_hay.svg',
  v2_paper_scarecrow: 'assets/sprites/v2_paper_scarecrow.svg',
  v2_paper_cloud: 'assets/sprites/v2_paper_cloud.svg',
  v2_paper_cloud_evil: 'assets/sprites/v2_paper_cloud_evil.svg',
  v2_paper_tower: 'assets/sprites/v2_paper_tower.svg',
  // chặng 4 — Đút Dê (hơi thở Dê là luật chơi)
  v2_goat_inhale: 'assets/sprites/v2_goat_inhale.svg',
  v2_goat_exhale: 'assets/sprites/v2_goat_exhale.svg',
  v2_goat_giggle: 'assets/sprites/v2_goat_giggle.svg',
  v2_heart_dark: 'assets/sprites/v2_heart_dark.svg', // điềm báo Boss (cửa sổ chuồng + bản đồ)
  v2_bg_goatpen: 'assets/sprites/v2_bg_goatpen.svg', // nền chặng 4 (390×844)
  ...BOSS_ART_PATHS
};

// SVG được vẽ ra canvas một lần ở độ phân giải này (cạnh dài, px) để drawImage mỗi khung hình nhẹ và nét.
const SVG_RASTER_SIZE = 256;
// Sprite vẽ to trên màn (gò đất, mây, cà rốt chặng 2…) cần ảnh gốc lớn hơn để không mờ trên màn điện thoại DPR 2–3.
const SVG_RASTER_SIZE_BY_KEY = {
  v2_soil_dry: 768,
  v2_soil_wet: 768,
  v2_carrot: 512,
  v2_carrot_200iq: 512,
  v2_cloud_empty: 448,
  v2_cloud_full: 448,
  v2_pond: 448,
  v2_sun: 384,
  v2_leaf: 320,
  v2_tray: 448,
  v2_bg_carrot: 1700, // vẽ tràn màn, DPR tối đa 2 → 844×2
  v2_bg_start: 1700,
  v2_bg_catch: 1700,
  goat_lazy: 384,
  goat_eat: 384,
  goat_strain: 384,
  v2_thief_run: 384,
  v2_thief_sit: 384,
  v2_thief_bush: 320,
  v2_farmer: 320,
  v2_farmer_alert: 320,
  v2_broccoli_gold: 384,
  v2_paper_bush: 320,
  v2_paper_hay: 320,
  v2_paper_scarecrow: 384,
  v2_paper_cloud: 384,
  v2_paper_cloud_evil: 384,
  v2_paper_tower: 640,
  v2_goat_inhale: 384,
  v2_goat_exhale: 384,
  v2_goat_giggle: 384,
  gun_body: 320,
  gun_barrel: 320,
  gun_core: 320,
  gun_full: 512,
  v2_heart_dark: 384,
  v2_lettuce_god: 320,
  v2_bg_goatpen: 1700
};

export class AssetManager {
  constructor() {
    this.images = new Map();
    this.placeholders = new Map();
    this.missingSprites = [];
    this.manifest = { memes: [], memories: [] };
    this.verifiedMemes = [];
    this.verifiedMemories = [];
    this.lastMemeIndex = -1;
    this.memePlaceholders = [];
  }

  async preloadAll() {
    await this._loadManifest();
    await Promise.all([
      this._preloadSprites(),
      this._verifyPersonalMedia()
    ]);
  }

  // Nền dự phòng khi nền SVG của màn thiếu file: đồng cỏ gradient phẳng.
  drawBackground(ctx, key, time = 0, width = 390, height = 844) {
    {
      const g = ctx.createLinearGradient(0, 0, 0, height);
      g.addColorStop(0, '#ffd8ea');
      g.addColorStop(0.45, '#fff6f9');
      g.addColorStop(0.75, '#e8f8d8');
      g.addColorStop(1, '#b8e994');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);

      // Soft sunbeam
      const sun = ctx.createRadialGradient(width * 0.78, 120, 12, width * 0.78, 120, 160);
      sun.addColorStop(0, 'rgba(255, 245, 200, 0.85)');
      sun.addColorStop(1, 'rgba(255, 245, 200, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, width, height * 0.5);

      // Rolling pastel hills
      ctx.fillStyle = '#c8f0a4';
      ctx.beginPath();
      ctx.moveTo(0, 620);
      ctx.quadraticCurveTo(110, 565, 240, 600);
      ctx.quadraticCurveTo(330, 622, width, 580);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#9be06c';
      ctx.beginPath();
      ctx.moveTo(0, 655);
      ctx.quadraticCurveTo(195, 615, width, 655);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();
    }
    return false;
  }

  async _headAssetValid(url, expectedPrefixes) {
    if (!url) return false;
    try {
      const res = await fetch(url, { method: 'HEAD', cache: 'no-cache' });
      if (!res.ok) return false;
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (!contentType) return true;
      return expectedPrefixes.some((p) => contentType.startsWith(p));
    } catch {
      return false;
    }
  }

  async _loadManifest() {
    try {
      const res = await fetch('media-manifest.json', { cache: 'no-cache' });
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (res.ok && contentType.includes('json')) {
        this.manifest = await res.json();
      }
    } catch {
      // Keep default empty manifest
    }
  }

  async _preloadSprites() {
    const entries = Object.entries(SPRITE_PATHS);
    await Promise.all(entries.map(async ([key, src]) => {
      const exists = await this._headAssetValid(src, ['image/']);
      if (!exists) {
        this.missingSprites.push(key);
        return;
      }
      await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          this.images.set(key, src.endsWith('.svg') ? this._rasterizeSvg(img, src, SVG_RASTER_SIZE_BY_KEY[key]) : img);
          resolve();
        };
        img.onerror = () => {
          this.missingSprites.push(key);
          resolve();
        };
        img.src = src;
      });
    }));
    const bossArt = this.missingSprites.filter((k) => k in BOSS_ART_PATHS);
    const others = this.missingSprites.filter((k) => !(k in BOSS_ART_PATHS));
    if (bossArt.length > 0) {
      console.info(`[Assets] Boss: ${bossArt.length}/${Object.keys(BOSS_ART_PATHS).length} ảnh AI chưa có, màn Boss tự vẽ bằng canvas:`, bossArt);
    }
    if (others.length > 0) {
      console.warn(`[Assets] ${others.length} sprite không tải được, đang dùng hình tạm:`, others);
    }
  }

  _rasterizeSvg(img, src, size = SVG_RASTER_SIZE) {
    const ratio = (img.naturalWidth || 1) / (img.naturalHeight || 1);
    const w = ratio >= 1 ? size : Math.round(size * ratio);
    const h = ratio >= 1 ? Math.round(size / ratio) : size;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d').drawImage(img, 0, 0, w, h);
    canvas.src = src; // để DOM <img> (getImageSrc) vẫn dùng được file gốc
    return canvas;
  }

  async _verifyPersonalMedia() {
    const memes = Array.isArray(this.manifest.memes) ? this.manifest.memes : [];
    const memeChecks = await Promise.all(memes.map(async (item) => {
      const ok = await this._headAssetValid(item.src, ['image/']);
      if (!ok) return null;
      const img = await new Promise((resolve) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => resolve(null);
        el.src = item.src;
      });
      return img
        ? {
          src: item.src, caption: item.caption || 'Ủa alo?!', image: img, isPlaceholder: false,
          tags: Array.isArray(item.tags) ? item.tags : [], focus: typeof item.focus === 'number' ? item.focus : 0.5
        }
        : null;
    }));
    this.verifiedMemes = memeChecks.filter(Boolean);

    const memories = Array.isArray(this.manifest.memories) ? this.manifest.memories : [];
    this.verifiedMemories = await Promise.all(memories.map(async (mem) => {
      const expected = mem.type === 'video' ? ['video/'] : ['image/'];
      const available = await this._headAssetValid(mem.src, expected);
      return { ...mem, available };
    }));

    // video trong thư (hồi 3)
    const lv = this.manifest.letterVideo;
    this.letterVideo = null;
    if (lv?.src) {
      const ok = await this._headAssetValid(lv.src, ['video/']);
      const posterOk = lv.poster ? await this._headAssetValid(lv.poster, ['image/']) : false;
      this.letterVideo = { src: lv.src, poster: posterOk ? lv.poster : '', available: ok };
      if (!ok) console.warn('[Assets] chưa có video thư:', lv.src);
    }
  }

  _buildPlaceholderCanvas(key) {
    if (this.placeholders.has(key)) return this.placeholders.get(key);
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 160;
    const c = canvas.getContext('2d');
    c.fillStyle = '#fff3e6';
    c.strokeStyle = '#3d2326';
    c.lineWidth = 10;
    c.beginPath();
    c.arc(80, 80, 66, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = '#ff6b9d';
    c.font = '72px Coiny, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = 8;
    c.strokeText('?', 80, 86);
    c.fillText('?', 80, 86);
    try {
      canvas.src = canvas.toDataURL('image/png');
    } catch {
      canvas.src = '';
    }
    this.placeholders.set(key, canvas);
    return canvas;
  }

  _makeMemeSticker(variantIndex, caption) {
    const canvas = document.createElement('canvas');
    canvas.width = 240;
    canvas.height = 180;
    const c = canvas.getContext('2d');
    const palettes = [
      ['#ffe6ef', '#ff477e'],
      ['#fff3d6', '#ff6b9d'],
      ['#f3e8ff', '#9b5de5'],
      ['#e2f8ea', '#2d6a4f']
    ];
    const [bg, border] = palettes[variantIndex % palettes.length];
    c.fillStyle = bg;
    c.fillRect(0, 0, 240, 180);
    c.strokeStyle = border;
    c.lineWidth = 8;
    c.strokeRect(8, 8, 224, 164);
    c.strokeStyle = '#3d2326';
    c.lineWidth = 5;
    c.strokeRect(3, 3, 234, 174);
    const sprite = this.getImage(variantIndex % 2 === 0 ? 'crab_hurt' : 'goat_strain');
    c.drawImage(sprite, 70, 12, 100, 100);
    c.fillStyle = '#3d2326';
    c.font = '22px Coiny, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(caption, 120, 146);
    try {
      canvas.src = canvas.toDataURL('image/png');
    } catch {
      canvas.src = '';
    }
    return { src: canvas.src, caption, image: canvas, isPlaceholder: true };
  }

  getImage(key) {
    return this.images.get(key) || this._buildPlaceholderCanvas(key);
  }

  // true khi ảnh thật đã tải được (không phải hình giữ chỗ)
  hasImage(key) {
    return this.images.has(key);
  }

  getImageSrc(key) {
    const asset = this.getImage(key);
    return asset.src || '';
  }

  // tag: 'troll' (trêu), 'sulk' (dỗi/mếu), 'cute', 'sticker' (boss dán màn) — khai báo trong media-manifest.json
  getRandomMeme(tag = null) {
    const pool = this.getAllMemes(tag);
    if (pool.length > 0) {
      let idx = Math.floor(Math.random() * pool.length);
      if (pool.length > 1 && pool[idx] === this.lastMeme) idx = (idx + 1) % pool.length;
      this.lastMeme = pool[idx];
      return pool[idx];
    }

    if (this.memePlaceholders.length === 0) {
      const defaults = ['Ủa alo?!', 'Đồ con Dê!', 'Cay hông Bò?', 'Cứu bé Cua!'];
      this.memePlaceholders = defaults.map((cap, i) => this._makeMemeSticker(i, cap));
    }
    let idx = Math.floor(Math.random() * this.memePlaceholders.length);
    if (idx === this.lastMemeIndex) {
      idx = (idx + 1) % this.memePlaceholders.length;
    }
    this.lastMemeIndex = idx;
    return this.memePlaceholders[idx];
  }

  getAllMemes(tag = null) {
    if (!tag) return this.verifiedMemes;
    const tagged = this.verifiedMemes.filter((m) => m.tags?.includes(tag));
    return tagged.length > 0 ? tagged : this.verifiedMemes;
  }

  getMemories() {
    if (this.verifiedMemories.length > 0) return this.verifiedMemories;
    return [1, 2, 3].map((n) => ({
      id: `shard_${n}`,
      type: 'image',
      src: '',
      available: false,
      caption: ''
    }));
  }

  getLetterVideo() {
    return this.letterVideo || { src: '', poster: '', available: false };
  }
}
