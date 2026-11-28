const BACKGROUND_PATHS = {
  bg_start: ['assets/backgrounds/bg_start.jpg', 'assets/backgrounds/bg_start.png'],
  bg_garden: ['assets/backgrounds/bg_garden.jpg', 'assets/backgrounds/bg_garden.png'],
  bg_farm: ['assets/backgrounds/bg_farm.jpg', 'assets/backgrounds/bg_farm.png'],
  bg_boss: ['assets/backgrounds/bg_boss.jpg', 'assets/backgrounds/bg_boss.png'],
  bg_clinic: ['assets/backgrounds/bg_clinic.jpg', 'assets/backgrounds/bg_clinic.png'],
  bg_ending: ['assets/backgrounds/bg_ending.jpg', 'assets/backgrounds/bg_ending.png']
};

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
  veggie_lettuce: 'assets/sprites/veggie_lettuce.png',
  veggie_carrot: 'assets/sprites/veggie_carrot.png',
  veggie_broccoli: 'assets/sprites/veggie_broccoli.png',
  worm_troll: 'assets/sprites/worm_troll.png',
  snack_oreo: 'assets/sprites/snack_oreo.png',
  snack_yogurt: 'assets/sprites/snack_yogurt.png',
  trap_bomb: 'assets/sprites/trap_bomb.png',
  // Súng Tình Yêu vẽ lại bằng SVG (v2, chặng 4) — giữ tên khóa để màn Boss tự đổi theo
  gun_body: 'assets/sprites/v2_gun_body.svg',
  gun_barrel: 'assets/sprites/v2_gun_barrel.svg',
  gun_core: 'assets/sprites/v2_gun_core.svg',
  gun_full: 'assets/sprites/v2_gun_full.svg',
  tool_tweezers: 'assets/sprites/tool_tweezers.png',
  tool_swab: 'assets/sprites/tool_swab.png',
  tool_bandaid: 'assets/sprites/tool_bandaid.png',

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

const PLACEHOLDER_STYLE = {
  crab_idle: { bg: '#ff9ebb', accent: '#ff477e', emoji: '🦀', label: 'Cua' },
  crab_happy: { bg: '#ffb3c6', accent: '#ff0844', emoji: '🥰', label: 'Cua Vui' },
  crab_hurt: { bg: '#ffc2d1', accent: '#9b5de5', emoji: '😵', label: 'Cua Choáng' },
  crab_hide: { bg: '#a7e8bd', accent: '#2b9348', emoji: '🌿', label: 'Cua Núp' },
  goat_lazy: { bg: '#f5ebe0', accent: '#8d6e63', emoji: '🐐', label: 'Dê Lười' },
  goat_eat: { bg: '#ffe5d9', accent: '#ff6b9d', emoji: '😋', label: 'Dê Nhai' },
  goat_strain: { bg: '#ffb5a7', accent: '#ff0844', emoji: '😖', label: 'Dê Rặn' },
  veggie_lettuce: { bg: '#d8f3dc', accent: '#2d6a4f', emoji: '🥬', label: 'Xà Lách' },
  veggie_carrot: { bg: '#ffd6a5', accent: '#f77f00', emoji: '🥕', label: 'Cà Rốt' },
  veggie_broccoli: { bg: '#caffbf', accent: '#38b000', emoji: '🥦', label: 'Bông Cải' },
  worm_troll: { bg: '#ffccd5', accent: '#c9184a', emoji: '🪱', label: 'Sâu Bựa' },
  snack_oreo: { bg: '#e2ece9', accent: '#3d1e36', emoji: '🍪', label: 'Oreo' },
  snack_yogurt: { bg: '#e0fbfc', accent: '#4ea8de', emoji: '🥛', label: 'Sữa Chua' },
  trap_bomb: { bg: '#e5e5e5', accent: '#141118', emoji: '💣', label: 'Bom Troll' },
  gun_body: { bg: '#ffe6f0', accent: '#ff6b9d', emoji: '🔧', label: 'Thân Súng' },
  gun_barrel: { bg: '#ffe6f0', accent: '#ff0844', emoji: '💘', label: 'Nòng Súng' },
  gun_core: { bg: '#f3d5ff', accent: '#9b5de5', emoji: '💎', label: 'Lõi Tim' },
  gun_full: { bg: '#ffd6e8', accent: '#ff0844', emoji: '🔫', label: 'MK-1' },
  tool_tweezers: { bg: '#ffe5ec', accent: '#ff4d6d', emoji: '🔧', label: 'Nhíp' },
  tool_swab: { bg: '#e0f4ff', accent: '#4ea8de', emoji: '🧴', label: 'Sữa Chua' },
  tool_bandaid: { bg: '#ffd6e0', accent: '#ff6b9d', emoji: '🩹', label: 'Băng Keo' }
};

