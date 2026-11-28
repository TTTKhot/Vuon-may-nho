import { GAME_WIDTH, GAME_HEIGHT, SCENE_KEYS, BALANCE } from '../../config/gameConfig.js';

/**
 * CHẶNG 4 — ĐÚT DÊ: TRUYỆN TRANH TƯƠNG TÁC (v2, hướng A)
 *
 * Chất liệu: một cuốn truyện tranh. Giấy kem có vân, khung viền mực, chữ tượng thanh kiểu manga,
 * khung cận cảnh bật ra ở khoảnh khắc lớn, người chơi tự lật trang. Mỗi đợt = 1 trang.
 * Luật của chất liệu — KHUNG TRUYỆN LÀ KHÔNG GIAN:
 *  - Món ăn nằm ở khung KHAY bên dưới; chạm món → món bay qua rãnh giữa hai khung vào ná.
 *  - Món bị thổi/nhổ ngược bay ra khỏi khung, đập thẳng vào "ống kính" (BẸP!).
 *  - Dê Trộm ngồi trong khung riêng, thò cần câu qua viền khung sang khung chính.
 *  - Khói rắm tràn ra khỏi viền khung. Cao trào: phát bắn thử XÉ TOẠC trang giấy, Trái Tim Hắc Hóa ở sau.
 *
 * Trang 1–3 (khung chính): Dê ngủ ngáy; HƠI THỞ là luật (nét gió vẽ tay + bong bóng mũi):
 *   hít vào = mồm há, hút món vào; thở ra = món bị thổi ngược đập mặt Cua; nghỉ = mồm khép, CỐC!.
 *   GIẤC MƠ của Dê (bong bóng suy nghĩ) = món nó muốn. Đút sai → PHỤT! nhổ trúng Cua + Ợ! mất 1 món đã ăn.
 *   Ớt (bẫy) → Dê phun lửa. Cà Rốt 200IQ bay ngược trái–phải so với hướng ngắm.
 *   Đủ món → cận cảnh BỤNG DÊ: đẩy cục linh kiện theo đường ruột tới cửa ra (lệch ống / đẩy nhanh → nhột → bị đạp, tụt).
 *   → BỦM! khung cận khoe linh kiện → linh kiện bay lên ô → người chơi lật trang.
 * Trang 3 mở đầu bằng RẮM THẦN (sự kiện bất ngờ) + Dê lăn sang phải + Dê Trộm câu trộm.
 * Trang cuối (bản vẽ): ĐẶT thân → VẶN ốc → ĐẶT nòng → ĐẨY mạnh cho khớp → ĐẶT lõi → giữ NẠP → BẮN thử → XOẠC!
 * → thẻ phần thưởng (Siêu Súng MK-1) → Boss.
 */

const CFG = BALANCE.feedGoat;
const INK = '#3d2326';
const W = GAME_WIDTH;
const H = GAME_HEIGHT;

const HUD = { x: 18, y: 34, w: 354, h: 58 };
const MAIN = { x: 12, y: 104, w: 366, h: 552 };
const TRAY = { x: 12, y: 668, w: 366, h: 158 };
const BG_DY = -44; // nền chuồng vẽ lệch lên trong khung chính
const GOAT_SIZE = 230;
const GOAT_SPOTS = [
  { x: 140, y: 292, flip: false },
  { x: 250, y: 292, flip: true } // sau rắm thần: Dê lăn sang phải
];
const A = { x: 195, y: 556 }; // túi ná lúc nghỉ
const CRAB_HOME = { x: 195, y: 616 };
const CRAB_SIZE = 74;
const GROUND_Y = 664;
const WINDOW = { x: 322, y: 236 + BG_DY, r: 40 };
const THIEF_PANEL = { x: 18, y: 112, w: 96, h: 92 };
const HOOK_PIVOT = { x: 160, y: 150 };
const GUT = { x: 22, y: 120, w: 346, h: 520 };
const CLOSE = { x: 36, y: 150, w: 318, h: 250 };
const GUN_C = { x: 184, y: 380 };
const GUN_W = 300;
const GS = GUN_W / 192; // px trên mỗi đơn vị viewBox của v2_gun_full
const SLOTS = {
  gun_body: { x: GUN_C.x - 50, y: GUN_C.y, size: 128 * GS },
  gun_barrel: { x: GUN_C.x + 78, y: GUN_C.y - 18.7, size: 96 * GS },
  gun_core: { x: GUN_C.x - 37, y: GUN_C.y - 41.8, size: 34.6 * GS }
};
const SCREW = { x: GUN_C.x - 84, y: GUN_C.y + 26 };
const BARREL_OUT = 44;
// Vị trí trên sprite Dê (khung 128, chưa lật)
const SPR = { mouth: [55, 83], nostril: [50, 75], head: [55, 52], belly: [82, 96], rear: [118, 90] };

const FOODS = {
  v2_lettuce_god: { size: 56, wind: 1.0, grav: 0.85, flutter: true },
  v2_carrot_200iq: { size: 60, wind: 0.8, grav: 1.0, mirror: true },
  v2_broccoli_gold: { size: 58, wind: 0.45, grav: 1.15 },
  v2_chili_plain: { size: 50, wind: 0.8, grav: 1.0, chili: true }
};
const PAGES = [
  { tray: ['v2_lettuce_god'], dreams: ['v2_lettuce_god'], part: 'gun_body', icon: 'v2_lettuce_god' },
  { tray: ['v2_lettuce_god', 'v2_carrot_200iq', 'v2_chili_plain'], dreams: ['v2_lettuce_god', 'v2_carrot_200iq'], part: 'gun_barrel', icon: 'v2_carrot_200iq' },
  { tray: ['v2_lettuce_god', 'v2_carrot_200iq', 'v2_broccoli_gold', 'v2_chili_plain'], dreams: ['v2_broccoli_gold', 'v2_carrot_200iq', 'v2_lettuce_god'], part: 'gun_core', icon: 'v2_broccoli_gold' }
];
const PART_ORDER = ['gun_body', 'gun_barrel', 'gun_core'];
// Đường ruột (tọa độ màn hình trong khung cận bụng) — trang sau ngoằn ngoèo hơn
const GUT_PATHS = [
  [[100, 214], [250, 218], [286, 282], [160, 304], [108, 372], [200, 424], [290, 452], [296, 560]],
  [[96, 206], [280, 206], [296, 266], [106, 286], [96, 352], [290, 362], [296, 428], [110, 442], [110, 512], [300, 546]],
  [[94, 200], [290, 200], [300, 248], [100, 262], [92, 312], [298, 324], [300, 374], [96, 388], [92, 438], [298, 450], [302, 500], [110, 512], [118, 562], [300, 576]]
];
const ORDER = ['in', 'hold', 'out', 'rest'];
const HAND = new Path2D('M13 6.5a2.5 2.5 0 0 1 5 0V14h1.5a2.3 2.3 0 0 1 2.3 2.3V17h1.2a2.2 2.2 0 0 1 2.2 2.2v3.6c0 4.2-3.4 7.2-7.8 7.2h-2.1c-3.1 0-5.4-1.6-7.2-4.6l-2.3-3.7a2.1 2.1 0 0 1 3.4-2.5L13 21V6.5Z');

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;
function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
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
// Catmull-Rom → điểm mẫu đều + độ dài tích lũy
function smoothPath(pts, step = 5) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
      out.push({ x: f(0), y: f(1) });
    }
  }
  const last = pts[pts.length - 1];
  out.push({ x: last[0], y: last[1] });
  const len = [0];
  for (let i = 1; i < out.length; i++) len.push(len[i - 1] + Math.hypot(out[i].x - out[i - 1].x, out[i].y - out[i - 1].y));
  return { pts: out, len, total: len[len.length - 1] };
}
function pathAt(path, s) {
  const { pts, len } = path;
  s = clamp(s, 0, path.total);
  let lo = 0;
  let hi = len.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (len[mid] <= s) lo = mid;
    else hi = mid;
  }
  const t = (s - len[lo]) / Math.max(1e-6, len[hi] - len[lo]);
  return { x: lerp(pts[lo].x, pts[hi].x, t), y: lerp(pts[lo].y, pts[hi].y, t), i: lo };
}
function nearestOnPath(path, px, py, sMin, sMax) {
  let best = { s: sMin, d: Infinity };
  for (let i = 0; i < path.pts.length; i++) {
    const s = path.len[i];
    if (s < sMin || s > sMax) continue;
    const d = Math.hypot(path.pts[i].x - px, path.pts[i].y - py);
    if (d < best.d) best = { s, d };
  }
  return best;
}

export class FeedGoatStoryScene {
  constructor(app) {
    this.app = app;
    this.unsubs = [];
    this.tasks = [];
    this.paused = false;
  }

  enter() {
    this.paused = false;
    this.content = this.app.content.act1.feedGoatStory;
    this.S = this.content.stamps;
    this.phase = 'intro'; // intro | pageIn | fart | aim | eat | gut | reveal | turnWait | bp | rip | done
    this.time = 0;
    this.tasks = [];
    this.page = 0;
    this.fed = 0;
    this.lastEaten = null;
    this.parts = [false, false, false];
    this.fails = [0, 0, 0, 0];
    this.stats = { throws: 0, eats: 0, wrong: 0, fire: 0, burps: 0, blowbacks: 0, bonks: 0, misses: 0, hooks: 0, kicks: 0, knocks: 0, ramFails: 0, picks: 0 };
    this.goat = { x: GOAT_SPOTS[0].x, y: GOAT_SPOTS[0].y, flip: false, face: 'goat_lazy', rot: 0, hop: 0, shake: 0, chew: 0, roll: null };
    this.br = { phase: 'rest', t: 0, dur: 1, running: false };
    this.bubbleR = 0;
    this.dream = null;
    this.crab = { x: CRAB_HOME.x, vx: 0, stun: 0, immune: 0, happy: 0, squash: 0, burnt: 0 };
    this.food = null;
    this.aim = null;
    this.gut = null;
    this.bp = null;
    this.rip = null;
    this.closeup = null;
    this.splat = null;
    this.fire = null;
    this.flyParts = [];
    this.poops = [];
    this.lostFoods = [];
    this.smoke = null;
    this.thief = { mode: 'hidden', t: 0 };
    this.hook = null;
    this.omen = null;
    this.ink = { t: 1, dur: 0.7, thief: 0 };
    this.turn = null;
    this.turnAnim = null;
    this.turnArmed = false;
    this.stamps = [];
    this.bubble = null;
    this.badFlash = 0;
    this.dirt = 0;
    this.hitStop = 0;
    this.mainShake = 0;
    this.cellPop = [0, 0, 0];
    this.pipPop = 0;
    this.trickPending = true;
    this.taught = {};
    this.idle = 0;
    this.strainSaid = false;
    this.thiefSaid = false;
    this.k = Math.min(2, this.app.engine?.dpr || 1);
    this.paperCv = this._buildPaper();
    this.mainBgCv = this._buildMainBg();
    this.ghostGun = this._buildGhostGun();
    this.gutPaths = GUT_PATHS.map((p) => smoothPath(p));
    this.dirtBlobs = Array.from({ length: 7 }, () => ({ x: rand(30, W - 30), y: rand(150, H - 150), r: rand(26, 60) }));

    this.app.audio?.playBgm?.('musicAct1');
    this.unsubs.push(
      this.app.input.onPointerDown((pos) => this._onDown(pos)),
      this.app.input.onPointerMove((pos) => this._onMove(pos)),
      this.app.input.onPointerUp((pos) => this._onUp(pos))
    );

    this.app.ui.chapterCard.showIntro({
      chapterIndex: 3,
      label: this.content.chapterLabel,
      verb: this.content.verb,
      goalSprite: 'gun_full',
      onStart: () => this._startPlay()
    });
  }

  _startPlay() {
    if (this.phase !== 'intro') return;
    this.app.audio?.playSlot?.('ch4_intro');
    this._startPage(0);
    this._after(0.8, () => this._say(this.content.lines.goatDemand, 'goat'));
  }

  pause() {
    this.paused = true;
    this.aim = null;
    if (this.gut) this.gut.grab = null;
  }

  resume() {
    this.paused = false;
  }

  // ───────────────────────── tiện ích ─────────────────────────

  _after(sec, fn) {
    this.tasks.push({ t: sec, fn });
  }

  _img(key) {
    return this.app.assets.getImage(key);
  }

  _goatPt(name) {
    const [sx, sy] = SPR[name];
    const g = this.goat;
    return {
      x: g.x + (g.flip ? -1 : 1) * ((sx - 64) / 128) * GOAT_SIZE,
      y: g.y - g.hop + ((sy - 64) / 128) * GOAT_SIZE
    };
  }

  _stamp(text, x, y, { size = 46, color = '#ffffff', life = 1.2, burst = false } = {}) {
    if (!text) return;
    const half = Math.min(W / 2 - 12, (text.length * size * 0.62) / 2 + 14);
    this.stamps.push({ text, x, y, size, color, life, age: 0, rot: (Math.random() - 0.5) * 0.22, half, burst, seed: Math.random() * 10 });
  }

  _say(text, who) {
    if (!text) return;
    this.bubble = { text, who, t: 2.8, life: 2.8 };
  }

  _hintLevel() {
    const d = this.fails[this.page] || 0;
    const [a, b, c] = CFG.hintFails;
    return d >= c ? 3 : d >= b ? 2 : d >= a ? 1 : 0;
  }

  _mouthOpen() {
    return this.br.running && (this.br.phase === 'in' || this.br.phase === 'hold');
  }

  _freeze(sec = CFG.hitStop) {
    this.hitStop = Math.max(this.hitStop, sec);
  }

  _trayItems() {
    if (this.phase === 'bp' || this.phase === 'rip' || (this.phase === 'done' && this.bp)) {
      return PART_ORDER.map((key, i) => ({ key, x: TRAY.x + (TRAY.w * (i + 1)) / 4, y: TRAY.y + TRAY.h * 0.52, r: 50 }));
    }
    const list = PAGES[Math.min(this.page, 2)].tray;
    const n = list.length;
    return list.map((key, i) => ({ key, x: TRAY.x + (TRAY.w * (i + 1)) / (n + 1), y: TRAY.y + TRAY.h * 0.52, r: 46 }));
  }

  // ───────────────────────── trang ─────────────────────────

  _startPage(i) {
    this.page = i;
    this.fed = 0;
    this.idle = 0;
    this.food = null;
    this.ink = { t: 0, dur: 0.7, thief: this.ink.thief };
    this.phase = 'pageIn';
    this.app.audio?.playSlot?.('ink_in', { volume: 0.5 });
    if (i === 3) {
      this._after(0.75, () => this._startBlueprint());
      return;
    }
    this.goat.face = 'goat_lazy';
    this.br.running = false;
    this._after(0.75, () => {
      if (i === 2) this._fartEvent();
      else this._beginAim();
    });
  }

  _beginAim() {
    this.phase = 'aim';
    this.goat.face = null;
    this._resetBreath(0.8);
    this._initDream();
    this._stamp(this.S.pick, TRAY.x + TRAY.w / 2, TRAY.y - 6, { size: 40, color: '#ffd166', life: 1.2, burst: true });
    if (this.page === 0) this._after(6, () => this._thiefPeek());
    if (this.page === 1) this._after(3.5, () => this._thiefPeek());
  }

  _initDream() {
    const ds = PAGES[this.page].dreams;
    this.dream = { key: ds[0], prev: ds[0], t: 0, since: 9, pop: 1 };
  }

  _updateDream(dt) {
    const d = this.dream;
    if (!d) return;
    d.since += dt;
    d.pop = Math.max(0, d.pop - dt * 3);
    const per = CFG.dreamPeriod[this.page];
    if (!per) return;
    d.t += dt;
    if (d.t >= per) {
      const ds = PAGES[this.page].dreams;
      let next;
      if (this.page === 1) next = ds[(ds.indexOf(d.key) + 1) % ds.length];
      else {
        do next = ds[Math.floor(Math.random() * ds.length)];
        while (next === d.key);
      }
      d.prev = d.key;
      d.key = next;
      d.t = 0;
      d.since = 0;
      d.pop = 1;
      this.app.audio?.playSlot?.('dream_switch', { volume: 0.6 });
    }
  }

