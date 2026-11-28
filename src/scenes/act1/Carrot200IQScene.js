import {
  GAME_WIDTH,
  GAME_HEIGHT,
  SCENE_KEYS,
  BALANCE
} from '../../config/gameConfig.js';

/**
 * CHẶNG 2 — CÀ RỐT 200IQ (bản v2, theo docs/STYLE_GUIDE.md)
 *
 * Nhịp: thẻ mở màn (chạm để bắt đầu) → giải 5 khóa → nhổ theo nhịp → cà rốt bay vút lên,
 *       rơi xuống thành Cà Rốt 200IQ → thẻ phần thưởng (chạm để đi tiếp).
 *
 * 5 khóa (không có chữ hướng dẫn, chỉ gợi ý bằng hình khi bị kẹt lâu):
 *  1. Cú lừa: nhổ bằng sức thì thanh lên gần đầy rồi sâu kéo tụt.
 *  2. Mây rỗng: kéo mây xuống đất chỉ "phì" hơi; phải kéo qua ao nạp nước rồi mới mưa được.
 *  3. Mặt trời troll: đất ướt bị nắng làm khô lại; dùng lại đám mây để che mặt trời.
 *  4. Chọn mồi: ớt (sâu bốc hỏa), đồng hồ (sâu ngủ gật vài giây rồi dậy), Oreo (sâu bỏ chốt).
 *  5. Sâu quay lại: đang nhổ được nửa thì sâu ăn xong món ngon đầu tiên; sữa chua giấu dưới lá.
 * Nhổ được khi: đất còn ướt VÀ sâu không canh (đang ăn hoặc ngủ). Lúc đó chạm cà rốt → nhổ theo nhịp.
 */

const CFG = BALANCE.carrot200iq;
const INK = '#3d2326';
const W = GAME_WIDTH;
const H = GAME_HEIGHT;

const HUD = { x: 18, y: 38, w: 354, h: 56 };
const SUN = { x: 314, y: 172, size: 124 };
const CLOUD_HOME = { x: 98, y: 200 };
const CLOUD_W = 156;
const CLOUD_H = CLOUD_W * (124 / 168);
const SOIL = { x: 195, y: 612, w: 290, h: 290 * (112 / 256) };
const SOIL_TOP = SOIL.y - SOIL.h / 2 + 24 * (SOIL.h / 112); // đỉnh gò đất (y màn hình)
const CARROT = { x: 195, size: 172, faceY: 556 };
const CARROT_TOP = CARROT.faceY - CARROT.size * (64 / 128);
const STEP_LIFT = 9; // mỗi nhịp đúng cà rốt nhô lên chừng này px
const CRAB = { x: 84, y: 592, size: 100 };
// Hang nằm ngay trên sườn phải gò đất: sâu sống trong chính gò, ngay cạnh gốc cà rốt.
const HOLE = { x: 284, y: 626, w: 84, h: 42 };
const WORM_SIZE = 84;
const TUNNEL_SECONDS = 0.4; // gợn đất chạy ngầm từ hang tới gốc cà rốt trước khi cà rốt bị giật xuống
const ROOT = { x: CARROT.x + 10, y: SOIL_TOP + 46 }; // gốc cà rốt (trong gò)
const POND = { x: 78, y: 762, w: 140, h: 140 * (100 / 160) };
const LEAF = { x: 200, y: 708, size: 104 };
const TRAY = { x: 290, y: 788, w: 196, h: 196 * (80 / 200) };
const BAIT_SIZE = 58;
const RING = { outer: 128, inner: 24, target: 62 };
const RING_CENTER = { x: CARROT.x, y: CARROT.faceY - 22 };

const BAIT_DEFS = [
  // 3 mồi gom trên khay gỗ cạnh hang sâu
  { kind: 'chili', sprite: 'v2_chili_plain', x: TRAY.x - 58, y: TRAY.y - 14 },
  { kind: 'clock', sprite: 'v2_clock_plain', x: TRAY.x, y: TRAY.y - 16 },
  { kind: 'oreo', sprite: 'v2_oreo_plain', x: TRAY.x + 58, y: TRAY.y - 12 },
  { kind: 'yogurt', sprite: 'v2_yogurt_plain', x: LEAF.x, y: LEAF.y + 8, hidden: true }
];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const pick = (arr) => (Array.isArray(arr) ? arr[Math.floor(Math.random() * arr.length)] : arr);
function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}
function easeOutBounce(t) {
  const n1 = 7.5625;
  const d1 = 2.75;
  if (t < 1 / d1) return n1 * t * t;
  if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
  if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
  return n1 * (t -= 2.625 / d1) * t + 0.984375;
}
function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mixColor(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return `rgb(${ca.map((v, i) => Math.round(lerp(v, cb[i], t))).join(',')})`;
}

export class Carrot200IQScene {
  constructor(app) {
    this.app = app;
    this.unsubs = [];
    this.timers = [];
    this.paused = false;
  }

  enter() {
    this.paused = false;
    this.content = this.app.content.act1.carrot200iq;
    this.phase = 'intro'; // intro | play | climax | launch | win | done
    this.time = 0;
    this.playTime = 0;

    // khóa 1 — lực nhổ bằng sức
    this.pull = 0;
    this.displayPull = 0;
    this.lastPullAt = -99;
    this.stuckCd = 0;
    this.yanks = 0;

    // khóa 2, 3 — mây, đất, mặt trời
    this.cloud = {
      x: CLOUD_HOME.x, y: CLOUD_HOME.y, water: 0, raining: 0,
      puffCd: 0, wobble: 0, squash: 0, onSun: false, sunT: 0
    };
    this.moisture = 0;
    this.wetVis = 0;
    this.dryingAnnounced = false;
    this.sunLaugh = 0;
    this.rainDrops = [];

    // khóa 4, 5 — sâu, mồi, lá
    this.worm = { state: 'guard', t: 0, rise: 0.3, yankT: 0, shakeT: 0, food: null, munch: 0 };
    this.returnedOnce = false;
    this.returnTimer = 0;
    this.baits = BAIT_DEFS.map((d) => ({
      ...d, homeX: d.x, homeY: d.y, state: d.hidden ? 'hidden' : 'tray', pop: 0
    }));
    this.leaf = { open: false, t: 0, rustle: 0, nextWiggle: 6 };

    // cao trào — nhổ theo nhịp
    this.step = 0;
    this.ring = { t: 0, pause: 0 };
    this.climaxShown = false;
    this.launch = null;

    // gợi ý bằng hình
    this.stuck = 0;
    this.fails = 0;
    this.hintKey = '';
    this.hintGestureAt = null;
    this.tauntT = 0;
    this.tauntShown = false;

    // hiệu ứng
    this.drag = null;
    this.firstTouch = false;
    this.crab = { squash: 0, squashV: 0, hurt: 0, happy: 0, hopT: -1 };
    this.carrotShake = 0;
    this.carrotPop = 0;
    this.badFlash = 0;
    this.barPulse = 0;
    this.cellPop = new Array(CFG.pullCells).fill(0);
    this.cellLoss = new Array(CFG.pullCells).fill(0);
    this.lastFilled = 0;
    this.stamps = [];
    this.rings = [];
    this.steam = [];
    this.tunnel = null;
    this.dropDelay = 0;

    this._backdrop = this._buildBackdrop();
    this.app.audio?.playBgm?.('musicAct1');
    this._bindInput();

    this.app.ui.chapterCard.showIntro({
      chapterIndex: 1,
      label: this.content.chapterLabel,
      verb: this.content.verb,
      goalSprite: 'v2_carrot',
      onStart: () => this._startPlay()
    });
  }

  _startPlay() {
    if (this.phase !== 'intro') return;
    this.phase = 'play';
    this.app.audio?.playSlot?.('ch2_intro');
    this.app.ui?.coach?.showGesture?.({ mode: 'tap', label: '', x: CARROT.x, y: CARROT.faceY - 30 });
  }

  pause() {
    this.paused = true;
  }

  resume() {
    this.paused = false;
  }

  // ───────────────────────── input ─────────────────────────

  _bindInput() {
    this.unsubs.push(
      this.app.input.onPointerDown((pos) => this._onDown(pos)),
      this.app.input.onPointerMove((pos) => this._onMove(pos)),
      this.app.input.onPointerUp((pos) => this._onUp(pos))
    );
  }

  _canAct() {
    return !this.paused && (this.phase === 'play' || this.phase === 'climax');
  }

  _hitCloud(pos) {
    return Math.abs(pos.x - this.cloud.x) < CLOUD_W * 0.48 && Math.abs(pos.y - this.cloud.y) < CLOUD_H * 0.5;
  }

