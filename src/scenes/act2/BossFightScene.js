import { BGM_MIX } from '../../config/bgmTracks.js';
import { GAME_WIDTH, GAME_HEIGHT, MOBILE_Y_OFFSET, SCENE_KEYS, BALANCE } from '../../config/gameConfig.js';
import { BOSS_FACES, BOSS_GLOVES, BOSS_PROPS, memeCrop } from '../../core/AssetManager.js';

/**
 * HỒI 2 — BOSS: TIM HẮC HÓA (v2, 2026-11-28)
 *
 * Boss là một con TSUNDERE: miệng đuổi ("cấm qua!", "nghỉ chơi!"), luật chơi lại níu kéo
 * (thanh "rung động" ĐẦY dần thay vì máu tụt, lỡ tay thả tim vàng, hẹo thì lỡ miệng hỏi han).
 *
 * Mỗi phase là một kiểu chơi khác nhau (kiểu Cuphead / Just Shapes & Beats), xen giữa là cảnh boss
 * tự diễn để người chơi rảnh tay ngắm + chuẩn bị tinh thần:
 *  0. MỞ MÀN: đứng ngay trên trang truyện rách cuối chặng 4 → tim xé nốt từng dải → sau trang là sàn đấu
 *     → thoại chặn đường → thẻ tên boss trượt qua → gai giáp bật ra.
 *  1. GIÁP GAI: Cua đi trái-phải trên sàn, MK-1 tự bắn. ĐẠN CHỮ chỉ phun ra từ miệng boss (rơi lượn, xoay
 *     vòng, rụng từng chữ, trườn như rắn — mỗi chữ cái là một ô va chạm sáng đỏ). Gai ném có bóng báo trước,
 *     gai mọc từ sàn có sọc báo trước. Boss "lỡ tay" thả tim vàng → nạp SIÊU ĐẠN (chạm nửa trên màn để bắn).
 *  ↳ Biến hình: giãy đành đạch ("Hứ! Đáng ghéc, nghỉ chơi!") → giáp rơi, tim hóa đỏ → lao xuống GIẬT SÚNG.
 *  2. NHỊP TIM (mất súng): sàn biến mất, Cua đi KHẮP MÀN HÌNH để né. Mỗi nhịp tim phát một vòng sóng có khe
 *     (khe rộng cố định theo px), boss bắn chính khẩu MK-1 vào Cua (vạch ngắm bám theo rồi khóa).
 *     Sàn đấu lắc dần rồi LỘN NGƯỢC; bất ngờ: tim giả chết (đường điện tim phẳng) rồi đập dồn.
 *  ↳ GIÀNH SÚNG: súng quá nhiệt rơi giữa sân → bấm liên tục (bấm chậm thì boss kéo về).
 *  3. CHƠI BẨN (phá bức tường thứ tư): "đang nhập…" rồi xả tràng đạn chữ, ném meme dán che màn (chạm để gạt),
 *     màn hình lật như GƯƠNG, còn 50% thì giả thua: thẻ "THẮNG!" giả y như thẻ thưởng → bị xé toạc.
 *  4. KẾT LIỄU THEO NHỊP: chạm đúng nhịp tim (vòng thu về viền tim), lời thì thầm nhiễu chữ rõ dần.
 *  → Vỏ tim vỡ 3 mảnh, lõi hồng đỏ mặt nói cứng rồi bỏ chạy → nhặt 3 mảnh → truyện Bác sĩ.
 * Hết máu (bất kỳ phase nào): chậm hình, màn xám, điện tim Cua "TÍÍT", boss lỡ miệng hỏi han
 * → tab truyện tranh BƠM MÁU trồi lên (HealStoryScene) → về đúng chỗ cũ, giữ nguyên máu boss.
 */

const CFG = BALANCE.bossFight.v2;
const W = GAME_WIDTH;
const H = GAME_HEIGHT;
const INK = '#3d2326';
const TAU = Math.PI * 2;

const FLOOR_Y = 744;
const CRAB_Y = 706;
const CRAB_SIZE = 82;
const CRAB_R = 19;
const BOSS_HOME = { x: 195, y: 238 };
const BOSS_SIZE = 220;
const FREE_BOX = { x0: 30, x1: W - 30, y0: 120, y1: 800 };
// khung trang truyện của chặng 4 — để khung hình đầu màn Boss nối liền khung hình cuối chặng 4
const PAGE_MAIN = { x: 12, y: 104, w: 366, h: 552 };
const PAGE_TRAY = { x: 12, y: 668, w: 366, h: 158 };
const PAGE_HUD = { x: 18, y: 34, w: 354, h: 58 };
const RIP_HEART = { x: 330, y: 104 + 552 * 0.48, size: 120 };
const STRIPS = 6;

// Đúng đường viền của v2_heart_dark.svg (khung 128) → boss vẽ bằng canvas để đổi màu/mặt/vết nứt mượt.
const HEART_D = 'M64 112 C 38 94, 14 78, 14 52 C 14 32, 30 20, 46 20 C 55 20, 61 25, 64 32 C 67 25, 73 20, 82 20 C 98 20, 114 32, 114 52 C 114 78, 90 94, 64 112 Z';
const HEART = new Path2D(HEART_D);
// Gai giáp: [x, y, góc hướng ra ngoài] trên viền tim
const SPIKES = [
  [30, 27, -2.35], [46, 20, -1.75], [82, 20, -1.4], [98, 27, -0.8], [14, 52, Math.PI],
  [114, 52, 0], [24, 84, 2.45], [104, 84, 0.7], [64, 112, Math.PI / 2], [64, 31, -Math.PI / 2]
];
const BASE_CRACK = [[64, 32], [58, 46], [68, 56], [60, 70], [66, 80]];
const EXTRA_CRACKS = [
  [[40, 26], [44, 40], [36, 52], [42, 60]],
  [[94, 30], [88, 44], [97, 56]],
  [[66, 80], [56, 92], [63, 104]],
  [[18, 58], [32, 64], [27, 78]],
  [[110, 60], [96, 70], [102, 84]]
];
// 3 mảnh vỏ khi vỡ (khung 128)
const SHARD_POLYS = [
  [[0, 0], [52, 0], [46, 40], [56, 70], [46, 128], [0, 128]],
  [[52, 0], [84, 0], [78, 50], [90, 80], [80, 128], [46, 128], [56, 70], [46, 40]],
  [[84, 0], [128, 0], [128, 128], [80, 128], [90, 80], [78, 50]]
];
const SHARD_CX = [26, 66, 104];
const DARK = ['#6a3a6e', '#46284f', '#2a1830'];
const RED = ['#ff7d8e', '#e8344f', '#9e1435'];
const PINK = ['#ffc6d6', '#ff98b6', '#ff6b9d'];
const GOLD = ['#fff0b3', '#ffd166', '#ffb703'];
const HAND = new Path2D('M13 6.5a2.5 2.5 0 0 1 5 0V14h1.5a2.3 2.3 0 0 1 2.3 2.3V17h1.2a2.2 2.2 0 0 1 2.2 2.2v3.6c0 4.2-3.4 7.2-7.8 7.2h-2.1c-3.1 0-5.4-1.6-7.2-4.6l-2.3-3.7a2.1 2.1 0 0 1 3.4-2.5L13 21V6.5Z');
const GLITCH_CHARS = '▓▒░#%&@*?!';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const easeOutBack = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOut = (t) => 1 - (1 - t) * (1 - t);
function wrapAngle(a) {
  while (a > Math.PI) a -= TAU;
  while (a < -Math.PI) a += TAU;
  return a;
}
function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}
function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mixHex(a, b, t) {
  const A = hexRgb(a);
  const B = hexRgb(b);
  return `rgb(${Math.round(lerp(A[0], B[0], t))},${Math.round(lerp(A[1], B[1], t))},${Math.round(lerp(A[2], B[2], t))})`;
}
// form 0 = tím đen (giáp), 1 = đỏ (lõi), 2 = hồng (lõi thật, đỏ mặt)
function formPalette(f) {
  if (f <= 1) return DARK.map((c, i) => mixHex(c, RED[i], clamp(f, 0, 1)));
  return RED.map((c, i) => mixHex(c, PINK[i], clamp(f - 1, 0, 1)));
}
function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
function distToSeg(px, py, x0, y0, x1, y1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const L = dx * dx + dy * dy || 1;
  const t = clamp(((px - x0) * dx + (py - y0) * dy) / L, 0, 1);
  return Math.hypot(px - (x0 + dx * t), py - (y0 + dy * t));
}

export class BossFightScene {
  constructor(app) {
    this.app = app;
    this.unsubs = [];
    this.tasks = [];
    this.paused = false;
  }

  // ───────────────────────── vòng đời ─────────────────────────

  enter(params = {}) {
    this.content = this.app.content.act2.bossFight;
    this.S = this.content.stamps;
    this.L = this.content.lines;
    this.paused = false;
    this.done = false;
    this.time = 0;
    this.stateT = 0;
    this.tasks = [];
    this.hitStop = 0;
    this.ptr = { down: false, x: W / 2, y: H * 0.8, ax: 0, ay: 0, cx: 0, cy: 0 };
    this.crab = {
      x: W / 2, y: CRAB_Y, tx: W / 2, ty: CRAB_Y, vx: 0, hp: CFG.crabHp, iFrames: 0, hurt: 0,
      free: false, gun: true, fire: 0, super: 0, superT: 0, superSaid: false, squash: 0,
      visible: true, walk: null, tween: null, happy: 0
    };
    this.boss = {
      x: BOSS_HOME.x, y: BOSS_HOME.y, size: BOSS_SIZE, form: 0, formTarget: 0, face: 'smug', rot: 0,
      sx: 1, sy: 1, pulse: 0, hitFlash: 0, shake: 0, spikes: SPIKES.map(() => false), cracks: 0,
      arms: null, legs: null, gun: false, gunAng: 0, gunHot: 0, hp: CFG.p1Hp, maxHp: CFG.p1Hp,
      visible: true, tween: null, mode: 'idle', modeT: 0, talk: 0, glow: 0, spin: 0
    };
    this.shots = [];
    this.foes = [];
    this.spikeZones = [];
    this.golds = [];
    this.stickers = [];
    this.stamps = [];
    this.hands = [];
    this.shards = [];
    this.debris = [];
    this.speech = null;
    this.typing = null;
    this.flyGun = null;
    this.intro = null;
    this.title = null;
    this.beat = null;
    this.tug = null;
    this.fake = null;
    this.fin = null;
    this.ko = null;
    this.koA = 0;
    this.world = { rot: 0, flip: 0, flipTarget: 0, mx: 1, mirrorT: 0, mirrorWarn: 0, mirrorCd: 0 };
    this.floorA = 1;
    this.floorTarget = 1;
    this.ecgA = 0;
    this.ecgTarget = 0;
    this.ecgFlat = false;
    this.bgSpeed = 1;
    this.pulse = 0;
    this.glitch = 0;
    this.badFlash = 0;
    this.whiteFlash = 0;
    this.progress = 0;
    this.progressShown = 0;
    this.healPop = 0;
    this.slowBeat = 0;
    this.recentTexts = [];
    this.taught = {};
    this.firstHitSaid = false;
    this.stats = {
      shots: 0, hits: 0, crabHits: 0, kos: 0, golds: 0, supers: 0, taps: 0, tugTaps: 0, yanks: 0,
      finishGood: 0, finishMiss: 0, flicked: 0, phase: {}
    };
    this.k = Math.min(2, this.app.engine?.dpr || 1);
    this.mctx = makeCanvas(8, 8).getContext('2d');
    this.bgCv = this._buildBg();
    this.art = this._loadArt();
    this.pageCv = this._buildPage();
    this.crabCv = {};
    this.memeImgs = new Map();
    this.bgShapes = Array.from({ length: 14 }, (_, i) => ({
      x: rand(0, W), y: rand(0, H), r: rand(18, 70), kind: i % 3, spin: rand(-0.6, 0.6), speed: rand(8, 22), rot: rand(0, TAU)
    }));

    this.unsubs.push(
      this.app.input.onPointerDown((pos) => this._onDown(pos)),
      this.app.input.onPointerMove((pos) => this._onMove(pos)),
      this.app.input.onPointerUp((pos) => this._onUp(pos))
    );

    const byPhase = { 1: 'intro', 2: 'p2', 3: 'p3', 4: 'finish' };
    this._jumpTo(params.start || byPhase[params.startPhase] || 'intro');
  }

  pause() {
    this.paused = true;
    this.ptr.down = false;
  }

  resume(result = {}) {
    this.paused = false;
    if (result?.healed && this.ko) this._afterHeal();
  }

  exit() {
    this.app.audio?.setBgmLevel?.('bossScene', 1, 0);
    for (const u of this.unsubs) u?.();
    this.unsubs = [];
    this.tasks = [];
  }

  // Lối vào cho DevTools / bot (?dev=1): 'intro' | 'p1' | 'p2' | 'tug' | 'p3' | 'finish'
  _jumpTo(name) {
    const b = this.boss;
    if (name === 'intro') {
      this._startIntro();
      return;
    }
    if (name === 'p1') {
      this._startP1();
      return;
    }
    // các phase sau: giáp đã vỡ, tim đỏ
    b.form = b.formTarget = 1;
    b.spikes = SPIKES.map(() => false);
    if (name === 'p2' || name === 'tug') {
      this.progress = 0.34;
      this.floorA = this.floorTarget = 0;
      this.ecgA = this.ecgTarget = 1;
      this.crab.free = true;
      this.crab.gun = false;
      this.crab.y = this.crab.ty = 600;
      b.gun = true;
      if (name === 'p2') this._startP2();
      else {
        this.progress = 0.66;
        this._startTug();
      }
    } else if (name === 'p3') {
      this.progress = 0.66;
      this._startP3();
    } else {
      this.progress = 1;
      this._startCut34();
    }
  }

  // ───────────────────────── tiện ích ─────────────────────────

  _after(sec, fn) {
    this.tasks.push({ t: sec, fn });
  }

  _setState(name) {
    const tracks = {
      intro: 'bgm_05_boss_p1', p1: 'bgm_05_boss_p1',
      p2: 'bgm_06_boss_p2', tug: 'bgm_06_boss_p2',
      p3: 'bgm_07_boss_p3', cut34: 'bgm_08_boss_last', finish: 'bgm_08_boss_last'
    };
    if (tracks[name]) this.app.audio?.playBgm?.(tracks[name]);
    if (name !== 'ko') {
      const level = name === 'fake' ? 0
        : ['intro', 'cut12', 'cut23', 'cut34', 'outro'].includes(name) ? BGM_MIX.bossCutDuck : 1;
      this.app.audio?.setBgmLevel?.('bossScene', level);
    }
    this.state = name;
    this.stateT = 0;
  }

  _img(key) {
    return this.app.assets.getImage(key);
  }

  _slot(name, opts) {
    this.app.audio?.playSlot?.(name, opts);
  }

  _shake(i, d) {
    this.app.shake?.(i, d);
  }

  _stamp(text, x, y, { size = 46, color = '#ffffff', life = 1.2, burst = false, rise = 14 } = {}) {
    if (!text) return;
    this.mctx.font = `${size}px Coiny, sans-serif`;
    const half = Math.min(W / 2 - 10, this.mctx.measureText(text).width / 2 + 14);
    this.stamps.push({ text, x, y, size, color, life, age: 0, rot: rand(-0.12, 0.12), half, burst, seed: Math.random() * 10, rise });
  }

  _verb(text, y = 470) {
    this._stamp(text, W / 2, y, { size: 62, color: '#ffd166', life: 1.6, burst: true, rise: 0 });
  }

  _say(text, life = 2.6) {
    if (!text) return;
    this.speech = { text, t: 0, life };
    this.boss.talk = Math.min(life, 1.2);
  }

  _hand(kind, life, x = W / 2, y = 560) {
    this.hands.push({ kind, t: 0, life, x, y });
  }

  _mouth() {
    const b = this.boss;
    const s = b.size / 128;
    return { x: b.x, y: b.y + 22 * s };
  }

  _gunTip() {
    const b = this.boss;
    const s = b.size / 128;
    const hx = b.x + (112 - 64 + Math.cos(b.gunAng) * 18) * s;
    const hy = b.y + (64 - 66 + Math.sin(b.gunAng) * 18) * s;
    return { x: hx + Math.cos(b.gunAng) * 46 * s, y: hy + Math.sin(b.gunAng) * 46 * s };
  }

  // tọa độ thế giới → màn hình (sàn đấu có thể xoay / lật gương)
  _toScreen(x, y) {
    const w = this.world;
    let dx = (x - W / 2) * w.mx;
    let dy = y - H / 2;
    const c = Math.cos(w.rot);
    const s = Math.sin(w.rot);
    return { x: W / 2 + dx * c - dy * s, y: H / 2 + dx * s + dy * c };
  }

  _screenDeltaToWorld(dx, dy) {
    const c = Math.cos(-this.world.rot);
    const s = Math.sin(-this.world.rot);
    return { x: dx * c - dy * s, y: dx * s + dy * c };
  }

  _playing() {
    return this.state === 'p1' || this.state === 'p2' || this.state === 'p3';
  }

  _clearFoes(sparkle = true) {
    if (sparkle) {
      for (const f of this.foes) {
        if (f.type === 'text') {
          for (const g of f.glyphs) if (g.r > 0 && g.py > -40 && g.py < H + 40) this.app.particles?.emitSparkles?.(g.px, g.py, 2, '#ff8fab');
        } else if (f.x !== undefined) {
          this.app.particles?.emitSparkles?.(f.x, f.y, 3, '#ff8fab');
        }
      }
    }
    this.foes = [];
    this.spikeZones = [];
    this.golds = [];
    this.typing = null;
  }

  // mảnh giáp văng ra (ảnh AI `boss_chip` nếu có, không thì hạt có sẵn)
  _armorBurst(x, y, n) {
    const chip = this.art?.props?.chip;
    if (!chip) {
      this.app.particles?.emitArmorShards?.(x, y, n + 1);
      return;
    }
    for (let i = 0; i < n; i++) {
      this.debris.push({ x, y, vx: rand(-220, 220), vy: rand(-380, -120), rot: rand(0, TAU), vr: rand(-9, 9), t: 0, size: rand(18, 32) });
    }
  }

  _clearStickers() {
    for (const s of this.stickers) {
      if (s.state !== 'flick') {
        s.state = 'flick';
        s.vx = (s.x < W / 2 ? -1 : 1) * rand(300, 500);
        s.vy = rand(-500, -300);
        s.vr = rand(-6, 6);
      }
    }
  }

  // ───────────────────────── nhập liệu ─────────────────────────

  _onDown(pos) {
    if (this.paused) return;
    this.stats.taps += 1;
    const p = this.ptr;
    p.down = true;
    p.x = pos.x;
    p.y = pos.y;
    p.ax = pos.x;
    p.ay = pos.y;
    p.cx = this.crab.tx;
    p.cy = this.crab.ty;

    if (this.state === 'p3' && this._tapSticker(pos.x, pos.y)) return;
    if (this.state === 'fake') {
      if (this.fake?.card && this.fake.rip < 0 && this.fake.t > 1.4) this._ripFake();
      return;
    }
    if (this.state === 'tug') {
      this._tugTap();
      return;
    }
    if (this.state === 'finish') {
      this._judgeFinish();
      return;
    }
    if ((this.state === 'p1' || this.state === 'p3') && this.crab.gun && this.crab.super >= 1 && pos.y < 600) {
      this._fireSuper();
    }
  }

