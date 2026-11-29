import { memeCrop } from '../../core/AssetManager.js';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  SCENE_KEYS,
  BALANCE
} from '../../config/gameConfig.js';

/**
 * CHẶNG 1 — HỨNG RAU (bản v2, theo docs/STYLE_GUIDE.md)
 *
 * Nhịp: thẻ mở màn (chạm để bắt đầu) → 3 đợt tăng dần, xen 2 lần MƯA BOM phải né
 *       → đầy 30 ô thì Xà Lách Thần rơi xuống → ăn mừng → thẻ phần thưởng (chạm để đi tiếp).
 * Mỗi món có điểm riêng (BALANCE.catchVeggies.values), nhãn +3/-5 hiện ngay trên vật.
 * Rổ chất rau đầy dần theo mốc 5 ô. Giỏ chỉ chạy trái-phải.
 */

const CFG = BALANCE.catchVeggies;
const INK = '#3d2326';
const W = GAME_WIDTH;
const H = GAME_HEIGHT;

const PLAYER_Y = CFG.playerY;
const GROUND_Y = PLAYER_Y + 44; // chân Cua / bóng đồ vật
const CATCH_Y = PLAYER_Y - 70; // miệng giỏ
const SPAWN_Y = 150;
const CRAB_SIZE = 100;
const BASKET_W = 118;
const BASKET_H = BASKET_W * (96 / 160);
const BASKET_MOUTH = BASKET_H * (30 / 96);
const HUD = { x: 18, y: 38, w: 354, h: 56 };

const GOOD = [
  { kind: 'lettuce', sprite: 'v2_lettuce', weight: 5 },
  { kind: 'carrot', sprite: 'v2_carrot', weight: 4 },
  { kind: 'heart', sprite: 'v2_heart', weight: 2 }
];
const SNACKS = [
  { kind: 'oreo', sprite: 'v2_oreo', weight: 1 },
  { kind: 'yogurt', sprite: 'v2_yogurt', weight: 1 }
];
const BADS = [
  { kind: 'chili', sprite: 'v2_chili', weight: CFG.badWeights.chili },
  { kind: 'clock', sprite: 'v2_clock', weight: CFG.badWeights.clock },
  { kind: 'bomb', sprite: 'v2_bomb', weight: CFG.badWeights.bomb }
];
const KIND_COLOR = {
  lettuce: '#8fe05a',
  carrot: '#ffa24c',
  heart: '#ff6b9d',
  oreo: '#ffd166',
  yogurt: '#ffd166'
};