export class AssetManager {
  constructor() {
    this.images = new Map();
    this.backgrounds = new Map();
    this.placeholders = new Map();
    this.missingSprites = [];
    this.manifest = { memes: [], memories: [], easterEgg: {}, endingPhoto: '' };
    this.verifiedMemes = [];
    this.verifiedMemories = [];
    this.lastMemeIndex = -1;
    this.memePlaceholders = [];
    this.endingPhotoSrc = '';
    this.easterVideoAvailable = false;
  }

  async preloadAll() {
    await this._loadManifest();
    await Promise.all([
      this._preloadSprites(),
      this._preloadBackgrounds(),
      this._verifyPersonalMedia()
    ]);
  }

  async _preloadBackgrounds() {
    const entries = Object.entries(BACKGROUND_PATHS);
    await Promise.all(entries.map(async ([key, candidates]) => {
      for (const src of candidates) {
        const exists = await this._headAssetValid(src, ['image/']);
        if (!exists) continue;
        const img = await new Promise((resolve) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = () => resolve(null);
          el.src = src;
        });
        if (img) {
          this.backgrounds.set(key, img);
          break;
        }
      }
    }));
  }

  getBackground(key) {
    return this.backgrounds.get(key) || null;
  }

  drawBackground(ctx, key, time = 0, width = 390, height = 844) {
    const bg = this.getBackground(key);
    if (bg) {
      const scale = Math.max(width / bg.width, height / bg.height);
      const dw = bg.width * scale;
      const dh = bg.height * scale;
      ctx.drawImage(bg, (width - dw) / 2, (height - dh) / 2, dw, dh);
      return true;
    }

    // Scenic multi-layer Cozy fallback while waiting for remaining AI backgrounds
    if (key === 'bg_boss') {
      const g = ctx.createLinearGradient(0, 0, 0, height);
      g.addColorStop(0, '#140c24');
      g.addColorStop(0.55, '#261442');
      g.addColorStop(1, '#1a1025');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 18; i++) {
        const sx = ((i * 83 + 29) % (width - 20)) + 10;
        const sy = ((i * 127 + 41) % (height - 80)) + 20;
        const tw = 0.3 + 0.7 * Math.abs(Math.sin(time * 2 + i));
        ctx.fillStyle = i % 3 === 0 ? `rgba(255, 209, 102, ${0.45 * tw})` : `rgba(199, 125, 255, ${0.5 * tw})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3) + 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (key === 'bg_clinic') {
      const g = ctx.createLinearGradient(0, 0, 0, height);
      g.addColorStop(0, '#fff4f7');
      g.addColorStop(0.55, '#ffe8dc');
      g.addColorStop(1, '#f8d7c4');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(255, 250, 251, 0.55)';
      ctx.beginPath();
      ctx.ellipse(width / 2, height * 0.45, 170, 210, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (key === 'bg_ending') {
      const g = ctx.createLinearGradient(0, 0, 0, height);
      g.addColorStop(0, '#ffd6e8');
      g.addColorStop(0.5, '#ffe5d9');
      g.addColorStop(1, '#fff3d6');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 8; i++) {
        const bx = ((i * 67 + 25) % (width - 40)) + 20;
        const by = ((i * 113) % (height - 100)) + 50 + Math.sin(time + i) * 12;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
        ctx.beginPath();
        ctx.arc(bx, by, 22 + (i % 3) * 12, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // bg_start dreamy morning meadow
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
    this.verifiedMemories = await Promise.all(memories.map(async (mem, idx) => {
      const expected = mem.type === 'video' ? ['video/'] : ['image/'];
      const available = await this._headAssetValid(mem.src, expected);
      return {
        ...mem,
        available,
        placeholderSrc: this._makeMemoryPlaceholder(idx + 1, mem.title || `Mảnh ký ức #${idx + 1}`)
      };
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

    if (this.manifest.endingPhoto) {
      const ok = await this._headAssetValid(this.manifest.endingPhoto, ['image/']);
      this.endingPhotoSrc = ok ? this.manifest.endingPhoto : this._makeEndingPlaceholder();
    } else {
      this.endingPhotoSrc = this._makeEndingPlaceholder();
    }

    if (this.manifest.easterEgg?.featuredVideo) {
      this.easterVideoAvailable = await this._headAssetValid(this.manifest.easterEgg.featuredVideo, ['video/']);
    }
  }

  _buildPlaceholderCanvas(key) {
    if (this.placeholders.has(key)) return this.placeholders.get(key);

    const style = PLACEHOLDER_STYLE[key] || { bg: '#ffe6e6', accent: '#ff6b9d', emoji: '✨', label: key };
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 160;
    const c = canvas.getContext('2d');

    c.fillStyle = style.bg;
    c.beginPath();
    c.arc(80, 80, 68, 0, Math.PI * 2);
    c.fill();

    c.lineWidth = 6;
    c.strokeStyle = '#3d1e36';
    c.stroke();

    c.lineWidth = 4;
    c.strokeStyle = style.accent;
    c.beginPath();
    c.arc(80, 80, 58, 0, Math.PI * 2);
    c.stroke();

    c.font = '56px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(style.emoji, 80, 74);

    c.fillStyle = '#3d1e36';
    c.font = 'bold 16px "Segoe UI", sans-serif';
    c.fillText(style.label, 80, 128);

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
    c.strokeRect(4, 4, 232, 172);
    const sprite = this.getImage(variantIndex % 2 === 0 ? 'crab_hurt' : 'goat_strain');
    c.drawImage(sprite, 70, 12, 100, 100);
    c.fillStyle = '#3d1e36';
    c.font = 'bold 16px "Quicksand", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(caption, 120, 144);
    try {
      canvas.src = canvas.toDataURL('image/png');
    } catch {
      canvas.src = '';
    }
    return { src: canvas.src, caption, image: canvas, isPlaceholder: true };
  }

  _makeMemoryPlaceholder(num, title) {
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 260;
    const c = canvas.getContext('2d');
    const grad = c.createLinearGradient(0, 0, 360, 260);
    grad.addColorStop(0, '#ffd6e8');
    grad.addColorStop(1, '#fff3d6');
    c.fillStyle = grad;
    c.fillRect(0, 0, 360, 260);

    c.drawImage(this.getImage('crab_happy'), 68, 36, 98, 98);
    c.drawImage(this.getImage('goat_lazy'), 194, 36, 98, 98);
    c.fillStyle = '#ff0844';
    c.beginPath();
    c.arc(174, 82, 9, 0, Math.PI * 2);
    c.arc(186, 82, 9, 0, Math.PI * 2);
    c.moveTo(165, 86);
    c.lineTo(180, 104);
    c.lineTo(195, 86);
    c.fill();

    c.fillStyle = '#3d1e36';
    c.font = 'bold 20px "Baloo 2", sans-serif';
    c.textAlign = 'center';
    c.fillText(title, 180, 176);

    c.fillStyle = '#6f4864';
    c.font = '600 13px "Quicksand", sans-serif';
    c.fillText(`Chưa có ảnh/video cho memory_${num}`, 180, 208);
    return canvas.toDataURL('image/png');
  }

  _makeEndingPlaceholder() {
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 240;
    const c = canvas.getContext('2d');
    const grad = c.createLinearGradient(0, 0, 360, 240);
    grad.addColorStop(0, '#ffe6f0');
    grad.addColorStop(1, '#ffe9d6');
    c.fillStyle = grad;
    c.fillRect(0, 0, 360, 240);
    c.drawImage(this.getImage('crab_happy'), 74, 34, 96, 96);
    c.drawImage(this.getImage('goat_lazy'), 190, 34, 96, 96);
    c.fillStyle = '#ff0844';
    c.font = 'bold 19px "Baloo 2", sans-serif';
    c.textAlign = 'center';
    c.fillText('Hồng Anh & Chú Dê Ma Kết', 180, 166);
    c.fillStyle = '#6f4864';
    c.font = '600 12.5px "Quicksand", sans-serif';
    c.fillText('Thả couple_best.jpg để hiện ảnh thật của 2 đứa', 180, 196);
    return canvas.toDataURL('image/png');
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
      title: `Mảnh ký ức #${n}`,
      caption: 'Khoảnh khắc dễ thương của Cua & Dê!',
      placeholderSrc: this._makeMemoryPlaceholder(n, `Mảnh ký ức #${n}`)
    }));
  }

  getLetterVideo() {
    return this.letterVideo || { src: '', poster: '', available: false };
  }

  getEasterEgg() {
    return {
      title: this.manifest.easterEgg?.title || '',
      description: this.manifest.easterEgg?.description || '',
      featuredVideo: this.easterVideoAvailable ? this.manifest.easterEgg?.featuredVideo : null
    };
  }

  getEndingPhoto() {
    return this.endingPhotoSrc || this._makeEndingPlaceholder();
  }
}