  _onMove(pos) {
    if (this.paused) return;
    this.ptr.x = pos.x;
    this.ptr.y = pos.y;
  }

  _onUp() {
    this.ptr.down = false;
  }

  // ───────────────────────── vòng lặp ─────────────────────────

  update(dt) {
    if (this.paused) return;
    this._updateStamps(dt);
    if (this.hitStop > 0) {
      this.hitStop -= dt;
      return;
    }
    this.time += dt;
    this.stateT += dt;
    for (const task of this.tasks.slice()) {
      task.t -= dt;
      if (task.t <= 0) {
        const i = this.tasks.indexOf(task);
        if (i >= 0) this.tasks.splice(i, 1);
        task.fn();
      }
    }

    this.pulse = Math.max(0, this.pulse - dt * 2.6);
    this.badFlash = Math.max(0, this.badFlash - dt * 2.2);
    this.whiteFlash = Math.max(0, this.whiteFlash - dt * 1.8);
    this.glitch = Math.max(0, this.glitch - dt);
    this.healPop = Math.max(0, this.healPop - dt);
    this.floorA += (this.floorTarget - this.floorA) * (1 - Math.exp(-4 * dt));
    this.ecgA += (this.ecgTarget - this.ecgA) * (1 - Math.exp(-4 * dt));
    this.progressShown += (this.progress - this.progressShown) * (1 - Math.exp(-5 * dt));
    this.koA += ((this.ko ? 1 : 0) - this.koA) * (1 - Math.exp(-(this.ko ? 2.5 : 6) * dt));
    if (this.speech) {
      this.speech.t += dt;
      if (this.speech.t >= this.speech.life) this.speech = null;
    }
    for (const h of this.hands) h.t += dt;
    this.hands = this.hands.filter((h) => h.t < h.life);
    this._updateBg(dt);

    if (this.state === 'ko') {
      this.ko.t += dt;
      this._updateBossAnim(dt);
      return;
    }

    this._updateWorld(dt);
    this._updateCrab(dt);
    this._updateBossAnim(dt);
    this._updateFlyGun(dt);

    switch (this.state) {
      case 'intro': this._updateIntro(dt); break;
      case 'p1': this._updateP1(dt); break;
      case 'p2': this._updateP2(dt); break;
      case 'tug': this._updateTug(dt); break;
      case 'p3': this._updateP3(dt); break;
      case 'fake': this._updateFake(dt); break;
      case 'finish': this._updateFinish(dt); break;
      case 'pick': this._updatePick(dt); break;
      default: break;
    }

    this._updateShots(dt);
    this._updateFoes(dt);
    this._updateSpikes(dt);
    this._updateGolds(dt);
    this._updateStickers(dt);
    this._updateShards(dt);
    for (const d of this.debris) {
      d.t += dt;
      d.vy += 1100 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.rot += d.vr * dt;
    }
    this.debris = this.debris.filter((d) => d.t < 1.4 && d.y < H + 40);
  }

  _updateStamps(dt) {
    for (const s of this.stamps) s.age += dt;
    this.stamps = this.stamps.filter((s) => s.age < s.life);
  }

  _updateBg(dt) {
    const sp = this.bgSpeed * (1 + this.pulse * 2);
    for (const s of this.bgShapes) {
      s.y -= s.speed * sp * dt;
      s.rot += s.spin * dt * (1 + this.pulse);
      if (s.y < -s.r * 2) {
        s.y = H + s.r * 2;
        s.x = rand(0, W);
      }
    }
  }

  _updateWorld(dt) {
    const w = this.world;
    w.flip += (w.flipTarget - w.flip) * (1 - Math.exp(-3.2 * dt));
    if (this.state === 'p2' && this.beat) {
      const u = clamp((this.beat.i / CFG.p2Beats) * 1.6, 0, 1);
      w.rot = w.flip + CFG.swayMax * Math.sin(this.stateT * 0.55) * u;
    } else {
      w.rot = w.flip + (w.rot - w.flip) * Math.exp(-3 * dt);
    }
    // gương: báo trước rồi lật
    w.mirrorCd = Math.max(0, w.mirrorCd - dt);
    if (w.mirrorWarn > 0) {
      w.mirrorWarn -= dt;
      if (w.mirrorWarn <= 0) w.mirrorT = CFG.mirrorSeconds;
    } else if (w.mirrorT > 0) {
      w.mirrorT -= dt;
    }
    const target = w.mirrorT > 0 ? -1 : 1;
    w.mx += (target - w.mx) * (1 - Math.exp(-9 * dt));
  }

  // ───────────────────────── Cua ─────────────────────────

  _updateCrab(dt) {
    const c = this.crab;
    c.iFrames = Math.max(0, c.iFrames - dt);
    c.hurt = Math.max(0, c.hurt - dt);
    c.squash = Math.max(0, c.squash - dt * 3);
    c.happy = Math.max(0, c.happy - dt);
    const px = c.x;
    if (c.tween) {
      const tw = c.tween;
      tw.t += dt;
      const e = easeInOut(clamp(tw.t / tw.dur, 0, 1));
      c.x = c.tx = lerp(tw.fx, tw.x, e);
      c.y = c.ty = lerp(tw.fy, tw.y, e) - Math.sin(Math.PI * e) * (tw.hop || 0);
      if (tw.t >= tw.dur) c.tween = null;
    } else if (this._crabControllable()) {
      const p = this.ptr;
      if (p.down) {
        if (c.free) {
          const d = this._screenDeltaToWorld(p.x - p.ax, p.y - p.ay);
          c.tx = clamp(p.cx + d.x, FREE_BOX.x0, FREE_BOX.x1);
          c.ty = clamp(p.cy + d.y, FREE_BOX.y0, FREE_BOX.y1);
        } else {
          c.tx = clamp(p.cx + (p.x - p.ax), 34, W - 34);
          c.ty = CRAB_Y;
        }
      }
      const k = 1 - Math.exp(-18 * dt);
      c.x += (c.tx - c.x) * k;
      c.y += (c.ty - c.y) * k;
    }
    c.vx = (c.x - px) / Math.max(dt, 1e-4);

    // MK-1 tự bắn
    if (c.gun && (this.state === 'p1' || this.state === 'p3')) {
      c.fire += dt;
      while (c.fire >= CFG.fireInterval) {
        c.fire -= CFG.fireInterval;
        this.shots.push({ x: c.x + rand(-3, 3), y: c.y - 62 });
        this.stats.shots += 1;
      }
    }
    if (c.superT > 0) {
      c.superT -= dt;
      const b = this.boss;
      if (Math.abs(b.x - c.x) < 34 + b.size * 0.42) this._hitBoss(CFG.superDps * dt, false);
      if (Math.random() < 0.6) this.app.particles?.emitSparkles?.(c.x + rand(-26, 26), rand(80, c.y - 60), 2, '#ffd166');
    }
  }

  _crabControllable() {
    return this.state === 'p1' || this.state === 'p2' || this.state === 'p3' || this.state === 'pick';
  }

  _hurtCrab() {
    const c = this.crab;
    if (c.iFrames > 0 || !this._playing()) return;
    c.hp -= 1;
    c.iFrames = CFG.iFrames;
    c.hurt = 0.5;
    c.squash = 0.6;
    this.badFlash = 1;
    this.hitStop = 0.07;
    this.stats.crabHits += 1;
    this._shake(9, 0.3);
    const sp = this._toScreen(c.x, c.y - 60);
    this._stamp(pick(this.S.hit), sp.x, sp.y, { size: 40, color: '#ff4d4d', life: 0.8 });
    this._slot('crab_hit');
    if (c.hp <= 0) this._startKo();
  }

  _fireSuper() {
    const c = this.crab;
    if (c.super < 1 || c.superT > 0) return;
    c.super = 0;
    c.superT = CFG.superSeconds;
    c.superSaid = false;
    this.stats.supers += 1;
    this._clearFoes(true);
    this._shake(10, 0.5);
    this.whiteFlash = 0.5;
    this._stamp(this.S.superFire, c.x, c.y - 140, { size: 56, color: '#ffd166', life: 1.0, burst: true });
    this._slot('super_fire');
  }

  _addSuper(v) {
    const c = this.crab;
    if (!c.gun) return;
    const before = c.super;
    c.super = Math.min(1, c.super + v);
    if (before < 1 && c.super >= 1 && !c.superSaid) {
      c.superSaid = true;
      this._slot('super_ready');
      this._stamp(this.S.superReady, W / 2, 520, { size: 48, color: '#ffd166', life: 1.2, burst: true });
      if (!this.taught.super) {
        this.taught.super = true;
        this._hand('tap', 2.4, W / 2 + 60, 330);
        this._stamp(this.S.tap, W / 2 + 60, 270, { size: 40, color: '#ffd166', life: 2.2 });
      }
    }
  }

  // ───────────────────────── boss ─────────────────────────

  _bossTween(x, y, dur, { hop = 0, ease = easeInOut } = {}) {
    const b = this.boss;
    b.tween = { fx: b.x, fy: b.y, x, y, t: 0, dur, hop, ease };
  }

  _updateBossAnim(dt) {
    const b = this.boss;
    b.pulse = Math.max(0, b.pulse - dt * 3.2);
    b.hitFlash = Math.max(0, b.hitFlash - dt * 6);
    b.shake = Math.max(0, b.shake - dt);
    b.talk = Math.max(0, b.talk - dt);
    b.gunHot = Math.max(0, b.gunHot - dt * 0.2);
    b.modeT += dt;
    b.form += (b.formTarget - b.form) * (1 - Math.exp(-2.2 * dt));
    if (b.tween) {
      const tw = b.tween;
      tw.t += dt;
      const e = tw.ease(clamp(tw.t / tw.dur, 0, 1));
      b.x = lerp(tw.fx, tw.x, e);
      b.y = lerp(tw.fy, tw.y, e) - Math.sin(Math.PI * clamp(tw.t / tw.dur, 0, 1)) * tw.hop;
      if (tw.t >= tw.dur) b.tween = null;
    }
    if (b.mode === 'tantrum') {
      const t = b.modeT;
      b.rot = Math.sin(t * 15) * 0.38;
      b.y = 470 - Math.abs(Math.sin(t * 8.5)) * 46;
      b.x = 195 + Math.sin(t * 3.1) * 40;
      const f = Math.sin(t * 22);
      b.arms = [f * 1.1 - 0.4, -f * 1.1 - 0.4];
      b.legs = [Math.PI / 2 + f * 0.9, Math.PI / 2 - f * 0.9];
      b.sx = 1 + Math.sin(t * 17) * 0.06;
      b.sy = 1 - Math.sin(t * 17) * 0.06;
      if (Math.random() < 0.35) this.app.particles?.emitSparkles?.(b.x + rand(-60, 60), b.y - 20, 1, '#8fd3ff');
    } else if (b.mode === 'spin') {
      b.rot += dt * 14;
    } else if (b.mode === 'pant') {
      b.sx = 1 + Math.sin(this.time * 5) * 0.04;
      b.sy = 1 - Math.sin(this.time * 5) * 0.05;
    } else {
      b.rot += (0 - b.rot) * (1 - Math.exp(-8 * dt));
      b.sx += (1 - b.sx) * (1 - Math.exp(-8 * dt));
      b.sy += (1 - b.sy) * (1 - Math.exp(-8 * dt));
    }
  }

  _hitBoss(dmg, fromShot = true) {
    const b = this.boss;
    if (this.state !== 'p1' && this.state !== 'p3') return;
    b.hp -= dmg;
    b.hitFlash = Math.max(b.hitFlash, fromShot ? 0.35 : 0.55);
    b.shake = Math.max(b.shake, 0.08);
    if (fromShot) {
      this.stats.hits += 1;
      this._addSuper(CFG.superPerHit);
      if (!this.firstHitSaid && this.state === 'p1' && b.hp < b.maxHp * 0.9) {
        this.firstHitSaid = true;
        this._say(this.L.firstHit, 2.4);
        b.face = 'hurt';
        this._after(1.2, () => {
          if (this.state === 'p1') b.face = 'angry';
        });
        this._slot('boss_line_hit');
      }
    }
    const ratio = clamp(b.hp / b.maxHp, 0, 1);
    if (this.state === 'p1') {
      this.progress = (1 - ratio) * 0.34;
      // gai giáp gãy dần theo máu
      const want = Math.ceil(ratio * SPIKES.length);
      let alive = b.spikes.filter(Boolean).length;
      for (let i = 0; i < SPIKES.length && alive > want; i++) {
        if (b.spikes[i]) {
          b.spikes[i] = false;
          alive -= 1;
          const s = b.size / 128;
          const px = b.x + (SPIKES[i][0] - 64) * s;
          const py = b.y + (SPIKES[i][1] - 66) * s;
          this._armorBurst(px, py, 5);
          this._slot('boss_armor', { volume: 0.5 });
        }
      }
      b.cracks = (1 - ratio) * 0.6;
    } else {
      this.progress = 0.66 + (1 - ratio) * 0.34;
      b.cracks = 0.4 + (1 - ratio) * 0.6;
    }
  }

  // ───────────────────────── 0. MỞ MÀN ─────────────────────────

  _startIntro() {
    this._setState('intro');
    const b = this.boss;
    b.x = RIP_HEART.x;
    b.y = RIP_HEART.y;
    b.size = RIP_HEART.size;
    b.face = 'smug';
    this.crab.visible = false;
    this.crab.x = this.crab.tx = -80;
    this.intro = { strips: Array.from({ length: STRIPS }, () => -1), drift: Array.from({ length: STRIPS }, () => rand(-1, 1)) };
    this.bgSpeed = 0.5;

    this._after(0.45, () => {
      b.pulse = 1;
      this.app.audio?.play?.('soundHeartbeat', { volume: 0.8 });
      this._stamp(this.S.beat, 300, 250, { size: 50, color: '#ff4d4d', life: 0.9, burst: true });
    });
    const order = [5, 4, 3, 2, 1, 0];
    const times = [1.0, 1.35, 1.62, 1.86, 2.06, 2.24];
    order.forEach((idx, n) => this._after(times[n], () => {
      this.intro.strips[idx] = 0;
      this._shake(n < 3 ? 9 : 4, 0.2);
      b.pulse = 1;
      if (n < 3) {
        this._slot('boss_rip');
        this._stamp(this.S.rip, (idx + 0.5) * (W / STRIPS), rand(200, 420), { size: 54, color: '#ffffff', life: 0.8, burst: true });
      }
    }));
    this._after(2.7, () => {
      this._bossTween(BOSS_HOME.x, BOSS_HOME.y, 0.75, { hop: 60 });
      b.sizeTween = { from: b.size, to: BOSS_SIZE, t: 0, dur: 0.75 };
    });
    this._after(3.0, () => {
      this.crab.visible = true;
      this.crab.tween = { fx: -80, fy: CRAB_Y, x: W / 2, y: CRAB_Y, t: 0, dur: 0.9, hop: 0 };
    });
    this._after(3.6, () => {
      this._say(this.L.block, 2.6);
      this._slot('boss_line_block');
    });
    this._after(6.4, () => {
      this.title = { t: 0, dur: 2.6 };
      this._slot('boss_title');
    });
    this._after(9.1, () => {
      b.face = 'angry';
      SPIKES.forEach((_, i) => this._after(i * 0.07, () => {
        b.spikes[i] = true;
        b.pulse = 0.6;
        if (i % 3 === 0) this._slot('boss_armor', { volume: 0.6 });
      }));
      this._stamp(this.S.armor, BOSS_HOME.x, BOSS_HOME.y - 120, { size: 48, color: '#ff8fab', life: 1.0, burst: true });
      this._shake(6, 0.4);
    });
    this._after(9.7, () => {
      this._say(this.L.dare, 2.4);
      this._slot('boss_line_dare');
    });
    this._after(12.3, () => this._startP1());
  }

  _updateIntro(dt) {
    const it = this.intro;
    for (let i = 0; i < STRIPS; i++) if (it.strips[i] >= 0) it.strips[i] += dt;
    const b = this.boss;
    if (b.sizeTween) {
      const st = b.sizeTween;
      st.t += dt;
      b.size = lerp(st.from, st.to, easeOutBack(clamp(st.t / st.dur, 0, 1)));
      if (st.t >= st.dur) b.sizeTween = null;
    }
    if (this.title) this.title.t += dt;
    if (!b.tween && this.stateT > 3.5) b.y = BOSS_HOME.y + Math.sin(this.time * 1.6) * 8;
  }

  // ───────────────────────── 1. GIÁP GAI ─────────────────────────

  _startP1() {
    this._setState('p1');
    const b = this.boss;
    this.intro = null;
    this.title = null;
    b.size = BOSS_SIZE;
    b.x = BOSS_HOME.x;
    b.y = BOSS_HOME.y;
    b.hp = b.maxHp = CFG.p1Hp;
    b.form = b.formTarget = 0;
    b.spikes = SPIKES.map(() => true);
    b.face = 'angry';
    this.crab.visible = true;
    this.crab.gun = true;
    this.crab.free = false;
    this.crab.y = this.crab.ty = CRAB_Y;
    this.floorA = this.floorTarget = 1;
    this.bgSpeed = 1;
    this.atk = { t: 1.4, gold: CFG.p1GoldEvery * 0.55 };
    this.p1Start = this.time;

    this._verb(this.S.shoot);
    this._hand('slide', 3.2, W / 2, CRAB_Y + 70);
  }

  _updateP1(dt) {
    const b = this.boss;
    if (!b.tween) {
      b.x = 195 + 108 * Math.sin(this.stateT * 0.75);
      b.y = BOSS_HOME.y + 12 * Math.sin(this.stateT * 1.6);
    }
    this.slowBeat += dt;
    if (this.slowBeat > 0.85) {
      this.slowBeat = 0;
      b.pulse = 0.5;
      this.pulse = Math.max(this.pulse, 0.35);
    }
    const ratio = clamp(b.hp / b.maxHp, 0, 1);
    this.atk.t -= dt;
    if (this.atk.t <= 0) {
      this._p1Attack(ratio);
      this.atk.t = lerp(CFG.p1AttackEvery[1], CFG.p1AttackEvery[0], ratio);
    }
    this.atk.gold -= dt;
    if (this.atk.gold <= 0) {
      this.atk.gold = CFG.p1GoldEvery;
      this._dropGold();
    }
    if (b.hp <= 0) this._startCut12();
  }

  _p1Attack(ratio) {
    const low = ratio < 0.5;
    const r = Math.random();
    if (r < 0.45) this._atkText(low ? 2 : 1);
    else if (r < 0.73) this._atkThorns(low ? 5 : 4);
    else this._atkSpikes(low ? 3 : 2);
  }

  _pickText() {
    const all = this.content.texts;
    let s = pick(all);
    for (let n = 0; n < 6 && this.recentTexts.includes(s); n++) s = pick(all);
    this.recentTexts.push(s);
    if (this.recentTexts.length > 6) this.recentTexts.shift();
    return s;
  }