  _dreamMatch(key) {
    const d = this.dream;
    return key === d.key || (d.since < 0.3 && key === d.prev);
  }

  // ───────────────────────── hơi thở ─────────────────────────

  _resetBreath(restFor = 0.6) {
    this.br = { phase: 'rest', t: 0, dur: restFor, running: true };
    this.bubbleR = 0;
  }

  _breathDur(phase) {
    const base = CFG.breath[this.page][ORDER.indexOf(phase)];
    const j = CFG.breathJitter[this.page] || 0;
    return base * (1 + rand(-j, j));
  }

  _setBreath(phase) {
    this.br.phase = phase;
    this.br.t = 0;
    this.br.dur = this._breathDur(phase);
    if (phase === 'out') this.app.audio?.playSlot?.('goat_snore', { volume: 0.35 });
    if (phase === 'rest' && this.bubbleR > 6) this._popBubble();
  }

  _updateBreath(dt) {
    const br = this.br;
    if (!br.running) return;
    br.t += dt;
    if (br.t >= br.dur) this._setBreath(ORDER[(ORDER.indexOf(br.phase) + 1) % 4]);
    const prog = clamp(br.t / br.dur, 0, 1);
    this.bubbleR = br.phase === 'out' ? 4 + 18 * prog : Math.max(0, this.bubbleR - dt * 60);
  }

  // Pha thở sau "ahead" giây (số gốc, không tính lệch) — cho gợi ý + bot.
  _phaseAt(ahead) {
    const br = this.br;
    if (!br.running) return 'rest';
    const base = CFG.breath[this.page];
    let i = ORDER.indexOf(br.phase);
    let left = br.dur - br.t;
    let t = ahead;
    while (t > left) {
      t -= left;
      i = (i + 1) % 4;
      left = base[i];
    }
    return ORDER[i];
  }

  _popBubble() {
    const n = this._goatPt('nostril');
    this.app.particles?.emitBurst?.(n.x, n.y, { count: 6, colors: ['#bfe8ff', '#ffffff'], speedMin: 40, speedMax: 120, gravity: 120 });
    this.bubbleR = 0;
  }

  // ───────────────────────── input ─────────────────────────

  _canAim() {
    return this.phase === 'aim' && !this.paused && this.food?.state === 'ready'
      && this.crab.stun <= 0 && Math.abs(this.crab.x - CRAB_HOME.x) < 10;
  }

  _canPick() {
    return this.phase === 'aim' && !this.aim && (!this.food || this.food.state === 'ready' || this.food.state === 'load')
      && this.crab.stun <= 0;
  }

  _onDown(pos) {
    if (this.paused) return; // chạm trong lúc khựng hình vẫn nhận (không nuốt thao tác)
    this.idle = 0;
    if (this.phase === 'aim') {
      if (this._canPick()) {
        const it = this._trayItems().find((t) => Math.hypot(pos.x - t.x, pos.y - t.y) < t.r);
        if (it) {
          this._loadFood(it);
          return;
        }
      }
      if (this._canAim() && pos.y < TRAY.y && (Math.hypot(pos.x - A.x, pos.y - A.y) < 120 || pos.y > 470)) {
        this.aim = { id: pos.id, x: pos.x, y: pos.y };
      }
      return;
    }
    if (this.phase === 'gut') {
      const g = this.gut;
      if (g.lock > 0) return;
      const lp = pathAt(g.path, g.s);
      if (Math.hypot(pos.x - lp.x, pos.y - lp.y) < 64) {
        g.grab = { id: pos.id };
        g.touched = true;
      }
      return;
    }
    if (this.phase === 'turnWait') {
      if (this.turnArmed) this.turn = { id: pos.id, x0: pos.x };
      return;
    }
    if (this.phase === 'bp') this._bpDown(pos);
  }

  _onMove(pos) {
    if (this.aim && pos.id === this.aim.id) {
      this.aim.x = pos.x;
      this.aim.y = pos.y;
    }
    if (this.phase === 'gut' && this.gut?.grab && pos.id === this.gut.grab.id) this._gutMove(pos);
    if (this.phase === 'bp') this._bpMove(pos);
  }

  _onUp(pos) {
    if (this.aim && pos.id === this.aim.id) {
      const pull = this._pullVec(this.aim.x, this.aim.y);
      this.aim = null;
      if (Math.hypot(pull.x, pull.y) >= CFG.minPull && this._canAim()) this._launch(pull);
    }
    if (this.gut?.grab && pos.id === this.gut.grab.id) {
      this.gut.grab = null;
      this.gut.off = false;
    }
    if (this.phase === 'turnWait' && this.turn && pos.id === this.turn.id) {
      this.turn = null;
      this._turnPage();
    }
    if (this.phase === 'bp') this._bpUp(pos);
  }

  // ───────────────────────── chọn món, ná ─────────────────────────

  _loadFood(it) {
    if (this.food && this.food.key === it.key && this.food.state !== 'load') return;
    const props = FOODS[it.key];
    this.food = { state: 'load', key: it.key, props, size: props.size, x0: it.x, y0: it.y, x: it.x, y: it.y, vx: 0, vy: 0, rot: 0, vr: 0, t: 0, wait: 0, trail: [], bonkCd: 0 };
    this.stats.picks++;
    this.taught.pick = true;
    this.app.audio?.playSlot?.('tray_pick', { volume: 0.7 });
  }

  _pullVec(px, py) {
    let x = px - A.x;
    let y = py - A.y;
    const len = Math.hypot(x, y);
    if (len > CFG.maxPull) {
      x *= CFG.maxPull / len;
      y *= CFG.maxPull / len;
    }
    return { x, y };
  }

  _launchVel(pull, key = this.food?.key) {
    const v = { x: -pull.x * CFG.power, y: -pull.y * CFG.power };
    if (FOODS[key]?.mirror) v.x = -v.x; // 200IQ: bay ngược trái–phải so với hướng ngắm
    return v;
  }

  _launch(pull) {
    const f = this.food;
    const v = this._launchVel(pull);
    f.state = 'fly';
    f.x = A.x;
    f.y = A.y;
    f.vx = v.x;
    f.vy = v.y;
    f.vr = f.props.mirror ? (v.x > 0 ? 14 : -14) : rand(-6, 6);
    f.t = 0;
    f.trail = [];
    f.bonked = false;
    this.stats.throws++;
    this.taught.pull = true;
    this.crab.squash = 1;
    this.app.audio?.playSlot?.('sling_shoot', { volume: 0.7 });
    if (f.props.mirror) {
      this.app.particles?.emitSparkles?.(A.x, A.y - 20, 8, '#ffd166');
      this.app.audio?.playSlot?.('carrot_flip');
    }
  }