  _hitCarrot(pos) {
    return Math.abs(pos.x - CARROT.x) < 96 && pos.y > CARROT_TOP - 20 && pos.y < SOIL.y + 30;
  }

  _onDown(pos) {
    if (!this._canAct() || this.drag) return;
    if (!this.firstTouch) {
      this.firstTouch = true;
      this.app.ui?.coach?.hideGesture?.();
    }

    if (this.phase === 'climax') {
      // đang nhổ theo nhịp: chạm đâu quanh cà rốt cũng tính, nhưng vẫn cho kéo mồi/mây nếu chạm trúng
      if (this._hitCarrot(pos)) {
        this._rhythmTap();
        return;
      }
    }

    if (!this.cloud.raining && this._hitCloud(pos)) {
      if (this.cloud.onSun) this.cloud.onSun = false;
      this.drag = {
        what: 'cloud', id: pos.id, ox: this.cloud.x - pos.x, oy: this.cloud.y - pos.y,
        wasOverSoil: this._cloudOverSoil()
      };
      this.cloud.squash = 0.12;
      return;
    }
    for (const b of this.baits) {
      if (b.state !== 'tray') continue;
      if (Math.hypot(pos.x - b.x, pos.y - b.y) < BAIT_SIZE * 0.52) { // mồi xếp sát nhau trên khay: vùng chạm không chồng nhau
        b.state = 'drag';
        this.drag = { what: 'bait', bait: b, id: pos.id, ox: b.x - pos.x, oy: b.y - pos.y };
        return;
      }
    }
    if (!this.leaf.open && Math.hypot(pos.x - LEAF.x, pos.y - LEAF.y) < LEAF.size * 0.5) {
      this._revealLeaf();
      return;
    }
    if (this._hitCarrot(pos)) {
      if (this.phase === 'climax') this._rhythmTap();
      else this._pullTap();
    }
  }

  _onMove(pos) {
    if (!this.drag || pos.id !== this.drag.id || !this._canAct()) return;
    if (this.drag.what === 'cloud') {
      const c = this.cloud;
      c.x = clamp(pos.x + this.drag.ox, 64, W - 64);
      c.y = clamp(pos.y + this.drag.oy, 132, H - 70);
      // Mây đầy: vào vùng đất là mưa. Mây chưa đầy: chỉ phì hơi lúc MỚI đi vào vùng đất
      // (không phì oan khi vừa mưa xong rồi kéo mây đi).
      const over = this._cloudOverSoil();
      if (over && c.water >= 0.999) this._startRain();
      else if (over && !this.drag.wasOverSoil && c.puffCd <= 0) this._cloudPuff();
      if (this.drag) this.drag.wasOverSoil = over;
    } else {
      const b = this.drag.bait;
      b.x = clamp(pos.x + this.drag.ox, 30, W - 30);
      b.y = clamp(pos.y + this.drag.oy, 140, H - 30);
    }
  }

  _onUp(pos) {
    if (!this.drag || pos.id !== this.drag.id) return;
    const d = this.drag;
    this.drag = null;
    if (d.what === 'cloud') {
      if (Math.hypot(this.cloud.x - SUN.x, this.cloud.y - SUN.y) < 92) this._coverSun();
      return;
    }
    const b = d.bait;
    if (this._canAct() && Math.hypot(b.x - HOLE.x, b.y - (HOLE.y - 24)) < 78) {
      this._feed(b);
    } else {
      b.state = 'tray';
    }
  }

  // ───────────────────────── khóa 1: nhổ bằng sức ─────────────────────────

  _guarding() {
    return this.worm.state === 'guard' || this.worm.state === 'angry';
  }

  _ready() {
    return this.moisture > 0 && !this._guarding();
  }

  _pullTap() {
    if (this._ready()) {
      this._startClimax();
      return;
    }
    this.pull = Math.min(100, this.pull + CFG.normalTapGain);
    this.lastPullAt = this.time;
    this.carrotShake = 0.22;
    this.crab.squashV += 3.5;
    this.app.audio?.playSlot?.('carrot_pull');
    this._dirt(CARROT.x + (Math.random() - 0.5) * 60, SOIL_TOP + 6, 6);

    if (this._guarding()) {
      if (this.pull >= CFG.wormPullCap) this._wormYank(0);
    } else if (this.moisture <= 0 && this.pull >= CFG.stuckCap) {
      this.pull = CFG.stuckCap;
      if (this.stuckCd <= 0) this._stuck();
    }
  }

  _stuck() {
    this.stuckCd = 1.4;
    this.fails += 1;
    this.carrotShake = 0.5;
    this.app.shake?.(4, 0.2);
    this.app.audio?.playSlot?.('carrot_stuck');
    this._stamp(this.content.stamps.stuck, CARROT.x, CARROT_TOP - 10, { size: 46, color: '#ffd8a8' });
    this.app.particles?.emitBurst?.(CARROT.x, SOIL_TOP + 10, {
      count: 10, colors: ['#d49a5f', '#f0c48f'], speedMax: 120, gravity: 500, lifeMax: 0.5
    });
  }

  // Sâu kéo tụt cà rốt. stepPenalty: số nhịp bị mất nếu đang ở cao trào.
  _wormYank(stepPenalty) {
    const w = this.worm;
    w.yankT = 1.4 + TUNNEL_SECONDS;
    // sâu níu rễ từ dưới đất: gợn đất chạy từ hang tới gốc, tới nơi thì cà rốt mới tụt (dropDelay)
    this.tunnel = { t: 0 };
    this.dropDelay = TUNNEL_SECONDS;
    this.yanks += 1;
    this.app.state?.bump?.('wormPulls');
    this.fails += 1;
    const before = this._filledCells();
    this.pull = CFG.wormResetTo;
    if (this.phase === 'climax') {
      this.step = Math.max(0, this.step - stepPenalty);
      this.phase = 'play';
    }
    const after = Math.round((this.pull / 100) * CFG.pullCells);
    for (let i = after; i < before; i++) this.cellLoss[i] = 1;
    this.carrotShake = 0.4;
    this.badFlash = 1;
    this.crab.hurt = 0.8;
    this.app.shake?.(9, 0.3);
    this.app.audio?.playSlot?.('worm_troll');
    this._stamp(this.content.stamps.troll, HOLE.x - 40, HOLE.y - 130, { size: 54, color: '#ff8fb8' });
    this.app.ui?.memePopup?.show?.({ duration: 900, shake: false, tag: 'troll', cooldown: 8000, realOnly: true });
    this._dirt(HOLE.x, HOLE.y - 6, 10);
    if (!this.tauntShown) {
      this.tauntShown = true;
      this.tauntT = 2.8;
    }
  }

  // ───────────────────────── khóa 2, 3: mây, ao, mặt trời ─────────────────────────

  _cloudOverSoil() {
    const c = this.cloud;
    return c.x > 100 && c.x < 300 && c.y > 330 && c.y < 560;
  }

  _cloudOverPond() {
    const c = this.cloud;
    return Math.abs(c.x - POND.x) < 92 && c.y > POND.y - 160 && c.y < POND.y + 20;
  }

  _cloudPuff() {
    const c = this.cloud;
    c.puffCd = 1.6;
    c.wobble = 0.5;
    this.fails += 1;
    this.app.audio?.playSlot?.('cloud_empty');
    this._stamp(this.content.stamps.puff, c.x, c.y - 70, { size: 40, color: '#e8eef6' });
    const n = 3 + Math.round(c.water * 6);
    for (let i = 0; i < n; i++) {
      this.rainDrops.push({ x: c.x - 40 + Math.random() * 80, y: c.y + 30, vy: 240 + Math.random() * 80, life: 0.35 });
    }
  }

  _startRain() {
    const c = this.cloud;
    this.drag = null;
    c.raining = CFG.rainSeconds;
    c.squash = 0.2;
    this.dryingAnnounced = false;
    this.app.audio?.playSlot?.('cloud_rain');
    this._stamp(this.content.stamps.rain, CARROT.x, 330, { size: 60, color: '#9fdcff' });
  }

  _coverSun() {
    const c = this.cloud;
    c.onSun = true;
    c.sunT = 0;
    if (this.moisture > 0) {
      this.app.audio?.playSlot?.('sun_cover');
      this._stamp(this.content.stamps.cover, SUN.x - 30, SUN.y + 90, { size: 50, color: '#ffe08a' });
      this._progress();
    }
  }

  // ───────────────────────── khóa 4, 5: mồi, lá ─────────────────────────