  _atkText(n, { spread = 0, patterns = null } = {}) {
    for (let i = 0; i < n; i++) {
      this._after(i * 0.45, () => {
        if (!this._playing() && this.state !== 'p3') return;
        const str = this._pickText();
        const long = [...str].length > 9;
        const pat = patterns ? pick(patterns) : long ? pick(['snake', 'spin', 'spill']) : pick(['drop', 'wave', 'spin']);
        const m = this._mouth();
        const vx = spread ? (i - (n - 1) / 2) * spread : (this.crab.x - m.x) * 0.22;
        this._spawnText(str, m.x, m.y + 10, pat, { vx });
        this.boss.talk = 0.35;
        this._slot('boss_text', { volume: 0.6 });
      });
    }
  }

  _spawnText(str, x, y, pattern, { vx = 0, size = rand(CFG.textSize[0], CFG.textSize[1]) } = {}) {
    const m = this.mctx;
    m.font = `${size}px Coiny, sans-serif`;
    const glyphs = [];
    let ox = 0;
    for (const ch of [...str]) {
      const w = m.measureText(ch).width;
      glyphs.push({ ch, w, ox: ox + w / 2, r: ch === ' ' ? 0 : size * 0.33, px: x, py: y, rot: 0, x, y, vx: 0, vy: 0, vr: 0, delay: 0 });
      ox += w;
    }
    const total = ox;
    glyphs.forEach((g) => (g.ox -= total / 2));
    const f = {
      type: 'text', str, glyphs, size, pattern, t: 0, x, y, x0: x, vx, vy: rand(CFG.textFall[0], CFG.textFall[1]),
      spin: (Math.random() < 0.5 ? -1 : 1) * rand(0.9, 1.5), total, seed: Math.random() * 10,
      amp: rand(60, 110), freq: rand(1.6, 2.3)
    };
    if (pattern === 'spill') {
      glyphs.forEach((g, i) => {
        g.x = x;
        g.y = y;
        g.vx = rand(-60, 60) + g.ox * 0.9 + vx;
        g.vy = rand(-220, -120);
        g.vr = rand(-3, 3);
        g.delay = i * 0.07;
      });
    }
    this.foes.push(f);
  }

  _atkThorns(n) {
    const b = this.boss;
    b.shake = 0.3;
    b.arms = [-0.9, -0.9];
    b.gloves = ['open', 'open'];
    this._after(0.5, () => {
      if (this.state === 'p1') b.arms = null;
    });
    this._slot('boss_thorn', { volume: 0.7 });
    const xs = [clamp(this.crab.x + rand(-20, 20), 30, W - 30)];
    for (let i = 1; i < n; i++) {
      let x = 0;
      for (let tries = 0; tries < 12; tries++) {
        x = rand(30, W - 30);
        if (xs.every((o) => Math.abs(o - x) > 56)) break;
      }
      xs.push(x);
    }
    xs.forEach((tx, i) => {
      this.foes.push({ type: 'thorn', x0: b.x + rand(-40, 40), y0: b.y - 30, tx, t: -i * 0.12, dur: CFG.thornFlight + rand(-0.1, 0.15), x: b.x, y: b.y, rot: 0 });
    });
  }

  _atkSpikes(n) {
    this._slot('boss_spike', { volume: 0.6 });
    const zones = [];
    const wZ = 84;
    const first = clamp(this.crab.x - wZ / 2, 6, W - 6 - wZ);
    zones.push([first, first + wZ]);
    for (let i = 1; i < n; i++) {
      for (let tries = 0; tries < 20; tries++) {
        const x0 = rand(6, W - 6 - wZ);
        if (zones.every(([a, b]) => x0 + wZ < a - 70 || x0 > b + 70)) {
          zones.push([x0, x0 + wZ]);
          break;
        }
      }
    }
    for (const [x0, x1] of zones) this.spikeZones.push({ x0, x1, t: 0 });
  }

  _dropGold() {
    const m = this._mouth();
    this.golds.push({ x: m.x, y: m.y + 20, vx: rand(-40, 40), vy: 70, t: 0 });
    this.boss.face = 'fluster';
    this._after(0.9, () => {
      if (this.state === 'p1' || this.state === 'p3') this.boss.face = this.state === 'p1' ? 'angry' : 'smug';
    });
  }

  // ───────────────────────── biến hình 1 → 2 ─────────────────────────

  _startCut12() {
    this._setState('cut12');
    const b = this.boss;
    const c = this.crab;
    this.stats.phase.p1 = +(this.time - this.p1Start).toFixed(1);
    this.app.state?.recordBossPhase1Time?.(this.time - this.p1Start);
    this._clearFoes(true);
    c.superT = 0;
    this.shots = [];
    this.hitStop = 0.25;
    this.whiteFlash = 0.7;
    this._shake(12, 0.5);
    this.progress = 0.34;
    b.face = 'hurt';
    b.cracks = 0.8;
    this._stamp(this.S.crack, b.x, b.y - 110, { size: 60, color: '#ff4d4d', life: 1.0, burst: true });
    b.spikes.forEach((on, i) => {
      if (on) {
        b.spikes[i] = false;
        const s = b.size / 128;
        this._armorBurst(b.x + (SPIKES[i][0] - 64) * s, b.y + (SPIKES[i][1] - 66) * s, 5);
      }
    });

    this._after(0.6, () => {
      b.mode = 'tantrum';
      b.modeT = 0;
      b.gloves = ['fist', 'fist'];
      b.face = 'tantrum';
      b.formTarget = 1;
      this._say(this.L.tantrum, 2.6);
      this._slot('boss_line_tantrum');
    });
    this._after(0.95, () => this._stamp(this.S.tantrum, 110, 380, { size: 42, color: '#8fd3ff', life: 1.0, burst: true }));
    this._after(1.9, () => this._stamp(this.S.tantrum, 280, 360, { size: 42, color: '#8fd3ff', life: 1.0, burst: true }));
    this._after(3.4, () => {
      b.mode = 'idle';
      b.face = 'smug';
      b.arms = [0.6, 0.6];
      b.gloves = ['open', 'open'];
      b.legs = null;
      b.cracks = 0.3;
      this._bossTween(c.x, CRAB_Y - 150, 0.35, { ease: easeOut });
    });
    this._after(3.8, () => {
      this._stamp(this.S.grab, c.x, CRAB_Y - 200, { size: 56, color: '#ffffff', life: 0.9, burst: true });
      this._slot('boss_grab');
      this._shake(8, 0.3);
      c.gun = false;
      c.hurt = 0.6;
      this.flyGun = { fx: c.x, fy: c.y - 40, tx: b.x + 60, ty: b.y, t: 0, dur: 0.3, spin: 1, then: 'boss' };
      this._after(0.25, () => this._stamp(this.S.what, c.x, CRAB_Y - 70, { size: 40, color: '#ffd166', life: 1.2 }));
    });
    this._after(4.3, () => this._bossTween(195, 250, 0.6, { hop: 30 }));
    this._after(4.7, () => {
      this._say(this.L.steal, 2.2);
      this._slot('boss_line_steal');
    });
    this._after(5.6, () => {
      this.floorTarget = 0;
      this.ecgTarget = 1;
      c.free = true;
      c.tween = { fx: c.x, fy: c.y, x: c.x, y: 600, t: 0, dur: 0.8, hop: 30 };
    });
    this._after(7.0, () => this._startP2());
  }

  _updateFlyGun(dt) {
    const g = this.flyGun;
    if (!g) return;
    g.t += dt;
    if (g.t >= g.dur) {
      this.flyGun = null;
      if (g.then === 'boss') this.boss.gun = true;
      else if (g.then === 'crab') this.crab.gun = true;
      else if (g.then === 'ground') this.tug && (this.tug.gunDown = true);
    }
  }

  // ───────────────────────── 2. NHỊP TIM (mất súng) ─────────────────────────

  _startP2() {
    this._setState('p2');
    const b = this.boss;
    b.gun = true;
    b.face = 'smug';
    b.arms = [0.5, 0.3];
    b.gloves = ['fist', 'grip'];
    b.mode = 'idle';
    b.cracks = 0.3;
    this.crab.free = true;
    this.crab.gun = false;
    this.bgSpeed = 3;
    this.beat = { i: 0, next: 0.8, flat: 0 };
    this.p2Start = this.time;
    this._verb(this.S.dodge);
    this._hand('circle', 3.2, W / 2, 640);
  }

  _beatPeriod(i) {
    const u = clamp(i / CFG.p2Beats, 0, 1);
    return 60 / lerp(CFG.p2Bpm[0], CFG.p2Bpm[1], u);
  }

  _updateP2(dt) {
    const b = this.boss;
    const bt = this.beat;
    if (!b.tween) {
      b.x = 195 + 46 * Math.sin(this.stateT * 0.9);
      b.y = 250 + 18 * Math.sin(this.stateT * 1.7);
    }
    // MK-1 trong tay boss luôn chĩa về phía Cua
    const tip = this._gunTip();
    const want = Math.atan2(this.crab.y - tip.y, this.crab.x - tip.x);
    b.gunAng += wrapAngle(want - b.gunAng) * (1 - Math.exp(-6 * dt));
    b.arms = [0.5 + Math.sin(this.time * 3) * 0.2, b.gunAng];

    if (bt.flat > 0) {
      bt.flat -= dt;
      if (bt.flat <= 0) {
        this.ecgFlat = false;
        b.face = 'angry';
        this._stamp(this.S.beat, b.x, b.y - 130, { size: 64, color: '#ff4d4d', life: 1.0, burst: true });
        this._shake(10, 0.4);
        [0, 0.2, 0.4].forEach((t) => this._after(t, () => {
          if (this.state !== 'p2') return;
          this.boss.pulse = 1;
          this.pulse = 1;
          this.app.audio?.play?.('soundHeartbeat', { volume: 0.9 });
          this._spawnRing(t === 0.2 ? 60 : 110);
        }));
        bt.next = 1.0;
      }
      return;
    }
    bt.next -= dt;
    if (bt.next <= 0) {
      this._onBeat();
      bt.next += this._beatPeriod(bt.i);
    }
  }

  _onBeat() {
    const bt = this.beat;
    const b = this.boss;
    bt.i += 1;
    b.pulse = 1;
    this.pulse = 1;
    this.app.audio?.play?.('soundHeartbeat', { volume: 0.7 });
    this.progress = 0.34 + 0.32 * clamp(bt.i / CFG.p2Beats, 0, 1);
    if (bt.i >= CFG.p2Beats) {
      this._startTug();
      return;
    }
    if (bt.i === CFG.flatAtBeat) {
      bt.flat = CFG.flatSeconds;
      this.ecgFlat = true;
      b.face = 'x';
      this._stamp(this.S.flat, W / 2, 560, { size: 44, color: '#7cf7c0', life: 1.6 });
      this._slot('boss_flat');
      return;
    }
    if (bt.i === CFG.flipAtBeat) {
      this.world.flipTarget = Math.PI;
      this._stamp(this.S.flip, W / 2, 470, { size: 58, color: '#7cd3ff', life: 1.2, burst: true });
      this._slot('boss_flip');
    }
    if (bt.i === CFG.flipEndBeat) this.world.flipTarget = 0;
    const ringNow = bt.i < CFG.ringEveryBeatFrom ? bt.i % 2 === 0 : true;
    if (ringNow && bt.i >= 2) this._spawnRing();
    if (bt.i % 8 === 7) this._after(0.22, () => this.state === 'p2' && this._spawnRing(70));
    if (bt.i > 4 && bt.i % CFG.beamEvery === 2) this._spawnBeam();
  }

  _spawnRing(minOff = 0) {
    const b = this.boss;
    const c = this.crab;
    const u = clamp(this.beat.i / CFG.p2Beats, 0, 1);
    const d = Math.max(140, Math.hypot(c.x - b.x, c.y - b.y));
    const toCrab = Math.atan2(c.y - b.y, c.x - b.x);
    // khe trôi dần từ khe vòng trước (đọc được đường đi), nhưng không bao giờ nằm đúng chỗ Cua đang đứng
    const prev = this.beat.gapAng ?? toCrab;
    const need = Math.max(40, minOff);
    // khe phải nằm TRONG sân (chỗ Cua tới được) ở đúng khoảng cách Cua đang đứng
    const reachable = (a) => {
      const px = b.x + Math.cos(a) * d;
      const py = b.y + Math.sin(a) * d;
      return px > FREE_BOX.x0 + 30 && px < FREE_BOX.x1 - 30 && py > FREE_BOX.y0 + 30 && py < FREE_BOX.y1 - 30;
    };
    const fix = (a) => {
      const offPx = wrapAngle(a - toCrab) * d;
      return Math.abs(offPx) < need ? toCrab + (offPx >= 0 ? 1 : -1) * (need / d) : a;
    };
    const step = (rand(-1, 1) * lerp(CFG.ringGapDrift[0], CFG.ringGapDrift[1], u)) / d;
    const tries = [prev + step, prev - step, toCrab + need / d, toCrab - need / d, toCrab + (need * 2) / d, toCrab - (need * 2) / d];
    let ang = fix(tries[0]);
    for (const a of tries) {
      const cand = fix(a);
      if (reachable(cand)) {
        ang = cand;
        break;
      }
    }
    this.beat.gapAng = ang;
    this.foes.push({
      type: 'ring', cx: b.x, cy: b.y, r: b.size * 0.4, speed: lerp(CFG.ringSpeed[0], CFG.ringSpeed[1], u),
      gapAng: ang, gapW: CFG.ringGap, thick: CFG.ringThick
    });
  }

  _spawnBeam() {
    const tip = this._gunTip();
    this.foes.push({ type: 'beam', t: 0, x0: tip.x, y0: tip.y, ang: Math.atan2(this.crab.y - tip.y, this.crab.x - tip.x) });
    this.boss.face = 'smug';
  }

  // ───────────────────────── GIÀNH SÚNG ─────────────────────────

  _startTug() {
    this._setState('tug');
    const b = this.boss;
    this._clearFoes(true);
    this.world.flipTarget = 0;
    this.ecgFlat = false;
    this.stats.phase.p2 = this.p2Start ? +(this.time - this.p2Start).toFixed(1) : null;
    this.progress = 0.66;
    this.tug = { v: CFG.tugStart, phase: 'hot', taps: 0, gunDown: false, jolt: 0, pullT: 0 };
    b.gunHot = 1;
    b.face = 'shock';
    b.arms = [0.5, b.gunAng];
    this._stamp(this.S.hot, b.x + 60, b.y - 90, { size: 52, color: '#ffb703', life: 1.2, burst: true });
    this._say(this.L.hot, 1.8);
    this._slot('boss_line_hot');
    this.crab.tween = { fx: this.crab.x, fy: this.crab.y, x: 112, y: 560, t: 0, dur: 1.1, hop: 30 };
    this._after(1.3, () => {
      const tip = this._gunTip();
      b.gun = false;
      b.arms = [-1.2, -1.2];
      b.gloves = ['open', 'open'];
      this.flyGun = { fx: tip.x, fy: tip.y, tx: W / 2, ty: 548, t: 0, dur: 0.6, spin: 3, then: 'ground', hop: 140 };
    });
    this._after(1.9, () => {
      this._bossTween(282, 520, 0.5, { hop: 40 });
      b.face = 'angry';
      this._shake(6, 0.3);
    });
    this._after(2.5, () => {
      this.tug.phase = 'pull';
      this._verb(this.S.mash, 400);
      this._hand('tap', 2.6, W / 2, 700);
    });
  }

  _tugTap() {
    const tg = this.tug;
    if (!tg || tg.phase !== 'pull') return;
    tg.v += CFG.tugTap;
    tg.taps += 1;
    tg.jolt = 1;
    this.stats.tugTaps += 1;
    this.crab.squash = 0.25;
    this._slot('tug_tap', { volume: 0.45 });
    if (tg.taps % 6 === 0) this._shake(3, 0.1);
    if (tg.v >= 1) this._startCut23();
  }

  _updateTug(dt) {
    const tg = this.tug;
    const b = this.boss;
    tg.jolt = Math.max(0, tg.jolt - dt * 6);
    if (tg.phase !== 'pull') return;
    tg.pullT += dt;
    b.arms = [0.12 + Math.sin(this.time * 20) * 0.06, 0.7];
    b.gloves = ['grip', 'fist'];
    b.rot = 0.18 + Math.sin(this.time * 18) * 0.03;
    // boss mệt dần → người bấm chậm vẫn thắng, chỉ lâu hơn
    tg.v -= CFG.tugPull * Math.max(0.4, 1 - tg.pullT * 0.03) * dt;
    if (tg.v <= CFG.tugYankAt) {
      tg.v = CFG.tugAfterYank;
      this.stats.yanks += 1;
      this.crab.hurt = 0.5;
      this.crab.squash = 0.8;
      this._shake(8, 0.3);
      this._stamp(this.S.yank, b.x - 40, b.y - 90, { size: 50, color: '#ff4d4d', life: 0.9, burst: true });
      this._slot('tug_yank');
    }
  }

  // ───────────────────────── 2 → 3 ─────────────────────────

  _startCut23() {
    this._setState('cut23');
    const b = this.boss;
    const c = this.crab;
    this.tug.phase = 'won';
    this._stamp(this.S.regain, W / 2, 470, { size: 58, color: '#ffd166', life: 1.3, burst: true });
    this._slot('gun_back');
    this._shake(10, 0.4);
    this.whiteFlash = 0.4;
    this.flyGun = { fx: W / 2, fy: 548, tx: c.x, ty: c.y - 40, t: 0, dur: 0.35, spin: 2, then: 'crab' };
    b.mode = 'spin';
    b.face = 'shock';
    b.arms = [-1, -1];
    this._bossTween(BOSS_HOME.x, BOSS_HOME.y, 0.9, { hop: 80 });
    this._after(0.9, () => {
      b.mode = 'idle';
      b.rot = 0;
      b.face = 'fluster';
      b.arms = [1.1, 1.1];
      b.gloves = ['open', 'open'];
      this._say(this.L.lend, 2.2);
      this._slot('boss_line_lend');
      this.floorTarget = 1;
      this.ecgTarget = 0;
      this.bgSpeed = 1;
      c.free = false;
      c.tween = { fx: c.x, fy: c.y, x: W / 2, y: CRAB_Y, t: 0, dur: 0.8, hop: 50 };
      this.tug = null;
    });
    this._after(3.3, () => {
      b.face = 'angry';
      b.arms = null;
      b.formTarget = 1.2;
      this.glitch = 0.9;
      this._shake(8, 0.5);
      this._say(this.L.dirty, 2.4);
      this._slot('boss_line_dirty');
    });
    this._after(6.0, () => this._startP3());
  }

  // ───────────────────────── 3. CHƠI BẨN ─────────────────────────

  _startP3() {
    this._setState('p3');
    const b = this.boss;
    b.hp = b.maxHp = CFG.p3Hp;
    b.face = 'smug';
    b.form = b.formTarget = 1.2;
    b.gun = false;
    b.arms = null;
    b.cracks = 0.4;
    b.mode = 'idle';
    if (!b.tween) this._bossTween(BOSS_HOME.x, BOSS_HOME.y, 0.5);
    const c = this.crab;
    c.gun = true;
    c.free = false;
    c.ty = CRAB_Y;
    if (!c.tween) c.y = CRAB_Y;
    this.floorA = this.floorTarget = 1;
    this.ecgTarget = 0;
    this.bgSpeed = 1;
    this.atk = { t: 1.5 };
    this.fakeDone = false;
    this.p3Start = this.time;

    this._verb(this.S.shoot);
  }