// Rau chất trong rổ: mỗi mốc 5 ô thêm một món (toạ độ tính từ tâm miệng rổ).
const PILE = [
  { x: -24, y: -2, s: 40, sprite: 'v2_lettuce', r: -0.2 },
  { x: 24, y: -4, s: 40, sprite: 'v2_carrot', r: 0.55 },
  { x: 0, y: -14, s: 42, sprite: 'v2_heart', r: 0.05 },
  { x: -36, y: -18, s: 34, sprite: 'v2_oreo', r: -0.3 },
  { x: 34, y: -22, s: 38, sprite: 'v2_lettuce', r: 0.3 },
  { x: 2, y: -36, s: 46, sprite: 'v2_lettuce_god', r: -0.08 }
];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const lerp = (a, b, t) => a + (b - a) * t;
const rand = ([a, b]) => lerp(a, b, Math.random());
function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}
function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
function weightedPick(list) {
  const total = list.reduce((s, it) => s + it.weight, 0);
  let r = Math.random() * total;
  for (const it of list) {
    r -= it.weight;
    if (r <= 0) return it;
  }
  return list[list.length - 1];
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
// Màu ô theo vị trí: hồng → đỏ → vàng khi gần đầy.
function cellColor(i) {
  const t = i / (CFG.cells - 1);
  return t < 0.66 ? mixColor('#ff9ec2', '#ff2d6a', t / 0.66) : mixColor('#ff2d6a', '#ffc233', (t - 0.66) / 0.34);
}

export class CatchVeggiesScene {
  constructor(app) {
    this.app = app;
    this.unsubs = [];
    this.timers = [];
    this.paused = false;
  }

  enter() {
    this.paused = false;
    this.phase = 'intro'; // intro | play | god | celebrate | done
    this.time = 0;
    this.score = 0; // số ô thật (logic)
    this.displayScore = 0; // số ô đang hiện (tăng khi rau bay tới thanh)
    this.fillQueue = 0;
    this.fillTimer = 0;
    this.waveIndex = 0;
    this.wavePause = 0;
    this.spawnTimer = 0.4;
    this.combo = 0;
    this.firstDrag = false;
    this.dragging = false;
    this.hitStop = 0;
    this.dim = 0;
    this.badFlash = 0;
    this.barPulse = 0;
    this.barShake = 0;
    this.iframes = 0;
    this.godDelay = 0;
    this.god = null;
    this.godMisses = 0;
    this.rain = null;
    this.rainIndex = 0;
    this.pileLevel = 0;
    this.pileAge = PILE.map(() => -1);

    this.items = [];
    this.flyers = [];
    this.stamps = [];
    this.floaters = [];
    this.rings = [];
    this.cellPop = new Array(CFG.cells).fill(0);
    this.cellLoss = new Array(CFG.cells).fill(0);
    this.petals = Array.from({ length: 14 }, () => this._newPetal(true));

    this.crab = {
      x: W / 2,
      targetX: W / 2,
      vx: 0,
      squash: 0,
      squashV: 0,
      hurt: 0,
      happy: 0,
      hopT: -1
    };

    this._vignette = this._buildVignette();
    this._backdrop = this._buildBackdrop();
    this.content = this.app.content.act1.catchVeggies;

    this.app.audio?.playBgm?.('bgm_01_veggie');
    this._bindInput();

    this.app.ui.chapterCard.showIntro({
      chapterIndex: 0,
      label: this.content.chapterLabel,
      verb: this.content.verb,
      goalSprite: 'v2_lettuce_god',
      onStart: () => this._startPlay()
    });
  }

  _bindInput() {
    const canSteer = () => !this.paused && (this.phase === 'play' || this.phase === 'god');
    const steer = (pos) => {
      this.crab.targetX = clamp(pos.x, 50, W - 50); // chỉ trục ngang
      if (!this.firstDrag && this.phase === 'play') {
        this.firstDrag = true;
        this.app.ui?.coach?.hideGesture?.();
      }
    };
    this.unsubs.push(
      this.app.input.onPointerDown((pos) => {
        if (!canSteer() || pos.y < H * 0.35) return;
        this.dragging = true;
        steer(pos);
      }),
      this.app.input.onPointerMove((pos) => {
        if (!canSteer() || !this.dragging) return;
        steer(pos);
      }),
      this.app.input.onPointerUp(() => {
        this.dragging = false;
      })
    );
  }

  _startPlay() {
    if (this.phase !== 'intro') return;
    this.phase = 'play';
    this.app.audio?.playSlot?.('ch1_intro');
    this.app.ui?.coach?.showGesture?.({ mode: 'drag-x', label: '', x: W / 2, y: GROUND_Y + 30 });
  }

  pause() {
    this.paused = true;
  }

  resume() {
    this.paused = false;
  }

  // ───────────────────────── spawn & motion ─────────────────────────

  _waveProgress() {
    const waves = CFG.waves;
    const start = this.waveIndex === 0 ? 0 : waves[this.waveIndex - 1].until;
    const end = waves[this.waveIndex].until;
    return clamp((this.score - start) / Math.max(1, end - start), 0, 1);
  }

  _makeItem(def, type, { x, size, speed, traj, amp = 0, rain = false, fast = false, value = null }) {
    return {
      type,
      kind: def.kind,
      sprite: def.sprite,
      meme: def.meme || null,
      value: value ?? CFG.values[def.kind],
      size,
      traj,
      baseX: x,
      x,
      y: SPAWN_Y,
      anchorY: SPAWN_Y,
      age: 0,
      speed,
      amp,
      freq: 1.5 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      rot: 0,
      rain,
      fast
    };
  }

  _spawnItem() {
    const wave = CFG.waves[this.waveIndex];
    const p = this._waveProgress();
    const roll = Math.random();
    let def;
    let type;
    if (roll < wave.trapChance) {
      type = 'bad';
      const memes = this.app.assets.getAllMemes?.('troll') || [];
      def = memes.length > 0 && Math.random() < 0.3
        ? { kind: 'meme', sprite: null, meme: pick(memes) }
        : weightedPick(BADS);
    } else if (roll < wave.trapChance + wave.snackChance) {
      type = 'snack';
      def = weightedPick(SNACKS);
    } else {
      type = 'good';
      def = weightedPick(GOOD);
    }

    const baseSize = type === 'snack' ? CFG.snackSize : CFG.itemSize;
    const size = baseSize * rand(CFG.sizeJitter);
    let speed = rand(wave.speed) * rand(CFG.speedJitter) * lerp(1, CFG.speedRamp, p);
    let traj = pick(wave.trajectories);
    const fast = this.waveIndex >= 1 && Math.random() < CFG.fastDropChance;
    if (fast) {
      speed *= 1.6;
      traj = 'straight';
    }
    const gentle = this.waveIndex === 0;
    const amp = fast ? 0 : gentle ? 16 + Math.random() * 14 : 22 + Math.random() * 22;
    const margin = size / 2 + amp + 8;
    const x = margin + Math.random() * (W - margin * 2);

    this.items.push(this._makeItem(def, type, { x, size, speed, traj, amp, fast }));
  }

  _moveItem(item, dt) {
    item.age += dt;
    item.anchorY += item.speed * dt;
    const t = item.age * item.freq + item.phase;
    let ox = 0;
    let oy = 0;
    if (item.traj === 'straight') {
      item.rot = Math.sin(item.age * 3 + item.phase) * 0.08;
    } else if (item.traj === 'zigzag') {
      const tri = (2 / Math.PI) * Math.asin(Math.sin(t * 1.3));
      ox = tri * item.amp * 1.2;
      item.rot = tri * 0.22;
    } else if (item.traj === 'spiral') {
      const a = t * 1.7;
      ox = Math.cos(a) * item.amp * 0.9;
      oy = Math.sin(a) * item.amp * 0.35;
      item.rot = Math.sin(a) * 0.3;
    } else if (item.traj === 'leaf') {
      const sway = Math.sin(item.age * 2.1 + item.phase);
      ox = sway * item.amp * 1.3;
      oy = Math.abs(sway) * 6;
      item.rot = sway * 0.45;
    } else {
      ox = Math.cos(t) * item.amp * 1.1;
      item.rot = Math.sin(t) * 0.2;
    }
    item.x = clamp(item.baseX + ox, item.size / 2, W - item.size / 2);
    item.y = item.anchorY + oy;
  }

  _caughtBy(x, y, halfWidth) {
    return Math.abs(y - CATCH_Y) < 24 && Math.abs(x - this.crab.x) < BASKET_W / 2 - 6 + halfWidth;
  }

  // ───────────────────────── mưa bom ─────────────────────────

  _maybeStartRain() {
    const r = CFG.bombRains[this.rainIndex];
    if (!r || this.rain || this.phase !== 'play' || this.wavePause > 0) return;
    if (this.score < r.atScore) return;
    this.rainIndex += 1;
    const lanes = CFG.bombRainLanes;
    const G = CFG.bombRainGapLanes;
    this.rain = {
      cfg: r,
      warn: CFG.bombRainWarn,
      rowsLeft: r.rows,
      rowTimer: 0,
      gap: Math.floor(Math.random() * (lanes - G + 1)),
      gapX: W / 2,
      hits: 0
    };
    this.rain.gapX = (W / lanes) * (this.rain.gap + G / 2);
    this._stamp(this.content.stamps.bombRain, W / 2, 330, { size: 52, color: '#ff4d6d', life: 1.7 });
    this.app.audio?.playSlot?.('bomb_rain');
    this.app.shake?.(6, 0.4);
  }

  _spawnRainRow() {
    const R = this.rain;
    const lanes = CFG.bombRainLanes;
    const G = CFG.bombRainGapLanes;
    const laneW = W / lanes;
    // khe dịch tối đa 1 làn mỗi hàng → luôn còn đoạn giao nhau giữa 2 khe liên tiếp để đứng
    R.gap = clamp(R.gap + pick([-1, 0, 1]), 0, lanes - G);
    R.gapX = laneW * (R.gap + G / 2);
    const bomb = BADS.find((b) => b.kind === 'bomb');
    for (let lane = 0; lane < lanes; lane++) {
      if (lane >= R.gap && lane < R.gap + G) continue;
      this.items.push(this._makeItem(bomb, 'bad', {
        x: laneW * (lane + 0.5),
        size: CFG.bombRainSize,
        speed: R.cfg.speed,
        traj: 'straight',
        rain: true,
        value: CFG.bombRainValue
      }));
    }
    // tim thưởng nằm giữa khe an toàn để dẫn mắt
    if (Math.random() < 0.5) {
      this.items.push(this._makeItem(GOOD[2], 'good', {
        x: R.gapX,
        size: 50,
        speed: R.cfg.speed,
        traj: 'straight',
        rain: true
      }));
    }
  }

  _updateRain(dt) {
    const R = this.rain;
    if (R.warn > 0) {
      R.warn -= dt;
      return;
    }
    if (R.rowsLeft > 0) {
      R.rowTimer -= dt;
      if (R.rowTimer <= 0) {
        this._spawnRainRow();
        R.rowsLeft -= 1;
        R.rowTimer = R.cfg.rowInterval;
      }
      return;
    }
    if (this.items.some((i) => i.rain)) return;

    // hết mưa
    const clean = R.hits === 0;
    this.rain = null;
    this.spawnTimer = 1.0;
    if (clean) {
      this._stamp(this.content.stamps.rainClear, W / 2, 360, { size: 58, color: '#7ee081', life: 1.6 });
      this.app.audio?.playSlot?.('rain_clear');
      this.app.particles?.emitConfetti?.(this.crab.x, CATCH_Y - 40, 26);
      this._gain(CFG.bombRainBonus, this.crab.x, CATCH_Y - 30, 'v2_heart', '#ffd166');
    } else {
      this._checkWaveAdvance();
    }
  }

  // ───────────────────────── điểm ─────────────────────────

  _gain(value, x, y, sprite, color) {
    const fromScore = this.score;
    this.score = Math.min(CFG.cells, this.score + value);
    const got = this.score - fromScore;
    this._floater(`+${value}`, x, y - 30, color, value);
    if (got > 0) {
      const target = this._cellCenter(Math.min(CFG.cells - 1, this.score - 1));
      this.flyers.push({
        sprite,
        color,
        value: got,
        sx: x,
        sy: y,
        ex: target.x,
        ey: target.y,
        side: x < W / 2 ? 1 : -1,
        t: 0,
        dur: 0.62 + value * 0.04,
        size: 56 + value * 6,
        trail: []
      });
    }
    if (this.score >= CFG.cells && this.phase === 'play') {
      this._startGod();
      return;
    }
    if (!this.rain) this._checkWaveAdvance(); // đang mưa bom thì chờ tạnh rồi mới đổi đợt
  }

  _onCatch(item) {
    if (item.value < 0) {
      this._onBad(item);
      return;
    }
    this.combo += 1;
    this.app.state?.recordCombo?.(this.combo);
    this.crab.squashV += 5.5;
    this.crab.happy = 0.45;
    const color = KIND_COLOR[item.kind] || '#ff6b9d';
    this.app.audio?.playSlot?.(item.type === 'snack' ? 'catch_snack' : 'catch_veggie');
    this.app.particles?.emitSparkles?.(item.x, item.y, item.type === 'snack' ? 18 : 8, color);
    this.app.particles?.emitHearts?.(item.x, item.y, 5);

    if (this.combo > 0 && this.combo % 10 === 0) {
      this._stamp(this.content.stamps.combo, this.crab.x, PLAYER_Y - 190, { size: 46, color: '#ffd166', life: 1.2 });
      this.app.audio?.playSlot?.('combo');
    }
    this._gain(item.value, item.x, item.y, item.sprite, color);
  }

  _onBad(item) {
    if (this.iframes > 0) {
      // vừa dính xong: món xấu bật khỏi rổ, không trừ dồn
      this.app.particles?.emitBurst?.(item.x, item.y, { count: 8, colors: ['#ffffff', '#ffd1dc'], speedMax: 140 });
      return;
    }
    this.iframes = CFG.hurtIFrames;
    const lost = Math.min(this.score, -item.value);
    const before = this.score;
    this.score -= lost;
    for (let i = this.score; i < before; i++) {
      this.cellLoss[i] = 1;
      const c = this._cellCenter(i);
      this.app.particles?.emitBurst?.(c.x, c.y, { count: 4, colors: ['#ff3b5c', '#ffd1dc'], shape: 'shard', gravity: 520, speedMax: 120 });
    }
    this.displayScore = Math.min(this.displayScore, this.score);
    this.combo = 0;
    if (item.rain && this.rain) this.rain.hits += 1;

    const isBomb = item.value <= -5;
    this.crab.hurt = isBomb ? 1.0 : 0.8;
    this.crab.squashV -= isBomb ? 8 : 6;
    this.badFlash = 1;
    this.barShake = 1;
    this.app.shake?.(isBomb ? 15 : 9, isBomb ? 0.42 : 0.3);
    this.app.audio?.playSlot?.(isBomb ? 'catch_bomb' : 'catch_bad');
    this.app.particles?.emitBurst?.(item.x, item.y, {
      count: isBomb ? 30 : 16,
      colors: isBomb ? ['#ff9f1c', '#ff4d4d', '#3a3340', '#ffd166'] : ['#ff4d4d', '#3a3340', '#ffd166'],
      shape: 'shard',
      speedMax: isBomb ? 300 : 190
    });
    this._floater(`${item.value}`, item.x, item.y - 30, '#ff3b5c', item.value);
    this._stamp(isBomb ? this.content.stamps.bomb : pick(this.content.stamps.bad), item.x, item.y - 90, {
      size: isBomb ? 48 : 38,
      color: isBomb ? '#ffb347' : '#ff4d6d',
      life: 0.9
    });

    // Ảnh meme thật của hai đứa (nếu đã thả vào media-manifest) đập vào màn hình.
    if (!item.rain && (this.app.assets.getAllMemes?.() || []).length > 0) {
      this.app.ui?.memePopup?.show?.({ duration: 900, shake: false, tag: 'sulk', cooldown: 5000 });
    }
  }

  _checkWaveAdvance() {
    const waves = CFG.waves;
    while (this.waveIndex < waves.length - 1 && this.score >= waves[this.waveIndex].until) {
      this.waveIndex += 1;
      this.wavePause = CFG.wavePauseSeconds;
      const isLast = this.waveIndex === waves.length - 1;
      this._stamp(isLast ? this.content.stamps.wave3 : this.content.stamps.wave2, W / 2, 330, {
        size: isLast ? 60 : 72,
        color: isLast ? '#7ee081' : '#ffffff',
        life: 1.6
      });
      this.app.audio?.playSlot?.(isLast ? 'wave_3' : 'wave_2');
      this.app.shake?.(5, 0.25);
    }
  }

  _startGod() {
    this.phase = 'god';
    this.rain = null;
    for (const it of this.items) {
      this.app.particles?.emitSparkles?.(it.x, it.y, 6, '#ffffff');
    }
    this.items = [];
    this.godDelay = 1.0;
  }

  _spawnGod() {
    this.app.audio?.playSlot?.('god_appear');
    this.god = {
      x: W / 2,
      baseX: W / 2,
      y: -CFG.godSize,
      vy: CFG.godFallSpeed,
      age: 0,
      rot: 0,
      sway: 70
    };
  }

  _updateGod(dt) {
    const g = this.god;
    g.age += dt;
    if (g.vy < CFG.godFallSpeed) {
      g.vy = Math.min(CFG.godFallSpeed, g.vy + 900 * dt); // bật lên rồi rơi chậm lại
    }
    g.y += g.vy * dt;
    g.x = clamp(g.baseX + Math.sin(g.age * 1.2) * g.sway, 60, W - 60);
    g.rot = Math.sin(g.age * 1.2) * 0.12;

    if (g.vy > 0 && this._caughtBy(g.x, g.y, 30)) {
      this._onGodCaught();
      return;
    }
    if (g.y > GROUND_Y) {
      // Trượt không bao giờ thua: Xà Lách Thần nảy lên lại, mỗi lần lắc ít hơn.
      this.godMisses += 1;
      g.vy = -620;
      g.sway = Math.max(12, g.sway * 0.55);
      g.baseX = clamp(this.crab.x + (Math.random() - 0.5) * 120, 80, W - 80);
      this.app.audio?.playSlot?.('god_miss');
      this._stamp(this.content.stamps.godMiss, g.x, GROUND_Y - 90, { size: 40, color: '#ffd166', life: 1.0 });
      this.app.particles?.emitBurst?.(g.x, GROUND_Y, { count: 12, colors: ['#c98a4b', '#e6ccb2'], gravity: 400 });
    }
  }

  _onGodCaught() {
    const g = this.god;
    this.phase = 'celebrate';
    this.hitStop = 0.14;
    this.score = CFG.cells;
    this.displayScore = CFG.cells;
    this.barPulse = 1;
    this.app.flash?.('#ffffff', 0.25);
    this.app.shake?.(6, 0.3);
    this.app.particles?.emitConfetti?.(W / 2, 300, 46);
    this.app.particles?.emitHearts?.(g.x, g.y, 20);
    this.app.audio?.playSlot?.('ch1_win');
    this.god = null;
    this.crab.happy = 99;
    this.crab.hopT = 0;

    this.timers.push(setTimeout(() => {
      this.phase = 'done';
      this.app.ui.chapterCard.showReward({
        chapterIndex: 0,
        rewardSprite: 'v2_lettuce_god',
        rewardName: this.content.rewardName,
        onContinue: () => this.app.scenes.goTo(SCENE_KEYS.CARROT_200IQ)
      });
    }, 1800));
  }

  _stamp(text, x, y, { size = 48, color = '#ffffff', life = 1.2 } = {}) {
    this.stamps.push({
      text,
      x: clamp(x, 90, W - 90),
      y,
      size,
      color,
      life,
      age: 0,
      rot: (Math.random() - 0.5) * 0.2
    });
  }

  _floater(text, x, y, color, value, { small = false } = {}) {
    const mag = Math.abs(value);
    this.floaters.push({
      text,
      x: clamp(x, 40, W - 40),
      y,
      color,
      neg: value < 0,
      size: small ? 20 : 24 + mag * 5,
      age: 0,
      life: small ? 0.7 : 1.0 + mag * 0.06
    });
  }

  // ───────────────────────── update ─────────────────────────

  update(dt) {
    if (this.paused) return;
    this.time += dt;
    this._updatePetals(dt);

    if (this.hitStop > 0) {
      this.hitStop -= dt;
      return;
    }

    this._updateCrab(dt);
    this._updateFx(dt);
    this._updatePile(dt);
    this.dim += ((this.phase === 'god' ? 0.3 : 0) - this.dim) * Math.min(1, dt * 3);

    if (this.phase === 'play' && this.firstDrag) {
      if (this.wavePause > 0) {
        this.wavePause -= dt;
      } else if (this.rain) {
        this._updateRain(dt);
      } else {
        this._maybeStartRain();
        if (!this.rain) {
          this.spawnTimer -= dt;
          if (this.spawnTimer <= 0) {
            this._spawnItem();
            const p = this._waveProgress();
            this.spawnTimer = CFG.waves[this.waveIndex].spawnInterval
              * lerp(1, CFG.spawnRamp, p)
              * (0.85 + Math.random() * 0.3);
          }
        }
      }
    }

    if (this.phase === 'play') {
      for (let i = this.items.length - 1; i >= 0; i--) {
        const item = this.items[i];
        this._moveItem(item, dt);
        if (this._caughtBy(item.x, item.y, item.size * 0.25)) {
          this.items.splice(i, 1);
          this._onCatch(item);
          if (this.phase !== 'play') break;
          continue;
        }
        if (item.y > GROUND_Y + 8) {
          if (item.type === 'good' && !item.rain) this.combo = 0;
          this.app.particles?.emitBurst?.(item.x, GROUND_Y, {
            count: item.kind === 'bomb' ? 10 : 6,
            colors: item.kind === 'bomb' ? ['#3a3340', '#ff9f1c'] : ['#c98a4b', '#e6ccb2'],
            speedMax: 90,
            gravity: 380,
            lifeMax: 0.45
          });
          this.items.splice(i, 1);
        }
      }
    }

    if (this.phase === 'god') {
      if (this.godDelay > 0) {
        this.godDelay -= dt;
        if (this.godDelay <= 0) this._spawnGod();
      } else if (this.god) {
        this._updateGod(dt);
      }
    }
  }

  _updateCrab(dt) {
    const c = this.crab;
    const prevX = c.x;
    c.x += (c.targetX - c.x) * Math.min(1, dt * 16);
    c.vx = dt > 0 ? (c.x - prevX) / dt : 0;
    // lò xo bẹp-giãn
    c.squashV += (-c.squash * 260 - c.squashV * 13) * dt;
    c.squash = clamp(c.squash + c.squashV * dt, -0.3, 0.3);
    if (c.hurt > 0) c.hurt = Math.max(0, c.hurt - dt);
    if (c.happy > 0) c.happy = Math.max(0, c.happy - dt);
    if (c.hopT >= 0) c.hopT += dt;
  }

  _updateFx(dt) {
    for (let i = 0; i < CFG.cells; i++) {
      if (this.cellPop[i] > 0) this.cellPop[i] = Math.max(0, this.cellPop[i] - dt * 3.2);
      if (this.cellLoss[i] > 0) this.cellLoss[i] = Math.max(0, this.cellLoss[i] - dt * 1.6);
    }
    this.badFlash = Math.max(0, this.badFlash - dt * 2.2);
    this.iframes = Math.max(0, (this.iframes || 0) - dt);
    this.barPulse = Math.max(0, this.barPulse - dt * 3);
    this.barShake = Math.max(0, this.barShake - dt * 2.5);

    // rau bay lên thanh
    for (let i = this.flyers.length - 1; i >= 0; i--) {
      const f = this.flyers[i];
      f.t += dt / f.dur;
      const pos = this._flyerPos(f);
      f.trail.push(pos);
      if (f.trail.length > 14) f.trail.shift();
      if (Math.random() < 0.5) this.app.particles?.emitSparkles?.(pos.x, pos.y, 1, f.color);
      if (f.t >= 1) {
        this.fillQueue += f.value;
        this.barPulse = 1;
        this.rings.push({ x: f.ex, y: f.ey, age: 0, color: f.color });
        this.app.particles?.emitSparkles?.(f.ex, f.ey, 10, '#ffffff');
        this._floater(`+${f.value}`, f.ex, HUD.y + HUD.h + 22, f.color, f.value, { small: true });
        this.flyers.splice(i, 1);
      }
    }

    // các ô sáng lần lượt từng ô
    if (this.fillQueue > 0) {
      this.fillTimer -= dt;
      while (this.fillQueue > 0 && this.fillTimer <= 0) {
        if (this.displayScore < this.score) {
          this.cellPop[this.displayScore] = 1;
          this.displayScore += 1;
        }
        this.fillQueue -= 1;
        this.fillTimer += 0.07;
      }
      if (this.displayScore >= this.score) this.fillQueue = 0;
    } else {
      this.fillTimer = 0;
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      this.rings[i].age += dt;
      if (this.rings[i].age > 0.45) this.rings.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.age += dt;
      if (f.age >= f.life) this.floaters.splice(i, 1);
    }
    for (let i = this.stamps.length - 1; i >= 0; i--) {
      const s = this.stamps[i];
      s.age += dt;
      if (s.age >= s.life) this.stamps.splice(i, 1);
    }
  }

  _pileOrigin() {
    return { x: this.crab.x, y: CATCH_Y + 6 + Math.sin(this.time * 5) * 2 + this._hopOffset() };
  }

  _updatePile(dt) {
    for (let i = 0; i < PILE.length; i++) {
      if (this.pileAge[i] >= 0) this.pileAge[i] += dt;
    }
    const level = Math.min(PILE.length, Math.floor(this.displayScore / CFG.basketMilestone));
    if (level === this.pileLevel) return;
    const o = this._pileOrigin();
    if (level > this.pileLevel) {
      for (let i = this.pileLevel; i < level; i++) this.pileAge[i] = 0;
      this.crab.squashV += 5;
      this.app.audio?.playSlot?.('basket_level');
      this.app.particles?.emitSparkles?.(o.x, o.y - 20, 16, '#ffd166');
      this.rings.push({ x: o.x, y: o.y - 10, age: 0, color: '#ffd166', big: true });
    } else {
      for (let i = level; i < this.pileLevel; i++) {
        const s = PILE[i];
        this.pileAge[i] = -1;
        this.app.particles?.emitBurst?.(o.x + s.x, o.y + s.y, { count: 10, colors: ['#8fe05a', '#ffa24c', '#ff6b9d'], gravity: 500 });
      }
    }
    this.pileLevel = level;
  }

  _newPetal(randomY = false) {
    return {
      x: Math.random() * W,
      y: randomY ? Math.random() * H : -20,
      vx: 8 + Math.random() * 14,
      vy: 18 + Math.random() * 22,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 2,
      size: 4 + Math.random() * 4,
      color: Math.random() < 0.5 ? 'rgba(255, 183, 206, 0.85)' : 'rgba(255, 255, 255, 0.8)'
    };
  }

  _updatePetals(dt) {
    for (let i = 0; i < this.petals.length; i++) {
      const p = this.petals[i];
      p.x += (p.vx + Math.sin(this.time * 1.5 + i) * 12) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      if (p.y > H + 20 || p.x > W + 20) this.petals[i] = this._newPetal(false);
    }
  }

  // ───────────────────────── render ─────────────────────────

  render(ctx) {
    if (this._backdrop) ctx.drawImage(this._backdrop, 0, 0, W, H);
    else this.app.assets.drawBackground(ctx, 'bg_catch', this.time, W, H);
    ctx.drawImage(this._vignette, 0, 0, W, H);
    this._renderPetals(ctx);

    if (this.dim > 0.01) {
      ctx.fillStyle = `rgba(42, 22, 40, ${this.dim})`;
      ctx.fillRect(0, 0, W, H);
    }
    if (this.rain) this._renderRainWarning(ctx);

    this._renderShadows(ctx);
    if (this.god) this._renderGod(ctx);
    for (const item of this.items) this._renderItem(ctx, item);
    this._renderCrab(ctx);
    this._renderFlyers(ctx);
    this._renderHud(ctx);
    this._renderRings(ctx);
    this._renderFloaters(ctx);
    this._renderStamps(ctx);

    if (this.badFlash > 0) {
      const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.62);
      g.addColorStop(0, 'rgba(255, 40, 70, 0)');
      g.addColorStop(1, `rgba(255, 40, 70, ${0.55 * this.badFlash})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // Nền SVG chặng 1 (dải vườn mây trên cao → rau rơi xuống sân cỏ), vẽ một lần theo DPR cho nét.
  // Thiếu file → null, render lùi về nền gradient của AssetManager (và ghi log).
  _buildBackdrop() {
    const assets = this.app.assets;
    if (assets.missingSprites?.includes('v2_bg_catch')) {
      console.warn('[CatchVeggies] thiếu v2_bg_catch.svg, dùng nền gradient dự phòng');
      return null;
    }
    const dpr = this.app.engine?.dpr || 1;
    const cv = document.createElement('canvas');
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    const c = cv.getContext('2d');
    c.scale(dpr, dpr);
    c.imageSmoothingQuality = 'high';
    c.drawImage(assets.getImage('v2_bg_catch'), 0, 0, W, H);
    return cv;
  }

  _buildVignette() {
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const c = cv.getContext('2d');
    // nắng ấm phía trên + tối nhẹ ở viền để nhân vật nổi lên khỏi nền
    const warm = c.createLinearGradient(0, 0, 0, H);
    warm.addColorStop(0, 'rgba(255, 214, 170, 0.18)');
    warm.addColorStop(0.5, 'rgba(255, 214, 170, 0)');
    warm.addColorStop(1, 'rgba(120, 70, 40, 0.16)');
    c.fillStyle = warm;
    c.fillRect(0, 0, W, H);
    const v = c.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.72);
    v.addColorStop(0, 'rgba(61, 35, 38, 0)');
    v.addColorStop(1, 'rgba(61, 35, 38, 0.32)');
    c.fillStyle = v;
    c.fillRect(0, 0, W, H);
    return cv;
  }

  _renderPetals(ctx) {
    for (const p of this.petals) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _renderRainWarning(ctx) {
    const R = this.rain;
    const pulse = 0.5 + 0.5 * Math.sin(this.time * (R.warn > 0 ? 14 : 5));
    const strength = R.warn > 0 ? 0.35 : 0.14;
    const g = ctx.createLinearGradient(0, 0, 0, H * 0.5);
    g.addColorStop(0, `rgba(255, 50, 70, ${strength * pulse})`);
    g.addColorStop(1, 'rgba(255, 50, 70, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H * 0.5);

    if (R.warn <= 0) {
      // vệt xanh dưới đất chỉ khe an toàn
      const glow = ctx.createRadialGradient(R.gapX, GROUND_Y, 4, R.gapX, GROUND_Y, 90);
      glow.addColorStop(0, `rgba(126, 224, 129, ${0.35 + 0.2 * pulse})`);
      glow.addColorStop(1, 'rgba(126, 224, 129, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(R.gapX, GROUND_Y, 90, 26, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _renderShadows(ctx) {
    ctx.fillStyle = 'rgba(61, 35, 38, 0.22)';
    const drawShadow = (x, y, size) => {
      const t = clamp((y - SPAWN_Y) / (GROUND_Y - SPAWN_Y), 0, 1);
      const rx = size * 0.3 * (0.35 + 0.65 * t);
      ctx.globalAlpha = 0.25 + 0.75 * t;
      ctx.beginPath();
      ctx.ellipse(x, GROUND_Y + 4, rx, rx * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    for (const item of this.items) drawShadow(item.x, item.y, item.size);
    if (this.god && this.god.y > 0) drawShadow(this.god.x, this.god.y, CFG.godSize);
    ctx.globalAlpha = 1;

    // bóng Cua (co lại khi Cua nhảy)
    const hop = this._hopOffset();
    const s = 1 - Math.min(0.45, -hop / 80);
    ctx.fillStyle = 'rgba(61, 35, 38, 0.28)';
    ctx.beginPath();
    ctx.ellipse(this.crab.x, GROUND_Y + 2, 44 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  _renderItem(ctx, item) {
    const pop = easeOutBack(Math.min(1, item.age / 0.28));
    const s = item.size * Math.max(0, pop);
    ctx.save();
    ctx.translate(item.x, item.y);

    if (item.fast) {
      // vệt gió của món rơi vèo
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (const dx of [-0.25, 0, 0.25]) {
        ctx.beginPath();
        ctx.moveTo(dx * item.size, -item.size * 0.55);
        ctx.lineTo(dx * item.size, -item.size * 1.25);
        ctx.stroke();
      }
    }

    if (item.type === 'snack') {
      const pulse = 1 + Math.sin(this.time * 7) * 0.1;
      const r = item.size * 0.72 * pulse;
      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, r);
      glow.addColorStop(0, 'rgba(255, 214, 102, 0.8)');
      glow.addColorStop(1, 'rgba(255, 214, 102, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.type === 'bad') {
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 9);
      ctx.strokeStyle = `rgba(255, 60, 80, ${0.25 + 0.35 * pulse})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, item.size * 0.56, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.save();
    ctx.rotate(item.rot);
    if (item.kind === 'meme' && item.meme?.image) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, s / 2, 0, Math.PI * 2);
      ctx.clip();
      const cr = memeCrop(item.meme.image, s, s, item.meme.focus);
      ctx.drawImage(item.meme.image, cr.sx, cr.sy, cr.sw, cr.sh, -s / 2, -s / 2, s, s);
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, s / 2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.drawImage(this.app.assets.getImage(item.sprite), -s / 2, -s / 2, s, s);
    }
    ctx.restore();

    // nhãn điểm (chỉ món khác +1) — biết trước là được/mất bao nhiêu
    if (item.value !== 1 && pop > 0.6) {
      this._drawBadge(ctx, item.value, item.size * 0.34, -item.size * 0.36);
    }
    ctx.restore();
  }

  _drawBadge(ctx, value, x, y) {
    const text = value > 0 ? `+${value}` : `${value}`;
    const neg = value < 0;
    ctx.save();
    ctx.font = '17px Coiny, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const w = ctx.measureText(text).width + 14;
    const big = Math.abs(value) >= 5;
    const scale = big ? 1 + 0.08 * Math.sin(this.time * 12) : 1;
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = neg ? '#ff3b5c' : '#ffd166';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundRectPath(ctx, -w / 2, -12, w, 24, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = neg ? '#ffffff' : INK;
    ctx.fillText(text, 0, 1);
    ctx.restore();
  }

  _hopOffset() {
    const t = this.crab.hopT;
    if (t < 0) return 0;
    return -Math.abs(Math.sin(t * 7)) * 34 * Math.max(0, 1 - t / 3);
  }

  _renderCrab(ctx) {
    const c = this.crab;
    const bob = Math.sin(this.time * 5) * 2;
    const lean = clamp(c.vx / 1100, -0.22, 0.22);
    if (c.hurt > 0 && Math.floor(c.hurt * 14) % 2 === 0) return; // nhấp nháy khi dính bẫy

    ctx.save();
    ctx.translate(c.x, PLAYER_Y + bob + this._hopOffset());
    // bẹp-giãn quanh chân
    ctx.translate(0, 40);
    ctx.rotate(lean);
    ctx.scale(1 + c.squash, 1 - c.squash);
    ctx.translate(0, -40);

    const key = c.hurt > 0 ? 'crab_hurt' : c.happy > 0 ? 'crab_happy' : 'crab_idle';
    ctx.drawImage(this.app.assets.getImage(key), -CRAB_SIZE / 2, -CRAB_SIZE / 2 + 4, CRAB_SIZE, CRAB_SIZE);

    // rổ đội trên đầu: lòng rổ → rau chất → thân rổ; lắc trễ theo hướng chạy
    ctx.save();
    ctx.translate(0, CATCH_Y - PLAYER_Y + 6);
    ctx.rotate(-lean * 0.7);
    ctx.drawImage(this.app.assets.getImage('v2_basket_back'), -BASKET_W / 2, -BASKET_MOUTH, BASKET_W, BASKET_H);
    for (let i = 0; i < PILE.length; i++) {
      const age = this.pileAge[i];
      if (age < 0) continue;
      const slot = PILE[i];
      const sc = easeOutBack(Math.min(1, age / 0.35));
      const drop = (1 - Math.min(1, age / 0.25)) * -40;
      const wob = Math.sin(this.time * 3 + i) * 0.04;
      ctx.save();
      ctx.translate(slot.x, slot.y + drop);
      ctx.rotate(slot.r + wob);
      ctx.scale(sc, sc);
      ctx.drawImage(this.app.assets.getImage(slot.sprite), -slot.s / 2, -slot.s / 2, slot.s, slot.s);
      ctx.restore();
    }
    ctx.drawImage(this.app.assets.getImage('v2_basket_front'), -BASKET_W / 2, -BASKET_MOUTH, BASKET_W, BASKET_H);
    ctx.restore();

    ctx.restore();

    if (this.combo >= 3 && this.phase === 'play') {
      ctx.save();
      ctx.font = '24px Coiny, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 6;
      ctx.strokeStyle = INK;
      ctx.fillStyle = '#ffd166';
      const tx = c.x + 64;
      const ty = PLAYER_Y + 10;
      ctx.strokeText(`x${this.combo}`, tx, ty);
      ctx.fillText(`x${this.combo}`, tx, ty);
      ctx.restore();
    }
  }

  _renderGod(ctx) {
    const g = this.god;
    const size = CFG.godSize;
    ctx.save();
    ctx.translate(g.x, g.y);

    // tia sáng xoay
    ctx.save();
    ctx.rotate(this.time * 0.6);
    ctx.fillStyle = 'rgba(255, 222, 130, 0.28)';
    for (let i = 0; i < 12; i++) {
      ctx.rotate((Math.PI * 2) / 12);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-18, -230);
      ctx.lineTo(18, -230);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, size);
    glow.addColorStop(0, 'rgba(255, 236, 160, 0.9)');
    glow.addColorStop(1, 'rgba(255, 236, 160, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(g.rot);
    ctx.drawImage(this.app.assets.getImage('v2_lettuce_god'), -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  _flyerPos(f) {
    const e = easeInOutCubic(clamp(f.t, 0, 1));
    // đường cong lượn sang một bên rồi hút vào ô
    const cx = f.sx + f.side * 130;
    const cy = Math.min(f.sy, f.ey) + (f.sy - f.ey) * 0.3;
    const u = 1 - e;
    return {
      x: u * u * f.sx + 2 * u * e * cx + e * e * f.ex,
      y: u * u * f.sy + 2 * u * e * cy + e * e * f.ey
    };
  }

  _renderFlyers(ctx) {
    for (const f of this.flyers) {
      // vệt sáng
      const [r, g, b] = hexToRgb(f.color);
      for (let k = 0; k < f.trail.length; k++) {
        const p = f.trail[k];
        const a = (k + 1) / f.trail.length;
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a * 0.55})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3 + a * 11, 0, Math.PI * 2);
        ctx.fill();
      }
      const pos = this._flyerPos(f);
      const t = f.t;
      const s = f.size * (t < 0.15 ? lerp(0.9, 1.25, t / 0.15) : lerp(1.25, 0.38, (t - 0.15) / 0.85));
      ctx.save();
      ctx.translate(pos.x, pos.y);
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, s * 0.85);
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
      glow.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(t * 8);
      ctx.drawImage(this.app.assets.getImage(f.sprite), -s / 2, -s / 2, s, s);
      ctx.restore();
    }
  }

  _cellGeom() {
    const left = HUD.x + 62;
    const right = HUD.x + HUD.w - 58;
    const gap = 2;
    const cw = (right - left - gap * (CFG.cells - 1)) / CFG.cells;
    return { left, right, gap, cw, top: HUD.y + 13, ch: HUD.h - 26 };
  }

  _cellCenter(i) {
    const g = this._cellGeom();
    return { x: g.left + i * (g.cw + g.gap) + g.cw / 2, y: g.top + g.ch / 2 };
  }

  _renderHud(ctx) {
    const { x, y, w, h } = HUD;
    const shakeX = Math.sin(this.time * 70) * 7 * this.barShake;
    const pulse = 1 + 0.05 * easeOutBack(this.barPulse);
    ctx.save();
    ctx.translate(x + w / 2 + shakeX, y + h / 2);
    ctx.scale(pulse, pulse);
    ctx.translate(-(x + w / 2), -(y + h / 2));

    // khay
    ctx.fillStyle = 'rgba(61, 35, 38, 0.3)';
    roundRectPath(ctx, x, y + 6, w, h, h / 2);
    ctx.fill();
    ctx.fillStyle = '#fffaf3';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    roundRectPath(ctx, x, y, w, h, h / 2);
    ctx.fill();
    ctx.stroke();
    if (this.barPulse > 0) {
      ctx.strokeStyle = `rgba(255, 214, 102, ${this.barPulse})`;
      ctx.lineWidth = 8;
      roundRectPath(ctx, x - 3, y - 3, w + 6, h + 6, h / 2 + 3);
      ctx.stroke();
    }

    // rãnh tối chứa các ô
    const g = this._cellGeom();
    ctx.fillStyle = '#4a2a35';
    roundRectPath(ctx, g.left - 5, g.top - 5, g.right - g.left + 10, g.ch + 10, 9);
    ctx.fill();

    for (let i = 0; i < CFG.cells; i++) {
      const pop = this.cellPop[i];
      const cx = g.left + i * (g.cw + g.gap);
      const extra = pop * 9;
      const filled = i < this.displayScore;
      ctx.fillStyle = filled ? cellColor(i) : '#6b4553';
      roundRectPath(ctx, cx, g.top - extra / 2, g.cw, g.ch + extra, 3);
      ctx.fill();
      if (filled) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        roundRectPath(ctx, cx + 1, g.top - extra / 2 + 2, g.cw - 2, (g.ch + extra) * 0.3, 2);
        ctx.fill();
      }
      if (pop > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${pop * 0.85})`;
        roundRectPath(ctx, cx, g.top - extra / 2, g.cw, g.ch + extra, 3);
        ctx.fill();
      }
      if (this.cellLoss[i] > 0) {
        ctx.fillStyle = `rgba(255, 50, 70, ${this.cellLoss[i]})`;
        roundRectPath(ctx, cx, g.top, g.cw, g.ch, 3);
        ctx.fill();
      }
    }

    const filledW = this.displayScore * (g.cw + g.gap);
    if (filledW > 0) {
      // ánh sáng chạy ngang
      ctx.save();
      ctx.beginPath();
      ctx.rect(g.left, g.top - 6, filledW, g.ch + 12);
      ctx.clip();
      const sx = g.left + ((this.time * 160) % (filledW + 80)) - 40;
      const sh = ctx.createLinearGradient(sx - 30, 0, sx + 30, 0);
      sh.addColorStop(0, 'rgba(255,255,255,0)');
      sh.addColorStop(0.5, 'rgba(255,255,255,0.7)');
      sh.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sh;
      ctx.fillRect(sx - 30, g.top - 6, 60, g.ch + 12);
      ctx.restore();

      // đầu thanh phát sáng
      const lead = this._cellCenter(this.displayScore - 1);
      const lp = 0.6 + 0.4 * Math.sin(this.time * 8);
      const lg = ctx.createRadialGradient(lead.x, lead.y, 1, lead.x, lead.y, 22);
      lg.addColorStop(0, `rgba(255, 255, 255, ${0.9 * lp})`);
      lg.addColorStop(1, 'rgba(255, 220, 150, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lead.x, lead.y, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    // mốc rổ (mỗi 5 ô) — khớp với số tầng rau trong rổ
    for (let k = CFG.basketMilestone; k <= CFG.cells; k += CFG.basketMilestone) {
      const c = this._cellCenter(k - 1);
      const lit = this.displayScore >= k;
      const my = y + h - 1;
      ctx.save();
      ctx.translate(c.x + g.cw / 2, my);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = lit ? '#ffd166' : '#e9d6dc';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.fillRect(-5, -5, 10, 10);
      ctx.strokeRect(-5, -5, 10, 10);
      ctx.restore();
    }

    // icon rau + số ô bên trái
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    const iconL = { x: x + 26, y: y + h / 2 };
    ctx.fillStyle = '#d6f5a0';
    ctx.beginPath();
    ctx.arc(iconL.x, iconL.y, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.drawImage(this.app.assets.getImage('v2_lettuce'), iconL.x - 25, iconL.y - 30, 50, 50);
    const countText = `${this.displayScore}`;
    ctx.font = '19px Coiny, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const cw = Math.max(34, ctx.measureText(countText).width + 16);
    const cpop = 1 + 0.25 * this.barPulse;
    ctx.save();
    ctx.translate(iconL.x, iconL.y + 24);
    ctx.scale(cpop, cpop);
    ctx.fillStyle = INK;
    roundRectPath(ctx, -cw / 2, -12, cw, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(countText, 0, 1);
    ctx.restore();

    // Xà Lách Thần (đích) bên phải
    const full = this.displayScore >= CFG.cells;
    const gp = full ? 1 + Math.sin(this.time * 10) * 0.1 : 1;
    const iconR = { x: x + w - 28, y: y + h / 2 };
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath();
    ctx.arc(iconR.x, iconR.y, 28 * gp, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const gs = 46 * gp;
    ctx.drawImage(this.app.assets.getImage('v2_lettuce_god'), iconR.x - gs / 2, iconR.y - gs / 2 - 2, gs, gs);
    ctx.restore();
  }

  _renderRings(ctx) {
    for (const r of this.rings) {
      const t = r.age / 0.45;
      const rad = (r.big ? 20 : 6) + t * (r.big ? 70 : 30);
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = 1 - t;
      ctx.lineWidth = (r.big ? 6 : 4) * (1 - t) + 1;
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  _renderFloaters(ctx) {
    for (const f of this.floaters) {
      const inT = Math.min(1, f.age / 0.2);
      const scale = lerp(0.3, 1, easeOutBack(inT));
      const alpha = Math.min(1, (f.life - f.age) / 0.3);
      const shake = f.neg ? Math.sin(f.age * 60) * 4 * Math.max(0, 1 - f.age * 2) : 0;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(f.x + shake, f.y - f.age * 46);
      ctx.scale(scale, scale);
      ctx.font = `${f.size}px Coiny, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(5, f.size * 0.22);
      ctx.strokeStyle = INK;
      ctx.strokeText(f.text, 0, 0);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, 0, 0);
      ctx.restore();
    }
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

  exit() {
    this.app.ui?.coach?.hideGesture?.();
    this.app.ui?.chapterCard?.hide?.();
    for (const unsub of this.unsubs) unsub?.();
    this.unsubs = [];
    for (const id of this.timers) clearTimeout(id);
    this.timers = [];
    this.app.ui?.memePopup?.hide?.();
    if (this.app.uiLayer) this.app.uiLayer.innerHTML = '';
  }
}