  _feed(b) {
    const w = this.worm;
    const st = this.content.stamps;
    if (w.state === 'eat') {
      b.state = 'tray';
      w.shakeT = 0.6;
      this.app.audio?.playSlot?.('bait_reject');
      this._stamp(st.reject, HOLE.x - 30, HOLE.y - 120, { size: 44, color: '#ffffff' });
      return;
    }
    b.state = 'used';
    w.yankT = 0;
    w.food = null;
    if (b.kind === 'chili') {
      w.state = 'angry';
      w.t = CFG.chiliAngrySeconds;
      w.shakeT = CFG.chiliAngrySeconds;
      this.fails += 1;
      this.badFlash = 0.6;
      this.app.shake?.(7, 0.3);
      this.app.audio?.playSlot?.('bait_chili');
      this._stamp(st.chili, HOLE.x - 40, HOLE.y - 130, { size: 52, color: '#ff7a5a' });
      this.app.particles?.emitBurst?.(HOLE.x, HOLE.y - 60, {
        count: 18, colors: ['#ff5a4a', '#ffb703', '#ffd166'], speedMax: 200, gravity: -60, lifeMax: 0.7
      });
      if (this.pull > 0) {
        const before = this._filledCells();
        this.pull = 0;
        for (let i = 0; i < before; i++) this.cellLoss[i] = 1;
      }
      if (this.phase === 'climax') this._wormYank(2);
    } else if (b.kind === 'clock') {
      w.state = 'sleep';
      w.t = CFG.clockSleepSeconds;
      this.app.audio?.playSlot?.('bait_clock');
      this._stamp(st.clock, HOLE.x - 30, HOLE.y - 120, { size: 44, color: '#d9c2ff' });
    } else {
      w.state = 'eat';
      w.food = b.kind;
      w.foodSprite = b.sprite;
      this.app.audio?.playSlot?.('worm_lured');
      this._stamp(st.lured, HOLE.x - 40, HOLE.y - 130, { size: 52, color: '#ffd166' });
      this.app.particles?.emitHearts?.(HOLE.x, HOLE.y - 70, 12);
      this._progress();
    }
  }

  _revealLeaf() {
    const l = this.leaf;
    l.open = true;
    l.t = 0;
    const y = this.baits.find((b) => b.kind === 'yogurt');
    if (y.state === 'hidden') y.state = 'tray';
    y.pop = 1;
    this.app.audio?.playSlot?.('leaf_reveal');
    this._stamp(this.content.stamps.leaf, LEAF.x, LEAF.y - 80, { size: 46, color: '#c6f08f' });
    this.app.particles?.emitSparkles?.(LEAF.x, LEAF.y, 16, '#ffd166');
    this._progress();
  }

  // ───────────────────────── cao trào: nhổ theo nhịp ─────────────────────────

  _ringPeriod() {
    const k = CFG.climaxSteps > 1 ? this.step / (CFG.climaxSteps - 1) : 0;
    return lerp(CFG.ringPeriod[0], CFG.ringPeriod[1], clamp(k, 0, 1));
  }

  _ringTargetTime() {
    return ((RING.outer - RING.target) / (RING.outer - RING.inner)) * this._ringPeriod();
  }

  _startClimax() {
    this.phase = 'climax';
    this.ring.t = 0;
    this.ring.pause = 0.35;
    this.pull = 0;
    this.app.audio?.playSlot?.('climax_start');
    this._stamp(this.content.stamps.start, CARROT.x, CARROT_TOP - 40, { size: 58, color: '#ffd166' });
    this.crab.squashV += 4;
    this._progress();
    if (!this.climaxShown) {
      this.climaxShown = true;
      this.firstTouch = false; // chạm nhịp đầu tiên sẽ ẩn bàn tay
      this.app.ui?.coach?.showGesture?.({ mode: 'tap', label: '', x: RING_CENTER.x, y: RING_CENTER.y });
    }
  }

  _rhythmTap() {
    if (this.ring.pause > 0) return; // vòng mới chưa chạy: không phạt
    const diff = Math.abs(this.ring.t - this._ringTargetTime());
    const st = this.content.stamps;
    if (diff <= CFG.ringTolerance) {
      this.step += 1;
      this.ring.t = 0;
      this.ring.pause = 0.22;
      this.carrotPop = 1;
      this.barPulse = 1;
      this.crab.squashV += 5;
      this.app.shake?.(3, 0.12);
      this.app.audio?.playSlot?.('rhythm_hit');
      this.rings.push({ x: RING_CENTER.x, y: RING_CENTER.y, age: 0, color: '#ffd166', big: true });
      this._dirt(CARROT.x, SOIL_TOP + 4, 12);
      this._stamp(pick(st.hit), CARROT.x + (Math.random() < 0.5 ? -90 : 90), CARROT_TOP - 10, { size: 40, color: '#ffd166', life: 0.8 });
      this._progress();
      if (this.step >= CFG.climaxSteps) {
        this._startLaunch();
      } else if (this.step >= CFG.climaxReturnAt && this.worm.state === 'eat' && !this.returnedOnce) {
        this.returnTimer = 0.5;
      }
    } else {
      this.step = Math.max(0, this.step - 1);
      this.ring.t = 0;
      this.ring.pause = 0.35;
      this.carrotShake = 0.3;
      this.app.audio?.playSlot?.('rhythm_miss');
      this._stamp(st.miss, CARROT.x, CARROT_TOP - 30, { size: 38, color: '#ffb3c6', life: 0.7 });
    }
  }

  _wormReturn() {
    const w = this.worm;
    this.returnedOnce = true;
    w.state = 'guard';
    w.food = null;
    this.leaf.rustle = 1;
    this.app.audio?.playSlot?.('worm_return');
    this._stamp(this.content.stamps.back, HOLE.x - 50, HOLE.y - 170, { size: 44, color: '#ffffff', life: 1.6 });
    this._wormYank(1);
  }

  _startLaunch() {
    this.phase = 'launch';
    this.launch = { t: 0, y: 0, vy: -1080, rot: 0, landed: false };
    this.app.ui?.coach?.hideGesture?.();
    this.app.audio?.playSlot?.('carrot_launch');
    this.app.flash?.('#ffffff', 0.2);
    this.app.shake?.(10, 0.35);
    this.app.particles?.emitBurst?.(CARROT.x, SOIL_TOP, {
      count: 34, colors: ['#9a6a45', '#d49a5f', '#8fe05a'], speedMin: 120, speedMax: 380, gravity: 700, lifeMax: 0.9
    });
    this.crab.happy = 99;
    this.crab.hopT = 0;
  }

  _win() {
    this.phase = 'win';
    this.app.audio?.playSlot?.('ch2_win');
    this.app.flash?.('#ffffff', 0.25);
    this.app.shake?.(6, 0.3);
    this.app.particles?.emitConfetti?.(W / 2, 360, 46);
    this.app.particles?.emitSparkles?.(CARROT.x, 410, 26, '#ffd166');
    this._stamp(this.content.stamps.win, W / 2, 250, { size: 66, color: '#ffd166', life: 2.2 });
    this.timers.push(setTimeout(() => {
      this.phase = 'done';
      this.app.ui.chapterCard.showReward({
        chapterIndex: 1,
        rewardSprite: 'v2_carrot_200iq',
        rewardName: this.content.rewardName,
        onContinue: () => this.app.scenes.goTo(SCENE_KEYS.SNEAK_TREK)
      });
    }, 2300));
  }

  // ───────────────────────── gợi ý bằng hình ─────────────────────────

  _progress() {
    this.stuck = 0;
    this.fails = 0;
    if (this.hintGestureAt) {
      this.hintGestureAt = null;
      this.app.ui?.coach?.hideGesture?.();
    }
  }

  // Việc nên làm tiếp theo (chỉ dùng để vẽ gợi ý, không ép thứ tự).
  _goal() {
    const c = this.cloud;
    const holeTo = { x: HOLE.x, y: HOLE.y - 30 };
    if (this._guarding()) {
      const oreo = this.baits.find((b) => b.kind === 'oreo');
      if (oreo.state === 'tray') return { key: 'oreo', drag: true, from: oreo, to: holeTo, sprite: oreo.sprite, r: 44 };
      if (!this.leaf.open) return { key: 'leaf', drag: false, from: LEAF, r: 56 };
      const yog = this.baits.find((b) => b.kind === 'yogurt');
      if (yog.state === 'tray') return { key: 'yogurt', drag: true, from: yog, to: holeTo, sprite: yog.sprite, r: 44 };
    }
    const cloudSprite = c.water >= 0.999 ? 'v2_cloud_full' : 'v2_cloud_empty';
    if (this.moisture <= 0) {
      if (c.water < 0.999) return { key: 'pond', drag: true, from: c, to: { x: POND.x, y: POND.y - 80 }, sprite: cloudSprite, r: 84 };
      return { key: 'rain', drag: true, from: c, to: { x: CARROT.x, y: 450 }, sprite: cloudSprite, r: 84 };
    }
    if (!c.onSun) return { key: 'sun', drag: true, from: c, to: { x: SUN.x, y: SUN.y + 6 }, sprite: cloudSprite, r: 84 };
    return { key: 'carrot', drag: false, from: RING_CENTER, r: 70 };
  }