  _updateP3(dt) {
    const b = this.boss;
    if (!b.tween) {
      b.x = 195 + 118 * Math.sin(this.stateT * 0.9);
      b.y = 230 + 16 * Math.sin(this.stateT * 2.1);
    }
    this.slowBeat += dt;
    if (this.slowBeat > 0.7) {
      this.slowBeat = 0;
      b.pulse = 0.5;
      this.pulse = Math.max(this.pulse, 0.35);
    }
    if (this.typing) {
      this.typing.t -= dt;
      b.talk = 0.2;
      if (this.typing.t <= 0) {
        this.typing = null;
        this._atkText(3, { spread: 70, patterns: ['drop', 'wave', 'snake', 'spill'] });
      }
    }
    const ratio = clamp(b.hp / b.maxHp, 0, 1);
    this.atk.t -= dt;
    if (this.atk.t <= 0) {
      this._p3Attack();
      this.atk.t = lerp(CFG.p3AttackEvery[1], CFG.p3AttackEvery[0], ratio);
    }
    if (!this.fakeDone && ratio <= CFG.fakeWinAt) this._startFake();
    else if (b.hp <= 0) this._startCut34();
  }

  _p3Attack() {
    const live = this.stickers.filter((s) => s.state !== 'flick').length;
    const options = [['typing', 0.32], ['spill', 0.16], ['spikes', 0.16]];
    if (live < CFG.maxStickers) options.push(['stickers', 0.2]);
    if (this.world.mirrorT <= 0 && this.world.mirrorWarn <= 0 && this.world.mirrorCd <= 0) options.push(['mirror', 0.14]);
    const sum = options.reduce((a, o) => a + o[1], 0);
    let r = Math.random() * sum;
    let kind = options[0][0];
    for (const [k, w] of options) {
      r -= w;
      if (r <= 0) {
        kind = k;
        break;
      }
    }
    if (kind === 'typing') {
      this.typing = { t: 0.95 };
      this._slot('boss_typing', { volume: 0.6 });
    } else if (kind === 'spill') {
      this._atkText(1, { patterns: ['spill', 'snake'] });
    } else if (kind === 'spikes') {
      this._atkSpikes(2);
    } else if (kind === 'stickers') {
      this._throwStickers(Math.min(2, CFG.maxStickers - live));
    } else {
      this.world.mirrorWarn = CFG.mirrorWarn;
      this.world.mirrorCd = CFG.mirrorSeconds + 6;
      this._stamp(this.S.mirror, W / 2, 470, { size: 56, color: '#7cd3ff', life: 1.2, burst: true });
      this._slot('mirror_on');
    }
  }

  _memeImg() {
    const meme = this.app.assets.getRandomMeme?.('sticker');
    if (!meme?.src) return { img: null, caption: 'meme' };
    if (meme.image) return { img: meme.image, caption: meme.caption || '', focus: meme.focus ?? 0.5 };
    let img = this.memeImgs.get(meme.src);
    if (!img) {
      img = new Image();
      img.src = meme.src;
      this.memeImgs.set(meme.src, img);
    }
    return { img, caption: meme.caption || '' };
  }

  _throwStickers(n) {
    const b = this.boss;
    b.arms = [-1, -1];
    b.gloves = ['open', 'open'];
    this._after(0.5, () => {
      if (this.state === 'p3') b.arms = null;
    });
    for (let i = 0; i < n; i++) {
      const m = this._memeImg();
      const from = this._toScreen(b.x, b.y);
      this.stickers.push({
        x: from.x, y: from.y, fx: from.x, fy: from.y, tx: rand(95, W - 95), ty: rand(310, 560), t: -i * 0.2,
        state: 'fly', rot: rand(-0.3, 0.3), size: rand(118, 146), img: m.img, caption: m.caption, focus: m.focus ?? 0.5, life: CFG.stickerLife,
        vx: 0, vy: 0, vr: 0, slap: 0
      });
    }
  }

  _tapSticker(x, y) {
    for (let i = this.stickers.length - 1; i >= 0; i--) {
      const s = this.stickers[i];
      if (s.state !== 'stuck') continue;
      if (Math.abs(x - s.x) < s.size * 0.56 && Math.abs(y - s.y) < s.size * 0.62) {
        s.state = 'flick';
        s.vx = (x < s.x ? 1 : -1) * rand(380, 560);
        s.vy = rand(-520, -360);
        s.vr = rand(-8, 8);
        this.stats.flicked += 1;
        this.app.state?.bump?.('memesFlicked');
        this._slot('sticker_flick', { volume: 0.7 });
        this._stamp(this.S.flick, s.x, s.y - 40, { size: 34, color: '#ffd166', life: 0.6 });
        return true;
      }
    }
    return false;
  }

  _updateStickers(dt) {
    for (const s of this.stickers) {
      if (s.state === 'fly') {
        s.t += dt;
        if (s.t < 0) continue;
        const e = clamp(s.t / 0.45, 0, 1);
        s.x = lerp(s.fx, s.tx, easeOut(e));
        s.y = lerp(s.fy, s.ty, easeOut(e)) - Math.sin(Math.PI * e) * 80;
        if (e >= 1) {
          s.state = 'stuck';
          s.slap = 1;
          this._slot('sticker_slap', { volume: 0.7 });
          this._stamp(this.S.slap, s.x, s.y - s.size * 0.5, { size: 34, color: '#ffffff', life: 0.6 });
          this._shake(4, 0.15);
          if (!this.taught.sticker) {
            this.taught.sticker = true;
            this._hand('tap', 2.2, s.x, s.y + 10);
            this._stamp(this.S.flick, s.x, s.y + s.size * 0.5 + 24, { size: 40, color: '#ffd166', life: 2.0 });
          }
        }
      } else if (s.state === 'stuck') {
        s.slap = Math.max(0, s.slap - dt * 4);
        s.life -= dt;
        if (s.life <= 0) {
          s.state = 'flick';
          s.vx = 0;
          s.vy = 60;
          s.vr = rand(-1, 1);
        }
      } else {
        s.vy += 1400 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.rot += s.vr * dt;
      }
    }
    this.stickers = this.stickers.filter((s) => s.state !== 'flick' || s.y < H + 200);
  }

  _startFake() {
    this.fakeDone = true;
    this._setState('fake');
    const b = this.boss;
    this._clearFoes(true);
    this._clearStickers();
    this.world.mirrorT = 0;
    this.world.mirrorWarn = 0;
    this.crab.superT = 0;
    this.shots = [];
    b.face = 'x';
    b.hitFlash = 1;
    this._shake(10, 0.4);
    this.whiteFlash = 0.6;
    this._bossTween(195, 430, 0.7, { hop: 40 });

    this.fake = { t: 0, card: false, rip: -1 };
    this._after(0.8, () => {
      this.fake.card = true;
      this.crab.happy = 3;
      this._slot('fake_win');
    });
  }

  _updateFake(dt) {
    const fk = this.fake;
    fk.t += dt;
    if (fk.rip >= 0) fk.rip += dt;
    else if (fk.card && fk.t >= 3.2) this._ripFake();
  }

  _ripFake() {
    const fk = this.fake;
    const b = this.boss;
    fk.rip = 0;
    this.crab.happy = 0;
    this._slot('fake_rip');
    this._shake(12, 0.5);
    this._stamp(this.S.rip, W / 2, 330, { size: 60, color: '#ffffff', life: 0.9, burst: true });
    b.face = 'laugh';
    b.arms = [-1.3, -1.3];
    b.gloves = ['open', 'open'];
    this._bossTween(195, 300, 0.4, { hop: 0, ease: easeOut });
    this._say(this.L.fakeWin, 2.2);
    this._slot('boss_line_fake');
    b.hp = Math.min(b.maxHp, b.hp + b.maxHp * CFG.fakeWinRegain);
    this.progress = 0.66 + (1 - b.hp / b.maxHp) * 0.34;
    this._after(2.4, () => {
      this.fake = null;
      this._setState('p3');
      b.face = 'smug';
      b.arms = null;
      this.atk = { t: 1.0 };
      this._bossTween(BOSS_HOME.x, BOSS_HOME.y, 0.5);
    });
  }

  // ───────────────────────── 3 → 4: kiệt sức ─────────────────────────

  _startCut34() {
    this._setState('cut34');
    const b = this.boss;
    this.stats.phase.p3 = this.p3Start ? +(this.time - this.p3Start).toFixed(1) : null;
    this._clearFoes(true);
    this._clearStickers();
    this.world.mirrorT = 0;
    this.world.mirrorWarn = 0;
    this.crab.superT = 0;
    this.crab.gun = true;
    this.crab.free = false;
    this.shots = [];
    this.hitStop = 0.25;
    this.whiteFlash = 0.8;
    this._shake(12, 0.5);
    this.progress = 1;
    this.floorA = this.floorTarget = 1;
    this.ecgTarget = 0;
    b.form = b.formTarget = 1.25;
    b.face = 'pant';
    b.mode = 'pant';
    b.cracks = 1;
    b.gun = false;
    b.arms = [1.2, 1.2];
    b.gloves = ['open', 'open'];
    this._bossTween(195, 330, 0.8, { hop: 30 });

    this._after(1.0, () => {
      this._say(this.L.tired, 2.6);
      this._slot('boss_line_tired');
      b.face = 'fluster';
    });
    this._after(3.6, () => {
      b.face = 'pant';
      this._startFinish();
    });
  }

  // ───────────────────────── 4. KẾT LIỄU THEO NHỊP ─────────────────────────

  _startFinish() {
    this._setState('finish');
    const period = 60 / CFG.finishBpm;
    this.fin = { hits: 0, period, phase: 0, beatIdx: 0, judged: -1, reveal: 0, glitchT: 0, scramble: 0, chars: '' };
    this._verb(this.S.rhythm, 520);
    this._hand('beat', period * 5, W / 2 + 110, 720);
  }