  // Lực kéo lý tưởng (không gió) + thời điểm tới mồm (mô phỏng có lực hút) — cho gợi ý nấc 3 và bot.
  _idealPull(key = this.food?.key || PAGES[Math.min(this.page, 2)].dreams[0]) {
    const props = FOODS[key];
    const M = this._goatPt('mouth');
    const g = CFG.gravity * props.grav;
    const T = 0.8;
    const vx = (M.x - A.x) / T;
    const vy = (M.y - A.y - 0.5 * g * T * T) / T;
    const pull = { x: (props.mirror ? vx : -vx) / CFG.power, y: -vy / CFG.power };
    const v = this._launchVel(pull, key);
    let x = A.x;
    let y = A.y;
    let ux = v.x;
    let uy = v.y;
    let arrive = T;
    const dt = 1 / 120;
    for (let t = 0; t < 1.6; t += dt) {
      uy += g * dt;
      const dx = M.x - x;
      const dy = M.y - y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < CFG.windR) {
        const kk = props.wind * (1 - d / CFG.windR);
        ux += (dx / d) * CFG.suck * kk * dt;
        uy += (dy / d) * CFG.suck * kk * dt;
      }
      x += ux * dt;
      y += uy * dt;
      if (d < CFG.mouthR) {
        arrive = t;
        break;
      }
    }
    return { x: pull.x, y: pull.y, T: arrive };
  }

  // ───────────────────────── món bay ─────────────────────────

  _updateFood(dt) {
    const f = this.food;
    if (!f) return;
    f.t += dt;
    if (f.state === 'load') {
      const e = easeInOut(clamp(f.t / 0.32, 0, 1));
      f.x = lerp(f.x0, A.x, e);
      f.y = lerp(f.y0, A.y, e) - Math.sin(Math.PI * e) * 70;
      f.rot = e * TAU;
      if (f.t >= 0.32) {
        f.state = 'ready';
        f.rot = 0;
      }
      return;
    }
    if (f.state === 'ready') {
      if (this.aim) {
        const p = this._pullVec(this.aim.x, this.aim.y);
        f.x = A.x + p.x;
        f.y = A.y + p.y;
      } else {
        f.x = lerp(f.x, A.x, Math.min(1, dt * 18));
        f.y = lerp(f.y, A.y, Math.min(1, dt * 18));
      }
      return;
    }
    if (f.state === 'ground') {
      f.wait -= dt;
      if (f.wait <= 0) this.food = null; // món về lại khay: chạm khay để chọn tiếp
      return;
    }
    if (f.state === 'hooked') {
      f.x = this.hook.x;
      f.y = this.hook.y + 22;
      f.rot = Math.sin(this.time * 9) * 0.4;
      return;
    }
    const n = 3;
    for (let i = 0; i < n && this.food === f && (f.state === 'fly' || f.state === 'blown'); i++) this._stepFood(f, dt / n);
    f.trail.push({ x: f.x, y: f.y });
    if (f.trail.length > 7) f.trail.shift();
  }

  _stepFood(f, dt) {
    f.bonkCd = Math.max(0, f.bonkCd - dt);
    f.rot += f.vr * dt;
    if (f.state === 'blown') {
      const tx = this.crab.x;
      const ty = CRAB_HOME.y - 24;
      const dx = tx - f.x;
      const dy = ty - f.y;
      const d = Math.hypot(dx, dy) || 1;
      f.vx = lerp(f.vx, (dx / d) * CFG.blowbackSpeed, Math.min(1, dt * 7));
      f.vy = lerp(f.vy, (dy / d) * CFG.blowbackSpeed, Math.min(1, dt * 7));
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (d < 34) this._crabHit('blow', f.key);
      return;
    }
    const p = f.props;
    f.vy += CFG.gravity * p.grav * dt;
    const M = this._goatPt('mouth');
    let dx = M.x - f.x;
    let dy = M.y - f.y;
    let d = Math.hypot(dx, dy) || 1;
    const phase = this.br.running ? this.br.phase : 'rest';
    if (this.br.running && d < CFG.windR) {
      const kk = p.wind * (1 - d / CFG.windR);
      if (phase === 'in') {
        f.vx += (dx / d) * CFG.suck * kk * dt;
        f.vy += (dy / d) * CFG.suck * kk * dt;
      } else if (phase === 'out') {
        f.vx -= (dx / d) * CFG.blow * kk * dt;
        f.vy -= (dy / d) * CFG.blow * kk * dt;
      }
    }
    if (p.flutter) f.vx += Math.sin(f.t * 10) * 70 * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    dx = M.x - f.x;
    dy = M.y - f.y;
    d = Math.hypot(dx, dy) || 1;

    // Cú lừa dạy luật: cú ném đầu tiên tới gần mồm thì Dê thở ra đúng lúc đó.
    if (this.trickPending && d < CFG.windR && this.br.phase !== 'out') this._setBreath('out');

    const reach = CFG.mouthR + f.size * 0.15;
    if (d < reach && this._mouthOpen()) {
      this._eat();
      return;
    }
    if (phase === 'out' && this.br.running && d < CFG.windR * 0.6) {
      this._blowback();
      return;
    }
    if (phase === 'out' && this.bubbleR > 8) {
      const nn = this._goatPt('nostril');
      const bx = nn.x + (this.goat.flip ? 1 : -1) * this.bubbleR * 0.7;
      const by = nn.y + this.bubbleR * 0.5;
      if (Math.hypot(f.x - bx, f.y - by) < this.bubbleR + f.size * 0.3) {
        this._popBubble();
        this._blowback();
        return;
      }
    }
    const hc = this._goatPt('head');
    const hd = Math.hypot(f.x - hc.x, f.y - hc.y) || 1;
    const hitHead = hd < CFG.headR + f.size * 0.3 && (!this._mouthOpen() || f.y < hc.y + 8);
    if ((hitHead || d < reach) && f.bonkCd <= 0) {
      const ox = hitHead ? hc.x : M.x;
      const oy = hitHead ? hc.y : M.y;
      const nd = Math.hypot(f.x - ox, f.y - oy) || 1;
      const nx = (f.x - ox) / nd;
      const ny = (f.y - oy) / nd;
      const vn = f.vx * nx + f.vy * ny;
      if (vn < 0) {
        f.vx -= 1.6 * vn * nx;
        f.vy -= 1.6 * vn * ny;
      }
      f.vx *= 0.6;
      f.vy *= 0.6;
      f.vr = rand(-12, 12);
      f.bonkCd = 0.3;
      this.goat.shake = Math.max(this.goat.shake, 0.5);
      this.mainShake = Math.max(this.mainShake, 0.2);
      if (!f.bonked) {
        f.bonked = true;
        this.stats.bonks++;
        this._stamp(this.S.bonk, f.x, f.y - 24, { size: 36, life: 0.8, burst: true });
        this.app.audio?.playSlot?.('food_bonk', { volume: 0.7 });
      }
    }
    if (this.hook && this.thief.mode === 'fish' && this.hook.reel <= 0.01) {
      if (Math.hypot(f.x - this.hook.x, f.y - this.hook.y) < CFG.hookR + f.size * 0.3) {
        this._hooked();
        return;
      }
    }
    if (f.y > GROUND_Y || f.x < -60 || f.x > W + 60 || f.y < -140) this._miss();
  }

  _closeStamp(word, color) {
    this._stamp(word, CLOSE.x + CLOSE.w - 76, CLOSE.y + 34, { size: 56, color, life: 0.95, burst: true });
  }

  _eat() {
    const f = this.food;
    const M = this._goatPt('mouth');
    this.trickPending = false;
    if (f.props.chili) {
      this._goatFire();
      return;
    }
    if (!this._dreamMatch(f.key)) {
      this._goatSpit();
      return;
    }
    this.food = null;
    this.stats.eats++;
    this.fed++;
    this.lastEaten = f.key;
    this.pipPop = 1;
    this.phase = 'eat';
    this.br.running = false;
    this.bubbleR = 0;
    this.goat.face = 'goat_eat';
    this.goat.chew = 0.95;
    this._freeze(0.1);
    this.app.shake?.(5, 0.2);
    this.closeup = { kind: 'eat', t: 0, dur: 1.0, key: f.key, rot: -0.04 };
    this._closeStamp(this.S.eat, '#a6e05c');
    this.app.audio?.playSlot?.('goat_gulp');
    this.app.particles?.emitBurst?.(M.x, M.y, { count: 14, colors: ['#a6e05c', '#ffd166', '#ff8fab'], speedMin: 60, speedMax: 180, gravity: 260 });
    this._after(1.05, () => {
      if (this.phase !== 'eat') return;
      if (this.fed < CFG.feeds[this.page]) {
        this.phase = 'aim';
        this.goat.face = null;
        this._resetBreath(0.5);
      } else {
        this._startGut();
      }
    });
  }

  _burp() {
    if (this.fed <= 0) return;
    this.fed--;
    this.stats.burps++;
    this.pipPop = 1;
    const M = this._goatPt('mouth');
    this.lostFoods.push({ key: this.lastEaten || PAGES[this.page].dreams[0], x: M.x, y: M.y, vx: rand(-120, 120), vy: -380, rot: 0, t: 0 });
    this._after(0.35, () => {
      this._stamp(this.S.burp, M.x + 40, M.y - 80, { size: 50, color: '#c9a8ff', life: 1.1, burst: true });
      this.app.audio?.playSlot?.('goat_burp');
    });
  }

  _goatSpit() {
    const f = this.food;
    const M = this._goatPt('mouth');
    f.state = 'blown';
    f.x = M.x;
    f.y = M.y;
    f.vx = 0;
    f.vy = 200;
    f.vr = 18;
    this.stats.wrong++;
    this.app.state?.bump?.('goatSpits');
    this.fails[this.page]++;
    this.goat.shake = 1;
    this._freeze(0.08);
    this.closeup = { kind: 'spit', t: 0, dur: 0.75, key: f.key, rot: 0.05 };
    this._closeStamp(this.S.spit, '#ff4d4d');
    this.app.audio?.playSlot?.('goat_spit');
    this.app.ui?.memePopup?.show?.({ duration: 900, shake: false, tag: 'sulk', cooldown: 10000, realOnly: true });
    this._burp();
  }

  _goatFire() {
    const M = this._goatPt('mouth');
    this.food = null;
    this.stats.fire++;
    this.fails[this.page]++;
    this.goat.shake = 1.5;
    this._freeze(0.1);
    this.fire = { t: 0, dur: 0.9, x: M.x, y: M.y };
    this.closeup = { kind: 'fire', t: 0, dur: 0.85, key: 'v2_chili_plain', rot: -0.05 };
    this._closeStamp(this.S.fire, '#ffb703');
    this.app.audio?.playSlot?.('goat_fire');
    this.app.shake?.(9, 0.4);
    this._after(0.35, () => this._crabHit('fire'));
    this._burp();
  }

  _blowback() {
    const f = this.food;
    if (!f || f.state !== 'fly') return;
    const M = this._goatPt('mouth');
    f.state = 'blown';
    f.vr = 16;
    this.stats.blowbacks++;
    this.fails[this.page]++;
    this.trickPending = false;
    this._stamp(this.S.blow, M.x, M.y - 64, { size: 46, color: '#bfe8ff', life: 1.0, burst: true });
    this.app.audio?.playSlot?.('food_blowback');
  }

  _miss() {
    const f = this.food;
    this.stats.misses++;
    this.fails[this.page]++;
    this.app.particles?.emitBurst?.(clamp(f.x, 10, W - 10), clamp(f.y, 10, GROUND_Y), { count: 6, colors: ['#f0c968', '#e0b96a'], speedMin: 30, speedMax: 90, gravity: 200 });
    f.state = 'ground';
    f.wait = CFG.returnDelay;
  }

  _hooked() {
    const f = this.food;
    f.state = 'hooked';
    this.stats.hooks++;
    this.fails[this.page]++;
    this.hook.reeling = true;
    this._stamp(this.S.hook, this.hook.x, this.hook.y - 30, { size: 42, color: '#ffd166', life: 1.0, burst: true });
    this.app.audio?.playSlot?.('thief_hook');
    if (!this.thiefSaid) {
      this.thiefSaid = true;
      this._say(this.content.lines.thiefHook, 'thief');
    }
    this._after(CFG.snatchSeconds * 0.55, () => this.app.audio?.playSlot?.('thief_laugh'));
    this._after(CFG.snatchSeconds, () => {
      if (this.phase !== 'aim') return;
      this.poops.push({ x0: THIEF_PANEL.x + THIEF_PANEL.w - 20, y0: THIEF_PANEL.y + 50, x: 0, y: 0, t: 0, dur: 0.6 });
      this.app.audio?.playSlot?.('thief_poop');
      if (this.food && this.food.state === 'hooked') this.food = null;
      this.hook.reeling = false;
    });
  }

  _crabHit(kind, splatKey = null) {
    const c = this.crab;
    if (this.food && this.food.state === 'blown') {
      this.food.state = 'ground';
      this.food.wait = CFG.stunSeconds + 0.2;
    }
    if (c.immune > 0) return;
    this.stats.knocks++;
    c.stun = CFG.stunSeconds;
    c.immune = CFG.stunSeconds + CFG.hitImmuneSeconds;
    c.vx = (Math.random() < 0.5 ? 1 : -1) * rand(360, 460);
    c.burnt = kind === 'fire' ? CFG.stunSeconds : 0;
    this.badFlash = 1;
    this.mainShake = 0.5;
    this._freeze(0.12);
    if (kind === 'poop') this.dirt = 1.4;
    if (splatKey) this.splat = { key: splatKey, t: 0, dur: 0.9, rot: rand(-0.4, 0.4) };
    this.app.shake?.(8, 0.3);
    const word = kind === 'kick' ? this.S.kick : this.S.splat;
    this._stamp(word, c.x, CRAB_HOME.y - 78, { size: 44, color: '#ff4d4d', life: 1.0, burst: true });
    if (kind === 'poop') this.app.audio?.playSlot?.('poop_hit');
    this.app.particles?.emitBurst?.(c.x, CRAB_HOME.y - 30, { count: 10, colors: ['#ff4d4d', '#ffd166', '#ffffff'], speedMin: 60, speedMax: 180, gravity: 260, shape: 'star' });
  }

  // ───────────────────────── bụng Dê: đẩy linh kiện theo ruột ─────────────────────────

  _startGut() {
    this.phase = 'gut';
    this.goat.face = 'goat_strain';
    const path = this.gutPaths[this.page];
    this.gut = {
      path, s: 0, grab: null, acc: 0, speed: 0, hist: [], off: false, tickle: 0, lock: 0, idle: 0, touched: false, pop: 0, tickDist: 0, closing: 0,
      tol: CFG.gutTolerance[this.page], max: CFG.gutMaxSpeed[this.page], key: PAGES[this.page].part
    };
    this.app.audio?.playSlot?.('goat_strain');
    this.app.audio?.playSlot?.('ink_in', { volume: 0.5 });
    this._after(0.4, () => this._stamp(this.S.rub, W / 2, GUT.y + 46, { size: 46, color: '#ffd166', life: 1.3, burst: true }));
    if (!this.strainSaid) {
      this.strainSaid = true;
      this._say(this.content.lines.goatStrain, 'gut');
    }
  }

  _gutMove(pos) {
    const g = this.gut;
    if (g.lock > 0) return;
    g.idle = 0;
    // chỉ tìm quanh chỗ cục đang nằm: ngón tay rung ở khúc cua không làm cục "nhảy cóc" sang đoạn sau
    const near = nearestOnPath(g.path, pos.x, pos.y, g.s - 30, g.s + 40);
    if (near.d <= g.tol) {
      const ns = Math.max(g.s - 30, near.s);
      g.acc += ns - g.s; // cộng có dấu: rung tay tới-lui tự triệt tiêu, chỉ tính quãng tiến thật
      g.tickDist += Math.abs(ns - g.s);
      g.s = ns;
      g.off = false;
      if (g.tickDist > 60) {
        g.tickDist = 0;
        this.app.audio?.playSlot?.('rub_tick', { volume: 0.5 });
      }
    } else {
      g.off = true;
    }
  }

  _updateGut(dt) {
    const g = this.gut;
    if (!g) return;
    g.pop = Math.min(1, g.pop + dt * 3);
    g.lock = Math.max(0, g.lock - dt);
    g.idle += dt;
    // tốc độ = quãng tiến thật trong 0,3 giây gần nhất (rung tay không bị tính là đẩy nhanh)
    g.acc = 0;
    g.hist.push({ t: this.time, s: g.s });
    while (g.hist.length > 2 && this.time - g.hist[0].t > 0.3) g.hist.shift();
    const h0 = g.hist[0];
    const span = this.time - h0.t;
    g.speed = g.grab && span >= 0.1 ? Math.max(0, (g.s - h0.s) / span) : 0;
    const bad = g.grab && g.lock <= 0 && (g.speed > g.max || g.off);
    if (bad) {
      if (g.tickle === 0) this.app.audio?.playSlot?.('goat_tickle');
      g.tickle += dt;
      if (g.tickle >= CFG.tickleSeconds) this._gutKick();
    } else {
      g.tickle = Math.max(0, g.tickle - dt * 1.5);
    }
    this.goat.face = g.tickle > 0.05 || g.lock > 0 ? 'v2_goat_giggle' : 'goat_strain';
    if (g.s >= g.path.total - 6 && this.phase === 'gut') this._gutDone();
  }

  _gutKick() {
    const g = this.gut;
    this.stats.kicks++;
    g.tickle = 0;
    g.s = Math.max(0, g.s - CFG.kickPenalty * g.path.total);
    g.hist = [];
    // trợ giúp mềm: mỗi lần bị đạp, Dê bớt nhột một chút (không ai kẹt mãi)
    g.max = Math.min(CFG.gutMaxSpeed[this.page] * CFG.gutAssistMax, g.max * CFG.gutAssistStep);
    g.lock = 0.9;
    g.grab = null;
    g.off = false;
    this.fails[this.page]++;
    this._freeze(0.14);
    this.mainShake = 0.7;
    this.badFlash = 1;
    this.app.shake?.(10, 0.35);
    this._stamp(this.S.kick, W / 2, GUT.y + GUT.h * 0.45, { size: 64, color: '#ff4d4d', life: 1.0, burst: true });
    this.app.audio?.playSlot?.('goat_kick');
  }

  _gutDone() {
    this.phase = 'reveal';
    const part = PAGES[this.page].part;
    this.gut.closing = 0.001;
    this.gut.grab = null;
    this._freeze(0.1);
    this.app.audio?.playSlot?.('goat_poop');
    this.app.shake?.(8, 0.3);
    this.closeup = { kind: 'reveal', t: 0, dur: 1.5, key: part, rot: 0.03 };
    this._stamp(this.S.poop, W / 2, 190, { size: 64, color: '#ffd166', life: 1.4, burst: true });
    this._after(1.45, () => {
      this.gut = null;
      this.goat.face = 'goat_lazy';
      this.flyParts.push({ key: part, idx: this.page, x0: W / 2, y0: 340, x1: [120, 195, 270][this.page], y1: HUD.y + HUD.h / 2, t: 0, dur: 0.8, trail: [] });
    });
  }

  _onPartArrive(fp) {
    const w = fp.idx;
    this.parts[w] = true;
    this.cellPop[w] = 1;
    this.app.audio?.playSlot?.('part_get');
    this.app.particles?.emitSparkles?.(fp.x1, fp.y1, 14, '#ffd166');
    this.phase = 'turnWait';
    this.turnArmed = false;
    if (w < 2) this._after(0.3, () => this._startOmen());
    this._after(0.9, () => {
      this.turnArmed = true;
      this._stamp(this.S.turn, W - 96, H - 130, { size: 40, color: '#ffd166', life: 1.3, burst: true });
    });
  }

  _turnPage() {
    if (this.phase !== 'turnWait' || !this.turnArmed) return;
    const src = this.app.engine?.canvas;
    let snap = null;
    if (src) {
      snap = makeCanvas(src.width, src.height);
      snap.getContext('2d').drawImage(src, 0, 0);
    }
    this.turn = null;
    this.turnAnim = { t: 0, dur: 0.75, snap };
    this.app.audio?.playSlot?.('page_turn');
    this.omen = null;
    this._startPage(this.page + 1);
  }

  _startOmen() {
    this.omen = { t: 0, dur: 2.2 };
    this.app.audio?.playSlot?.('boss_omen', { volume: 0.7 });
  }

  _thiefPeek() {
    if (this.thief.mode !== 'hidden' || this.phase !== 'aim') return;
    this.thief = { mode: 'peek', t: 0 };
    this.app.audio?.playSlot?.('thief_laugh', { volume: 0.5 });
  }

  // Sự kiện bất ngờ đầu trang 3: rắm thần + Dê trở mình + Dê Trộm thả câu từ khung bên cạnh
  _fartEvent() {
    this.phase = 'fart';
    this.goat.face = 'goat_strain';
    this.goat.shake = 2.5;
    this._after(0.8, () => {
      const R = this._goatPt('rear');
      this.goat.shake = 0;
      this.goat.face = 'goat_lazy';
      this._stamp(this.S.fart, W / 2, 470, { size: 64, color: '#c9a8ff', life: 1.6, burst: true });
      this.app.audio?.playSlot?.('goat_fart');
      this.app.shake?.(12, 0.6);
      this.mainShake = 0.8;
      this._freeze(0.12);
      this.smoke = { t: 0, dur: CFG.fartSeconds + 1.4, puffs: Array.from({ length: 22 }, (_, i) => ({ ox: rand(-160, 160), oy: rand(-130, 130), r: rand(34, 62), ph: i })) };
      this.smoke.cx = (GOAT_SPOTS[0].x + GOAT_SPOTS[1].x) / 2 + 6;
      this.smoke.cy = GOAT_SPOTS[0].y + 20;
      this.app.particles?.emitBurst?.(R.x, R.y, { count: 24, colors: ['#c9a8ff', '#c5e1a5', '#e9d8ff'], speedMin: 80, speedMax: 260, gravity: -40 });
      this._crabHit('kick');
      this.goat.roll = { t: 0, dur: 0.9, from: GOAT_SPOTS[0], to: GOAT_SPOTS[1] };
      this.app.audio?.playSlot?.('goat_roll');
    });
    this._after(2.2, () => {
      this.ink.thief = 0.001;
      this.thief = { mode: 'fish', t: 0 };
      this.hook = { x: HOOK_PIVOT.x, y: HOOK_PIVOT.y + CFG.hookLen, reel: 1, reeling: false, clock: 0, ang: 0 };
      this.app.audio?.playSlot?.('ink_in', { volume: 0.5 });
      this.app.audio?.playSlot?.('thief_laugh');
    });
    this._after(2.8, () => this._beginAim());
  }

  // ───────────────────────── trang cuối: lắp súng trên bản vẽ ─────────────────────────

  _startBlueprint() {
    this.phase = 'bp';
    this.thief = { mode: 'hidden', t: 0 };
    this.ink.thief = 0;
    this.hook = null;
    this.smoke = null;
    this.bp = {
      step: 'gun_body', // gun_body → screw → gun_barrel → ram → gun_core → charge → (charged) → fire → fired
      stepT: 0,
      placed: {},
      drag: null,
      back: [], // linh kiện thả sai đang bay về khay
      nope: null,
      screw: 0,
      screwGrab: null,
      barrelOff: BARREL_OUT,
      ram: null,
      spring: 0,
      charge: 0,
      hold: null,
      recoil: 0,
      beam: null,
      gunPop: 0,
      seatPop: 0
    };
    this._bpVerb();
  }

  _bpVerb() {
    const bp = this.bp;
    bp.stepT = 0;
    const map = { gun_body: this.S.place, screw: this.S.screw, gun_barrel: this.S.place, ram: this.S.ram, gun_core: this.S.place, charge: this.S.charge, fire: this.S.shoot };
    const word = map[bp.step];
    if (word) this._stamp(word, W / 2, MAIN.y + 70, { size: 54, color: '#ffd166', life: 1.4, burst: true });
  }

  _bpAdvance(next) {
    this.bp.step = next;
    this._bpVerb();
  }

  _bpDown(pos) {
    const bp = this.bp;
    if (!bp) return;
    if (PART_ORDER.includes(bp.step)) {
      const items = this._trayItems();
      const it = items.find((t) => t.key === bp.step && Math.hypot(pos.x - t.x, pos.y - t.y) < t.r);
      if (it && !bp.placed[it.key]) {
        bp.drag = { id: pos.id, key: it.key, x: pos.x, y: pos.y };
        this.app.audio?.playSlot?.('tray_pick', { volume: 0.6 });
        return;
      }
      // chạm nhầm linh kiện khác → nó lắc đầu
      const other = items.find((t) => !bp.placed[t.key] && Math.hypot(pos.x - t.x, pos.y - t.y) < t.r);
      if (other) {
        bp.nope = { key: other.key, t: 0.4 };
        this.app.audio?.playSlot?.('food_bonk', { volume: 0.5 });
      }
      return;
    }
    if (bp.step === 'screw' && Math.hypot(pos.x - SCREW.x, pos.y - SCREW.y) < 95) {
      bp.screwGrab = { id: pos.id, last: Math.atan2(pos.y - SCREW.y, pos.x - SCREW.x) };
      return;
    }
    if (bp.step === 'ram') {
      const bx = SLOTS.gun_barrel.x + bp.barrelOff;
      if (Math.abs(pos.x - bx) < 110 && Math.abs(pos.y - SLOTS.gun_barrel.y) < 70) {
        bp.ram = { id: pos.id, x0: pos.x, t0: this.time, off0: bp.barrelOff };
        bp.spring = 0;
      }
      return;
    }
    if (bp.step === 'charge' && Math.hypot(pos.x - SLOTS.gun_core.x, pos.y - SLOTS.gun_core.y) < 80) {
      bp.hold = { id: pos.id };
      this.app.audio?.playSlot?.('core_charge', { volume: 0.6 });
      return;
    }
    if (bp.step === 'fire' && pos.y > MAIN.y && pos.y < MAIN.y + MAIN.h) this._bpFire();
  }

  _bpMove(pos) {
    const bp = this.bp;
    if (!bp) return;
    if (bp.drag && pos.id === bp.drag.id) {
      bp.drag.x = pos.x;
      bp.drag.y = pos.y;
    }
    if (bp.screwGrab && pos.id === bp.screwGrab.id) {
      const a = Math.atan2(pos.y - SCREW.y, pos.x - SCREW.x);
      const d = Math.abs(wrapAngle(a - bp.screwGrab.last));
      bp.screwGrab.last = a;
      const before = Math.floor(bp.screw * CFG.screwTurns * 4);
      bp.screw = Math.min(1, bp.screw + d / (TAU * CFG.screwTurns));
      if (Math.floor(bp.screw * CFG.screwTurns * 4) > before) this.app.audio?.playSlot?.('screw_turn', { volume: 0.6 });
      if (bp.screw >= 1) {
        bp.screwGrab = null;
        this._bpClack(SCREW.x, SCREW.y);
        this._bpAdvance('gun_barrel');
      }
    }
    if (bp.ram && pos.id === bp.ram.id) {
      // kéo chậm thì nòng chỉ nhích theo tay, không bao giờ khớp hẳn
      bp.barrelOff = clamp(bp.ram.off0 + (pos.x - bp.ram.x0), 8, BARREL_OUT + 26);
    }
  }

  _bpUp(pos) {
    const bp = this.bp;
    if (!bp) return;
    if (bp.drag && pos.id === bp.drag.id) {
      const key = bp.drag.key;
      const slot = SLOTS[key];
      if (Math.hypot(pos.x - slot.x, pos.y - slot.y) < 90) {
        bp.placed[key] = true;
        this._bpClack(slot.x, slot.y);
        this._bpAdvance(key === 'gun_body' ? 'screw' : key === 'gun_barrel' ? 'ram' : 'charge');
      } else {
        const it = this._trayItems().find((t) => t.key === key);
        bp.back.push({ key, x: pos.x, y: pos.y, x1: it.x, y1: it.y, t: 0 });
        this.app.audio?.playSlot?.('food_bonk', { volume: 0.6 });
      }
      bp.drag = null;
    }
    if (bp.screwGrab && pos.id === bp.screwGrab.id) bp.screwGrab = null;
    if (bp.ram && pos.id === bp.ram.id) {
      const dx = pos.x - bp.ram.x0;
      const dur = Math.max(1 / 60, this.time - bp.ram.t0);
      const speed = -dx / dur;
      bp.ram = null;
      if (dx < -30 && speed > CFG.ramSpeed) {
        bp.barrelOff = 0;
        bp.seatPop = 1;
        this._freeze(0.12);
        this.app.shake?.(9, 0.3);
        this.app.audio?.playSlot?.('barrel_ram');
        this._bpClack(SLOTS.gun_barrel.x - 40, SLOTS.gun_barrel.y);
        this._bpAdvance('gun_core');
      } else {
        bp.spring = 1;
        this.stats.ramFails++;
        this.app.audio?.playSlot?.('food_bonk', { volume: 0.7 });
      }
    }
    if (bp.hold && pos.id === bp.hold.id) bp.hold = null;
  }

  _bpClack(x, y) {
    this._freeze(0.08);
    this.app.audio?.playSlot?.('gun_snap');
    this.app.shake?.(5, 0.18);
    this.app.particles?.emitSparkles?.(x, y, 14, '#ffd166');
    this._stamp(this.S.clack, x, y - 50, { size: 38, color: '#ffffff', life: 0.8, burst: true });
  }

  _updateBp(dt) {
    const bp = this.bp;
    if (!bp) return;
    bp.stepT += dt;
    bp.recoil = Math.max(0, bp.recoil - dt * 4);
    bp.seatPop = Math.max(0, bp.seatPop - dt * 3);
    if (bp.nope) {
      bp.nope.t -= dt;
      if (bp.nope.t <= 0) bp.nope = null;
    }
    if (bp.spring > 0 && !bp.ram) {
      bp.spring = Math.max(0, bp.spring - dt * 3);
      bp.barrelOff = lerp(bp.barrelOff, BARREL_OUT, Math.min(1, dt * 14));
    }
    for (let i = bp.back.length - 1; i >= 0; i--) {
      bp.back[i].t += dt * 3;
      if (bp.back[i].t >= 1) bp.back.splice(i, 1);
    }
    if (bp.step === 'charge') {
      if (bp.hold) bp.charge = Math.min(1, bp.charge + dt / CFG.chargeSeconds);
      else bp.charge = Math.max(0, bp.charge - dt * 0.8);
      if (bp.charge >= 1) {
        bp.hold = null;
        bp.gunPop = 0.001;
        bp.step = 'charged';
        this._freeze(0.1);
        this.app.flash?.('#fff3b0', 0.3);
        this.app.audio?.playSlot?.('gun_complete');
        this.app.particles?.emitConfetti?.(GUN_C.x, GUN_C.y - 40, 40);
        this.crab.happy = 99;
        this._after(0.9, () => this._bpAdvance('fire'));
      }
    }
    if (bp.gunPop > 0) bp.gunPop = Math.min(1, bp.gunPop + dt * 2.5);
    if (bp.beam) {
      bp.beam.t += dt;
      if (bp.beam.t >= 0.22 && !bp.beam.hit) {
        bp.beam.hit = true;
        this._startRip();
      }
    }
  }

  _bpFire() {
    const bp = this.bp;
    bp.step = 'fired';
    bp.recoil = 1;
    bp.beam = { t: 0 };
    this._freeze(0.12);
    this.app.audio?.playSlot?.('gun_fire');
    this.app.shake?.(8, 0.25);
  }

  _startRip() {
    this.phase = 'rip';
    const pts = [];
    for (let y = MAIN.y - 6; y <= MAIN.y + MAIN.h + 6; y += 24) pts.push({ x: 286 + rand(-16, 16), y });
    this.rip = { t: 0, pts };
    this._freeze(0.15);
    this.app.shake?.(14, 0.6);
    this.app.audio?.playSlot?.('page_rip');
    this._stamp(this.S.rip, 250, MAIN.y + 150, { size: 60, color: '#ffffff', life: 1.4, burst: true });
    [1.3, 2.1].forEach((t) => this._after(t, () => {
      this._stamp(this.S.beat, 300, MAIN.y + 330 + (t > 2 ? 60 : 0), { size: 52, color: '#ff4d4d', life: 0.9, burst: true });
      this.app.shake?.(7, 0.25);
      this.app.audio?.playSlot?.('boss_omen', { volume: 0.85 });
    }));
    this._after(1.0, () => this.app.audio?.playSlot?.('boss_dark'));
    this._after(3.6, () => {
      this.phase = 'done';
      this.app.audio?.playSlot?.('ch4_win');
      this.app.ui.chapterCard.showReward({
        chapterIndex: 3,
        rewardSprite: 'gun_full',
        rewardName: this.content.rewardName,
        onContinue: () => this.app.scenes.goTo(SCENE_KEYS.BOSS_FIGHT)
      });
    });
  }

  // ───────────────────────── update ─────────────────────────

  update(dt) {
    if (this.paused) return;
    if (this.turnAnim) {
      this.turnAnim.t += dt;
      if (this.turnAnim.t >= this.turnAnim.dur) this.turnAnim = null;
    }
    if (this.hitStop > 0) {
      this.hitStop -= dt;
      return;
    }
    this.time += dt;
    for (const task of this.tasks.slice()) {
      task.t -= dt;
      if (task.t <= 0) {
        this.tasks.splice(this.tasks.indexOf(task), 1);
        task.fn();
      }
    }
    if (this.ink.t < this.ink.dur) this.ink.t += dt;
    if (this.ink.thief > 0) this.ink.thief = Math.min(1, this.ink.thief + dt / 0.6);
    if (this.phase === 'aim') {
      this._updateBreath(dt);
      this._updateDream(dt);
      if (!this.aim) this.idle += dt;
    }
    this._updateFood(dt);
    this._updateCrab(dt);
    this._updateGoat(dt);
    if (this.phase === 'gut') this._updateGut(dt);
    if (this.phase === 'bp' || this.phase === 'rip') this._updateBp(dt);
    this._updateHook(dt);
    this._updateMisc(dt);
  }

  _updateCrab(dt) {
    const c = this.crab;
    c.squash = Math.max(0, c.squash - dt * 4);
    c.immune = Math.max(0, c.immune - dt);
    c.burnt = Math.max(0, c.burnt - dt);
    if (c.stun > 0) {
      c.stun -= dt;
      c.x += c.vx * dt;
      c.vx *= Math.pow(0.03, dt);
      if (c.x < 44 || c.x > W - 44) {
        c.x = clamp(c.x, 44, W - 44);
        c.vx = -c.vx * 0.4;
      }
    } else {
      c.x = lerp(c.x, CRAB_HOME.x, Math.min(1, dt * 5));
      if (Math.abs(c.x - CRAB_HOME.x) < 0.5) c.x = CRAB_HOME.x;
    }
  }

  _updateGoat(dt) {
    const g = this.goat;
    g.chew = Math.max(0, g.chew - dt);
    if (g.shake > 0 && this.phase !== 'gut' && this.phase !== 'fart') g.shake = Math.max(0, g.shake - dt * 2);
    if (g.roll) {
      g.roll.t += dt;
      const e = easeInOut(clamp(g.roll.t / g.roll.dur, 0, 1));
      g.x = lerp(g.roll.from.x, g.roll.to.x, e);
      g.y = lerp(g.roll.from.y, g.roll.to.y, e);
      g.hop = Math.sin(Math.PI * e) * 70;
      g.rot = TAU * e;
      g.flip = e > 0.5 ? g.roll.to.flip : g.roll.from.flip;
      if (g.roll.t >= g.roll.dur) {
        g.roll = null;
        g.hop = 0;
        g.rot = 0;
        this.app.particles?.emitBurst?.(g.x, g.y + 90, { count: 14, colors: ['#f0c968', '#fbe7a6'], speedMin: 60, speedMax: 180, gravity: 300 });
      }
    }
  }

  _updateHook(dt) {
    const h = this.hook;
    if (!h) return;
    h.clock += dt;
    const target = h.reeling ? 1 : (this.thief.mode === 'fish' ? 0 : 1);
    h.reel = clamp(h.reel + Math.sign(target - h.reel) * dt * 1.6, 0, 1);
    const ang = (CFG.hookAmp * Math.PI / 180) * Math.sin((TAU * h.clock) / CFG.hookPeriod);
    const L = CFG.hookLen * (1 - h.reel * 0.8);
    h.ang = ang;
    h.x = HOOK_PIVOT.x + Math.sin(ang) * L;
    h.y = HOOK_PIVOT.y + Math.cos(ang) * L;
  }

  _updateMisc(dt) {
    this.badFlash = Math.max(0, this.badFlash - dt * 2.2);
    this.dirt = Math.max(0, this.dirt - dt * 0.8);
    this.pipPop = Math.max(0, this.pipPop - dt * 2.5);
    this.mainShake = Math.max(0, this.mainShake - dt * 2);
    for (let i = 0; i < 3; i++) this.cellPop[i] = Math.max(0, this.cellPop[i] - dt * 2.5);
    if (this.bubble) {
      this.bubble.t -= dt;
      if (this.bubble.t <= 0) this.bubble = null;
    }
    if (this.closeup) {
      this.closeup.t += dt;
      if (this.closeup.t >= this.closeup.dur) this.closeup = null;
    }
    if (this.splat) {
      this.splat.t += dt;
      if (this.splat.t >= this.splat.dur) this.splat = null;
    }
    if (this.fire) {
      this.fire.t += dt;
      if (this.fire.t >= this.fire.dur) this.fire = null;
    }
    if (this.gut && this.gut.closing > 0) this.gut.closing += dt;
    for (let i = this.stamps.length - 1; i >= 0; i--) {
      this.stamps[i].age += dt;
      if (this.stamps[i].age >= this.stamps[i].life) this.stamps.splice(i, 1);
    }
    for (let i = this.lostFoods.length - 1; i >= 0; i--) {
      const l = this.lostFoods[i];
      l.t += dt;
      l.vy += 900 * dt;
      l.x += l.vx * dt;
      l.y += l.vy * dt;
      l.rot += dt * 8;
      if (l.y > H + 60) this.lostFoods.splice(i, 1);
    }
    for (let i = this.flyParts.length - 1; i >= 0; i--) {
      const fp = this.flyParts[i];
      fp.t += dt;
      const e = clamp(fp.t / fp.dur, 0, 1);
      fp.x = lerp(fp.x0, fp.x1, e);
      fp.y = lerp(fp.y0, fp.y1, e) - Math.sin(Math.PI * e) * 80;
      fp.trail.push({ x: fp.x, y: fp.y });
      if (fp.trail.length > 10) fp.trail.shift();
      if (fp.t >= fp.dur) {
        this.flyParts.splice(i, 1);
        this._onPartArrive(fp);
      }
    }
    for (let i = this.poops.length - 1; i >= 0; i--) {
      const p = this.poops[i];
      p.t += dt;
      const e = clamp(p.t / p.dur, 0, 1);
      p.x = lerp(p.x0, this.crab.x, e);
      p.y = lerp(p.y0, CRAB_HOME.y - 30, e) - Math.sin(Math.PI * e) * 90;
      if (p.t >= p.dur) {
        this.poops.splice(i, 1);
        this._crabHit('poop');
      }
    }
    if (this.omen) {
      this.omen.t += dt;
      if (this.omen.t >= this.omen.dur) this.omen = null;
    }
    if (this.smoke) {
      this.smoke.t += dt;
      if (this.smoke.t >= this.smoke.dur) this.smoke = null;
    }
    if (this.thief.mode !== 'hidden') {
      this.thief.t += dt;
      if (this.thief.mode === 'peek' && this.thief.t > 1.9) this.thief = { mode: 'hidden', t: 0 };
    }
    if (this.rip) this.rip.t += dt;
  }

  // ───────────────────────── dựng hình một lần ─────────────────────────

  _buildPaper() {
    const cv = makeCanvas(W * this.k, H * this.k);
    const c = cv.getContext('2d');
    c.scale(this.k, this.k);
    c.fillStyle = '#f6ead3';
    c.fillRect(0, 0, W, H);
    // vân giấy
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = Math.random() < 0.5 ? 'rgba(120, 90, 60, 0.06)' : 'rgba(255, 255, 255, 0.35)';
      c.fillRect(Math.random() * W, Math.random() * H, rand(0.6, 1.8), rand(0.6, 1.8));
    }
    c.strokeStyle = 'rgba(150, 110, 70, 0.06)';
    c.lineWidth = 1;
    for (let i = 0; i < 70; i++) {
      const x = Math.random() * W;
      const y = Math.random() * H;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + rand(-10, 10), y + rand(-6, 6), x + rand(-24, 24), y + rand(-10, 10));
      c.stroke();
    }
    // gáy sách bên trái + mép các trang chồng bên phải
    const sp = c.createLinearGradient(0, 0, 22, 0);
    sp.addColorStop(0, 'rgba(90, 60, 40, 0.28)');
    sp.addColorStop(1, 'rgba(90, 60, 40, 0)');
    c.fillStyle = sp;
    c.fillRect(0, 0, 22, H);
    c.strokeStyle = 'rgba(150, 120, 90, 0.35)';
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(W - 2 - i * 2.5, 0);
      c.lineTo(W - 2 - i * 2.5, H);
      c.stroke();
    }
    const v = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75);
    v.addColorStop(0, 'rgba(90, 60, 40, 0)');
    v.addColorStop(1, 'rgba(90, 60, 40, 0.18)');
    c.fillStyle = v;
    c.fillRect(0, 0, W, H);
    return cv;
  }

  _buildMainBg() {
    const assets = this.app.assets;
    const cv = makeCanvas(W * this.k, H * this.k);
    const c = cv.getContext('2d');
    c.scale(this.k, this.k);
    if (!assets.missingSprites?.includes('v2_bg_goatpen')) {
      c.imageSmoothingQuality = 'high';
      c.drawImage(assets.getImage('v2_bg_goatpen'), 0, BG_DY, W, H);
    } else {
      console.warn('[FeedGoat] thiếu v2_bg_goatpen.svg, dùng nền màu trơn');
      c.fillStyle = '#f3dcc0';
      c.fillRect(0, 0, W, H);
    }
    // chấm bán sắc kiểu in truyện tranh, dày dần ra mép khung
    c.fillStyle = 'rgba(61, 35, 38, 0.08)';
    for (let y = MAIN.y; y < MAIN.y + MAIN.h; y += 7) {
      for (let x = MAIN.x; x < MAIN.x + MAIN.w; x += 7) {
        const dx = (x - (MAIN.x + MAIN.w / 2)) / (MAIN.w / 2);
        const dy = (y - (MAIN.y + MAIN.h / 2)) / (MAIN.h / 2);
        const r = clamp((dx * dx + dy * dy - 0.55) * 2.2, 0, 1.6);
        if (r > 0.1) {
          c.beginPath();
          c.arc(x + ((y / 7) % 2) * 3.5, y, r, 0, TAU);
          c.fill();
        }
      }
    }
    return cv;
  }

  _buildGhostGun() {
    const img = this._img('gun_full');
    const cv = makeCanvas(GUN_W * this.k, GUN_W * (128 / 192) * this.k);
    const c = cv.getContext('2d');
    c.drawImage(img, 0, 0, cv.width, cv.height);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = '#8fb8e6';
    c.fillRect(0, 0, cv.width, cv.height);
    return cv;
  }

  // ───────────────────────── render ─────────────────────────

  _isBpPage() {
    return this.phase === 'bp' || this.phase === 'rip' || (this.phase === 'done' && !!this.bp);
  }

  render(ctx) {
    ctx.drawImage(this.paperCv, 0, 0, W, H);
    const inkE = clamp(this.ink.t / this.ink.dur, 0, 1);
    if (this._isBpPage()) this._renderBlueprintPanel(ctx, inkE);
    else this._renderMainPanel(ctx, inkE);
    this._renderTrayPanel(ctx, inkE);
    this._renderThiefPanel(ctx);
    this._renderSmoke(ctx);
    if (!this._isBpPage()) this._renderOverSmoke(ctx);
    this._renderHook(ctx);
    this._renderFood(ctx);
    this._renderLost(ctx);
    this._renderFire(ctx);
    this._renderPoops(ctx);
    this._renderBpDrag(ctx);
    this._renderGut(ctx);
    this._renderCloseup(ctx);
    this._renderFlyParts(ctx);
    this._renderRip(ctx);
    this._renderDirt(ctx);
    this._renderSplat(ctx);
    this._renderStamps(ctx);
    this._renderBubble(ctx);
    this._renderHud(ctx);
    this._renderTurnCorner(ctx);
    this._renderHints(ctx);
    if (this.badFlash > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 77, 77, ${this.badFlash * 0.8})`;
      ctx.lineWidth = 22;
      ctx.strokeRect(0, 0, W, H);
      ctx.restore();
    }
    this._renderTurnAnim(ctx);
  }

  _drawImg(ctx, key, x, y, size, { rot = 0, flip = false, sx = 1, sy = 1, alpha = 1 } = {}) {
    const img = this._img(key);
    if (!img) return;
    const aspect = (img.height || 1) / (img.width || 1);
    ctx.save();
    if (alpha < 1) ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.scale((flip ? -1 : 1) * sx, sy);
    ctx.drawImage(img, -size / 2, (-size * aspect) / 2, size, size * aspect);
    ctx.restore();
  }

  // Khung truyện: viền mực hơi run tay
  _panelPath(ctx, r) {
    const j = 1.4;
    ctx.beginPath();
    ctx.moveTo(r.x - j * 0.5, r.y + j * 0.3);
    ctx.lineTo(r.x + r.w + j * 0.4, r.y - j * 0.6);
    ctx.lineTo(r.x + r.w - j * 0.3, r.y + r.h + j * 0.5);
    ctx.lineTo(r.x + j * 0.6, r.y + r.h - j * 0.4);
    ctx.closePath();
  }

  // Viền vẽ dần khi khung mới hiện (inkT 0→1)
  _panelFrame(ctx, r, inkT = 1, { width = 4.5 } = {}) {
    ctx.save();
    this._panelPath(ctx, r);
    const per = 2 * (r.w + r.h);
    if (inkT < 1) ctx.setLineDash([per * inkT, per]);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.restore();
  }

  _speedLines(ctx, cx, cy, r, color = 'rgba(61, 35, 38, 0.22)', n = 36, spin = 0) {
    ctx.save();
    ctx.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + spin + (i % 3) * 0.02;
      const a2 = a + (TAU / n) * 0.35;
      const inner = r * (0.38 + (i % 4) * 0.06);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * r * 1.5, cy + Math.sin(a) * r * 1.5);
      ctx.lineTo(cx + Math.cos(a2) * r * 1.5, cy + Math.sin(a2) * r * 1.5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Khung chữ tượng thanh hình nổ kiểu manga
  _burst(ctx, cx, cy, rx, ry, fill, seed = 0) {
    ctx.save();
    ctx.fillStyle = fill;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const n = 16;
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * TAU;
      const k = i % 2 === 0 ? 1 + 0.12 * Math.sin(seed + i) : 0.72;
      ctx.lineTo(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _renderMainPanel(ctx, inkE) {
    const r = MAIN;
    ctx.save();
    this._panelPath(ctx, r);
    ctx.clip();
    ctx.globalAlpha = inkE;
    if (this.mainShake > 0) ctx.translate(rand(-1, 1) * 7 * this.mainShake, rand(-1, 1) * 5 * this.mainShake);
    ctx.drawImage(this.mainBgCv, 0, 0, W, H);
    this._renderWindow(ctx);
    this._renderThiefPeek(ctx);
    this._renderGoat(ctx);
    this._renderCrabAndSling(ctx);
    this._renderPreview(ctx);
    ctx.restore();
    this._panelFrame(ctx, r, inkE);
  }

  _renderTrayPanel(ctx, inkE) {
    const r = TRAY;
    const bpPage = this._isBpPage();
    ctx.save();
    this._panelPath(ctx, r);
    ctx.clip();
    ctx.globalAlpha = inkE;
    const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
    g.addColorStop(0, bpPage ? '#dfeaf6' : '#fbeedd');
    g.addColorStop(1, bpPage ? '#cfdff0' : '#f1dcc0');
    ctx.fillStyle = g;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    // khay gỗ
    ctx.fillStyle = '#e2b47c';
    ctx.strokeStyle = '#7a5650';
    ctx.lineWidth = 3;
    roundRectPath(ctx, r.x + 18, r.y + r.h * 0.58, r.w - 36, 40, 14);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(122, 86, 80, 0.35)';
    ctx.beginPath();
    ctx.moveTo(r.x + 34, r.y + r.h * 0.58 + 14);
    ctx.lineTo(r.x + r.w - 34, r.y + r.h * 0.58 + 14);
    ctx.stroke();
    const items = this._trayItems();
    const lv = this._hintLevel();
    for (const it of items) {
      ctx.fillStyle = '#fffaf3';
      ctx.strokeStyle = '#7a5650';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(it.x, it.y + 26, 40, 11, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      if (bpPage) {
        this._renderTrayPart(ctx, it);
        continue;
      }
      const loaded = this.food && this.food.key === it.key && this.food.state !== 'ground';
      const pickable = this._canPick() && !loaded;
      const wanted = this.dream && it.key === this.dream.key;
      if (pickable && (this.page === 0 || (lv >= 1 && wanted))) {
        const pul = 0.5 + 0.5 * Math.sin(this.time * 6);
        ctx.fillStyle = `rgba(255, 241, 168, ${0.35 + 0.35 * pul})`;
        ctx.beginPath();
        ctx.arc(it.x, it.y, 44 + pul * 4, 0, TAU);
        ctx.fill();
      }
      const bob = Math.sin(this.time * 3 + it.x) * 2;
      this._drawImg(ctx, it.key, it.x, it.y + bob, FOODS[it.key].size * 1.15, { alpha: loaded ? 0.3 : 1 });
    }
    ctx.restore();
    this._panelFrame(ctx, r, inkE);
  }

  _renderTrayPart(ctx, it) {
    const bp = this.bp;
    if (!bp || bp.placed[it.key]) return;
    if (bp.drag && bp.drag.key === it.key) return;
    if (bp.back.some((b) => b.key === it.key)) return;
    const current = bp.step === it.key;
    if (current) {
      const pul = 0.5 + 0.5 * Math.sin(this.time * 6);
      ctx.fillStyle = `rgba(255, 241, 168, ${0.4 + 0.35 * pul})`;
      ctx.beginPath();
      ctx.arc(it.x, it.y, 48 + pul * 4, 0, TAU);
      ctx.fill();
    }
    const shake = bp.nope && bp.nope.key === it.key ? Math.sin(this.time * 60) * 5 : 0;
    this._drawImg(ctx, it.key, it.x + shake, it.y, 80, { alpha: current ? 1 : 0.45 });
  }

  _renderWindow(ctx) {
    let a = 0;
    let rise = 0;
    if (this.omen) {
      const t = this.omen.t / this.omen.dur;
      a = t < 0.25 ? t / 0.25 : t > 0.75 ? (1 - t) / 0.25 : 1;
      rise = easeOutBack(clamp(this.omen.t / 0.6, 0, 1));
    }
    if (a <= 0) return;
    ctx.save();
    ctx.beginPath();
    ctx.arc(WINDOW.x, WINDOW.y, WINDOW.r, 0, TAU);
    ctx.clip();
    ctx.fillStyle = `rgba(26, 16, 37, ${0.9 * a})`;
    ctx.fillRect(WINDOW.x - WINDOW.r, WINDOW.y - WINDOW.r, WINDOW.r * 2, WINDOW.r * 2);
    const beat = 1 + Math.max(0, Math.sin(this.time * 7)) * 0.08;
    const y = WINDOW.y + 46 - 46 * rise + 6;
    const glow = ctx.createRadialGradient(WINDOW.x, y, 4, WINDOW.x, y, 50);
    glow.addColorStop(0, `rgba(255, 8, 68, ${0.6 * a})`);
    glow.addColorStop(1, 'rgba(255, 8, 68, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(WINDOW.x - 60, WINDOW.y - 60, 120, 120);
    this._drawImg(ctx, 'v2_heart_dark', WINDOW.x, y, 52 * beat, { alpha: a });
    ctx.restore();
  }

  _renderThiefPeek(ctx) {
    if (this.thief.mode !== 'peek') return;
    const t = this.thief.t;
    const e = t < 0.35 ? easeOutBack(t / 0.35) : t > 1.5 ? 1 - (t - 1.5) / 0.4 : 1;
    // ló ra từ mép trái khung chính
    this._drawImg(ctx, 'v2_thief_sit', MAIN.x - 30 + e * 62, 460, 76, { rot: 0.2 * (1 - e) });
  }

  _renderGoat(ctx) {
    const g = this.goat;
    const hc = this._goatPt('head');
    const glow = ctx.createRadialGradient(hc.x, hc.y + 20, 20, hc.x, hc.y + 20, 180);
    glow.addColorStop(0, 'rgba(255, 248, 225, 0.75)');
    glow.addColorStop(1, 'rgba(255, 248, 225, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(hc.x - 200, hc.y - 180, 400, 400);
    ctx.save();
    ctx.fillStyle = `rgba(120, 80, 40, ${0.22 - Math.min(0.15, g.hop / 400)})`;
    ctx.beginPath();
    ctx.ellipse(g.x + (g.flip ? -20 : 20), g.y + 96, 104 - g.hop * 0.4, 16, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    let key = g.face;
    let s = 1;
    if (!key) {
      const ph = this.br.phase;
      const prog = clamp(this.br.t / this.br.dur, 0, 1);
      key = ph === 'in' || ph === 'hold' ? 'v2_goat_inhale' : ph === 'out' ? 'v2_goat_exhale' : 'goat_lazy';
      s = ph === 'in' ? 1 + 0.05 * prog : ph === 'hold' ? 1.05 : ph === 'out' ? 1.05 - 0.05 * prog : 1;
    }
    let ox = 0;
    let oy = 0;
    if (g.shake > 0) {
      ox = rand(-1, 1) * 2.5 * g.shake;
      oy = rand(-1, 1) * 1.5 * g.shake;
    }
    if (g.chew > 0) s *= 1 + Math.sin(g.chew * 30) * 0.04;
    ctx.save();
    ctx.translate(g.x + ox, g.y - g.hop + oy + GOAT_SIZE * 0.32);
    ctx.rotate(g.rot);
    ctx.scale((g.flip ? -1 : 1) * (2 - s), s);
    ctx.drawImage(this._img(key), -GOAT_SIZE / 2, -GOAT_SIZE / 2 - GOAT_SIZE * 0.32, GOAT_SIZE, GOAT_SIZE);
    ctx.restore();

    if (this.bubbleR > 2 && this.phase === 'aim') {
      const n = this._goatPt('nostril');
      const r = this.bubbleR;
      const bx = n.x + (g.flip ? 1 : -1) * r * 0.7;
      const by = n.y + r * 0.5;
      ctx.save();
      ctx.fillStyle = 'rgba(191, 232, 255, 0.55)';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      ctx.ellipse(bx - r * 0.35, by - r * 0.4, r * 0.28, r * 0.16, -0.5, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  // Nét gió + bong bóng giấc mơ — vẽ trên lớp khói để luật không bị che
  _renderOverSmoke(ctx) {
    ctx.save();
    this._panelPath(ctx, MAIN);
    ctx.clip();
    if (this.phase === 'aim') this._renderWind(ctx);
    this._renderDream(ctx);
    ctx.restore();
  }

  _renderWind(ctx) {
    const M = this._goatPt('mouth');
    const ph = this.br.running ? this.br.phase : 'rest';
    const R = CFG.windR;
    const smoky = !!this.smoke;
    const flip = this.goat.flip ? -1 : 1;
    ctx.save();
    ctx.lineCap = 'round';
    if (ph === 'in') {
      // nét gió cong cuộn VÀO mồm, có đầu mũi tên
      for (let i = 0; i < 6; i++) {
        const u = (this.time * 1.3 + i / 6) % 1;
        const base = Math.PI * 0.5 - 0.2 * flip + (i - 2.5) * 0.42;
        const a = base + (1 - u) * 0.5 * flip;
        const r = lerp(R + 10, 22, u);
        const x1 = M.x + Math.cos(a) * r;
        const y1 = M.y + Math.sin(a) * r * 0.9;
        const x0 = M.x + Math.cos(a + 0.3 * flip) * (r + 34);
        const y0 = M.y + Math.sin(a + 0.3 * flip) * (r + 34) * 0.9;
        ctx.globalAlpha = Math.sin(Math.PI * u);
        const line = () => {
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.quadraticCurveTo((x0 + x1) / 2 + 8, (y0 + y1) / 2, x1, y1);
          ctx.stroke();
        };
        if (smoky) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.lineWidth = 9;
          line();
        }
        ctx.strokeStyle = '#3f8f2a';
        ctx.lineWidth = 3.5;
        line();
        const ang = Math.atan2(M.y - y1, M.x - x1);
        ctx.beginPath();
        ctx.moveTo(x1 + Math.cos(ang) * 8, y1 + Math.sin(ang) * 8);
        ctx.lineTo(x1 + Math.cos(ang + 2.5) * 9, y1 + Math.sin(ang + 2.5) * 9);
        ctx.moveTo(x1 + Math.cos(ang) * 8, y1 + Math.sin(ang) * 8);
        ctx.lineTo(x1 + Math.cos(ang - 2.5) * 9, y1 + Math.sin(ang - 2.5) * 9);
        ctx.stroke();
      }
    } else if (ph === 'out') {
      // luồng hơi lượn sóng THỔI RA + cụm hơi
      for (let i = 0; i < 4; i++) {
        const u = (this.time * 1.5 + i / 4) % 1;
        const a = Math.PI * 0.5 + (i - 1.5) * 0.45 - 0.25 * flip;
        const r0 = 18 + u * (R - 10);
        ctx.globalAlpha = Math.sin(Math.PI * u);
        const pts = [];
        for (let k = 0; k <= 7; k++) {
          const rr = r0 + k * 6;
          const wob = Math.sin(k * 1.6 + this.time * 14) * 5;
          pts.push({ x: M.x + Math.cos(a) * rr + Math.cos(a + Math.PI / 2) * wob, y: M.y + Math.sin(a) * rr + Math.sin(a + Math.PI / 2) * wob });
        }
        const line = () => {
          ctx.beginPath();
          pts.forEach((p, k) => (k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
          ctx.stroke();
        };
        if (smoky) {
          ctx.strokeStyle = 'rgba(255, 214, 228, 0.95)';
          ctx.lineWidth = 9;
          line();
        }
        ctx.strokeStyle = '#c2475f';
        ctx.lineWidth = 3.5;
        line();
        const end = pts[pts.length - 1];
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(end.x, end.y, 5 + u * 6, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
    } else if (ph === 'rest') {
      // Z z — Dê ngủ, mồm khép
      const hc = this._goatPt('head');
      ctx.font = '22px Coiny, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      for (let i = 0; i < 2; i++) {
        const u = (this.time * 0.8 + i / 2) % 1;
        ctx.globalAlpha = Math.sin(Math.PI * u);
        const x = hc.x - 50 * flip - u * 20 * flip;
        const y = hc.y - 30 - u * 40;
        ctx.lineWidth = 5;
        ctx.strokeStyle = INK;
        ctx.strokeText(i ? 'z' : 'Z', x, y);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(i ? 'z' : 'Z', x, y);
      }
    }
    ctx.restore();
  }

  // Bong bóng suy nghĩ: món Dê đang mơ (= món nó chịu ăn)
  _renderDream(ctx) {
    const d = this.dream;
    if (!d || !['aim', 'eat'].includes(this.phase)) return;
    const hc = this._goatPt('head');
    const flip = this.goat.flip ? -1 : 1;
    const bx = hc.x + 100 * flip;
    const by = hc.y - 66;
    const per = CFG.dreamPeriod[this.page];
    const warn = per && d.t > per - CFG.dreamWarn;
    const wob = warn ? Math.sin(this.time * 40) * 4 : 0;
    const pop = 1 + d.pop * 0.25;
    ctx.save();
    ctx.translate(bx + wob, by);
    ctx.scale(pop, pop);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    [[-34 * flip, 46, 8], [-52 * flip, 62, 5]].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      ctx.stroke();
    });
    ctx.beginPath();
    const lobes = 9;
    for (let i = 0; i < lobes; i++) {
      const a = (i / lobes) * TAU;
      ctx.moveTo(Math.cos(a) * 40 + 15, Math.sin(a) * 32);
      ctx.arc(Math.cos(a) * 40, Math.sin(a) * 32, 15, 0, TAU);
    }
    ctx.stroke();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 0, 42, 34, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    if (warn) {
      this._drawImg(ctx, d.key, bx + wob, by, 56 * pop, { alpha: 0.35 + 0.45 * Math.abs(Math.sin(this.time * 18)) });
    } else {
      this._drawImg(ctx, d.key, bx, by + Math.sin(this.time * 3) * 2, 58 * pop);
    }
    // đồng hồ đổi giấc mơ: cung nhỏ quanh bong bóng
    if (per) {
      ctx.save();
      ctx.strokeStyle = warn ? '#ff4d4d' : 'rgba(61, 35, 38, 0.45)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(bx, by, 60, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - d.t / per));
      ctx.stroke();
      ctx.restore();
    }
  }

  _renderSmoke(ctx) {
    const sm = this.smoke;
    if (!sm) return;
    const grow = clamp(sm.t / 0.6, 0, 1);
    const fade = clamp((sm.dur - sm.t) / 2.0, 0, 1);
    const a = Math.min(grow, fade);
    ctx.save();
    for (const p of sm.puffs) {
      const r = p.r * (0.4 + 0.6 * easeOutBack(grow)) * (1 + Math.sin(this.time * 1.5 + p.ph) * 0.06);
      const x = sm.cx + p.ox + Math.sin(this.time * 0.7 + p.ph) * 8;
      const y = sm.cy + p.oy + Math.cos(this.time * 0.6 + p.ph) * 6;
      ctx.globalAlpha = 0.82 * a;
      ctx.fillStyle = p.ph % 3 === 0 ? '#cdb8f0' : p.ph % 3 === 1 ? '#d6e8b8' : '#e3d4f7';
      ctx.strokeStyle = 'rgba(61, 35, 38, 0.18)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 0.5 * a;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.3, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  _renderThiefPanel(ctx) {
    if (this.ink.thief <= 0 || this.thief.mode !== 'fish') return;
    const r = THIEF_PANEL;
    const e = easeOutBack(clamp(this.ink.thief, 0, 1));
    ctx.save();
    ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
    ctx.rotate(-0.05);
    ctx.scale(e, e);
    ctx.translate(-(r.x + r.w / 2), -(r.y + r.h / 2));
    ctx.fillStyle = 'rgba(30, 18, 48, 0.25)';
    ctx.fillRect(r.x + 5, r.y + 6, r.w, r.h);
    ctx.save();
    this._panelPath(ctx, r);
    ctx.clip();
    ctx.fillStyle = '#3a3340';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    this._speedLines(ctx, r.x + r.w / 2, r.y + r.h / 2, r.w * 0.7, 'rgba(255, 255, 255, 0.08)', 20, this.time * 0.2);
    const bob = Math.sin(this.time * 5) * 2;
    this._drawImg(ctx, 'v2_thief_sit', r.x + r.w * 0.45, r.y + r.h * 0.58 + bob, 86, { flip: true });
    ctx.restore();
    this._panelFrame(ctx, r, 1, { width: 4 });
    ctx.restore();
    // cần câu thò QUA viền khung sang khung chính
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(r.x + r.w * 0.62, r.y + r.h * 0.62);
    ctx.lineTo(HOOK_PIVOT.x, HOOK_PIVOT.y);
    ctx.stroke();
    ctx.strokeStyle = '#c98a35';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();
  }

  _renderHook(ctx) {
    const h = this.hook;
    if (!h || this.thief.mode !== 'fish' || this.ink.thief < 0.5) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(61, 35, 38, 0.85)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(HOOK_PIVOT.x, HOOK_PIVOT.y);
    ctx.lineTo(h.x, h.y);
    ctx.stroke();
    ctx.translate(h.x, h.y);
    ctx.rotate(-h.ang);
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(0, 12);
    ctx.arc(-8, 12, 8, 0, Math.PI, false);
    ctx.stroke();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.fillStyle = '#ff4d4d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -10, 5, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _renderCrabAndSling(ctx) {
    const c = this.crab;
    const f = this.food;
    const tipL = { x: A.x - 28, y: A.y - 10 };
    const tipR = { x: A.x + 28, y: A.y - 10 };
    const pouch = f && f.state === 'ready' ? { x: f.x, y: f.y + f.size * 0.25 } : { x: A.x, y: A.y + 4 };
    const ready = this._canAim() && !this.aim;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#a23a5a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(tipL.x, tipL.y);
    ctx.lineTo(pouch.x, pouch.y);
    ctx.stroke();
    ctx.restore();
    const key = c.stun > 0 ? 'crab_hurt' : c.happy > 0 ? 'crab_happy' : 'crab_idle';
    const sq = c.squash;
    const bob = c.stun > 0 ? 0 : Math.sin(this.time * 4) * 2;
    ctx.save();
    ctx.fillStyle = 'rgba(120, 80, 40, 0.22)';
    ctx.beginPath();
    ctx.ellipse(c.x, CRAB_HOME.y + 32, 34, 8, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.save();
    if (c.burnt > 0) ctx.filter = 'brightness(0.45) sepia(0.6)';
    this._drawImg(ctx, key, c.x, CRAB_HOME.y + bob, CRAB_SIZE, { sx: 1 + sq * 0.15, sy: 1 - sq * 0.12, rot: c.stun > 0 ? Math.sin(this.time * 18) * 0.12 : 0 });
    ctx.restore();
    if (c.stun > 0) {
      for (let i = 0; i < 3; i++) {
        const a = this.time * 5 + (i * TAU) / 3;
        this._star(ctx, c.x + Math.cos(a) * 30, CRAB_HOME.y - 42 + Math.sin(a) * 8, 7);
      }
    }
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const fork = () => {
      ctx.beginPath();
      ctx.moveTo(A.x, A.y + 46);
      ctx.lineTo(A.x, A.y + 26);
      ctx.moveTo(A.x, A.y + 30);
      ctx.quadraticCurveTo(A.x - 28, A.y + 22, tipL.x, tipL.y);
      ctx.moveTo(A.x, A.y + 30);
      ctx.quadraticCurveTo(A.x + 28, A.y + 22, tipR.x, tipR.y);
    };
    fork();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 14;
    ctx.stroke();
    fork();
    ctx.strokeStyle = '#d99a52';
    ctx.lineWidth = 7.5;
    ctx.stroke();
    ctx.restore();
    // món trong túi ná (nằm giữa 2 dây thun); sẵn sàng thì có vòng nét đứt sáng
    if (f && f.state === 'ready') {
      if (ready) {
        const pul = 0.5 + 0.5 * Math.sin(this.time * 6);
        ctx.save();
        ctx.strokeStyle = `rgba(255, 170, 60, ${0.55 + 0.45 * pul})`;
        ctx.lineWidth = 4;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size * 0.62 + pul * 3, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
      this._drawImg(ctx, f.key, f.x, f.y, f.size, { rot: f.rot });
    }
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ff6b9d';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(tipR.x, tipR.y);
    ctx.lineTo(pouch.x, pouch.y);
    ctx.stroke();
    ctx.restore();
  }

  _star(ctx, x, y, r) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU - Math.PI / 2;
      const rr = i % 2 === 0 ? r : r * 0.45;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _renderPreview(ctx) {
    if (!this.aim || !this.food || this.food.state !== 'ready') return;
    const pull = this._pullVec(this.aim.x, this.aim.y);
    if (Math.hypot(pull.x, pull.y) < CFG.minPull) return;
    const full = this._hintLevel() >= 2;
    // chấm ngắm theo HƯỚNG KÉO (cà rốt vẫn chỉ hướng ngắm → bị lừa); nấc 2 trở lên: đường bay thật
    const v = full ? this._launchVel(pull) : { x: -pull.x * CFG.power, y: -pull.y * CFG.power };
    const g = CFG.gravity * this.food.props.grav;
    const n = full ? 16 : CFG.previewDots;
    ctx.save();
    for (let i = 1; i <= n; i++) {
      const t = i * 0.065;
      ctx.globalAlpha = 1 - i / (n + 2);
      ctx.fillStyle = '#fffaf3';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(A.x + v.x * t, A.y + v.y * t + 0.5 * g * t * t, 6 - i * (full ? 0.2 : 0.6), 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  _renderFood(ctx) {
    const f = this.food;
    if (!f || f.state === 'ground' || f.state === 'ready') return;
    if (f.trail.length > 1 && (f.state === 'fly' || f.state === 'blown')) {
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 1; i < f.trail.length; i++) {
        ctx.globalAlpha = (i / f.trail.length) * 0.55;
        ctx.strokeStyle = f.state === 'blown' ? '#bfe8ff' : '#fff3b0';
        ctx.lineWidth = (i / f.trail.length) * f.size * 0.45;
        ctx.beginPath();
        ctx.moveTo(f.trail[i - 1].x, f.trail[i - 1].y);
        ctx.lineTo(f.trail[i].x, f.trail[i].y);
        ctx.stroke();
      }
      ctx.restore();
    }
    // bị thổi/nhổ ngược: phóng to dần như đang lao vào ống kính
    const zoom = f.state === 'blown' ? 1 + clamp((f.y - 300) / 300, 0, 1) * 0.8 : 1;
    this._drawImg(ctx, f.key, f.x, f.y, f.size * zoom, { rot: f.rot });
  }

  _renderLost(ctx) {
    for (const l of this.lostFoods) this._drawImg(ctx, l.key, l.x, l.y, 46, { rot: l.rot, alpha: 0.85 });
  }

  _renderFire(ctx) {
    const fr = this.fire;
    if (!fr) return;
    const e = clamp(fr.t / 0.35, 0, 1);
    const fade = clamp((fr.dur - fr.t) / 0.3, 0, 1);
    const tx = this.crab.x;
    const ty = CRAB_HOME.y - 20;
    ctx.save();
    ctx.globalAlpha = fade;
    for (let i = 0; i < 14; i++) {
      const u = (i / 14) * e;
      const x = lerp(fr.x, tx, u) + Math.sin(this.time * 30 + i) * 6;
      const y = lerp(fr.y, ty, u) + Math.cos(this.time * 26 + i) * 6;
      const r = 10 + u * 26;
      ctx.fillStyle = i % 2 ? '#ffb703' : '#ff4d4d';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff1a8';
      ctx.beginPath();
      ctx.arc(x, y, r * 0.45, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  _renderPoops(ctx) {
    for (const p of this.poops) {
      ctx.save();
      ctx.fillStyle = '#8a5a3b';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 11, 0, TAU);
      ctx.arc(p.x, p.y - 9, 7, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // Khung cận cảnh bật ra (ăn / nhổ / phun lửa / BỦM khoe linh kiện)
  _renderCloseup(ctx) {
    const c = this.closeup;
    if (!c) return;
    const inE = easeOutBack(clamp(c.t / 0.22, 0, 1));
    const outE = clamp((c.dur - c.t) / 0.15, 0, 1);
    const s = inE * (0.85 + 0.15 * outE);
    const r = c.kind === 'reveal' ? { x: 40, y: 190, w: 310, h: 300 } : CLOSE;
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const bg = { eat: '#e3f6cf', spit: '#ffd9d9', fire: '#ffd9a8', reveal: '#fff2b8' }[c.kind];
    ctx.save();
    ctx.globalAlpha = outE;
    ctx.translate(cx, cy);
    ctx.rotate(c.rot);
    ctx.scale(s, s);
    ctx.translate(-cx, -cy);
    ctx.fillStyle = 'rgba(30, 18, 48, 0.25)';
    ctx.fillRect(r.x + 7, r.y + 9, r.w, r.h);
    ctx.save();
    this._panelPath(ctx, r);
    ctx.clip();
    ctx.fillStyle = bg;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    if (c.kind === 'reveal') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.time * 0.8);
      ctx.fillStyle = 'rgba(255, 209, 102, 0.55)';
      for (let i = 0; i < 14; i++) {
        ctx.rotate(TAU / 14);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-16, -260);
        ctx.lineTo(16, -260);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      const e = easeOutBack(clamp((c.t - 0.1) / 0.4, 0, 1));
      this._drawImg(ctx, c.key, cx, cy + 20, 190 * e, { rot: Math.sin(c.t * 4) * 0.15 });
    } else {
      this._speedLines(ctx, cx, cy, r.w * 0.6, 'rgba(61, 35, 38, 0.2)', 34, c.t * 0.5);
      const face = c.kind === 'eat' ? 'goat_eat' : 'goat_strain';
      const bob = c.kind === 'eat' ? Math.sin(c.t * 28) * 6 : Math.sin(c.t * 50) * 3;
      const flip = this.goat.flip;
      const dir = flip ? -1 : 1;
      this._drawImg(ctx, face, cx + 30 * dir, cy + 40 + bob, 360, { flip });
      if (c.kind === 'eat') {
        // món đang bị nhai trong mồm
        this._drawImg(ctx, c.key, cx - 10 * dir, cy + 70 + bob, 70 * (1 - clamp(c.t / 0.8, 0, 1) * 0.7), { rot: c.t * 5 });
      }
      if (c.kind === 'spit') {
        const u = clamp(c.t / 0.5, 0, 1);
        this._drawImg(ctx, c.key, cx - 20 * dir - u * 110 * dir, cy + 60 + u * 60, 70 + u * 50, { rot: u * 6 });
      }
      if (c.kind === 'fire') {
        for (let i = 0; i < 8; i++) {
          const u = (c.t * 2 + i / 8) % 1;
          ctx.fillStyle = i % 2 ? '#ffb703' : '#ff4d4d';
          ctx.beginPath();
          ctx.arc(cx - 10 * dir - u * 140 * dir, cy + 60 + u * 40, 14 + u * 22, 0, TAU);
          ctx.fill();
        }
      }
    }
    ctx.restore();
    this._panelFrame(ctx, r, 1, { width: 5 });
    ctx.restore();
  }

  // Cận cảnh bụng Dê: đường ruột, cục linh kiện, cửa ra
  _renderGut(ctx) {
    const g = this.gut;
    if (!g) return;
    const inE = easeOutBack(clamp(g.pop, 0, 1));
    const outE = g.closing > 0 ? clamp(1 - g.closing / 0.3, 0, 1) : 1;
    if (outE <= 0) return;
    const r = GUT;
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    ctx.save();
    ctx.globalAlpha = outE;
    ctx.translate(cx, cy);
    ctx.scale(inE, inE);
    if (this.mainShake > 0) ctx.translate(rand(-1, 1) * 8 * this.mainShake, rand(-1, 1) * 6 * this.mainShake);
    ctx.translate(-cx, -cy);
    ctx.fillStyle = 'rgba(30, 18, 48, 0.25)';
    ctx.fillRect(r.x + 7, r.y + 9, r.w, r.h);
    ctx.save();
    this._panelPath(ctx, r);
    ctx.clip();
    ctx.fillStyle = '#fbe3e6';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    // lông bụng (vỏ ngoài) + khoang trong
    ctx.fillStyle = '#fff6ea';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 18, r.w * 0.5 + 10, r.h * 0.47, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    const cav = ctx.createRadialGradient(cx, cy, 30, cx, cy, r.h * 0.5);
    cav.addColorStop(0, '#ffe1e8');
    cav.addColorStop(1, '#ffc3d1');
    ctx.fillStyle = cav;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 18, r.w * 0.46, r.h * 0.43, 0, 0, TAU);
    ctx.fill();
    // ống ruột
    const P = g.path.pts;
    const strokePath = (from, to) => {
      ctx.beginPath();
      for (let i = from; i <= to; i++) {
        if (i === from) ctx.moveTo(P[i].x, P[i].y);
        else ctx.lineTo(P[i].x, P[i].y);
      }
      ctx.stroke();
    };
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = g.tol * 2 + 8;
    strokePath(0, P.length - 1);
    const lp = pathAt(g.path, g.s);
    const danger = clamp(Math.max(g.speed / g.max, g.off ? 1.2 : 0, g.tickle / CFG.tickleSeconds), 0, 1.3);
    ctx.strokeStyle = '#ff9fb6';
    ctx.lineWidth = g.tol * 2;
    strokePath(0, P.length - 1);
    if (lp.i > 0) {
      ctx.strokeStyle = 'rgba(255, 226, 140, 0.85)';
      ctx.lineWidth = g.tol * 2 - 10;
      strokePath(0, lp.i);
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 6;
    ctx.setLineDash([2, 14]);
    ctx.lineDashOffset = -this.time * 40;
    strokePath(lp.i, P.length - 1);
    ctx.setLineDash([]);
    // cửa ra
    const ex = P[P.length - 1];
    const pul = 0.5 + 0.5 * Math.sin(this.time * 6);
    ctx.fillStyle = `rgba(255, 241, 168, ${0.6 + 0.3 * pul})`;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(ex.x, ex.y, 26 + pul * 4, 0, TAU);
    ctx.fill();
    ctx.stroke();
    this._star(ctx, ex.x, ex.y, 12);
    // cục linh kiện (đỏ lên khi sắp nhột)
    const shake = danger > 0.8 ? rand(-1, 1) * 4 : 0;
    const lg = ctx.createRadialGradient(lp.x, lp.y, 4, lp.x, lp.y, 46);
    lg.addColorStop(0, danger > 0.85 ? 'rgba(255, 120, 120, 0.95)' : 'rgba(255, 241, 168, 0.95)');
    lg.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lp.x, lp.y, 46, 0, TAU);
    ctx.fill();
    this._drawImg(ctx, g.key, lp.x + shake, lp.y, 62, { rot: Math.sin(this.time * 3) * 0.2 });
    if (!g.grab && g.lock <= 0) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.6 + 0.4 * pul})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(lp.x, lp.y, 40 + pul * 4, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
    this._panelFrame(ctx, r, 1, { width: 5 });
    // khung mặt Dê nhỏ (báo nhột)
    const fr = { x: r.x + r.w - 104, y: r.y - 14, w: 112, h: 96 };
    ctx.save();
    ctx.translate(fr.x + fr.w / 2, fr.y + fr.h / 2);
    ctx.rotate(0.06);
    ctx.translate(-(fr.x + fr.w / 2), -(fr.y + fr.h / 2));
    ctx.fillStyle = 'rgba(30, 18, 48, 0.25)';
    ctx.fillRect(fr.x + 5, fr.y + 6, fr.w, fr.h);
    ctx.save();
    this._panelPath(ctx, fr);
    ctx.clip();
    ctx.fillStyle = danger > 0.85 ? '#ffd0d0' : '#fff6ea';
    ctx.fillRect(fr.x, fr.y, fr.w, fr.h);
    const jig = this.goat.face === 'v2_goat_giggle' ? Math.sin(this.time * 40) * 3 : 0;
    this._drawImg(ctx, this.goat.face || 'goat_strain', fr.x + fr.w / 2 + 8 + jig, fr.y + fr.h / 2 + 22, 180);
    ctx.restore();
    this._panelFrame(ctx, fr, 1, { width: 4 });
    ctx.restore();
    ctx.restore();
  }

  _renderFlyParts(ctx) {
    for (const fp of this.flyParts) {
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 1; i < fp.trail.length; i++) {
        ctx.globalAlpha = (i / fp.trail.length) * 0.7;
        ctx.strokeStyle = '#fff3b0';
        ctx.lineWidth = (i / fp.trail.length) * 24;
        ctx.beginPath();
        ctx.moveTo(fp.trail[i - 1].x, fp.trail[i - 1].y);
        ctx.lineTo(fp.trail[i].x, fp.trail[i].y);
        ctx.stroke();
      }
      ctx.restore();
      const e = clamp(fp.t / fp.dur, 0, 1);
      this._drawImg(ctx, fp.key, fp.x, fp.y, lerp(150, 40, e), { rot: e * TAU });
    }
  }

  // ───────────── trang bản vẽ ─────────────

  _renderBlueprintPanel(ctx, inkE) {
    const r = MAIN;
    const bp = this.bp;
    ctx.save();
    this._panelPath(ctx, r);
    ctx.clip();
    ctx.globalAlpha = inkE;
    if (this.mainShake > 0) ctx.translate(rand(-1, 1) * 6 * this.mainShake, rand(-1, 1) * 4 * this.mainShake);
    ctx.fillStyle = '#e4f0fb';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = 'rgba(110, 160, 215, 0.35)';
    ctx.lineWidth = 1;
    for (let x = r.x; x < r.x + r.w; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, r.y);
      ctx.lineTo(x, r.y + r.h);
      ctx.stroke();
    }
    for (let y = r.y; y < r.y + r.h; y += 22) {
      ctx.beginPath();
      ctx.moveTo(r.x, y);
      ctx.lineTo(r.x + r.w, y);
      ctx.stroke();
    }
    // bóng súng mờ trên bản vẽ
    const gh = GUN_W * (128 / 192);
    ctx.globalAlpha = inkE * 0.55;
    ctx.drawImage(this.ghostGun, GUN_C.x - GUN_W / 2, GUN_C.y - gh / 2, GUN_W, gh);
    ctx.globalAlpha = inkE;
    if (bp) {
      if (PART_ORDER.includes(bp.step)) {
        // ô đang cần lắp: viền nét đứt cam nhấp nháy
        const sl = SLOTS[bp.step];
        const pul = 0.5 + 0.5 * Math.sin(this.time * 6);
        ctx.strokeStyle = `rgba(255, 140, 60, ${0.6 + 0.4 * pul})`;
        ctx.lineWidth = 4;
        ctx.setLineDash([9, 7]);
        ctx.lineDashOffset = -this.time * 30;
        ctx.beginPath();
        ctx.ellipse(sl.x, sl.y, Math.max(34, sl.size * 0.42) + pul * 4, Math.max(28, sl.size * 0.3) + pul * 3, 0, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      const recoil = -bp.recoil * 18;
      if (bp.gunPop > 0) {
        const e = easeOutBack(clamp(bp.gunPop, 0, 1));
        const glow = ctx.createRadialGradient(GUN_C.x, GUN_C.y, 20, GUN_C.x, GUN_C.y, 220);
        glow.addColorStop(0, 'rgba(255, 241, 168, 0.85)');
        glow.addColorStop(1, 'rgba(255, 241, 168, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(r.x, r.y, r.w, r.h);
        this._drawImg(ctx, 'gun_full', GUN_C.x + recoil, GUN_C.y + Math.sin(this.time * 3) * 3, GUN_W * (0.9 + 0.1 * e));
      } else {
        if (bp.placed.gun_barrel) {
          const pop = 1 + bp.seatPop * 0.08;
          this._drawImg(ctx, 'gun_barrel', SLOTS.gun_barrel.x + bp.barrelOff, SLOTS.gun_barrel.y, SLOTS.gun_barrel.size * pop);
        }
        if (bp.placed.gun_body) this._drawImg(ctx, 'gun_body', SLOTS.gun_body.x, SLOTS.gun_body.y, SLOTS.gun_body.size);
        if (bp.placed.gun_core) {
          const k = bp.charge;
          if (k > 0) {
            const cg = ctx.createRadialGradient(SLOTS.gun_core.x, SLOTS.gun_core.y, 4, SLOTS.gun_core.x, SLOTS.gun_core.y, 40 + 60 * k);
            cg.addColorStop(0, `rgba(255, 107, 157, ${0.5 + 0.4 * k})`);
            cg.addColorStop(1, 'rgba(255, 107, 157, 0)');
            ctx.fillStyle = cg;
            ctx.fillRect(SLOTS.gun_core.x - 120, SLOTS.gun_core.y - 120, 240, 240);
          }
          const jit = bp.hold ? Math.sin(this.time * 30) * 0.05 : 0;
          this._drawImg(ctx, 'gun_core', SLOTS.gun_core.x, SLOTS.gun_core.y, SLOTS.gun_core.size * (1.15 + k * 0.25 + jit));
        }
        if (bp.placed.gun_body) this._renderScrew(ctx);
        if (bp.step === 'ram') this._renderRamArrow(ctx);
        if (bp.step === 'charge') this._renderChargeBar(ctx);
      }
      if (bp.beam) {
        const e = clamp(bp.beam.t / 0.22, 0, 1);
        const mx = GUN_C.x + GUN_W / 2 - 8 + recoil;
        const my = GUN_C.y - 18;
        const ex = lerp(mx, r.x + r.w + 10, e);
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(255, 107, 157, 0.9)';
        ctx.lineWidth = 26;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(ex, my);
        ctx.stroke();
        ctx.strokeStyle = '#fff3f8';
        ctx.lineWidth = 9;
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
    this._panelFrame(ctx, r, inkE);
  }

  _renderScrew(ctx) {
    const bp = this.bp;
    const out = 1 - bp.screw;
    const rot = bp.screw * TAU * CFG.screwTurns;
    ctx.save();
    ctx.translate(SCREW.x, SCREW.y - out * 10);
    ctx.rotate(rot);
    ctx.fillStyle = '#d9dde3';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 13 + out * 4, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.lineTo(8, 0);
    ctx.moveTo(0, -8);
    ctx.lineTo(0, 8);
    ctx.stroke();
    ctx.restore();
    if (bp.step === 'screw') {
      ctx.save();
      ctx.strokeStyle = 'rgba(61, 35, 38, 0.3)';
      ctx.setLineDash([5, 7]);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(SCREW.x, SCREW.y, 56, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(255, 140, 60, 0.95)';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(SCREW.x, SCREW.y, 56, -Math.PI / 2, -Math.PI / 2 + TAU * bp.screw);
      ctx.stroke();
      ctx.restore();
    }
  }

  _renderRamArrow(ctx) {
    const bp = this.bp;
    const ax = SLOTS.gun_barrel.x + bp.barrelOff + 70;
    const ay = SLOTS.gun_barrel.y - 58;
    const nudge = Math.sin(this.time * 8) * 6;
    ctx.save();
    ctx.translate(ax + nudge, ay);
    ctx.strokeStyle = INK;
    ctx.fillStyle = '#ffd166';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(-50, -10);
    ctx.lineTo(-50, -22);
    ctx.lineTo(-78, 0);
    ctx.lineTo(-50, 22);
    ctx.lineTo(-50, 10);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _renderChargeBar(ctx) {
    const bp = this.bp;
    const x = GUN_C.x - 110;
    const y = GUN_C.y + 118;
    const w = 220;
    ctx.save();
    ctx.fillStyle = '#fffaf3';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    roundRectPath(ctx, x, y, w, 24, 12);
    ctx.fill();
    ctx.stroke();
    if (bp.charge > 0) {
      const g = ctx.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, '#ff8fb8');
      g.addColorStop(1, '#ff0844');
      ctx.fillStyle = g;
      roundRectPath(ctx, x + 4, y + 4, (w - 8) * bp.charge, 16, 8);
      ctx.fill();
    }
    ctx.restore();
  }

  _renderBpDrag(ctx) {
    const bp = this.bp;
    if (!bp || !this._isBpPage()) return;
    for (const b of bp.back) {
      const e = easeInOut(clamp(b.t, 0, 1));
      this._drawImg(ctx, b.key, lerp(b.x, b.x1, e), lerp(b.y, b.y1, e) - Math.sin(Math.PI * e) * 50, 80, { rot: e * TAU });
    }
    if (bp.drag) {
      const sl = SLOTS[bp.drag.key];
      const near = Math.hypot(bp.drag.x - sl.x, bp.drag.y - sl.y) < 90;
      const size = near ? (bp.drag.key === 'gun_core' ? sl.size * 1.15 : sl.size) : 100;
      this._drawImg(ctx, bp.drag.key, bp.drag.x, bp.drag.y - 20, size, { alpha: 0.95 });
    }
  }

  _renderRip(ctx) {
    const rp = this.rip;
    if (!rp) return;
    const e = easeOutBack(clamp(rp.t / 0.5, 0, 1));
    const pts = rp.pts;
    const right = MAIN.x + MAIN.w + 8;
    // khoảng tối sau trang giấy bị xé
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(right, pts[0].y);
    pts.forEach((p) => ctx.lineTo(lerp(right, p.x, e), p.y));
    ctx.lineTo(right, pts[pts.length - 1].y);
    ctx.closePath();
    ctx.fillStyle = '#1a1025';
    ctx.fill();
    ctx.clip();
    const cx = lerp(right, 330, e);
    const cy = MAIN.y + MAIN.h * 0.48;
    const gl = ctx.createRadialGradient(cx, cy, 10, cx, cy, 200);
    gl.addColorStop(0, 'rgba(255, 8, 68, 0.7)');
    gl.addColorStop(1, 'rgba(155, 93, 229, 0)');
    ctx.fillStyle = gl;
    ctx.fillRect(cx - 220, cy - 220, 440, 440);
    const he = easeOutBack(clamp((rp.t - 0.4) / 0.6, 0, 1));
    const beat = 1 + Math.max(0, Math.sin(this.time * 7)) * 0.08;
    this._drawImg(ctx, 'v2_heart_dark', cx, cy, 120 * he * beat);
    ctx.restore();
    // mép giấy rách
    ctx.save();
    ctx.strokeStyle = '#fffaf3';
    ctx.lineWidth = 7;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(lerp(right, p.x, e), p.y) : ctx.moveTo(lerp(right, p.x, e), p.y)));
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    // mảnh giấy rách rơi xuống
    const ft = rp.t;
    if (ft < 1.6) {
      ctx.save();
      ctx.translate(320 + ft * 60, MAIN.y + 200 + ft * ft * 500);
      ctx.rotate(ft * 2.2);
      ctx.fillStyle = '#e4f0fb';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-40, -60);
      ctx.lineTo(30, -70);
      ctx.lineTo(44, 50);
      ctx.lineTo(-30, 64);
      ctx.lineTo(-20, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    // cả trang tối dần
    const d = clamp((rp.t - 1.0) / 1.4, 0, 1);
    if (d > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(26, 16, 37, ${0.55 * d})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  _renderDirt(ctx) {
    if (this.dirt <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, this.dirt) * 0.85;
    for (const b of this.dirtBlobs) {
      ctx.fillStyle = '#8a5a3b';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, TAU);
      ctx.arc(b.x + b.r * 0.6, b.y + b.r * 0.4, b.r * 0.5, 0, TAU);
      ctx.arc(b.x - b.r * 0.5, b.y + b.r * 0.6, b.r * 0.35, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  // món bay ra khỏi khung, đập thẳng vào "ống kính"
  _renderSplat(ctx) {
    const s = this.splat;
    if (!s) return;
    const e = clamp(s.t / 0.12, 0, 1);
    const fade = clamp((s.dur - s.t) / 0.4, 0, 1);
    ctx.save();
    ctx.globalAlpha = fade;
    this._drawImg(ctx, s.key, W / 2, H * 0.55 + s.t * 60, lerp(120, 300, e), { rot: s.rot });
    ctx.restore();
  }

  _renderStamps(ctx) {
    for (const s of this.stamps) {
      const inT = Math.min(1, s.age / 0.2);
      const scale = s.age < 0.2 ? lerp(2.4, 1, easeOutBack(inT)) : 1;
      const alpha = Math.min(1, (s.life - s.age) / 0.3);
      const x = clamp(s.x, s.half, W - s.half);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(x, s.y - s.age * 14);
      ctx.rotate(s.rot);
      ctx.scale(scale, scale);
      ctx.font = `${s.size}px Coiny, sans-serif`;
      if (s.burst) {
        const tw = ctx.measureText(s.text).width;
        this._burst(ctx, 0, 0, tw * 0.62 + 18, s.size * 0.95, '#fffaf3', s.seed);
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

  _renderBubble(ctx) {
    const b = this.bubble;
    if (!b) return;
    const a = Math.min(1, b.t / 0.3, (b.life - b.t) / 0.2);
    let tx;
    let ty;
    if (b.who === 'thief') {
      tx = THIEF_PANEL.x + THIEF_PANEL.w / 2;
      ty = THIEF_PANEL.y + THIEF_PANEL.h;
    } else if (b.who === 'gut') {
      // thoại lúc rặn nằm ở khung khay bên dưới (không che đường ruột), đuôi chỉ lên khung cận bụng
      tx = W / 2 + 60;
      ty = GUT.y + GUT.h - 6;
    } else {
      const hc = this._goatPt('head');
      tx = hc.x;
      ty = hc.y - 50;
    }
    ctx.save();
    ctx.globalAlpha = clamp(a, 0, 1);
    ctx.font = '700 16px Mali, sans-serif';
    const maxW = 200;
    const words = b.text.split(' ');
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
    const below = b.who === 'thief' || b.who === 'gut';
    const bx = clamp(tx - bw * 0.5, 16, W - bw - 16);
    let by = below ? clamp(ty + 16, 110, H - 200) : clamp(ty - bh - 30, 110, H - 200);
    if (b.who === 'gut') by = TRAY.y + 24;
    ctx.fillStyle = '#fffaf3';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    const ax = clamp(tx, bx + 20, bx + bw - 20);
    const ay = below ? by : by + bh;
    ctx.beginPath();
    ctx.moveTo(ax - 10, ay);
    ctx.lineTo(tx, ty);
    ctx.lineTo(ax + 10, ay);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, bx, by, bw, bh, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((l, i) => ctx.fillText(l, bx + bw / 2, by + 9 + lh / 2 + i * lh));
    ctx.restore();
  }

  // Ô tiêu đề kiểu truyện tranh: Cua · 3 linh kiện (+ chấm đếm món của trang) · súng
  _renderHud(ctx) {
    const { x, y, w, h } = HUD;
    const cy = y + h / 2;
    const done = this.phase === 'rip' || this.phase === 'done' || !!(this.bp && this.bp.gunPop > 0);
    ctx.save();
    ctx.fillStyle = 'rgba(30, 18, 48, 0.25)';
    ctx.fillRect(x + 5, y + 6, w, h);
    ctx.fillStyle = '#fff1b8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    this._panelPath(ctx, { x, y, w, h });
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(61, 35, 38, 0.25)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(120, cy);
    ctx.lineTo(270, cy);
    ctx.stroke();
    const feeds = CFG.feeds;
    for (let i = 0; i < 3; i++) {
      const sx = [120, 195, 270][i];
      const pop = 1 + this.cellPop[i] * 0.35;
      const filled = this.parts[i];
      const current = !filled && i === this.page && this.phase !== 'intro';
      ctx.save();
      ctx.translate(sx, cy);
      ctx.scale(pop, pop);
      ctx.fillStyle = filled ? '#ffd166' : current ? '#fffaf3' : '#f3e6dc';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      if (!filled) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      if (filled) this._drawImg(ctx, PAGES[i].part, sx, cy, 40 * pop);
      else this._drawImg(ctx, PAGES[i].icon, sx, cy, 30, { alpha: current ? 0.95 : 0.35 });
      if (current) {
        for (let k = 0; k < feeds[i]; k++) {
          const px = sx - ((feeds[i] - 1) * 12) / 2 + k * 12;
          const pr = k === this.fed - 1 ? 4 + this.pipPop * 3 : 4;
          ctx.fillStyle = k < this.fed ? '#7ed957' : '#e8d2c4';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(px, y + h - 3, pr, 0, TAU);
          ctx.fill();
          ctx.stroke();
        }
      }
    }
    ctx.fillStyle = '#ffd6d6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + 30, cy, 30, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.drawImage(this._img('crab_idle'), x + 30 - 25, cy - 25, 50, 50);
    const ix = x + w - 32;
    const gp = done ? 1 + Math.sin(this.time * 8) * 0.08 : 1;
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath();
    ctx.arc(ix, cy, 26 * gp, 0, TAU);
    ctx.fill();
    ctx.stroke();
    if (done) {
      this._drawImg(ctx, 'gun_full', ix, cy, 46);
    } else {
      ctx.font = '30px Coiny, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 6;
      ctx.strokeText('?', ix, cy + 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('?', ix, cy + 2);
    }
    ctx.restore();
  }

  // Góc trang cong lên khi chờ lật trang
  _renderTurnCorner(ctx) {
    if (this.phase !== 'turnWait') return;
    const pul = this.turnArmed ? 0.5 + 0.5 * Math.sin(this.time * 5) : 0;
    const s = 70 + pul * 16;
    ctx.save();
    ctx.fillStyle = 'rgba(30, 18, 48, 0.25)';
    ctx.beginPath();
    ctx.moveTo(W, H - s - 8);
    ctx.lineTo(W - s - 8, H);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#efe0c4';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W, H - s);
    ctx.lineTo(W - s, H);
    ctx.lineTo(W - s * 0.7, H - s * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Trang cũ gập về phía gáy sách (bên trái), trang mới hiện bên dưới
  _renderTurnAnim(ctx) {
    const ta = this.turnAnim;
    if (!ta || !ta.snap) return;
    const e = easeInOut(clamp(ta.t / ta.dur, 0, 1));
    const wNow = W * (1 - e);
    ctx.save();
    ctx.drawImage(ta.snap, 0, 0, ta.snap.width, ta.snap.height, 0, 0, wNow, H);
    ctx.fillStyle = `rgba(61, 35, 38, ${0.35 * e})`;
    ctx.fillRect(0, 0, wNow, H);
    const sh = ctx.createLinearGradient(wNow, 0, wNow + 40, 0);
    sh.addColorStop(0, 'rgba(30, 18, 48, 0.35)');
    sh.addColorStop(1, 'rgba(30, 18, 48, 0)');
    ctx.fillStyle = sh;
    ctx.fillRect(wNow, 0, 40, H);
    ctx.restore();
  }

  _drawHand(ctx, x, y, { alpha = 1, scale = 1.4, press = 0 } = {}) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x - 15 * scale, y - 4 * scale);
    ctx.scale(scale * (1 - press * 0.08), scale * (1 - press * 0.08));
    ctx.fillStyle = '#fffafb';
    ctx.strokeStyle = '#3d1e36';
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.fill(HAND);
    ctx.stroke(HAND);
    ctx.restore();
  }

  // Gợi ý bằng hình: tay mờ diễn mẫu cho từng động tác (lần đầu / đứng yên / trượt nhiều)
  _renderHints(ctx) {
    const cyc = (p) => (this.time % p) / p;
    if (this.phase === 'aim') {
      const lv = this._hintLevel();
      if (lv >= 1 && this.br.running && !this.smoke) {
        const M = this._goatPt('mouth');
        const ph = this.br.phase;
        const col = ph === 'in' || ph === 'hold' ? '126, 217, 87' : ph === 'out' ? '255, 77, 77' : '154, 143, 153';
        ctx.save();
        ctx.strokeStyle = `rgba(${col}, 0.9)`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(M.x, M.y, CFG.mouthR + 6 + Math.sin(this.time * 10) * 2, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
      // chưa có món trong ná → tay chạm món đúng giấc mơ trên khay
      if (!this.food && this._canPick() && (!this.taught.pick || this.idle > 4)) {
        const items = this._trayItems();
        const it = items.find((t) => this.dream && t.key === this.dream.key) || items[0];
        const u = cyc(1.2);
        this._drawHand(ctx, it.x + 10, it.y + 10 - Math.sin(Math.PI * u) * 12, { alpha: 0.85, press: u > 0.5 ? 1 : 0 });
      }
      const demo = (!this.taught.pull || this.idle > 7 || lv >= 3) && this._canAim() && !this.aim;
      if (demo) {
        const ideal = this._idealPull();
        const u = cyc(2.0);
        const e = easeInOut(clamp(u / 0.5, 0, 1));
        ctx.save();
        ctx.setLineDash([6, 8]);
        ctx.strokeStyle = 'rgba(61, 35, 38, 0.6)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(A.x, A.y);
        ctx.lineTo(A.x + ideal.x, A.y + ideal.y);
        ctx.stroke();
        ctx.restore();
        if (u < 0.85) this._drawHand(ctx, A.x + ideal.x * e, A.y + ideal.y * e, { alpha: 0.8, press: u < 0.7 ? 1 : 0 });
        if (lv >= 3 && ['in', 'hold'].includes(this._phaseAt(ideal.T))) {
          ctx.save();
          ctx.strokeStyle = 'rgba(126, 217, 87, 0.95)';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(A.x + ideal.x, A.y + ideal.y, 26 + Math.sin(this.time * 14) * 4, 0, TAU);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
    if (this.phase === 'gut' && this.gut) {
      const g = this.gut;
      if ((!g.touched || g.idle > 3) && !g.grab && g.lock <= 0) {
        const u = cyc(1.8);
        const p = pathAt(g.path, g.s + u * 140);
        this._drawHand(ctx, p.x + 6, p.y + 10, { alpha: 0.8, press: 1 });
      }
    }
    if (this.phase === 'turnWait' && this.turnArmed) {
      const u = cyc(1.4);
      this._drawHand(ctx, W - 50 - u * 120, H - 60 - Math.sin(Math.PI * u) * 20, { alpha: 0.85, press: 1 });
    }
    if (this.phase === 'bp' && this.bp) {
      const bp = this.bp;
      if (bp.drag || bp.screwGrab || bp.ram || bp.hold) return;
      if (PART_ORDER.includes(bp.step)) {
        const it = this._trayItems().find((t) => t.key === bp.step);
        const sl = SLOTS[bp.step];
        const u = cyc(1.8);
        const e = easeInOut(clamp((u - 0.15) / 0.6, 0, 1));
        if (u < 0.9) this._drawHand(ctx, lerp(it.x, sl.x, e) + 8, lerp(it.y, sl.y, e) + 10, { alpha: 0.85, press: u > 0.1 ? 1 : 0 });
      } else if (bp.step === 'screw') {
        const a = this.time * TAU * 1.1;
        this._drawHand(ctx, SCREW.x + Math.cos(a) * 56, SCREW.y + Math.sin(a) * 56, { alpha: 0.85, press: 1 });
      } else if (bp.step === 'ram') {
        const u = cyc(1.3);
        const e = clamp((u - 0.4) / 0.12, 0, 1); // vuốt NHANH
        const bx = SLOTS.gun_barrel.x + BARREL_OUT + 40;
        if (u < 0.75) this._drawHand(ctx, bx - e * 130, SLOTS.gun_barrel.y + 14, { alpha: 0.85, press: u > 0.2 ? 1 : 0 });
      } else if (bp.step === 'charge') {
        const u = cyc(1.6);
        this._drawHand(ctx, SLOTS.gun_core.x + 6, SLOTS.gun_core.y + 12, { alpha: 0.85, press: u > 0.15 ? 1 : 0 });
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 107, 157, 0.9)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(SLOTS.gun_core.x, SLOTS.gun_core.y, 38, -Math.PI / 2, -Math.PI / 2 + TAU * clamp((u - 0.15) / 0.8, 0, 1));
        ctx.stroke();
        ctx.restore();
      } else if (bp.step === 'fire') {
        const u = cyc(0.9);
        this._drawHand(ctx, GUN_C.x - 20, GUN_C.y + 40, { alpha: 0.85, press: u > 0.5 ? 1 : 0 });
      }
    }
  }

  exit() {
    this.app.ui?.coach?.hideGesture?.();
    this.app.ui?.chapterCard?.hide?.();
    for (const unsub of this.unsubs) unsub?.();
    this.unsubs = [];
    this.tasks = [];
    this.aim = null;
    this.gut = null;
    this.bp = null;
    this.turnAnim = null;
    this.app.ui?.dialog?.hide?.();
    this.app.ui?.memePopup?.hide?.();
    if (this.app.uiLayer) this.app.uiLayer.innerHTML = '';
  }
}