  _hintLevel() {
    const base = CFG.hintDelaySeconds;
    const s = CFG.hintSteps;
    let lvl = 0;
    if (this.stuck >= base + s[0]) lvl = 1;
    if (this.stuck >= base + s[1]) lvl = 2;
    if (this.stuck >= base + s[2]) lvl = 3;
    if (this.fails >= CFG.hintFails[0]) lvl = Math.max(lvl, 1);
    if (this.fails >= CFG.hintFails[1]) lvl = Math.max(lvl, 2);
    return lvl;
  }

  _updateHint(dt) {
    if (this.phase !== 'play' || this.drag) {
      if (this.hintGestureAt) {
        this.hintGestureAt = null;
        this.app.ui?.coach?.hideGesture?.();
      }
      return;
    }
    this.stuck += dt;
    const goal = this._goal();
    if (goal.key !== this.hintKey) {
      this.hintKey = goal.key;
      this.stuck = Math.min(this.stuck, CFG.hintDelaySeconds * 0.5);
    }
    const lvl = this._hintLevel();
    if (lvl >= 2) {
      const at = this.hintGestureAt;
      if (!at || at.key !== goal.key || Math.hypot(at.x - goal.from.x, at.y - goal.from.y) > 30) {
        this.hintGestureAt = { key: goal.key, x: goal.from.x, y: goal.from.y };
        this.app.ui?.coach?.showGesture?.({ mode: 'tap', label: '', x: goal.from.x, y: goal.from.y });
      }
    } else if (this.hintGestureAt) {
      this.hintGestureAt = null;
      this.app.ui?.coach?.hideGesture?.();
    }
  }

  // ───────────────────────── update ─────────────────────────

  update(dt) {
    if (this.paused) return;
    this.time += dt;
    if (this.phase === 'play' || this.phase === 'climax') this.playTime += dt;

    this._updateCrab(dt);
    this._updateCloud(dt);
    this._updateSoil(dt);
    this._updateWorm(dt);
    this._updateBaits(dt);
    this._updateFx(dt);
    this._updateHint(dt);

    if (this.phase === 'play') {
      if (this.time - this.lastPullAt > 0.6 && this.pull > 0) {
        this.pull = Math.max(0, this.pull - CFG.pullDecay * dt);
      }
      if (this.stuckCd > 0) this.stuckCd -= dt;
    }

    if (this.phase === 'climax') {
      if (this.ring.pause > 0) {
        this.ring.pause -= dt;
      } else {
        this.ring.t += dt;
        if (this.ring.t >= this._ringPeriod()) this.ring.t = 0; // hết vòng mà không chạm: không phạt
      }
      if (this.returnTimer > 0) {
        this.returnTimer -= dt;
        if (this.returnTimer <= 0) this._wormReturn();
      }
      if (this.phase === 'climax' && this.moisture <= 0) {
        this.phase = 'play';
        this.step = Math.max(0, this.step - 1);
        this._stuck();
      } else if (this.phase === 'climax' && this._guarding()) {
        this._wormYank(2);
      }
    }

    if (this.phase === 'launch') this._updateLaunch(dt);
  }

  _updateCrab(dt) {
    const c = this.crab;
    c.squashV += (-c.squash * 260 - c.squashV * 13) * dt;
    c.squash = clamp(c.squash + c.squashV * dt, -0.3, 0.3);
    if (c.hurt > 0) c.hurt = Math.max(0, c.hurt - dt);
    if (c.happy > 0) c.happy = Math.max(0, c.happy - dt);
    if (c.hopT >= 0) c.hopT += dt;
  }

  _updateCloud(dt) {
    const c = this.cloud;
    if (c.puffCd > 0) c.puffCd -= dt;
    c.wobble = Math.max(0, c.wobble - dt);
    c.squash *= Math.max(0, 1 - dt * 6);

    if (c.raining > 0) {
      c.x += (CARROT.x - c.x) * Math.min(1, dt * 6);
      c.y += (440 - c.y) * Math.min(1, dt * 6);
      c.raining -= dt;
      c.water = Math.max(0, c.water - dt / CFG.rainSeconds);
      this.moisture = Math.min(1, this.moisture + dt / CFG.rainSeconds);
      for (let k = 0; k < 3; k++) {
        this.rainDrops.push({ x: c.x - 55 + Math.random() * 110, y: c.y + 26, vy: 420 + Math.random() * 160, life: 1 });
      }
      if (c.raining <= 0) {
        c.raining = 0;
        c.water = 0;
        this.moisture = 1;
        this.app.particles?.emitSparkles?.(CARROT.x, SOIL_TOP + 20, 16, '#9fdcff');
        this._progress();
      }
      return;
    }

    if (c.onSun) {
      c.sunT += dt;
      c.x += (SUN.x - c.x) * Math.min(1, dt * 8);
      c.y += (SUN.y + 10 + Math.sin(this.time * 1.6) * 3 - c.y) * Math.min(1, dt * 8);
    }

    // mây đỗ ngay trên ngọn cà rốt thì tự bay lên một chút, để chạm cà rốt không bị chạm nhầm vào mây
    const dragging = this.drag?.what === 'cloud';
    if (!dragging && !c.onSun && c.y > 380 && Math.abs(c.x - CARROT.x) < 150 && !this._cloudOverPond()) {
      c.y += (370 - c.y) * Math.min(1, dt * 3);
    }

    if (this._cloudOverPond() && c.water < 1) {
      c.water = Math.min(1, c.water + dt / CFG.cloudFillSeconds);
      if (Math.random() < 0.5) this.app.particles?.emitBubbles?.(POND.x + (Math.random() - 0.5) * 70, POND.y - 10, 1);
      if (c.water >= 1) {
        c.squash = 0.25;
        this.app.audio?.playSlot?.('cloud_slurp');
        this._stamp(this.content.stamps.slurp, c.x, c.y - 78, { size: 44, color: '#9fdcff' });
        this._progress();
      }
    }
  }

  _updateSoil(dt) {
    this.wetVis += (this.moisture - this.wetVis) * Math.min(1, dt * 4);
    this.sunLaugh = Math.max(0, this.sunLaugh - dt);
    const drying = this.moisture > 0 && this.cloud.raining <= 0 && !this.cloud.onSun
      && (this.phase === 'play' || this.phase === 'climax');
    if (!drying) return;
    if (!this.dryingAnnounced) {
      this.dryingAnnounced = true;
      this.sunLaugh = 1.6;
      this.app.audio?.playSlot?.('sun_laugh');
      this._stamp(this.content.stamps.sunLaugh, SUN.x - 50, SUN.y + 96, { size: 44, color: '#ffd166' });
    }
    this.moisture = Math.max(0, this.moisture - dt / CFG.sunDrySeconds);
    if (Math.random() < dt * 22) {
      this.steam.push({ x: CARROT.x + (Math.random() - 0.5) * 220, y: SOIL_TOP + 20 + Math.random() * 30, age: 0 });
    }
    if (this.moisture <= 0) {
      this.dryingAnnounced = false;
      this.fails += 1;
      this.app.audio?.playSlot?.('soil_dry');
      this._stamp(this.content.stamps.dried, CARROT.x, SOIL_TOP - 10, { size: 46, color: '#f0c48f' });
    }
  }

  _updateWorm(dt) {
    const w = this.worm;
    if (w.yankT > 0) w.yankT -= dt;
    if (w.shakeT > 0) w.shakeT -= dt;
    w.munch += dt;
    if (w.state === 'angry' || w.state === 'sleep') {
      w.t -= dt;
      if (w.t <= 0) {
        const wasSleep = w.state === 'sleep';
        w.state = 'guard';
        if (wasSleep) {
          this.app.audio?.playSlot?.('worm_wake');
          this._stamp(this.content.stamps.wake, HOLE.x - 30, HOLE.y - 120, { size: 46, color: '#ffffff' });
        }
      }
    }
    let target = 0.34 + Math.max(0, Math.sin(this.time * 1.3)) * 0.08;
    if (w.yankT > 0 && this.tunnel) target = 0.12; // lặn xuống trườn tới gốc cà rốt
    else if (w.yankT > 0 || w.state === 'angry') target = 1; // trồi lên cười
    else if (w.state === 'eat') target = 0.8;
    else if (w.state === 'sleep') target = 0.62;
    w.rise += (target - w.rise) * Math.min(1, dt * 9);
  }