  _updateFinish(dt) {
    const f = this.fin;
    const b = this.boss;
    f.phase += dt;
    if (f.phase >= f.period) {
      f.phase -= f.period;
      f.beatIdx += 1;
      b.pulse = 1;
      this.pulse = 0.8;
      this.app.audio?.play?.('soundHeartbeat', { volume: 0.8 });
    }
    f.reveal += (f.hits / CFG.finishHits - f.reveal) * (1 - Math.exp(-6 * dt));
    f.glitchT -= dt;
    if (f.glitchT <= 0) {
      f.glitchT = rand(1.4, 2.4);
      this.app.audio?.play?.('soundGlitch', { volume: 0.35 });
    }
    f.scramble -= dt;
    if (f.scramble <= 0) {
      f.scramble = 0.08;
      const txt = [...this.content.whisper];
      const shown = Math.floor(f.reveal * txt.length);
      f.chars = txt.map((ch, i) => (i < shown || ch === ' ' || ch === '.' ? ch : GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)])).join('');
    }
  }

  _judgeFinish() {
    const f = this.fin;
    if (!f) return;
    const b = this.boss;
    const d = Math.min(f.phase, f.period - f.phase);
    const beatId = f.phase < f.period / 2 ? f.beatIdx : f.beatIdx + 1;
    if (d <= CFG.finishWindow && beatId !== f.judged) {
      f.judged = beatId;
      f.hits += 1;
      this.stats.finishGood += 1;
      b.hitFlash = 0.8;
      b.shake = 0.15;
      b.cracks = 1 + f.hits * 0.1;
      this._shake(5 + f.hits * 0.6, 0.2);
      this._slot('finish_hit', { volume: 0.8 });
      const word = f.hits % 2 ? this.S.crack : this.S.beat;
      this._stamp(word, b.x + rand(-90, 90), b.y - rand(90, 130), { size: 44 + f.hits * 2, color: '#ffffff', life: 0.7, burst: true });
      this.app.particles?.emitSparkles?.(b.x, b.y, 10, '#ffd166');
      if (f.hits >= CFG.finishHits) this._startOutro();
    } else {
      f.hits = Math.max(0, f.hits - CFG.finishMissPenalty);
      this.stats.finishMiss += 1;
      this._slot('finish_miss', { volume: 0.5 });
      this._stamp(this.S.miss, W / 2 + rand(-60, 60), 690, { size: 30, color: '#9b8aa6', life: 0.5 });
    }
  }

  // ───────────────────────── KẾT: vỡ vỏ, lõi bỏ chạy, nhặt mảnh ─────────────────────────

  _startOutro() {
    this._setState('outro');
    const b = this.boss;
    this.fin = null;
    this.hitStop = 0.3;
    this.whiteFlash = 1;
    this._shake(16, 0.7);
    this._slot('boss_shatter');
    const s = b.size / 128;
    this.shards = SHARD_POLYS.map((_, i) => ({
      i, x: b.x + (SHARD_CX[i] - 64) * s, y: b.y, vx: (i - 1) * rand(110, 150), vy: rand(-420, -320), rot: 0, vr: (i - 1 || 0.5) * rand(2, 4),
      landX: [96, 195, 294][i], landed: false, picked: false, fly: -1, glow: 0
    }));
    this.app.particles?.emitHearts?.(b.x, b.y, 18);
    this.app.particles?.emitSparkles?.(b.x, b.y, 24, '#ffd166');
    b.mode = 'idle';
    b.form = b.formTarget = 2;
    b.size = 70;
    b.sizeTween = { from: 70, to: 104, t: 0, dur: 0.6 };
    b.cracks = 0;
    b.face = 'blush';
    b.arms = [1.3, 1.3];
    b.gloves = ['open', 'open'];
    b.legs = null;
    this._after(1.2, () => {
      this._say(this.L.yield, 2.6);
      this._slot('boss_line_yield');
    });
    this._after(4.0, () => {
      this._say(this.L.dropped, 3.0);
      this._slot('boss_line_drop');
      b.arms = [-0.4, 1.5];
      b.gloves = ['point', 'open'];
    });
    this._after(7.2, () => {
      this.speech = null;
      this._stamp(this.S.flee, b.x + 40, b.y - 70, { size: 50, color: '#ff8fab', life: 0.9, burst: true });
      this._slot('boss_flee');
      b.face = 'blush';
      b.legs = [Math.PI / 2 - 0.6, Math.PI / 2 + 0.6];
      this._bossTween(W + 120, -120, 0.65, { ease: (t) => t * t });
      b.flee = true;
    });
    this._after(8.0, () => {
      this._setState('pick');
      b.visible = false;
      this._verb(this.S.pick, 520);
      this._hand('slide', 2.8, W / 2, CRAB_Y + 70);
    });
  }

  _updateShards(dt) {
    const b = this.boss;
    if (b.sizeTween && this.state !== 'intro') {
      const st = b.sizeTween;
      st.t += dt;
      b.size = lerp(st.from, st.to, easeOutBack(clamp(st.t / st.dur, 0, 1)));
      if (st.t >= st.dur) b.sizeTween = null;
    }
    if (this.state === 'outro' && !b.tween && !b.flee) b.y = 330 + Math.sin(this.time * 2) * 8;
    for (const sh of this.shards) {
      sh.glow = (Math.sin(this.time * 3 + sh.i) + 1) / 2;
      if (sh.fly >= 0) {
        sh.fly += dt;
        continue;
      }
      if (!sh.landed) {
        sh.vy += 900 * dt;
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        sh.rot += sh.vr * dt;
        sh.x += (sh.landX - sh.x) * (1 - Math.exp(-1.5 * dt));
        if (sh.vy > 0 && sh.y >= FLOOR_Y - 30) {
          sh.y = FLOOR_Y - 30;
          sh.landed = true;
          sh.x = sh.landX;
          sh.rot = wrapAngle(sh.rot) * 0.25;
          this._shake(3, 0.1);
        }
      }
    }
  }

  _updatePick() {
    const c = this.crab;
    for (const sh of this.shards) {
      if (sh.landed && !sh.picked && Math.abs(c.x - sh.x) < 46) {
        sh.picked = true;
        sh.fly = 0;
        sh.fx = sh.x;
        sh.fy = sh.y;
        c.happy = 0.8;
        this._slot('shard_pick');
        this.app.particles?.emitSparkles?.(sh.x, sh.y, 14, '#ffd166');
        if (this.shards.every((s) => s.picked)) {
          this._after(1.6, () => this._finish());
        }
      }
    }
  }

  _finish() {
    if (this.done) return;
    this.done = true;
    this.stats.total = +this.time.toFixed(1);
    console.info('[Boss] xong', JSON.stringify(this.stats));
    this.app.scenes.goTo(SCENE_KEYS.DOCTOR_HEART);
  }

  // ───────────────────────── HẸO → BƠM MÁU ─────────────────────────

  _startKo() {
    this.ko = { prev: this.state, prevT: this.stateT, t: 0 };
    this._setState('ko');
    this.stats.kos += 1;
    this.crab.superT = 0;
    this.ptr.down = false;
    this._slot('crab_ko');
    const sp = this._toScreen(this.crab.x, this.crab.y - 90);
    this._stamp(this.S.flat, sp.x, sp.y, { size: 40, color: '#7cf7c0', life: 2.2, rise: 0 });
    this._after(1.1, () => {
      if (!this.ko) return;
      this.boss.face = 'fluster';
      this._say(this.L.worry, 2.4);
      this._slot('boss_line_worry');
    });
    this._after(3.4, () => {
      if (!this.ko) return;
      this.app.scenes.pushOverlay(SCENE_KEYS.HEAL_STORY);
    });
  }

  _afterHeal() {
    const c = this.crab;
    const prev = this.ko.prev;
    const prevT = this.ko.prevT;
    this.ko = null;
    this.state = prev;
    this.stateT = prevT;
    c.hp = CFG.crabHp;
    c.iFrames = 2.2;
    c.hurt = 0;
    this.speech = null;
    this.healPop = 1;
    this.boss.face = prev === 'p1' ? 'angry' : 'smug';
    // dọn đạn quanh Cua cho công bằng
    this.foes = this.foes.filter((f) => {
      if (f.type === 'ring') return Math.abs(Math.hypot(c.x - f.cx, c.y - f.cy) - f.r) > 220;
      if (f.type === 'beam') return false;
      if (f.type === 'text') return f.glyphs.every((g) => Math.hypot(g.px - c.x, g.py - c.y) > 240);
      return Math.hypot((f.x ?? 0) - c.x, (f.y ?? 0) - c.y) > 240;
    });
    this.spikeZones = [];
    if (this.beat) this.beat.next = Math.max(this.beat.next, 0.9);
    const sp = this._toScreen(c.x, c.y - 100);
    this._stamp(this.S.back, sp.x, sp.y, { size: 46, color: '#7cf7c0', life: 1.2, burst: true });
  }

  // ───────────────────────── đạn & va chạm ─────────────────────────

  _updateShots(dt) {
    const b = this.boss;
    const R = b.size * 0.42;
    for (const s of this.shots) {
      s.y -= CFG.shotSpeed * dt;
      if (!s.dead && Math.hypot(s.x - b.x, s.y - (b.y + 4)) < R && (this.state === 'p1' || this.state === 'p3')) {
        s.dead = true;
        this._hitBoss(1, true);
        if (Math.random() < 0.3) this.app.particles?.emitSparkles?.(s.x, s.y, 2, '#ff8fab');
      }
    }
    this.shots = this.shots.filter((s) => !s.dead && s.y > -30);
  }

  _updateFoes(dt) {
    const c = this.crab;
    const cy = c.y - 8;
    const superOn = c.superT > 0;
    for (const f of this.foes) {
      f.t = (f.t ?? 0) + dt;
      if (f.type === 'text') this._updateText(f, dt);
      else if (f.type === 'thorn') {
        const u = clamp(f.t / f.dur, 0, 1);
        if (f.t < 0) continue;
        const px = f.x;
        const py = f.y;
        f.x = lerp(f.x0, f.tx, u);
        f.y = lerp(f.y0, FLOOR_Y - 12, u * u) - Math.sin(Math.PI * u) * 150;
        f.rot = Math.atan2(f.y - py, f.x - px);
        if (u >= 1) {
          f.dead = true;
          this._armorBurst(f.x, FLOOR_Y - 6, 3);
        }
        if (Math.hypot(f.x - c.x, f.y - cy) < 16 + CRAB_R) this._hurtCrab();
      } else if (f.type === 'ring') {
        f.r += f.speed * dt;
        if (f.r > 1100) f.dead = true;
        const dx = c.x - f.cx;
        const dy = c.y - f.cy;
        const d = Math.hypot(dx, dy);
        if (Math.abs(d - f.r) < f.thick / 2 + CRAB_R * 0.7) {
          const diff = Math.abs(wrapAngle(Math.atan2(dy, dx) - f.gapAng));
          const half = f.gapW / 2 / Math.max(d, 1);
          if (diff > half) this._hurtCrab();
        }
      } else if (f.type === 'beam') {
        const tip = this._gunTip();
        f.x0 = tip.x;
        f.y0 = tip.y;
        if (f.t < CFG.beamAim) {
          const want = Math.atan2(c.y - f.y0, c.x - f.x0);
          f.ang += wrapAngle(want - f.ang) * (1 - Math.exp(-3.5 * dt));
        } else if (f.t < CFG.beamAim + CFG.beamLock) {
          // khóa
        } else if (f.t < CFG.beamAim + CFG.beamLock + CFG.beamFire) {
          if (!f.fired) {
            f.fired = true;
            this._slot('boss_beam', { volume: 0.7 });
            this._shake(5, 0.2);
          }
          const x1 = f.x0 + Math.cos(f.ang) * 1400;
          const y1 = f.y0 + Math.sin(f.ang) * 1400;
          if (distToSeg(c.x, cy, f.x0, f.y0, x1, y1) < 17 + CRAB_R) this._hurtCrab();
        } else {
          f.dead = true;
        }
        this.boss.gunAng = f.ang;
      }
      if (superOn && f.type !== 'ring' && f.type !== 'beam' && Math.abs((f.x ?? -999) - c.x) < 40) f.dead = true;
    }
    this.foes = this.foes.filter((f) => !f.dead);
  }

  _updateText(f, dt) {
    const c = this.crab;
    const cy = c.y - 8;
    const t = f.t;
    let alive = false;
    f.y += f.vy * dt;
    f.x += f.vx * dt;
    if (f.x < 40 || f.x > W - 40) f.vx *= -0.7;
    f.x = clamp(f.x, 30, W - 30);
    const n = f.glyphs.length;
    f.glyphs.forEach((g, i) => {
      if (f.pattern === 'drop' || f.pattern === 'wave') {
        const rot = f.pattern === 'drop' ? Math.sin(t * 2 + f.seed) * 0.14 : 0;
        const wav = f.pattern === 'wave' ? Math.sin(t * 4 + i * 0.9) * 14 : Math.sin(t * 6 + i * 0.8) * 3;
        g.px = f.x + Math.cos(rot) * g.ox;
        g.py = f.y + Math.sin(rot) * g.ox + wav;
        g.rot = rot + Math.sin(t * 5 + i) * 0.08;
      } else if (f.pattern === 'spin') {
        const R = Math.max(36, f.total / (TAU * 0.6));
        const a = t * f.spin + g.ox / R;
        g.px = f.x + Math.sin(a) * R;
        g.py = f.y - Math.cos(a) * R;
        g.rot = a;
      } else if (f.pattern === 'snake') {
        const k = f.total / 2 - g.ox; // khoảng cách tới cuối chuỗi: chữ cuối dẫn đầu, đọc từ trên xuống
        g.px = clamp(f.x0 + f.amp * Math.sin(f.freq * t - k * 0.014), 24, W - 24);
        g.py = f.y - k * 0.95;
        g.rot = Math.cos(f.freq * t - k * 0.014) * 0.35;
      } else if (f.pattern === 'spill') {
        if (g.delay > 0) {
          g.delay -= dt;
          const m = this._mouth();
          g.px = g.x = m.x;
          g.py = g.y = m.y;
        } else {
          g.vy += 300 * dt;
          g.x += g.vx * dt;
          g.y += g.vy * dt;
          if (g.x < 20 || g.x > W - 20) g.vx *= -0.8;
          g.x = clamp(g.x, 20, W - 20);
          g.rot += g.vr * dt;
          g.px = g.x;
          g.py = g.y;
        }
      }
      if (g.py < H + 60) alive = true;
      if (g.r > 0 && !g.dead && Math.hypot(g.px - c.x, g.py - cy) < g.r + CRAB_R * 0.85) this._hurtCrab();
      if (c.superT > 0 && Math.abs(g.px - c.x) < 40) g.dead = true;
    });
    if (n === 0 || !alive || t > 16) f.dead = true;
  }

  _updateSpikes(dt) {
    const c = this.crab;
    for (const z of this.spikeZones) {
      z.t += dt;
      const up = z.t - CFG.spikeWarn;
      if (up > 0 && up < CFG.spikeUp && !c.free && c.x > z.x0 - 8 && c.x < z.x1 + 8 && up > 0.08) this._hurtCrab();
    }
    this.spikeZones = this.spikeZones.filter((z) => z.t < CFG.spikeWarn + CFG.spikeUp + 0.2);
  }

  _updateGolds(dt) {
    const c = this.crab;
    for (const g of this.golds) {
      g.t += dt;
      g.x += (g.vx + Math.sin(g.t * 3) * 40) * dt;
      g.y += g.vy * dt;
      g.x = clamp(g.x, 24, W - 24);
      if (!g.dead && Math.abs(g.x - c.x) < 42 && Math.abs(g.y - (c.y - 24)) < 48) {
        g.dead = true;
        this.stats.golds += 1;
        this._addSuper(CFG.superPerGold);
        this._slot('boss_gold');
        this.app.particles?.emitSparkles?.(g.x, g.y, 14, '#ffd166');
        const b = this.boss;
        this._stamp(this.S.gold, b.x, b.y - 120, { size: 30, color: '#ffd166', life: 1.2 });
        b.face = 'fluster';
        this._after(1.0, () => {
          if (this.state === 'p1') b.face = 'angry';
          else if (this.state === 'p3') b.face = 'smug';
        });
      }
      if (g.y > FLOOR_Y + 40) g.dead = true;
    }
    this.golds = this.golds.filter((g) => !g.dead);
  }

  // ───────────────────────── vẽ: dựng sẵn ─────────────────────────

  _buildBg() {
    const k = this.k;
    const cv = makeCanvas(W * k, H * k);
    const g = cv.getContext('2d');
    g.scale(k, k);
    const grad = g.createRadialGradient(W / 2, H * 0.3, 20, W / 2, H * 0.35, H * 0.8);
    grad.addColorStop(0, '#4a1c46');
    grad.addColorStop(0.5, '#26132d');
    grad.addColorStop(1, '#150b1a');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    // vân tim mờ
    g.globalAlpha = 0.05;
    g.fillStyle = '#ff8fab';
    for (let y = 30; y < H; y += 56) {
      for (let x = (y / 56) % 2 ? 20 : 48; x < W; x += 56) {
        g.save();
        g.translate(x, y);
        g.scale(0.12, 0.12);
        g.translate(-64, -66);
        g.fill(HEART);
        g.restore();
      }
    }
    return cv;
  }

  // Trang truyện chặng 4 (đã bị xé ở mép phải) — để cắt thành dải khi tim xé nốt
  _buildPage() {
    const k = this.k;
    const cv = makeCanvas(W * k, H * k);
    const g = cv.getContext('2d');
    g.scale(k, k);
    g.fillStyle = '#fbf1de';
    g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(214, 196, 160, 0.35)';
    for (let y = 4; y < H; y += 7) for (let x = (y % 14 ? 3 : 0); x < W; x += 7) g.fillRect(x, y, 1.1, 1.1);
    const panel = (r) => {
      g.fillStyle = '#fffaf0';
      g.fillRect(r.x, r.y, r.w, r.h);
      g.strokeStyle = INK;
      g.lineWidth = 4.5;
      g.lineJoin = 'round';
      g.strokeRect(r.x, r.y, r.w, r.h);
    };
    panel(PAGE_HUD);
    panel(PAGE_MAIN);
    panel(PAGE_TRAY);
    // giống trang cuối chặng 4 (bản vẽ lắp súng): HUD 3 linh kiện, giấy kẻ ô xanh, súng đã lắp, khay gỗ
    const draw = (key, x, y, w) => {
      const img = this._img(key);
      if (!img || !img.width) return;
      const h = w * (img.height / img.width);
      g.drawImage(img, x - w / 2, y - h / 2, w, h);
    };
    g.fillStyle = '#fff1b8';
    g.fillRect(PAGE_HUD.x + 2, PAGE_HUD.y + 2, PAGE_HUD.w - 4, PAGE_HUD.h - 4);
    const hy = PAGE_HUD.y + PAGE_HUD.h / 2;
    g.strokeStyle = 'rgba(61, 35, 38, 0.25)';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(120, hy);
    g.lineTo(270, hy);
    g.stroke();
    ['gun_body', 'gun_barrel', 'gun_core'].forEach((key, i) => {
      const x = [120, 195, 270][i];
      g.fillStyle = '#ffd166';
      g.strokeStyle = INK;
      g.lineWidth = 3.5;
      g.beginPath();
      g.arc(x, hy, 22, 0, TAU);
      g.fill();
      g.stroke();
      draw(key, x, hy, 40);
    });
    draw('crab_idle', 46, hy, 50);
    draw('gun_full', 344, hy, 50);
    g.fillStyle = '#e4f0fb';
    g.fillRect(PAGE_MAIN.x + 2, PAGE_MAIN.y + 2, PAGE_MAIN.w - 4, PAGE_MAIN.h - 4);
    g.strokeStyle = 'rgba(110, 160, 215, 0.35)';
    g.lineWidth = 1;
    for (let x = PAGE_MAIN.x; x < PAGE_MAIN.x + PAGE_MAIN.w; x += 22) {
      g.beginPath();
      g.moveTo(x, PAGE_MAIN.y);
      g.lineTo(x, PAGE_MAIN.y + PAGE_MAIN.h);
      g.stroke();
    }
    for (let y = PAGE_MAIN.y; y < PAGE_MAIN.y + PAGE_MAIN.h; y += 22) {
      g.beginPath();
      g.moveTo(PAGE_MAIN.x, y);
      g.lineTo(PAGE_MAIN.x + PAGE_MAIN.w, y);
      g.stroke();
    }
    const glow = g.createRadialGradient(184, 380, 20, 184, 380, 220);
    glow.addColorStop(0, 'rgba(255, 241, 168, 0.85)');
    glow.addColorStop(1, 'rgba(255, 241, 168, 0)');
    g.fillStyle = glow;
    g.fillRect(PAGE_MAIN.x, PAGE_MAIN.y, PAGE_MAIN.w, PAGE_MAIN.h);
    draw('gun_full', 166, 380, 300);
    g.strokeStyle = INK;
    g.lineWidth = 4.5;
    g.strokeRect(PAGE_MAIN.x, PAGE_MAIN.y, PAGE_MAIN.w, PAGE_MAIN.h);
    g.fillStyle = '#e4f0fb';
    g.fillRect(PAGE_TRAY.x + 2, PAGE_TRAY.y + 2, PAGE_TRAY.w - 4, PAGE_TRAY.h - 4);
    const ty = PAGE_TRAY.y + PAGE_TRAY.h * 0.52;
    roundRectPath(g, 40, ty - 26, 310, 52, 18);
    g.fillStyle = '#c98b5a';
    g.fill();
    g.strokeStyle = '#7a5650';
    g.lineWidth = 3;
    g.stroke();
    [100, 195, 290].forEach((x) => {
      g.fillStyle = '#fff6ea';
      g.beginPath();
      g.ellipse(x, ty, 36, 13, 0, 0, TAU);
      g.fill();
      g.stroke();
    });
    // lỗ rách
    const pts = [];
    for (let y = PAGE_MAIN.y - 6; y <= PAGE_MAIN.y + PAGE_MAIN.h + 6; y += 24) pts.push({ x: 286 + rand(-16, 16), y });
    const right = PAGE_MAIN.x + PAGE_MAIN.w + 8;
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000'; // đục thủng hẳn (màu chấm bán sắc phía trên có alpha 0,5)
    g.beginPath();
    g.moveTo(right, pts[0].y);
    pts.forEach((p) => g.lineTo(p.x, p.y));
    g.lineTo(right, pts[pts.length - 1].y);
    g.closePath();
    g.fill();
    g.restore();
    g.strokeStyle = '#fffaf3';
    g.lineWidth = 7;
    g.lineJoin = 'round';
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
    g.stroke();
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.stroke();
    return cv;
  }

  // Cua sticker có viền trắng cắt bế (đứng trên nền khác chất liệu — STYLE_GUIDE 1c)
  _crabSprite(key) {
    const img = this._img(key);
    // ảnh giữ chỗ có thể được thay bằng ảnh thật sau khi tải xong → dựng lại khi đổi ảnh
    if (this.crabCv[key] && this.crabCv[key].srcImg === img) return this.crabCv[key];
    if (!img || !img.width) return img;
    const size = 128 * this.k;
    const pad = 6 * this.k;
    const cv = makeCanvas(size + pad * 2, size + pad * 2);
    const g = cv.getContext('2d');
    for (let a = 0; a < TAU; a += TAU / 12) g.drawImage(img, pad + Math.cos(a) * 4 * this.k, pad + Math.sin(a) * 4 * this.k, size, size);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, cv.width, cv.height);
    g.globalCompositeOperation = 'source-over';
    g.drawImage(img, pad, pad, size, size);
    cv.padRatio = pad / size;
    cv.srcImg = img;
    this.crabCv[key] = cv;
    return cv;
  }

  // ───────────────────────── vẽ: trái tim (boss) ─────────────────────────

  // ───────────────────────── tranh AI (nếu có) ─────────────────────────

  _loadArt() {
    const A = this.app.assets;
    if (!A.hasImage?.('boss_body')) return null;
    const get = (k) => (A.hasImage(k) ? this._img(k) : null);
    const art = {
      body: this._img('boss_body'), armor: get('boss_body_armor'), pink: get('boss_body_pink'), bg: get('bg_boss_stage'),
      faces: {}, gloves: {}, white: new Map(), armorKey: '', armorCv: null
    };
    for (const f of BOSS_FACES) art.faces[f] = get(`boss_face_${f}`);
    for (const g of BOSS_GLOVES) art.gloves[g] = get(`boss_glove_${g}`);
    art.props = {};
    for (const k of BOSS_PROPS) art.props[k] = get(`boss_${k}`);
    // khung trái tim thật trong ảnh thân (thân/giáp/hồng chung một khung). Bỏ phần nhô hẹp ở trên (vương miện):
    // mép trên của tim = hàng đầu tiên rộng ≥ 50% bề ngang lớn nhất.
    const b = art.body;
    const cv = makeCanvas(b.width, b.height);
    const g = cv.getContext('2d');
    g.drawImage(b, 0, 0);
    const data = g.getImageData(0, 0, cv.width, cv.height).data;
    const rows = [];
    let maxW = 0;
    for (let y = 0; y < cv.height; y += 2) {
      let a = -1;
      let z = -1;
      for (let x = 0; x < cv.width; x += 2) {
        if (data[(y * cv.width + x) * 4 + 3] > 40) {
          if (a < 0) a = x;
          z = x;
        }
      }
      rows.push({ y, a, z, w: a < 0 ? 0 : z - a });
      maxW = Math.max(maxW, a < 0 ? 0 : z - a);
    }
    const body = rows.filter((r) => r.w > 0);
    const top = body.find((r) => r.w >= maxW * 0.5) || body[0];
    const bottom = body[body.length - 1];
    const x0 = Math.min(...body.filter((r) => r.y >= top.y).map((r) => r.a));
    const x1 = Math.max(...body.filter((r) => r.y >= top.y).map((r) => r.z));
    art.box = { x0, y0: top.y, w: Math.max(1, x1 - x0), h: Math.max(1, bottom.y - top.y) };
    console.info('[Boss] dùng tranh AI', {
      faces: Object.values(art.faces).filter(Boolean).length, gloves: Object.values(art.gloves).filter(Boolean).length,
      armor: !!art.armor, pink: !!art.pink, bg: !!art.bg
    });
    return art;
  }

  _whiteOf(img) {
    const art = this.art;
    if (art.white.has(img)) return art.white.get(img);
    const cv = makeCanvas(img.width, img.height);
    const g = cv.getContext('2d');
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, cv.width, cv.height);
    art.white.set(img, cv);
    return cv;
  }

  // ảnh giáp bị đục lỗ ở chỗ gai đã gãy
  _armorCanvas(spikes) {
    const art = this.art;
    const key = spikes.map((v) => (v ? 1 : 0)).join('');
    if (art.armorKey === key) return art.armorCv;
    const img = art.armor;
    const cv = art.armorCv || makeCanvas(img.width, img.height);
    const g = cv.getContext('2d');
    g.clearRect(0, 0, cv.width, cv.height);
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'destination-out';
    const bx = art.box;
    spikes.forEach((on, i) => {
      if (on) return;
      const [sx, sy] = SPIKES[i];
      g.beginPath();
      g.arc(bx.x0 + ((sx - 14) / 100) * bx.w, bx.y0 + ((sy - 20) / 92) * bx.h, bx.w * 0.17, 0, TAU);
      g.fill();
    });
    g.globalCompositeOperation = 'source-over';
    art.armorCv = cv;
    art.armorKey = key;
    return cv;
  }

  // Cùng hệ tọa độ với _drawHeart: `size` là khung 128 → trái tim thật rộng 100/128 của size.
  _drawHeartArt(ctx, x, y, size, o) {
    const art = this.art;
    const bx = art.box;
    const heartW = size * (100 / 128);
    const k = heartW / bx.w; // px màn hình trên mỗi px ảnh
    const f = o.form ?? 0;
    const pinkA = art.pink ? clamp(f - 1, 0, 1) : 0;
    // tâm ảnh trùng tâm trái tim (viewBox: tim nằm 14..114 × 20..112 → tâm 64, 66)
    const cxImg = bx.x0 + bx.w / 2;
    const cyImg = bx.y0 + bx.h * (46 / 92);
    const hw = heartW / 2;
    const hh = (bx.h * k) / 2;
    const limbColor = pinkA > 0.5 ? '#ff98b6' : '#e8344f';
    ctx.save();
    ctx.translate(x, y);
    if (o.rot) ctx.rotate(o.rot);
    ctx.scale(o.sx ?? 1, o.sy ?? 1);
    if (o.glow) {
      const gl = ctx.createRadialGradient(0, 0, 10, 0, 0, heartW * 0.95);
      gl.addColorStop(0, `rgba(255, 8, 68, ${0.45 * o.glow})`);
      gl.addColorStop(1, 'rgba(255, 8, 68, 0)');
      ctx.fillStyle = gl;
      ctx.fillRect(-heartW, -heartW, heartW * 2, heartW * 2);
    }
    if (o.legs) {
      [-0.22, 0.22].forEach((dx, i) => {
        const sx = dx * heartW;
        const sy = hh * 0.62;
        const a = o.legs[i];
        const ex = sx + Math.cos(a) * heartW * 0.2;
        const ey = sy + Math.sin(a) * heartW * 0.2;
        this._tube(ctx, sx, sy, ex, ey, heartW * 0.07, limbColor);
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.ellipse(ex + (i ? 6 : -6), ey + 4, heartW * 0.09, heartW * 0.055, 0, 0, TAU);
        ctx.fill();
      });
    }
    const drawBody = (img, alpha = 1) => {
      if (!img || alpha <= 0) return;
      ctx.save();
      ctx.globalAlpha *= alpha;
      ctx.drawImage(img, -cxImg * k, -cyImg * k, img.width * k, img.height * k);
      ctx.restore();
    };
    drawBody(art.body, 1 - pinkA);
    drawBody(art.pink, pinkA);
    const armored = art.armor && o.spikes && o.spikes.some(Boolean);
    if (armored) drawBody(this._armorCanvas(o.spikes));
    if (o.hitFlash > 0) {
      drawBody(this._whiteOf(pinkA > 0.5 ? art.pink : art.body), clamp(o.hitFlash, 0, 1) * 0.6);
      if (armored) drawBody(this._whiteOf(art.armor), clamp(o.hitFlash, 0, 1) * 0.4);
    }
    // vết nứt + mặt dự phòng: vẽ trong khung 128 khớp với khung tim
    const s128 = heartW / 100;
    if (f < 1.9 && o.cracks > 0) {
      ctx.save();
      ctx.scale(s128, s128);
      ctx.translate(-64, -66);
      this._drawCracks(ctx, o.cracks, o.crackGlow);
      ctx.restore();
    }
    let face = o.face === 'blush' ? (art.faces.shy ? 'shy' : 'fluster') : o.face;
    if (face && o.talk > 0 && (face === 'smug' || face === 'angry') && Math.floor(this.time * 10) % 2 === 0) {
      face = art.faces.talk ? 'talk' : face === 'smug' ? 'angry' : 'smug';
    }
    if (face) {
      const img = art.faces[face];
      if (img) {
        const fw = heartW * 0.66;
        const fh = fw * (img.height / img.width);
        ctx.drawImage(img, -fw / 2, -fh / 2 + heartW * 0.04, fw, fh);
      } else {
        ctx.save();
        ctx.scale(s128, s128);
        ctx.translate(-64, -66);
        this._drawFace(ctx, face, o);
        ctx.restore();
      }
    }
    if (o.arms) {
      const gloves = o.gloves || ['fist', o.gun ? 'grip' : 'fist'];
      [-1, 1].forEach((side, i) => {
        const sx = side * hw * 0.92;
        const sy = hh * 0.08;
        const a = side < 0 ? Math.PI - o.arms[0] : o.arms[1];
        const len = heartW * 0.3;
        const ex = sx + Math.cos(a) * len;
        const ey = sy + Math.sin(a) * len;
        this._tube(ctx, sx, sy, ex, ey, heartW * 0.075, limbColor, side * 0.25);
        const gl = art.gloves[gloves[i]] || art.gloves.fist;
        if (gl) {
          const gw = heartW * 0.3;
          const gh = gw * (gl.height / gl.width);
          ctx.save();
          ctx.translate(ex, ey);
          ctx.rotate(a);
          if (Math.cos(a) < 0) ctx.scale(1, -1);
          ctx.drawImage(gl, -gw * 0.18, -gh / 2, gw, gh);
          ctx.restore();
        } else {
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(ex, ey, heartW * 0.07, 0, TAU);
          ctx.fill();
          ctx.stroke();
        }
        if (i === 1 && o.gun) {
          const img = this._img('gun_full');
          if (img) {
            const gw = heartW * 0.55;
            const gh = gw * ((img.height || 2) / (img.width || 3));
            ctx.save();
            ctx.translate(ex, ey);
            ctx.rotate(a);
            if (Math.abs(wrapAngle(a)) > Math.PI / 2) ctx.scale(1, -1);
            ctx.drawImage(img, -gw * 0.2, -gh * 0.55, gw, gh);
            if (o.gunHot > 0) {
              ctx.fillStyle = `rgba(255, 120, 40, ${o.gunHot * 0.5})`;
              ctx.fillRect(-gw * 0.2, -gh * 0.55, gw, gh);
            }
            ctx.restore();
          }
        }
      });
    }
    ctx.restore();
  }

  // ống cao su (tay/chân kiểu hoạt hình 1930), cong nhẹ
  _tube(ctx, x0, y0, x1, y1, w, color, bend = 0.2) {
    const mx = (x0 + x1) / 2 - (y1 - y0) * bend;
    const my = (y0 + y1) / 2 + (x1 - x0) * bend;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(mx, my, x1, y1);
    ctx.strokeStyle = INK;
    ctx.lineWidth = w + 6;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.stroke();
  }

  _drawHeart(ctx, x, y, size, o = {}) {
    if (this.art && !o.palette) {
      this._drawHeartArt(ctx, x, y, size, o);
      return;
    }
    const s = size / 128;
    const pal = o.palette || formPalette(o.form ?? 0);
    ctx.save();
    ctx.translate(x, y);
    if (o.rot) ctx.rotate(o.rot);
    ctx.scale(s * (o.sx ?? 1), s * (o.sy ?? 1));
    ctx.translate(-64, -66);
    if (o.glow) {
      const gl = ctx.createRadialGradient(64, 66, 10, 64, 66, 100);
      gl.addColorStop(0, `rgba(255, 8, 68, ${0.45 * o.glow})`);
      gl.addColorStop(1, 'rgba(255, 8, 68, 0)');
      ctx.fillStyle = gl;
      ctx.fillRect(-40, -40, 210, 210);
    }
    if (o.legs) {
      this._limb(ctx, 50, 104, o.legs[0], 16, pal);
      this._limb(ctx, 78, 104, o.legs[1], 16, pal);
    }
    if (o.spikes) {
      for (let i = 0; i < SPIKES.length; i++) {
        if (!o.spikes[i]) continue;
        const [sx, sy, a] = SPIKES[i];
        const nx = Math.cos(a);
        const ny = Math.sin(a);
        ctx.beginPath();
        ctx.moveTo(sx - ny * 9, sy + nx * 9);
        ctx.lineTo(sx + nx * 24, sy + ny * 24);
        ctx.lineTo(sx + ny * 9, sy - nx * 9);
        ctx.closePath();
        ctx.fillStyle = '#2a1830';
        ctx.fill();
        ctx.lineJoin = 'round';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ff4d6d';
        ctx.stroke();
      }
    }
    ctx.lineJoin = 'round';
    ctx.lineWidth = 8;
    ctx.strokeStyle = INK;
    ctx.stroke(HEART);
    const g = ctx.createLinearGradient(0, 20, 0, 112);
    g.addColorStop(0, pal[0]);
    g.addColorStop(0.55, pal[1]);
    g.addColorStop(1, pal[2]);
    ctx.fillStyle = g;
    ctx.fill(HEART);
    if (o.hitFlash > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${clamp(o.hitFlash, 0, 1) * 0.6})`;
      ctx.fill(HEART);
    }
    if ((o.form ?? 0) < 1.9 && o.cracks !== undefined) this._drawCracks(ctx, o.cracks, o.crackGlow);
    ctx.save();
    ctx.translate(36, 36);
    ctx.rotate(-0.52);
    ctx.fillStyle = `rgba(255, 255, 255, ${(o.form ?? 0) > 1.5 ? 0.55 : 0.35})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 4.5, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    if (o.face) this._drawFace(ctx, o.face, o);
    if (o.arms) {
      this._limb(ctx, 16, 64, Math.PI - o.arms[0], 18, pal);
      this._limb(ctx, 112, 64, o.arms[1], 18, pal);
    }
    if (o.gun && o.arms) {
      const img = this._img('gun_full');
      if (img) {
        const ex = 112 + Math.cos(o.arms[1]) * 18;
        const ey = 64 + Math.sin(o.arms[1]) * 18;
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(o.arms[1]);
        const gw = 64;
        const gh = gw * ((img.height || 2) / (img.width || 3));
        if (Math.abs(wrapAngle(o.arms[1])) > Math.PI / 2) ctx.scale(1, -1);
        ctx.drawImage(img, -gw * 0.25, -gh * 0.55, gw, gh);
        if (o.gunHot > 0) {
          ctx.fillStyle = `rgba(255, 120, 40, ${o.gunHot * 0.5})`;
          ctx.fillRect(-gw * 0.25, -gh * 0.55, gw, gh);
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }

  _limb(ctx, x, y, ang, len, pal) {
    const ex = x + Math.cos(ang) * len;
    const ey = y + Math.sin(ang) * len;
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.strokeStyle = pal[1];
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.fillStyle = pal[0];
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(ex, ey, 5.6, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }

  _drawCracks(ctx, amount, glow = 0) {
    const lines = [BASE_CRACK, ...EXTRA_CRACKS.slice(0, Math.floor(clamp(amount, 0, 1) * EXTRA_CRACKS.length))];
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const pts of lines) {
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      if (glow > 0) {
        ctx.strokeStyle = `rgba(255, 209, 102, ${glow * 0.6})`;
        ctx.lineWidth = 9;
        ctx.stroke();
      }
      ctx.strokeStyle = '#ff0844';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.strokeStyle = '#ffd1dc';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }

  _drawFace(ctx, face, o) {
    const dark = '#3d2326';
    const eye = (x, y, color = '#ff4d4d', rx = 6, ry = 5) => {
      ctx.fillStyle = color;
      ctx.strokeStyle = dark;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x - 2, y - 2, 1.7, 0, TAU);
      ctx.fill();
    };
    const line = (pts, w = 4.5) => {
      ctx.strokeStyle = dark;
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.stroke();
    };
    const blush = (a = 0.6) => {
      ctx.fillStyle = `rgba(255, 143, 171, ${a})`;
      ctx.beginPath();
      ctx.ellipse(32, 78, 9, 5, 0, 0, TAU);
      ctx.ellipse(96, 78, 9, 5, 0, 0, TAU);
      ctx.fill();
    };
    const talking = o.talk > 0 && Math.floor(this.time * 12) % 2 === 0;
    const openMouth = (cx, cy, rx, ry) => {
      ctx.fillStyle = '#5a1020';
      ctx.strokeStyle = dark;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff8fab';
      ctx.beginPath();
      ctx.ellipse(cx, cy + ry * 0.45, rx * 0.6, ry * 0.4, 0, 0, TAU);
      ctx.fill();
    };
    switch (face) {
      case 'smug':
      case 'angry': {
        const steep = face === 'angry' ? 4 : 0;
        line([[28, 47 - steep], [52, 57]], 5);
        line([[100, 47 - steep], [76, 57]], 5);
        eye(42, 64);
        eye(86, 64);
        if (talking) openMouth(64, 86, 9, 6);
        else if (face === 'smug') {
          line([[50, 82], [64, 90], [80, 78]], 4);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(70, 86);
          ctx.lineTo(74, 85);
          ctx.lineTo(72.5, 91);
          ctx.closePath();
          ctx.fill();
        } else {
          line([[48, 86], [80, 86]], 4);
          line([[54, 83], [56, 89], [60, 83], [64, 89], [68, 83], [72, 89], [74, 83]], 2);
        }
        break;
      }
      case 'hurt':
        line([[34, 56], [48, 63], [34, 70]], 4.5);
        line([[94, 56], [80, 63], [94, 70]], 4.5);
        line([[48, 88], [54, 84], [60, 88], [66, 84], [72, 88], [78, 84]], 3.5);
        break;
      case 'tantrum':
        line([[32, 55], [48, 62], [32, 69]], 5);
        line([[96, 55], [80, 62], [96, 69]], 5);
        openMouth(64, 88, 15, 11 + Math.sin(this.time * 30) * 2);
        ctx.strokeStyle = '#8fd3ff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(30, 66);
        ctx.quadraticCurveTo(14, 70 + Math.sin(this.time * 25) * 6, 6, 88);
        ctx.moveTo(98, 66);
        ctx.quadraticCurveTo(114, 70 - Math.sin(this.time * 25) * 6, 122, 88);
        ctx.stroke();
        break;
      case 'shock':
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = dark;
        ctx.lineWidth = 2.6;
        [42, 86].forEach((ex) => {
          ctx.beginPath();
          ctx.arc(ex, 62, 9, 0, TAU);
          ctx.fill();
          ctx.stroke();
        });
        ctx.fillStyle = dark;
        [42, 86].forEach((ex) => {
          ctx.beginPath();
          ctx.arc(ex, 63, 2.8, 0, TAU);
          ctx.fill();
        });
        openMouth(64, 88, 6, 7);
        break;
      case 'pant':
        line([[34, 64], [42, 60], [50, 64]], 4);
        line([[78, 64], [86, 60], [94, 64]], 4);
        openMouth(64, 87, 7 + Math.sin(this.time * 5) * 1.5, 6 + Math.sin(this.time * 5) * 2);
        blush(0.55);
        ctx.fillStyle = '#8fd3ff';
        ctx.beginPath();
        ctx.ellipse(104, 40 + ((this.time * 20) % 10), 3.5, 5, 0, 0, TAU);
        ctx.fill();
        break;
      case 'x':
        line([[36, 56], [48, 68]], 4);
        line([[48, 56], [36, 68]], 4);
        line([[80, 56], [92, 68]], 4);
        line([[92, 56], [80, 68]], 4);
        line([[52, 88], [76, 88]], 4);
        break;
      case 'laugh':
        line([[28, 46], [52, 54]], 5);
        line([[100, 46], [76, 54]], 5);
        line([[34, 66], [42, 58], [50, 66]], 4.5);
        line([[78, 66], [86, 58], [94, 66]], 4.5);
        ctx.fillStyle = '#5a1020';
        ctx.strokeStyle = dark;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(46, 80);
        ctx.quadraticCurveTo(64, 104 + Math.sin(this.time * 30) * 2, 82, 80);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      case 'fluster':
        line([[32, 52], [50, 47]], 4);
        line([[96, 52], [78, 47]], 4);
        eye(44, 63, dark, 5, 6);
        eye(88, 63, dark, 5, 6);
        blush(0.8);
        line([[54, 88], [58, 85], [62, 88], [66, 85], [70, 88], [74, 85]], 3);
        ctx.fillStyle = '#8fd3ff';
        ctx.beginPath();
        ctx.ellipse(106, 42, 3.5, 5.5, 0, 0, TAU);
        ctx.fill();
        break;
      case 'blush':
      default: {
        // lõi thật: liếc đi chỗ khác, đỏ mặt, mỏ chu
        line([[34, 50], [50, 47]], 3.5);
        line([[94, 50], [78, 47]], 3.5);
        eye(48, 63, dark, 5, 6);
        eye(92, 63, dark, 5, 6);
        blush(0.9);
        line([[58, 86], [61, 83], [64, 86], [67, 83], [70, 86]], 3);
        break;
      }
    }
  }

  _drawGoldHeart(ctx, x, y, size, rot = 0) {
    const s = size / 128;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(s, s);
    ctx.translate(-64, -66);
    ctx.lineWidth = 9;
    ctx.strokeStyle = INK;
    ctx.lineJoin = 'round';
    ctx.stroke(HEART);
    const g = ctx.createLinearGradient(0, 20, 0, 112);
    g.addColorStop(0, GOLD[0]);
    g.addColorStop(0.5, GOLD[1]);
    g.addColorStop(1, GOLD[2]);
    ctx.fillStyle = g;
    ctx.fill(HEART);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.ellipse(38, 38, 10, 5, -0.5, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // ───────────────────────── vẽ: khung hình ─────────────────────────

  render(ctx) {
    this._renderBg(ctx);
    const w = this.world;
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(w.rot);
    ctx.scale(w.mx, 1);
    ctx.translate(-W / 2, -H / 2);
    this._renderFloor(ctx);
    this._renderEcg(ctx);
    this._renderSpikes(ctx);
    this._renderRings(ctx);
    this._renderBeams(ctx);
    if (this.state === 'intro') {
      const b = this.boss;
      const gl = ctx.createRadialGradient(b.x, b.y, 10, b.x, b.y, 200);
      gl.addColorStop(0, 'rgba(255, 8, 68, 0.7)');
      gl.addColorStop(1, 'rgba(155, 93, 229, 0)');
      ctx.fillStyle = gl;
      ctx.fillRect(b.x - 220, b.y - 220, 440, 440);
    }
    if (!(this.fake && this.fake.rip >= 0)) this._renderBoss(ctx);
    this._renderTyping(ctx);
    this._renderShards(ctx);
    this._renderThorns(ctx);
    this._renderDebris(ctx);
    this._renderGolds(ctx);
    this._renderTexts(ctx);
    this._renderShots(ctx);
    this._renderSuper(ctx);
    this._renderFlyGun(ctx);
    this._renderCrab(ctx);
    ctx.restore();

    this._renderStickers(ctx);
    this._renderFakeCard(ctx);
    if (this.fake && this.fake.rip >= 0) this._renderBoss(ctx);
    this._renderIntro(ctx);
    this._renderSpeech(ctx);
    this._renderWhisper(ctx);
    this._renderTugHud(ctx);
    this._renderHud(ctx);
    this._renderKo(ctx);
    this._renderStamps(ctx);
    this._renderHands(ctx);
    this._renderMirrorWarn(ctx);
    this._renderFlashes(ctx);
  }

  _renderBg(ctx) {
    const bg = this.art?.bg;
    if (bg) {
      // ảnh nền sân khấu: phủ kín màn (cắt mép thừa)
      const sc = Math.max(W / bg.width, H / bg.height);
      const dw = bg.width * sc;
      const dh = bg.height * sc;
      ctx.drawImage(bg, (W - dw) / 2, (H - dh) / 2, dw, dh);
    } else {
      ctx.drawImage(this.bgCv, 0, 0, W, H);
    }
    const p = this.pulse;
    if (this.state === 'p2' || this.ecgA > 0.5) {
      ctx.fillStyle = `rgba(255, 8, 68, ${p * 0.08})`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.save();
    ctx.lineWidth = 3;
    for (const s of this.bgShapes) {
      const sc = 1 + p * 0.18;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.scale(sc, sc);
      ctx.strokeStyle = `rgba(255, 143, 171, ${0.07 + p * 0.06})`;
      if (s.kind === 0) {
        ctx.beginPath();
        ctx.arc(0, 0, s.r, 0, TAU);
        ctx.stroke();
      } else if (s.kind === 1) {
        roundRectPath(ctx, -s.r * 0.7, -s.r * 0.7, s.r * 1.4, s.r * 1.4, s.r * 0.25);
        ctx.stroke();
      } else {
        ctx.scale(s.r / 64, s.r / 64);
        ctx.translate(-64, -66);
        ctx.lineWidth = 3 * (64 / s.r);
        ctx.stroke(HEART);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  _renderFloor(ctx) {
    const a = this.floorA;
    if (a < 0.02) return;
    ctx.save();
    ctx.globalAlpha = a;
    if (this.art?.bg) {
      // nền AI đã có sàn gỗ: chỉ một vạch sáng mảnh làm mép sàn
      ctx.globalAlpha = a * 0.55;
      ctx.fillStyle = '#ff8fab';
      roundRectPath(ctx, -200, FLOOR_Y - 1, W + 400, 4, 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    ctx.fillStyle = 'rgba(20, 8, 24, 0.55)';
    ctx.fillRect(-200, FLOOR_Y, W + 400, H - FLOOR_Y + 300);
    ctx.fillStyle = 'rgba(255, 107, 157, 0.25)';
    ctx.fillRect(-200, FLOOR_Y - 6, W + 400, 20);
    ctx.fillStyle = '#ff8fab';
    roundRectPath(ctx, -200, FLOOR_Y - 2, W + 400, 8, 4);
    ctx.fill();
    ctx.restore();
  }

  _renderEcg(ctx) {
    const a = this.ecgA;
    if (a < 0.02) return;
    const y0 = 660;
    ctx.save();
    ctx.globalAlpha = a * 0.75;
    ctx.strokeStyle = '#7cf7c0';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.shadowColor = '#7cf7c0';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    if (this.ecgFlat || this.ko) {
      ctx.moveTo(-200, y0);
      ctx.lineTo(W + 200, y0);
    } else {
      const head = ((this.time * 260) % (W + 200)) - 100;
      const amp = 40 + this.pulse * 50;
      ctx.moveTo(-200, y0);
      ctx.lineTo(head - 30, y0);
      ctx.lineTo(head - 18, y0 - amp * 0.25);
      ctx.lineTo(head - 8, y0);
      ctx.lineTo(head, y0 - amp);
      ctx.lineTo(head + 10, y0 + amp * 0.6);
      ctx.lineTo(head + 20, y0);
      ctx.lineTo(W + 200, y0);
    }
    ctx.stroke();
    ctx.restore();
  }

  _renderSpikes(ctx) {
    for (const z of this.spikeZones) {
      const w = z.x1 - z.x0;
      if (z.t < CFG.spikeWarn) {
        const blink = 0.45 + 0.35 * Math.sin(z.t * 22);
        ctx.save();
        ctx.beginPath();
        ctx.rect(z.x0, FLOOR_Y - 26, w, 26);
        ctx.clip();
        ctx.strokeStyle = `rgba(255, 8, 68, ${blink})`;
        ctx.lineWidth = 7;
        for (let x = z.x0 - 30; x < z.x1 + 30; x += 16) {
          ctx.beginPath();
          ctx.moveTo(x, FLOOR_Y);
          ctx.lineTo(x + 26, FLOOR_Y - 26);
          ctx.stroke();
        }
        ctx.restore();
      } else {
        const up = z.t - CFG.spikeWarn;
        const h = up < 0.1 ? easeOutBack(up / 0.1) * 64 : up > CFG.spikeUp ? 64 * (1 - (up - CFG.spikeUp) / 0.2) : 64;
        const spk = this.art?.props?.spikes;
        if (spk && h > 0) {
          // ảnh cụm gai: kéo cho vừa bề ngang vùng, chân gai dính sàn
          ctx.drawImage(spk, z.x0 - 6, FLOOR_Y - h, w + 12, h + 4);
          continue;
        }
        const n = Math.max(2, Math.round(w / 22));
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const x0 = z.x0 + (w / n) * i;
          ctx.moveTo(x0, FLOOR_Y);
          ctx.lineTo(x0 + w / n / 2, FLOOR_Y - h);
          ctx.lineTo(x0 + w / n, FLOOR_Y);
        }
        ctx.closePath();
        ctx.fillStyle = '#2a1830';
        ctx.fill();
        ctx.lineJoin = 'round';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ff4d6d';
        ctx.stroke();
      }
    }
  }

  _renderRings(ctx) {
    for (const f of this.foes) {
      if (f.type !== 'ring') continue;
      const half = f.gapW / 2 / Math.max(f.r, 1);
      if (half >= Math.PI) continue;
      const a0 = f.gapAng + half;
      const a1 = f.gapAng - half + TAU;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(f.cx, f.cy, f.r, a0, a1);
      ctx.strokeStyle = 'rgba(255, 8, 68, 0.3)';
      ctx.lineWidth = f.thick + 12;
      ctx.stroke();
      ctx.strokeStyle = '#ff4d6d';
      ctx.lineWidth = f.thick;
      ctx.stroke();
      ctx.strokeStyle = '#2a1830';
      ctx.lineWidth = f.thick - 8;
      ctx.stroke();
      ctx.restore();
    }
  }

  _renderBeams(ctx) {
    for (const f of this.foes) {
      if (f.type !== 'beam') continue;
      const x1 = f.x0 + Math.cos(f.ang) * 1400;
      const y1 = f.y0 + Math.sin(f.ang) * 1400;
      ctx.save();
      ctx.lineCap = 'round';
      if (f.t < CFG.beamAim + CFG.beamLock) {
        const locked = f.t >= CFG.beamAim;
        ctx.strokeStyle = locked ? `rgba(255, 77, 109, ${0.6 + 0.4 * Math.sin(f.t * 40)})` : 'rgba(255, 77, 109, 0.45)';
        ctx.lineWidth = locked ? 5 : 3;
        ctx.setLineDash([14, 10]);
        ctx.lineDashOffset = -f.t * 120;
        ctx.beginPath();
        ctx.moveTo(f.x0, f.y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      } else {
        const k = 1 - (f.t - CFG.beamAim - CFG.beamLock) / CFG.beamFire;
        ctx.strokeStyle = `rgba(255, 8, 68, ${0.45 * k})`;
        ctx.lineWidth = 56;
        ctx.beginPath();
        ctx.moveTo(f.x0, f.y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        ctx.strokeStyle = '#ff6b9d';
        ctx.lineWidth = 34;
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 12;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  _renderBoss(ctx) {
    const b = this.boss;
    if (!b.visible) return;
    const sh = b.shake > 0 ? 6 : 0;
    const x = b.x + (sh ? rand(-sh, sh) : 0);
    const y = b.y + (sh ? rand(-sh, sh) : 0);
    const sc = 1 + b.pulse * 0.07;
    const glow = this.state === 'finish' ? 0.6 + b.pulse * 0.5 : b.form > 0.5 ? 0.35 + b.pulse * 0.3 : 0.15;
    // bóng dưới sàn
    if (this.floorA > 0.3 && b.y < FLOOR_Y) {
      ctx.save();
      ctx.globalAlpha = 0.25 * this.floorA;
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.ellipse(b.x, FLOOR_Y + 4, b.size * 0.32, 7, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    this._drawHeart(ctx, x, y, b.size * sc, {
      form: b.form, face: b.face, rot: b.rot, sx: b.sx, sy: b.sy, spikes: b.spikes, cracks: b.cracks,
      crackGlow: this.state === 'finish' ? 0.6 + b.pulse * 0.4 : 0, arms: b.arms, legs: b.legs, gloves: b.gloves,
      gun: b.gun, gunHot: b.gunHot, hitFlash: b.hitFlash, glow, talk: b.talk
    });
  }

  _renderTyping(ctx) {
    if (!this.typing) return;
    const b = this.boss;
    const x = clamp(b.x + 70, 56, W - 56);
    const y = b.y - 110;
    ctx.save();
    roundRectPath(ctx, x - 44, y - 22, 88, 44, 22);
    ctx.fillStyle = '#fffaf3';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 30, y + 18);
    ctx.lineTo(x - 44, y + 34);
    ctx.lineTo(x - 18, y + 20);
    ctx.fillStyle = '#fffaf3';
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const by = y + Math.sin(this.time * 12 - i * 0.9) * 4;
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(x - 18 + i * 18, by, 5.5, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  _renderShards(ctx) {
    for (const sh of this.shards) {
      let x = sh.x;
      let y = sh.y;
      let sc = 1;
      let alpha = 1;
      if (sh.fly >= 0) {
        const e = easeInOut(clamp(sh.fly / 0.7, 0, 1));
        x = lerp(sh.fx, W / 2 + (sh.i - 1) * 34, e);
        y = lerp(sh.fy, 150, e) - Math.sin(Math.PI * e) * 80;
        sc = 1 - e * 0.35;
        alpha = sh.fly > 1.3 ? clamp(1 - (sh.fly - 1.3) / 0.3, 0, 1) : 1;
      }
      if (alpha <= 0) continue;
      const s = (150 / 128) * sc;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(sh.rot);
      // hào quang vàng
      const gl = ctx.createRadialGradient(0, 0, 4, 0, 0, 70 * sc);
      gl.addColorStop(0, `rgba(255, 209, 102, ${0.35 + sh.glow * 0.3})`);
      gl.addColorStop(1, 'rgba(255, 209, 102, 0)');
      ctx.fillStyle = gl;
      ctx.fillRect(-80, -80, 160, 160);
      ctx.scale(s, s);
      ctx.translate(-SHARD_CX[sh.i], -66);
      ctx.beginPath();
      SHARD_POLYS[sh.i].forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.closePath();
      ctx.save();
      ctx.clip();
      this._drawHeart(ctx, 64, 66, 128, { form: 1.1, cracks: 0.5 });
      ctx.restore();
      ctx.strokeStyle = `rgba(255, 209, 102, ${0.7 + sh.glow * 0.3})`;
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }
  }

  _renderThorns(ctx) {
    for (const f of this.foes) {
      if (f.type !== 'thorn' || f.t < 0) continue;
      const u = clamp(f.t / f.dur, 0, 1);
      // bóng báo trước dưới sàn
      ctx.save();
      ctx.fillStyle = `rgba(255, 8, 68, ${0.15 + u * 0.45})`;
      ctx.beginPath();
      ctx.ellipse(f.tx, FLOOR_Y + 2, 10 + u * 16, 5, 0, 0, TAU);
      ctx.fill();
      ctx.translate(f.x, f.y);
      const thorn = this.art?.props?.thorn;
      if (thorn) {
        // ảnh gai: mũi nhọn hướng lên → xoay theo hướng bay
        ctx.rotate(f.rot + Math.PI / 2);
        const tw = 34;
        const th = tw * (thorn.height / thorn.width);
        ctx.drawImage(thorn, -tw / 2, -th / 2, tw, th);
        ctx.restore();
        continue;
      }
      ctx.rotate(f.rot + Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.lineTo(-11, -14);
      ctx.lineTo(11, -14);
      ctx.closePath();
      ctx.fillStyle = '#2a1830';
      ctx.fill();
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ff4d6d';
      ctx.stroke();
      ctx.restore();
    }
  }

  _renderDebris(ctx) {
    const chip = this.art?.props?.chip;
    if (!chip) return;
    for (const d of this.debris) {
      const h = d.size * (chip.height / chip.width);
      ctx.save();
      ctx.globalAlpha = clamp((1.4 - d.t) / 0.3, 0, 1);
      ctx.translate(d.x, d.y);
      ctx.rotate(d.rot);
      ctx.drawImage(chip, -d.size / 2, -h / 2, d.size, h);
      ctx.restore();
    }
  }

  _renderGolds(ctx) {
    for (const g of this.golds) {
      const gl = ctx.createRadialGradient(g.x, g.y, 2, g.x, g.y, 40);
      gl.addColorStop(0, 'rgba(255, 209, 102, 0.5)');
      gl.addColorStop(1, 'rgba(255, 209, 102, 0)');
      ctx.fillStyle = gl;
      ctx.fillRect(g.x - 40, g.y - 40, 80, 80);
      const gold = this.art?.props?.gold;
      const gs = 44 + Math.sin(g.t * 6) * 3;
      if (gold) {
        ctx.save();
        ctx.translate(g.x, g.y);
        ctx.rotate(Math.sin(g.t * 3) * 0.3);
        ctx.drawImage(gold, -gs / 2, -gs / 2 * (gold.height / gold.width), gs, gs * (gold.height / gold.width));
        ctx.restore();
      } else {
        this._drawGoldHeart(ctx, g.x, g.y, gs - 4, Math.sin(g.t * 3) * 0.3);
      }
    }
  }

  _renderTexts(ctx) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    for (const f of this.foes) {
      if (f.type !== 'text') continue;
      ctx.font = `${f.size}px Coiny, sans-serif`;
      for (const g of f.glyphs) {
        if (g.dead || g.ch === ' ') continue;
        ctx.save();
        ctx.translate(g.px, g.py);
        ctx.rotate(g.rot);
        ctx.strokeStyle = 'rgba(255, 8, 68, 0.45)';
        ctx.lineWidth = f.size * 0.5;
        ctx.strokeText(g.ch, 0, 2);
        ctx.strokeStyle = INK;
        ctx.lineWidth = f.size * 0.22;
        ctx.strokeText(g.ch, 0, 2);
        ctx.fillStyle = '#fff3f7';
        ctx.fillText(g.ch, 0, 2);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  _renderShots(ctx) {
    for (const s of this.shots) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.scale(0.13, 0.13);
      ctx.translate(-64, -66);
      ctx.fillStyle = '#ff6b9d';
      ctx.fill(HEART);
      ctx.lineWidth = 14;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke(HEART);
      ctx.restore();
    }
  }

  _renderSuper(ctx) {
    const c = this.crab;
    if (c.superT <= 0) return;
    const k = clamp(c.superT / 0.2, 0, 1);
    const wBeam = (60 + Math.sin(this.time * 50) * 6) * k;
    const g = ctx.createLinearGradient(c.x - wBeam / 2, 0, c.x + wBeam / 2, 0);
    g.addColorStop(0, 'rgba(255, 107, 157, 0)');
    g.addColorStop(0.3, 'rgba(255, 209, 102, 0.9)');
    g.addColorStop(0.5, '#ffffff');
    g.addColorStop(0.7, 'rgba(255, 209, 102, 0.9)');
    g.addColorStop(1, 'rgba(255, 107, 157, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(c.x - wBeam / 2, -200, wBeam, c.y - 40 + 200);
  }

  _renderFlyGun(ctx) {
    const g = this.flyGun;
    const tg = this.tug;
    const img = this._img('gun_full');
    if (!img) return;
    const gw = 70;
    const gh = gw * ((img.height || 2) / (img.width || 3));
    if (g) {
      const e = clamp(g.t / g.dur, 0, 1);
      const x = lerp(g.fx, g.tx, e);
      const y = lerp(g.fy, g.ty, e) - Math.sin(Math.PI * e) * (g.hop || 60);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(e * TAU * g.spin);
      ctx.drawImage(img, -gw / 2, -gh / 2, gw, gh);
      ctx.restore();
    } else if (tg && tg.gunDown && tg.phase !== 'won') {
      const x = lerp(250, 150, clamp(tg.v, 0, 1)) + (tg.jolt ? rand(-2, 2) : 0);
      ctx.save();
      ctx.translate(x, 548);
      ctx.rotate(Math.PI);
      ctx.drawImage(img, -gw / 2, -gh / 2, gw, gh);
      ctx.restore();
      if (this.boss.gunHot > 0.2 && Math.random() < 0.3) this.app.particles?.emitSparkles?.(x + rand(-20, 20), 530, 1, '#bbbbbb');
    }
  }

  _renderCrab(ctx) {
    const c = this.crab;
    if (!c.visible) return;
    if (c.iFrames > 0 && !this.ko && Math.floor(this.time * 18) % 2 === 0) return;
    const key = this.ko || c.hurt > 0 ? 'crab_hurt' : c.happy > 0 ? 'crab_happy' : 'crab_idle';
    const spr = this._crabSprite(key);
    // bóng
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    const shadowY = c.free ? c.y + 34 : FLOOR_Y + 3;
    ctx.ellipse(c.x, shadowY, c.free ? 22 : 30, c.free ? 5 : 7, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    const bob = this._crabControllable() && !c.free ? Math.abs(Math.sin(this.time * 6)) * 2 : c.free ? Math.sin(this.time * 4) * 4 : 0;
    const flat = this.ko ? 0.55 : 1;
    const tilt = this.state === 'tug' && this.tug ? -0.2 - this.tug.jolt * 0.12 : clamp(c.vx / 1400, -0.3, 0.3);
    const sq = c.squash;
    ctx.save();
    ctx.translate(c.x, c.y + 26 - bob + (this.ko ? 18 : 0));
    ctx.rotate(tilt);
    ctx.scale(1 + sq * 0.25, (1 - sq * 0.25) * flat);
    if (spr) {
      const pr = spr.padRatio || 0;
      const sz = CRAB_SIZE * (1 + pr * 2);
      ctx.drawImage(spr, -sz / 2, -sz + 8, sz, sz);
    }
    ctx.restore();
    if (c.gun && !this.ko) {
      const img = this._img('gun_full');
      if (img) {
        const gw = 44;
        const gh = gw * ((img.height || 2) / (img.width || 3));
        ctx.save();
        ctx.translate(c.x + tilt * 20, c.y - 44 - bob);
        ctx.rotate(-Math.PI / 2 + tilt);
        if (c.super >= 1) {
          ctx.shadowColor = '#ffd166';
          ctx.shadowBlur = 16 + Math.sin(this.time * 10) * 6;
        }
        ctx.drawImage(img, -gw / 2, -gh / 2, gw, gh);
        ctx.restore();
      }
    }
  }

  _renderStickers(ctx) {
    for (const s of this.stickers) {
      if (s.state === 'fly' && s.t < 0) continue;
      const sc = s.state === 'stuck' ? 1 + s.slap * 0.15 : 1;
      const sz = s.size * sc;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = '#ffffff';
      // khung ảnh lấy liền kiểu polaroid, ảnh dọc (selfie) cắt phủ kín giữ mặt
      const pw = sz * 0.82;
      ctx.fillRect(-pw / 2 - 7, -sz / 2 - 7, pw + 14, sz + 26);
      ctx.shadowColor = 'transparent';
      if (s.img && s.img.complete && s.img.naturalWidth) {
        const cr = memeCrop(s.img, pw, sz, s.focus);
        ctx.drawImage(s.img, cr.sx, cr.sy, cr.sw, cr.sh, -pw / 2, -sz / 2, pw, sz);
      } else {
        ctx.fillStyle = '#e7d7c9';
        ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
        ctx.fillStyle = INK;
        ctx.font = '700 16px Mali, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(s.caption || 'meme', 0, 0);
      }
      // băng keo
      ctx.fillStyle = 'rgba(255, 209, 102, 0.85)';
      ctx.save();
      ctx.translate(0, -sz / 2 - 4);
      ctx.rotate(-0.12);
      ctx.fillRect(-26, -9, 52, 18);
      ctx.restore();
      ctx.restore();
    }
  }

  _renderFakeCard(ctx) {
    const fk = this.fake;
    if (!fk || !fk.card) return;
    const tIn = clamp((fk.t - 0.8) / 0.35, 0, 1);
    const rip = fk.rip >= 0 ? clamp(fk.rip / 0.6, 0, 1) : 0;
    // giống hệt nền thẻ thưởng thật (src/styles/chapter.css .cc-overlay) để cú lừa ăn
    const drawCard = () => {
      const bg = ctx.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, H * 0.62);
      bg.addColorStop(0, 'rgba(255, 236, 214, 0.95)');
      bg.addColorStop(0.55, 'rgba(255, 196, 214, 0.93)');
      bg.addColorStop(1, 'rgba(84, 40, 66, 0.92)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      // tia sáng vàng xoay
      ctx.save();
      ctx.translate(W / 2, H * 0.36);
      ctx.rotate(this.time * 0.4);
      for (let i = 0; i < 16; i++) {
        ctx.rotate(TAU / 16);
        ctx.fillStyle = 'rgba(255, 214, 102, 0.5)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-30, -420);
        ctx.lineTo(30, -420);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      const img = this._img('crab_idle');
      const bob = Math.sin(this.time * 2.6) * 6;
      if (img) ctx.drawImage(img, W / 2 - 95, H * 0.36 - 95 + bob, 190, 190);
      ctx.font = '54px Coiny, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 12;
      ctx.strokeStyle = INK;
      ctx.strokeText(this.S.win, W / 2, H * 0.58);
      ctx.fillStyle = '#ffd166';
      ctx.fillText(this.S.win, W / 2, H * 0.58);
      // bản đồ hành trình giả: Cua đã tới cuối
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 6;
      ctx.setLineDash([2, 12]);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(60, H * 0.7);
      ctx.lineTo(W - 60, H * 0.7);
      ctx.stroke();
      ctx.setLineDash([]);
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = '#fffaf3';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(60 + ((W - 120) / 4) * i, H * 0.7, 15, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
      const ci = this._img('crab_idle');
      if (ci) ctx.drawImage(ci, W - 60 - 24, H * 0.7 - 52, 48, 48);
      // tay chạm
      if (fk.t > 1.4) {
        ctx.save();
        ctx.globalAlpha = 0.6 + 0.4 * Math.sin(this.time * 6);
        ctx.translate(W / 2 - 18, H * 0.8);
        ctx.scale(1.6, 1.6);
        ctx.fillStyle = '#ffffff';
        ctx.fill(HAND);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.stroke(HAND);
        ctx.restore();
      }
    };
    const scale = lerp(1.08, 1, easeOut(tIn));
    if (rip <= 0) {
      ctx.save();
      ctx.globalAlpha = tIn;
      ctx.translate(W / 2, H / 2);
      ctx.scale(scale, scale);
      ctx.translate(-W / 2, -H / 2);
      drawCard();
      ctx.restore();
    } else {
      // xé đôi theo đường răng cưa giữa màn
      const jag = (side) => {
        ctx.beginPath();
        ctx.moveTo(side < 0 ? 0 : W, 0);
        for (let y = 0; y <= H; y += 40) ctx.lineTo(W / 2 + ((y / 40) % 2 ? 14 : -14), y);
        ctx.lineTo(side < 0 ? 0 : W, H);
        ctx.closePath();
      };
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.globalAlpha = 1 - rip;
        ctx.translate(side * rip * 260, rip * rip * 300);
        ctx.rotate(side * rip * 0.35);
        jag(side);
        ctx.clip();
        drawCard();
        ctx.restore();
      });
    }
  }

  _renderIntro(ctx) {
    const it = this.intro;
    if (!it) return;
    const k = this.k;
    const sw = W / STRIPS;
    for (let i = 0; i < STRIPS; i++) {
      const t = it.strips[i];
      if (t > 1.2) continue;
      const x0 = i * sw;
      ctx.save();
      if (t > 0) {
        const e = t / 0.9;
        ctx.globalAlpha = clamp(1 - e * 0.8, 0, 1);
        ctx.translate(x0 + sw / 2 + it.drift[i] * e * 120, e * e * 700);
        ctx.rotate(it.drift[i] * e * 0.9);
        ctx.translate(-(x0 + sw / 2), 0);
      }
      ctx.drawImage(this.pageCv, x0 * k, 0, sw * k, H * k, x0, 0, sw + 0.5, H);
      ctx.restore();
    }
    // thẻ tên boss (kiểu Cuphead) trượt qua
    const tt = this.title;
    if (tt && tt.t < tt.dur) {
      const inE = easeOut(clamp(tt.t / 0.35, 0, 1));
      const outE = clamp((tt.t - (tt.dur - 0.35)) / 0.35, 0, 1);
      const dx = (1 - inE) * -W + outE * outE * W;
      ctx.save();
      ctx.translate(dx, 0);
      ctx.save();
      ctx.translate(W / 2, 520);
      ctx.rotate(-0.08);
      ctx.fillStyle = '#1a1025';
      ctx.fillRect(-W, -64, W * 2, 128);
      ctx.fillStyle = '#ff0844';
      ctx.fillRect(-W, -70, W * 2, 6);
      ctx.fillRect(-W, 64, W * 2, 6);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '46px Coiny, sans-serif';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#ff0844';
      ctx.strokeText(this.content.title, 0, -12);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(this.content.title, 0, -12);
      ctx.font = '700 17px Mali, sans-serif';
      ctx.fillStyle = '#ffb3c6';
      ctx.fillText(this.content.subtitle, 0, 34);
      ctx.restore();
      ctx.restore();
    }
  }

  _renderSpeech(ctx) {
    const sp = this.speech;
    if (!sp) return;
    const a = Math.min(1, sp.t / 0.2, (sp.life - sp.t) / 0.25);
    const b = this.boss;
    const anchor = this._toScreen(b.x, b.y);
    ctx.save();
    ctx.globalAlpha = clamp(a, 0, 1);
    ctx.font = '700 18px Mali, sans-serif';
    const maxW = 220;
    const words = sp.text.split(' ');
    const lines = [];
    let cur = '';
    for (const wd of words) {
      const test = cur ? `${cur} ${wd}` : wd;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = wd;
      } else cur = test;
    }
    if (cur) lines.push(cur);
    const lh = 23;
    const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 30;
    const bh = lines.length * lh + 20;
    const below = anchor.y < 430;
    const r = (b.size / 2) * 0.9;
    const bx = clamp(anchor.x - bw / 2, 12, W - bw - 12);
    const by = below ? anchor.y + r + 26 : anchor.y - r - 26 - bh;
    const pop = easeOutBack(clamp(sp.t / 0.25, 0, 1));
    ctx.translate(bx + bw / 2, by + bh / 2);
    ctx.scale(pop, pop);
    ctx.translate(-(bx + bw / 2), -(by + bh / 2));
    roundRectPath(ctx, bx, by, bw, bh, 16);
    ctx.fillStyle = '#fffaf3';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    // đuôi
    const tx = clamp(anchor.x, bx + 24, bx + bw - 24);
    ctx.beginPath();
    if (below) {
      ctx.moveTo(tx - 10, by + 2);
      ctx.lineTo(tx, by - 16);
      ctx.lineTo(tx + 10, by + 2);
    } else {
      ctx.moveTo(tx - 10, by + bh - 2);
      ctx.lineTo(tx, by + bh + 16);
      ctx.lineTo(tx + 10, by + bh - 2);
    }
    ctx.fillStyle = '#fffaf3';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((l, i) => ctx.fillText(l, bx + bw / 2, by + 10 + lh * (i + 0.5)));
    ctx.restore();
  }

  _renderWhisper(ctx) {
    const f = this.fin;
    if (!f) return;
    const b = this.boss;
    const R = (b.size / 2) * 1.0;
    // vòng nhịp thu về viền tim
    const toNext = f.period - f.phase;
    const r = R + (toNext / f.period) * R * 1.6;
    const near = Math.min(f.phase, f.period - f.phase) <= CFG.finishWindow;
    ctx.save();
    ctx.lineWidth = 6;
    ctx.strokeStyle = near ? '#ffd166' : 'rgba(255, 209, 102, 0.55)';
    ctx.beginPath();
    ctx.arc(b.x, b.y + 4, r, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(b.x, b.y + 4, R, 0, TAU);
    ctx.stroke();
    // lời thì thầm nhiễu chữ
    const txt = [...(f.chars || '')];
    ctx.font = '700 20px Mali, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // ngắt dòng theo câu gốc (không theo chữ nhiễu) để dòng không nhảy
    if (!f.lines) {
      const words = this.content.whisper.split(' ');
      f.lines = [];
      let cur = '';
      for (const wd of words) {
        const test = cur ? `${cur} ${wd}` : wd;
        if (ctx.measureText(test).width > W - 50 && cur) {
          f.lines.push([...cur].length);
          cur = wd;
        } else cur = test;
      }
      f.lines.push([...cur].length);
    }
    const jit = (1 - f.reveal) * 3;
    let idx = 0;
    f.lines.forEach((len, li) => {
      const line = txt.slice(idx, idx + len).join('');
      idx += len + 1;
      const y = 596 + li * 28;
      ctx.fillStyle = 'rgba(255, 8, 68, 0.6)';
      ctx.fillText(line, W / 2 + 2 + rand(-jit, jit), y);
      ctx.fillStyle = 'rgba(76, 201, 240, 0.6)';
      ctx.fillText(line, W / 2 - 2 + rand(-jit, jit), y);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(line, W / 2, y);
    });
    // thanh tiến độ nhỏ
    const pw = 180;
    const py = 596 + f.lines.length * 28 + 6;
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    roundRectPath(ctx, W / 2 - pw / 2, py, pw, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    roundRectPath(ctx, W / 2 - pw / 2, py, pw * clamp(f.hits / CFG.finishHits, 0, 1), 10, 5);
    ctx.fill();
    ctx.restore();
  }

  _renderTugHud(ctx) {
    const tg = this.tug;
    if (!tg || tg.phase !== 'pull') return;
    const x0 = 45;
    const wBar = 300;
    const y = 640;
    ctx.save();
    roundRectPath(ctx, x0 - 4, y - 4, wBar + 8, 30, 15);
    ctx.fillStyle = INK;
    ctx.fill();
    roundRectPath(ctx, x0, y, wBar, 22, 11);
    ctx.fillStyle = '#2a1830';
    ctx.fill();
    roundRectPath(ctx, x0, y, wBar * clamp(tg.v, 0, 1), 22, 11);
    ctx.fillStyle = '#ff6b9d';
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${40 + tg.jolt * 8}px Coiny, sans-serif`;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 9;
    ctx.strokeStyle = INK;
    ctx.strokeText(`×${tg.taps}`, W / 2, y + 74);
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`×${tg.taps}`, W / 2, y + 74);
    ctx.restore();
  }

  _renderHud(ctx) {
    if (this.intro && this.state === 'intro' && this.stateT < 3) return;
    const p = clamp(this.progressShown, 0, 1);
    const x0 = 62;
    const x1 = W - 18;
    const y = 22;
    ctx.save();
    // thanh "rung động": lạnh → nóng
    roundRectPath(ctx, x0 - 3, y - 3, x1 - x0 + 6, 20, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    roundRectPath(ctx, x0, y, x1 - x0, 14, 7);
    ctx.fillStyle = '#2a3350';
    ctx.fill();
    if (p > 0.005) {
      const g = ctx.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, '#7d8fc2');
      g.addColorStop(0.45, '#ff6b9d');
      g.addColorStop(1, '#ff0844');
      roundRectPath(ctx, x0, y, (x1 - x0) * p, 14, 7);
      ctx.fillStyle = g;
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    [0.34, 0.66].forEach((m) => ctx.fillRect(x0 + (x1 - x0) * m - 1.5, y - 2, 3, 18));
    ctx.restore();
    this._drawHeart(ctx, 34, y + 8, 42, { form: Math.min(1.2, p * 1.6), face: p > 0.9 ? 'fluster' : 'smug', cracks: 0 });
    // máu Cua
    const heart = this._img('v2_heart');
    for (let i = 0; i < CFG.crabHp; i++) {
      const full = i < this.crab.hp;
      const pop = this.healPop > 0 ? 1 + Math.sin(clamp(this.healPop * 3 - i * 0.4, 0, Math.PI)) * 0.4 : 1;
      ctx.save();
      ctx.globalAlpha = full ? 1 : 0.25;
      if (heart) {
        const sz = 30 * (full ? pop : 1);
        ctx.drawImage(heart, 20 + i * 34 - (sz - 30) / 2, 50 - (sz - 30) / 2, sz, sz);
      }
      ctx.restore();
    }
    // nhịp/phút ở phase Nhịp Tim
    if (this.state === 'p2' && this.beat) {
      const bpm = Math.round(60 / this._beatPeriod(this.beat.i));
      ctx.save();
      ctx.font = '20px Coiny, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = this.beat.flat > 0 ? '#7cf7c0' : '#ffd166';
      ctx.fillText(this.beat.flat > 0 ? '0 BPM' : `${bpm} BPM`, W - 18, 70);
      ctx.restore();
    }
    // siêu đạn
    if ((this.state === 'p1' || this.state === 'p3') && this.crab.gun) {
      const sx = W / 2 - 80;
      const sy = 806;
      ctx.save();
      roundRectPath(ctx, sx - 3, sy - 3, 166, 16, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fill();
      roundRectPath(ctx, sx, sy, 160, 10, 5);
      ctx.fillStyle = '#2a1830';
      ctx.fill();
      const full = this.crab.super >= 1;
      roundRectPath(ctx, sx, sy, 160 * this.crab.super, 10, 5);
      ctx.fillStyle = full ? (Math.floor(this.time * 8) % 2 ? '#ffffff' : '#ffd166') : '#ffd166';
      ctx.fill();
      ctx.restore();
    }
  }

  _renderKo(ctx) {
    if (this.koA < 0.01) return;
    ctx.save();
    ctx.globalAlpha = this.koA * 0.55;
    ctx.fillStyle = '#4a4550';
    ctx.globalCompositeOperation = 'saturation';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = this.koA * 0.35;
    ctx.fillStyle = '#100810';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    if (this.ko) {
      const sp = this._toScreen(this.crab.x, this.crab.y - 40);
      ctx.save();
      ctx.strokeStyle = '#7cf7c0';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#7cf7c0';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, sp.y);
      ctx.lineTo(W, sp.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  _renderStamps(ctx) {
    for (const s of this.stamps) {
      const inT = Math.min(1, s.age / 0.2);
      const scale = s.age < 0.2 ? lerp(2.2, 1, easeOutBack(inT)) : 1;
      const alpha = Math.min(1, (s.life - s.age) / 0.3);
      const x = clamp(s.x, s.half, W - s.half);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(x, s.y - s.age * s.rise);
      ctx.rotate(s.rot);
      ctx.scale(scale, scale);
      ctx.font = `${s.size}px Coiny, sans-serif`;
      if (s.burst) {
        const tw = ctx.measureText(s.text).width;
        this._burst(ctx, tw * 0.62 + 18, s.size * 0.95, s.seed);
      }
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(6, s.size * 0.2);
      ctx.strokeStyle = INK;
      ctx.strokeText(s.text, 0, 2);
      ctx.fillStyle = s.color;
      ctx.fillText(s.text, 0, 2);
      ctx.restore();
    }
  }

  // khung nổ manga (giống chặng 4)
  _burst(ctx, rx, ry, seed) {
    const n = 16;
    ctx.beginPath();
    for (let i = 0; i <= n * 2; i++) {
      const a = (i / (n * 2)) * TAU;
      const out = i % 2 === 0;
      const j = 1 + Math.sin(seed * 7 + i * 1.7) * 0.08;
      const rr = out ? 1.22 * j : 0.92;
      const px = Math.cos(a) * rx * rr;
      const py = Math.sin(a) * ry * rr;
      if (i) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = '#fffaf3';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }

  _renderHands(ctx) {
    for (const h of this.hands) {
      const a = Math.min(1, h.t / 0.25, (h.life - h.t) / 0.3);
      let x = h.x;
      let y = h.y;
      let press = 0;
      if (h.kind === 'slide') {
        x = h.x + Math.sin(h.t * 2.4) * 90;
      } else if (h.kind === 'circle') {
        x = h.x + Math.cos(h.t * 2.2) * 70;
        y = h.y + Math.sin(h.t * 2.2) * 50;
      } else if (h.kind === 'tap') {
        press = (Math.sin(h.t * 14) + 1) / 2;
      } else if (h.kind === 'beat' && this.fin) {
        const d = Math.min(this.fin.phase, this.fin.period - this.fin.phase);
        press = d < 0.1 ? 1 : 0;
      }
      ctx.save();
      ctx.globalAlpha = clamp(a, 0, 1) * 0.85;
      ctx.translate(x - 20, y - 10 + press * 8);
      ctx.scale(1.7 - press * 0.15, 1.7 - press * 0.15);
      ctx.fillStyle = '#ffffff';
      ctx.fill(HAND);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.stroke(HAND);
      ctx.restore();
      if (press > 0.6) {
        ctx.save();
        ctx.globalAlpha = clamp(a, 0, 1) * 0.6;
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x + 4, y - 14, 18, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  _renderMirrorWarn(ctx) {
    const w = this.world;
    if (w.mirrorWarn <= 0 && w.mirrorT <= 0) return;
    ctx.save();
    // vệt sáng mặt kính
    const t = this.time;
    const x = ((t * 500) % (W + 300)) - 150;
    const g = ctx.createLinearGradient(x - 60, 0, x + 60, 0);
    g.addColorStop(0, 'rgba(124, 211, 255, 0)');
    g.addColorStop(0.5, `rgba(124, 211, 255, ${w.mirrorWarn > 0 ? 0.35 : 0.12})`);
    g.addColorStop(1, 'rgba(124, 211, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = `rgba(124, 211, 255, ${0.5 + 0.3 * Math.sin(t * 10)})`;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, W - 10, H - 10);
    if (w.mirrorT > 0) {
      ctx.font = '22px Coiny, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#7cd3ff';
      ctx.fillText(`⇄ ${Math.ceil(w.mirrorT)}`, W / 2, 104);
    }
    ctx.restore();
  }

  _renderFlashes(ctx) {
    if (this.badFlash > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 77, 77, ${this.badFlash * 0.8})`;
      ctx.lineWidth = 22;
      ctx.strokeRect(0, 0, W, H);
      ctx.restore();
    }
    if (this.whiteFlash > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.85, this.whiteFlash)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    if (this.glitch > 0) {
      ctx.save();
      for (let i = 0; i < 7; i++) {
        const y = rand(0, H);
        const h = rand(6, 30);
        ctx.fillStyle = i % 2 ? 'rgba(255, 8, 68, 0.35)' : 'rgba(76, 201, 240, 0.35)';
        ctx.fillRect(rand(-20, 20), y, W, h);
      }
      ctx.restore();
    }
  }
}