  _updateBaits(dt) {
    for (const b of this.baits) {
      if (b.pop > 0) b.pop = Math.max(0, b.pop - dt * 1.5);
      if (b.state === 'tray') {
        b.x += (b.homeX - b.x) * Math.min(1, dt * 9);
        b.y += (b.homeY - b.y) * Math.min(1, dt * 9);
      }
    }
    const l = this.leaf;
    if (l.open) l.t += dt;
    if (l.rustle > 0) l.rustle = Math.max(0, l.rustle - dt * 0.12);
    l.nextWiggle -= dt;
    if (l.nextWiggle < -0.6) l.nextWiggle = 5 + Math.random() * 3;
  }

  _updateLaunch(dt) {
    const L = this.launch;
    L.t += dt;
    if (L.t < 0.85) {
      L.y += L.vy * dt;
      L.vy += 900 * dt;
      L.rot += dt * 9;
    } else if (!L.landed) {
      const d = clamp((L.t - 0.85) / 1.0, 0, 1);
      L.drop = d;
      L.rot = lerp(L.rot, 0, Math.min(1, dt * 6));
      if (d >= 1) {
        L.landed = true;
        this._win();
      }
    }
  }

  _updateFx(dt) {
    this.carrotShake = Math.max(0, this.carrotShake - dt);
    this.carrotPop = Math.max(0, this.carrotPop - dt * 3);
    this.badFlash = Math.max(0, this.badFlash - dt * 2.2);
    this.barPulse = Math.max(0, this.barPulse - dt * 3);
    if (this.tauntT > 0) this.tauntT -= dt;

    if (this.dropDelay > 0) {
      this.dropDelay -= dt;
    } else {
      this.displayPull += (this.pull - this.displayPull) * Math.min(1, dt * 12);
    }
    if (this.tunnel) {
      this.tunnel.t += dt / TUNNEL_SECONDS;
      const p = this._tunnelPos(Math.min(1, this.tunnel.t));
      if (Math.random() < 0.6) this._dirt(p.x, p.y - 6, 1);
      if (this.tunnel.t >= 1) {
        this.tunnel = null;
        this.carrotShake = 0.4;
        this._dirt(ROOT.x, SOIL_TOP + 8, 12);
        this.app.shake?.(5, 0.18);
      }
    }
    const filled = this._filledCells();
    if (filled > this.lastFilled) {
      for (let i = this.lastFilled; i < filled; i++) this.cellPop[i] = 1;
    }
    this.lastFilled = filled;
    for (let i = 0; i < CFG.pullCells; i++) {
      if (this.cellPop[i] > 0) this.cellPop[i] = Math.max(0, this.cellPop[i] - dt * 3.2);
      if (this.cellLoss[i] > 0) this.cellLoss[i] = Math.max(0, this.cellLoss[i] - dt * 1.6);
    }

    for (let i = this.rainDrops.length - 1; i >= 0; i--) {
      const d = this.rainDrops[i];
      d.y += d.vy * dt;
      d.life -= dt;
      if (d.y >= SOIL_TOP + 26 || d.life <= 0) {
        if (d.y >= SOIL_TOP + 26 && Math.random() < 0.3) {
          this.app.particles?.emitBurst?.(d.x, SOIL_TOP + 26, { count: 2, colors: ['#9fdcff'], speedMax: 60, gravity: 400, lifeMax: 0.25 });
        }
        this.rainDrops.splice(i, 1);
      }
    }
    for (let i = this.steam.length - 1; i >= 0; i--) {
      this.steam[i].age += dt;
      if (this.steam[i].age > 1.1) this.steam.splice(i, 1);
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      this.rings[i].age += dt;
      if (this.rings[i].age > 0.45) this.rings.splice(i, 1);
    }
    for (let i = this.stamps.length - 1; i >= 0; i--) {
      const s = this.stamps[i];
      s.age += dt;
      if (s.age >= s.life) this.stamps.splice(i, 1);
    }
  }

  _filledCells() {
    const n = CFG.pullCells;
    if (this.phase === 'climax' || this.phase === 'launch' || this.phase === 'win' || this.phase === 'done') {
      return Math.round((Math.min(this.step, CFG.climaxSteps) / CFG.climaxSteps) * n);
    }
    return Math.round((clamp(this.displayPull, 0, 100) / 100) * n);
  }

  _stamp(text, x, y, { size = 48, color = '#ffffff', life = 1.2 } = {}) {
    // Coiny rộng ~0,62 cỡ chữ mỗi ký tự: canh vào trong màn để chữ to không bị lẹm mép.
    const half = Math.min(W / 2 - 12, (text.length * size * 0.62) / 2 + 12);
    this.stamps.push({ text, x: clamp(x, half, W - half), y, size, color, life, age: 0, rot: (Math.random() - 0.5) * 0.2 });
  }

  _dirt(x, y, count) {
    this.app.particles?.emitBurst?.(x, y, {
      count,
      colors: this.moisture > 0 ? ['#6e4529', '#9a6a45'] : ['#d49a5f', '#f0c48f'],
      speedMin: 40,
      speedMax: 150,
      gravity: 520,
      lifeMax: 0.5
    });
  }

  // ───────────────────────── render ─────────────────────────

  render(ctx) {
    ctx.drawImage(this._backdrop, 0, 0, W, H);
    this._renderSpotlight(ctx);

    this._renderSun(ctx);
    this._renderPond(ctx);
    if (this.phase !== 'launch' && this.phase !== 'win' && this.phase !== 'done') this._renderPlantedCarrot(ctx);
    this._renderSoil(ctx);
    this._renderTunnel(ctx);
    this._renderHoleAndWorm(ctx);
    this._renderCrab(ctx);
    this._renderLeafAndBaits(ctx);
    this._renderRain(ctx);
    this._renderCloud(ctx);
    if (this.phase === 'climax') this._renderRing(ctx);
    if (this.phase === 'play') this._renderHint(ctx);
    if (this.launch) this._renderFlyingCarrot(ctx);
    this._renderHud(ctx);
    this._renderRings(ctx);
    this._renderStamps(ctx);
    if (this.tauntT > 0) this._renderTaunt(ctx);

    if (this.badFlash > 0) {
      const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.62);
      g.addColorStop(0, 'rgba(255, 40, 70, 0)');
      g.addColorStop(1, `rgba(255, 40, 70, ${0.55 * this.badFlash})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
  }

  _img(key) {
    return this.app.assets.getImage(key);
  }

  _shadow(ctx, x, y, w, a = 0.22) {
    ctx.fillStyle = `rgba(61, 35, 38, ${a})`;
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, w * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Nền vẽ một lần khi vào màn. Ưu tiên nền SVG riêng của chặng 2 (cùng phong cách sticker, nhạt,
  // chừa giữa cho cà rốt); vẽ ở độ phân giải thật của màn (DPR) cho nét.
  // Thiếu file → lùi về nền ảnh bg_garden làm mờ (và ghi log để biết).
  _buildBackdrop() {
    const make = (w, h) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      return c;
    };
    const assets = this.app.assets;
    if (!assets.missingSprites?.includes('v2_bg_carrot')) {
      const dpr = this.app.engine?.dpr || 1;
      const cv = make(Math.round(W * dpr), Math.round(H * dpr));
      const c = cv.getContext('2d');
      c.scale(dpr, dpr);
      c.imageSmoothingQuality = 'high';
      c.drawImage(assets.getImage('v2_bg_carrot'), 0, 0, W, H);
      const v = c.createRadialGradient(W / 2, H * 0.5, H * 0.34, W / 2, H * 0.5, H * 0.72);
      v.addColorStop(0, 'rgba(61, 35, 38, 0)');
      v.addColorStop(1, 'rgba(61, 35, 38, 0.22)');
      c.fillStyle = v;
      c.fillRect(0, 0, W, H);
      return cv;
    }
    console.warn('[Carrot200IQ] thiếu v2_bg_carrot.svg, dùng nền bg_garden làm mờ');
    // Nền "xóa phông": vẽ ở 1/5 kích thước rồi phóng lên (mờ, chạy được cả Safari không có ctx.filter).
    const small = make(Math.round(W / 5), Math.round(H / 5));
    const sctx = small.getContext('2d');
    sctx.scale(small.width / W, small.height / H);
    this.app.assets.drawBackground(sctx, 'bg_garden', 0, W, H);
    const mid = make(Math.round(W / 2.5), Math.round(H / 2.5));
    const mctx = mid.getContext('2d');
    mctx.imageSmoothingQuality = 'high';
    mctx.drawImage(small, 0, 0, mid.width, mid.height);

    const cv = make(W, H);
    const c = cv.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.drawImage(mid, 0, 0, W, H);
    c.globalCompositeOperation = 'saturation';
    c.fillStyle = 'rgba(128, 128, 128, 0.35)';
    c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = 'rgba(255, 246, 236, 0.22)';
    c.fillRect(0, 0, W, H);

    const warm = c.createLinearGradient(0, 0, 0, H);
    warm.addColorStop(0, 'rgba(255, 214, 170, 0.18)');
    warm.addColorStop(0.5, 'rgba(255, 214, 170, 0)');
    warm.addColorStop(1, 'rgba(120, 70, 40, 0.16)');
    c.fillStyle = warm;
    c.fillRect(0, 0, W, H);
    const v = c.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.72);
    v.addColorStop(0, 'rgba(61, 35, 38, 0)');
    v.addColorStop(1, 'rgba(61, 35, 38, 0.4)');
    c.fillStyle = v;
    c.fillRect(0, 0, W, H);
    return cv;
  }

  // Vùng sáng ấm sau củ cà rốt: điểm tụ của màn.
  _renderSpotlight(ctx) {
    const pulse = 1 + Math.sin(this.time * 1.5) * 0.03;
    const r = 230 * pulse;
    const g = ctx.createRadialGradient(CARROT.x, CARROT.faceY - 10, 10, CARROT.x, CARROT.faceY - 10, r);
    g.addColorStop(0, 'rgba(255, 248, 225, 0.75)');
    g.addColorStop(0.55, 'rgba(255, 238, 200, 0.3)');
    g.addColorStop(1, 'rgba(255, 238, 200, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(CARROT.x, CARROT.faceY - 10, r, 0, Math.PI * 2);
    ctx.fill();
  }

  _renderSun(ctx) {
    const drying = this.moisture > 0 && !this.cloud.onSun && this.cloud.raining <= 0;
    // tia nắng chiếu xuống đất khi đang làm khô
    if (drying) {
      ctx.save();
      const a = 0.42 + Math.sin(this.time * 6) * 0.1;
      const g = ctx.createLinearGradient(SUN.x, SUN.y, CARROT.x, SOIL_TOP + 20);
      g.addColorStop(0, `rgba(255, 236, 140, ${a})`);
      g.addColorStop(1, `rgba(255, 170, 60, ${a * 0.55})`);
      ctx.fillStyle = g;
      // 3 luồng nắng gắt từ mặt trời xuống gò đất
      for (let k = -1; k <= 1; k++) {
        const sway = Math.sin(this.time * 3 + k) * 8;
        ctx.beginPath();
        ctx.moveTo(SUN.x - 10 + k * 14, SUN.y + 10);
        ctx.lineTo(SUN.x + 10 + k * 14, SUN.y + 10);
        ctx.lineTo(CARROT.x + k * 95 + 34 + sway, SOIL_TOP + 22);
        ctx.lineTo(CARROT.x + k * 95 - 34 + sway, SOIL_TOP + 22);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    const laugh = drying ? Math.abs(Math.sin(this.time * 9)) * 0.06 : 0;
    const s = SUN.size * (1 + laugh + Math.sin(this.time * 1.4) * 0.02);
    ctx.save();
    ctx.translate(SUN.x, SUN.y);
    ctx.rotate(Math.sin(this.time * 0.8) * 0.08 + (this.sunLaugh > 0 ? Math.sin(this.time * 30) * 0.06 : 0));
    ctx.drawImage(this._img('v2_sun'), -s / 2, -s / 2, s, s);
    ctx.restore();
  }

  _renderPond(ctx) {
    const active = this._cloudOverPond() && this.cloud.water < 1;
    const s = 1 + (active ? Math.sin(this.time * 14) * 0.03 : 0);
    ctx.save();
    ctx.translate(POND.x, POND.y);
    ctx.scale(s, 1 / s);
    ctx.drawImage(this._img('v2_pond'), -POND.w / 2, -POND.h / 2, POND.w, POND.h);
    ctx.restore();
  }

  _carrotLift() {
    if (this.phase === 'climax' || this.step > 0) {
      return -(this.step * STEP_LIFT + this.carrotPop * 10) - (this.phase === 'play' ? this.displayPull * 0.1 : 0);
    }
    return -this.displayPull * 0.3;
  }

  _renderPlantedCarrot(ctx) {
    const shake = this.carrotShake > 0 ? Math.sin(this.time * 65) * 6 * Math.min(1, this.carrotShake * 3) : 0;
    const pop = this.carrotPop;
    const s = CARROT.size;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, SOIL.y + SOIL.h / 2 - 4);
    ctx.clip();
    ctx.translate(CARROT.x + shake, CARROT_TOP + s / 2 + this._carrotLift());
    ctx.scale(1 - pop * 0.08, 1 + pop * 0.12);
    ctx.rotate(Math.sin(this.time * 2) * 0.03);
    ctx.drawImage(this._img('v2_carrot'), -s / 2, -s / 2, s, s);
    ctx.restore();
  }

  _tunnelPos(t) {
    const e = t * t * (3 - 2 * t);
    return {
      x: lerp(HOLE.x - 18, ROOT.x, e),
      y: lerp(HOLE.y + 6, ROOT.y, e) + Math.sin(e * Math.PI) * 6
    };
  }

  // Ụ đất gồ lên chạy ngầm dưới mặt gò (sâu đang trườn tới níu rễ) + vệt nứt theo đường trườn.
  _renderTunnel(ctx) {
    if (!this.tunnel) return;
    const t = Math.min(1, this.tunnel.t);
    const wet = clamp(this.wetVis, 0, 1);
    const base = mixColor('#d49a5f', '#6e4529', wet);
    const raised = mixColor('#f0c48f', '#9a6a45', wet);
    ctx.save();
    // vệt nứt từ hang tới chỗ ụ đất đang ở
    ctx.strokeStyle = 'rgba(70, 40, 30, 0.55)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const p = this._tunnelPos((t * i) / 12);
      const jag = (i % 2 === 0 ? -1 : 1) * 2.5;
      if (i === 0) ctx.moveTo(p.x, p.y + jag);
      else ctx.lineTo(p.x, p.y + jag);
    }
    ctx.stroke();
    // ụ đất
    const p = this._tunnelPos(t);
    const g = ctx.createLinearGradient(p.x, p.y - 16, p.x, p.y);
    g.addColorStop(0, raised);
    g.addColorStop(1, base);
    ctx.fillStyle = g;
    ctx.strokeStyle = '#5e4340';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 26, 16, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(70, 40, 30, 0.6)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(p.x - 8, p.y - 11);
    ctx.lineTo(p.x - 2, p.y - 6);
    ctx.lineTo(p.x + 6, p.y - 12);
    ctx.stroke();
    ctx.restore();
  }

  _renderSoil(ctx) {
    const x = SOIL.x - SOIL.w / 2;
    const y = SOIL.y - SOIL.h / 2;
    ctx.drawImage(this._img('v2_soil_dry'), x, y, SOIL.w, SOIL.h);
    if (this.wetVis > 0.01) {
      ctx.globalAlpha = clamp(this.wetVis * 1.15, 0, 1);
      ctx.drawImage(this._img('v2_soil_wet'), x, y, SOIL.w, SOIL.h);
      ctx.globalAlpha = 1;
    }
    for (const p of this.steam) {
      const t = p.age / 1.1;
      ctx.fillStyle = `rgba(255, 255, 255, ${0.75 * (1 - t)})`;
      ctx.beginPath();
      ctx.arc(p.x + Math.sin(p.age * 6) * 5, p.y - t * 70, 6 + t * 12, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _renderHoleAndWorm(ctx) {
    ctx.drawImage(this._img('v2_hole'), HOLE.x - HOLE.w / 2, HOLE.y - HOLE.h / 2, HOLE.w, HOLE.h);
    const w = this.worm;
    const yanking = w.yankT > 0;
    const key = w.state === 'angry' ? 'v2_worm_angry'
      : w.state === 'sleep' ? 'v2_worm_sleep'
        : w.state === 'eat' ? 'v2_worm_happy' : 'v2_worm';
    const shake = (w.shakeT > 0 ? Math.sin(this.time * 40) * 5 : 0) + (yanking ? Math.sin(this.time * 24) * 3 : 0);
    const munch = w.state === 'eat' ? Math.abs(Math.sin(w.munch * 9)) * 4 : 0;
    const visible = w.rise * WORM_SIZE * 0.95;
    ctx.save();
    ctx.beginPath();
    ctx.rect(HOLE.x - 80, 0, 160, HOLE.y + 4);
    ctx.clip();
    ctx.translate(HOLE.x + shake, HOLE.y + 4 - visible + WORM_SIZE / 2 + munch);
    if (yanking) ctx.rotate(Math.sin(this.time * 18) * 0.12);
    ctx.drawImage(this._img(key), -WORM_SIZE / 2, -WORM_SIZE / 2, WORM_SIZE, WORM_SIZE);
    ctx.restore();

    // món đang ăn: nhỏ dần khi sắp hết (dấu hiệu sâu sắp quay lại)
    if (w.state === 'eat' && w.foodSprite) {
      const left = this.returnedOnce ? 1 : 1 - clamp(this.step / CFG.climaxReturnAt, 0, 1) * 0.65;
      const fs = 46 * left;
      const fx = HOLE.x + 50; // bên phải hang, không đè lên cà rốt
      const fy = HOLE.y - 30 + Math.sin(w.munch * 9) * 2;
      ctx.drawImage(this._img(w.foodSprite), fx - fs / 2, fy - fs / 2, fs, fs);
      if (Math.random() < 0.08) {
        this.app.particles?.emitBurst?.(fx, fy, { count: 2, colors: ['#3a2a38', '#fffaf3'], speedMax: 60, gravity: 300, lifeMax: 0.4 });
      }
    }
    if (w.state === 'sleep') {
      ctx.save();
      ctx.font = '22px Coiny, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 5;
      ctx.strokeStyle = INK;
      ctx.fillStyle = '#d9c2ff';
      for (let i = 0; i < 3; i++) {
        const t = (this.time * 0.6 + i / 3) % 1;
        ctx.globalAlpha = 1 - t;
        const zx = HOLE.x + 34 + t * 22;
        const zy = HOLE.y - 70 - t * 50;
        ctx.strokeText('z', zx, zy);
        ctx.fillText('z', zx, zy);
      }
      ctx.restore();
    }
  }

  _hopOffset() {
    const t = this.crab.hopT;
    if (t < 0) return 0;
    return -Math.abs(Math.sin(t * 7)) * 30 * Math.max(0, 1 - t / 3);
  }

  _renderCrab(ctx) {
    const c = this.crab;
    if (c.hurt > 0 && Math.floor(c.hurt * 14) % 2 === 0) return;
    const pulling = this.phase === 'play' || this.phase === 'climax';
    const lean = pulling ? 0.1 + (this.displayPull / 100) * 0.16 + this.carrotPop * 0.1 : 0;
    const bob = Math.sin(this.time * 5) * 2;
    this._shadow(ctx, CRAB.x, CRAB.y + 44, 80);
    ctx.save();
    ctx.translate(CRAB.x, CRAB.y + bob + this._hopOffset());
    ctx.translate(0, 40);
    ctx.rotate(lean);
    ctx.scale(1 + c.squash, 1 - c.squash);
    ctx.translate(0, -40);
    const key = c.hurt > 0 ? 'crab_hurt' : c.happy > 0 ? 'crab_happy' : 'crab_idle';
    ctx.drawImage(this._img(key), -CRAB.size / 2, -CRAB.size / 2, CRAB.size, CRAB.size);
    ctx.restore();
  }

  _renderLeafAndBaits(ctx) {
    this._shadow(ctx, TRAY.x, TRAY.y + TRAY.h * 0.42, TRAY.w * 0.95, 0.22);
    ctx.drawImage(this._img('v2_tray'), TRAY.x - TRAY.w / 2, TRAY.y - TRAY.h / 2, TRAY.w, TRAY.h);
    // sữa chua nằm dưới lá: vẽ trước lá
    for (const b of this.baits) {
      if (b.state === 'used' || b.state === 'drag' || b.state === 'hidden') continue;
      const bob = Math.sin(this.time * 3 + b.homeX) * 2.5;
      this._shadow(ctx, b.x, b.homeY + BAIT_SIZE * 0.42, BAIT_SIZE * 0.8, 0.2);
      const s = BAIT_SIZE * (1 + b.pop * 0.3);
      ctx.drawImage(this._img(b.sprite), b.x - s / 2, b.y - s / 2 + bob, s, s);
    }

    const l = this.leaf;
    if (!l.open || l.t < 0.9) {
      ctx.save();
      if (l.open) {
        const t = l.t / 0.9;
        ctx.globalAlpha = 1 - t;
        ctx.translate(LEAF.x + t * 160, LEAF.y - t * 220 + t * t * 60);
        ctx.rotate(t * 5);
      } else {
        this._shadow(ctx, LEAF.x, LEAF.y + LEAF.size * 0.4, LEAF.size * 0.9, 0.2);
        const wiggle = l.nextWiggle < 0 ? Math.sin(this.time * 30) * 0.06 : 0;
        const rustle = l.rustle > 0 ? Math.sin(this.time * 22) * 0.1 * Math.min(1, l.rustle * 2) : 0;
        ctx.translate(LEAF.x, LEAF.y + LEAF.size * 0.4);
        ctx.rotate(wiggle + rustle);
        ctx.translate(0, -LEAF.size * 0.4);
      }
      ctx.drawImage(this._img('v2_leaf'), -LEAF.size / 2, -LEAF.size / 2, LEAF.size, LEAF.size);
      ctx.restore();
    }

    // món đang kéo: vẽ to hơn, trên cùng
    const d = this.drag?.what === 'bait' ? this.drag.bait : null;
    if (d) {
      const s = BAIT_SIZE * 1.15;
      ctx.drawImage(this._img(d.sprite), d.x - s / 2, d.y - s / 2, s, s);
    }
  }

  _renderRain(ctx) {
    if (this.rainDrops.length === 0) return;
    ctx.save();
    ctx.strokeStyle = '#6fc1ff';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const d of this.rainDrops) {
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 2, d.y + 14);
      ctx.stroke();
    }
    ctx.restore();
  }

  _renderCloud(ctx) {
    const c = this.cloud;
    const dragging = this.drag?.what === 'cloud';
    const bob = dragging || c.raining > 0 ? 0 : Math.sin(this.time * 1.8) * 4;
    const grow = 1 + c.water * 0.1;
    const wob = Math.sin(c.wobble * 30) * 0.1 * c.wobble;
    const w = CLOUD_W * grow * (1 + c.squash);
    const h = CLOUD_H * grow * (1 - c.squash * 0.6);
    ctx.save();
    ctx.translate(c.x, c.y + bob);
    ctx.rotate(wob);
    if (dragging) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.58, h * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.drawImage(this._img('v2_cloud_empty'), -w / 2, -h / 2, w, h);
    if (c.water > 0.01) {
      ctx.globalAlpha = clamp(c.water, 0, 1);
      ctx.drawImage(this._img('v2_cloud_full'), -w / 2, -h / 2, w, h);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  _renderRing(ctx) {
    const period = this._ringPeriod();
    const frac = this.ring.pause > 0 ? 0 : clamp(this.ring.t / period, 0, 1);
    const r = lerp(RING.outer, RING.inner, frac);
    const near = Math.abs(this.ring.t - this._ringTargetTime()) <= CFG.ringTolerance && this.ring.pause <= 0;
    const { x, y } = RING_CENTER;
    ctx.save();
    // vạch đích
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -this.time * 30;
    ctx.strokeStyle = near ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 209, 102, 0.85)';
    ctx.lineWidth = near ? 7 : 5;
    ctx.beginPath();
    ctx.arc(x, y, RING.target, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // vòng thu nhỏ
    if (this.ring.pause <= 0) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = near ? '#ffffff' : '#ffd166';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // các chấm nhịp đã đạt
    const n = CFG.climaxSteps;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.32;
      const px = x + Math.cos(a) * (RING.outer + 18);
      const py = y + Math.sin(a) * (RING.outer + 18);
      ctx.fillStyle = i < this.step ? '#ffd166' : 'rgba(255, 250, 243, 0.6)';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px, py, i < this.step ? 9 : 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  _renderHint(ctx) {
    const lvl = this._hintLevel();
    if (lvl <= 0) return;
    const goal = this._goal();
    const p = 1 + Math.sin(this.time * 5) * 0.1;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 214, 102, 0.95)';
    ctx.lineWidth = 5;
    ctx.shadowColor = 'rgba(255, 214, 102, 0.9)';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(goal.from.x, goal.from.y, goal.r * p, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    if (lvl >= 3 && goal.drag) {
      // tay mờ diễn mẫu: đường cong nét đứt + bóng mờ của vật trượt từ chỗ cũ tới chỗ cần thả
      const fx = goal.from.x;
      const fy = goal.from.y;
      const tx = goal.to.x;
      const ty = goal.to.y;
      const cx = (fx + tx) / 2 + (ty - fy) * 0.25;
      const cy = (fy + ty) / 2 - Math.abs(tx - fx) * 0.25 - 30;
      ctx.save();
      ctx.setLineDash([12, 10]);
      ctx.lineDashOffset = -this.time * 40;
      ctx.strokeStyle = 'rgba(255, 250, 243, 0.85)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.quadraticCurveTo(cx, cy, tx, ty);
      ctx.stroke();
      ctx.setLineDash([]);
      const t = (this.time % 1.8) / 1.8;
      const e = t < 0.75 ? t / 0.75 : 1;
      const u = 1 - e;
      const gx = u * u * fx + 2 * u * e * cx + e * e * tx;
      const gy = u * u * fy + 2 * u * e * cy + e * e * ty;
      const size = goal.key === 'pond' || goal.key === 'rain' || goal.key === 'sun' ? CLOUD_W * 0.8 : BAIT_SIZE;
      const hgt = goal.key === 'pond' || goal.key === 'rain' || goal.key === 'sun' ? size * (124 / 168) : size;
      ctx.globalAlpha = 0.5 * (t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25);
      ctx.drawImage(this._img(goal.sprite), gx - size / 2, gy - hgt / 2, size, hgt);
      ctx.restore();
    }
  }

  _renderFlyingCarrot(ctx) {
    const L = this.launch;
    const s = CARROT.size;
    let x = CARROT.x;
    let y;
    let key = 'v2_carrot';
    if (L.t < 0.85) {
      y = CARROT_TOP + s / 2 + L.y;
    } else {
      key = 'v2_carrot_200iq';
      const d = L.landed ? 1 : L.drop || 0;
      y = lerp(-180, 410, easeOutBounce(d));
    }
    ctx.save();
    if (L.landed) {
      // hào quang xoay sau Cà Rốt 200IQ
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(this.time * 0.6);
      ctx.fillStyle = 'rgba(255, 222, 130, 0.3)';
      for (let i = 0; i < 12; i++) {
        ctx.rotate((Math.PI * 2) / 12);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-20, -260);
        ctx.lineTo(20, -260);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      const glow = ctx.createRadialGradient(x, y, 10, x, y, s);
      glow.addColorStop(0, 'rgba(255, 236, 160, 0.9)');
      glow.addColorStop(1, 'rgba(255, 236, 160, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, s, 0, Math.PI * 2);
      ctx.fill();
    }
    const breathe = L.landed ? 1 + Math.sin(this.time * 4) * 0.04 : 1;
    ctx.translate(x, y);
    ctx.rotate(L.rot);
    ctx.scale(breathe, breathe);
    ctx.drawImage(this._img(key), -s / 2, -s / 2, s, s);
    ctx.restore();
  }

  _renderHud(ctx) {
    const { x, y, w, h } = HUD;
    const n = CFG.pullCells;
    const gold = this.phase !== 'play' && this.phase !== 'intro';
    const pulse = 1 + 0.05 * easeOutBack(this.barPulse);
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.scale(pulse, pulse);
    ctx.translate(-(x + w / 2), -(y + h / 2));

    ctx.fillStyle = 'rgba(61, 35, 38, 0.3)';
    roundRectPath(ctx, x, y + 6, w, h, h / 2);
    ctx.fill();
    ctx.fillStyle = '#fffaf3';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    roundRectPath(ctx, x, y, w, h, h / 2);
    ctx.fill();
    ctx.stroke();

    const left = x + 62;
    const right = x + w - 58;
    const gap = 4;
    const cw = (right - left - gap * (n - 1)) / n;
    const top = y + 13;
    const ch = h - 26;
    ctx.fillStyle = '#4a2a35';
    roundRectPath(ctx, left - 5, top - 5, right - left + 10, ch + 10, 9);
    ctx.fill();
    const filled = this._filledCells();
    for (let i = 0; i < n; i++) {
      const pop = this.cellPop[i];
      const cx = left + i * (cw + gap);
      const extra = pop * 9;
      const on = i < filled;
      const t = i / (n - 1);
      const color = gold ? mixColor('#ffe08a', '#ffb703', t) : mixColor('#ff9ec2', '#ff2d6a', t);
      ctx.fillStyle = on ? color : '#6b4553';
      roundRectPath(ctx, cx, top - extra / 2, cw, ch + extra, 4);
      ctx.fill();
      if (on) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        roundRectPath(ctx, cx + 2, top - extra / 2 + 2, cw - 4, (ch + extra) * 0.3, 3);
        ctx.fill();
      }
      if (pop > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${pop * 0.85})`;
        roundRectPath(ctx, cx, top - extra / 2, cw, ch + extra, 4);
        ctx.fill();
      }
      if (this.cellLoss[i] > 0) {
        ctx.fillStyle = `rgba(255, 50, 70, ${this.cellLoss[i]})`;
        roundRectPath(ctx, cx, top, cw, ch, 4);
        ctx.fill();
      }
    }

    // trái: cà rốt; phải: đích "?" (Cà Rốt 200IQ là bất ngờ cuối màn)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    const iconL = { x: x + 26, y: y + h / 2 };
    ctx.fillStyle = '#ffe1c2';
    ctx.beginPath();
    ctx.arc(iconL.x, iconL.y, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.drawImage(this._img('v2_carrot'), iconL.x - 27, iconL.y - 29, 54, 54);

    const iconR = { x: x + w - 28, y: y + h / 2 };
    const gp = gold ? 1 + Math.sin(this.time * 8) * 0.08 : 1;
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath();
    ctx.arc(iconR.x, iconR.y, 26 * gp, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = '30px Coiny, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 6;
    ctx.strokeText('?', iconR.x, iconR.y + 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('?', iconR.x, iconR.y + 2);
    ctx.restore();
  }

  _renderRings(ctx) {
    for (const r of this.rings) {
      const t = r.age / 0.45;
      const rad = (r.big ? 40 : 6) + t * (r.big ? 90 : 30);
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = 1 - t;
      ctx.lineWidth = (r.big ? 7 : 4) * (1 - t) + 1;
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  _renderStamps(ctx) {
    for (const s of this.stamps) {
      const inT = Math.min(1, s.age / 0.22);
      const scale = s.age < 0.22 ? lerp(2.2, 1, easeOutBack(inT)) : 1;
      const alpha = Math.min(1, (s.life - s.age) / 0.3);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(s.x, s.y - s.age * 18);
      ctx.rotate(s.rot);
      ctx.scale(scale, scale);
      ctx.font = `${s.size}px Coiny, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(6, s.size * 0.18);
      ctx.strokeStyle = INK;
      ctx.strokeText(s.text, 0, 0);
      ctx.fillStyle = s.color;
      ctx.fillText(s.text, 0, 0);
      ctx.restore();
    }
  }

  _renderTaunt(ctx) {
    const text = this.content.wormTaunt;
    if (!text) return;
    const a = Math.min(1, this.tauntT / 0.3, (2.8 - this.tauntT) / 0.2);
    ctx.save();
    ctx.globalAlpha = clamp(a, 0, 1);
    ctx.font = '700 16px Mali, sans-serif';
    const maxW = 200;
    const words = text.split(' ');
    const lines = [];
    let cur = '';
    for (const wd of words) {
      const test = cur ? `${cur} ${wd}` : wd;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = wd;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    const lh = 21;
    const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 28;
    const bh = lines.length * lh + 18;
    // Bong bóng đặt cao (trên hàng rào) để không che cà rốt và chữ HEHE!; chấm tròn nối xuống miệng sâu.
    const bx = clamp(W - bw - 16, 12, W - bw - 12);
    const by = 292;
    ctx.fillStyle = '#fffaf3';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    const ax = bx + bw * 0.72;
    const ay = by + bh;
    const tx = HOLE.x + 6;
    const ty = HOLE.y - 96;
    [[0.3, 9], [0.62, 7], [0.9, 5]].forEach(([t, r]) => {
      ctx.beginPath();
      ctx.arc(lerp(ax, tx, t), lerp(ay + 12, ty, t), r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    roundRectPath(ctx, bx, by, bw, bh, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((l, i) => ctx.fillText(l, bx + bw / 2, by + 9 + lh / 2 + i * lh));
    ctx.restore();
  }

  exit() {
    this.app.ui?.coach?.hideGesture?.();
    this.app.ui?.chapterCard?.hide?.();
    for (const unsub of this.unsubs) unsub?.();
    this.unsubs = [];
    for (const id of this.timers) clearTimeout(id);
    this.timers = [];
    this.app.ui?.dialog?.hide?.();
    this.app.ui?.memePopup?.hide?.();
    if (this.app.uiLayer) this.app.uiLayer.innerHTML = '';
  }
}
