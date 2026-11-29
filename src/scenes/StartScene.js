import { GAME_WIDTH as W, GAME_HEIGHT as H, SCENE_KEYS, BALANCE } from '../config/gameConfig.js';

/**
 * MỞ ĐẦU v2 — "Bụng Dê réo" (hướng A) + "Đánh thức Dê" (nét của hướng C).
 * Kể bằng hình vì sao Cua đi kiếm rau cho Dê; không câu thoại, chỉ động từ + tượng thanh.
 *
 *   title  : logo sticker, Dê ngủ ườn trên ổ rơm, Cua nhún.          → CHẠM!
 *   bubble : bong bóng mũi phình → BỤP! → Dê trở mình (mông quay về phía Cua), KHÒ...
 *   rub    : CÙ! (vuốt qua lại trên người Dê; chạm cũng được tính)
 *   fart   : HÍ HÍ! → BỦM! khói hất Cua văng, choáng                  → CHẠM!
 *   growl  : Cua lay Dê → bụng réo ỌT ỌT! → Dê mơ: xà lách, cà rốt, bông cải vàng (+ Oreo, sữa chua)
 *   dream  : chạm → giấc mơ bay lên VƯỜN MÂY trên trời (nơi rau mọc), Dê ngủ tiếp, giỏ rơi BỘP! trúng đầu Cua
 *   go     : ĐI! → Cua chạy theo lối mòn ra mép phải → chặng 1 (thẻ chặng + bản đồ hành trình).
 *
 * Mọi nhịp đều chờ người chơi chạm (tapLockSeconds chống chạm lố). Lịch diễn chạy theo thời gian của
 * scene (không setTimeout) để bot `engine.update(1/60)` kiểm được.
 */
const CFG = BALANCE.startIntro;
const INK = '#3d2326';
const GOAT = { x: 262, y: 664, size: 164 };
const CRAB_HOME = { x: 100, y: 714 };
const CRAB_SIZE = 124;
const GARDEN = { x: 196, y: 270 };
const DREAM = { x: 206, y: 446, w: 236, h: 150 };
const PATH_END = { x: 470, y: 772 };
// Logo dùng Baloo 2: Coiny vẽ chữ V giống hệt chữ U ("VƯỜN" đọc thành "UƯỜN").
const LOGO_FONT = 'Baloo 2';

// Điểm trên con Dê theo tỉ lệ kích thước sprite, khi Dê quay mặt sang TRÁI (sprite gốc).
const GOAT_PTS = {
  nose: [-0.19, 0.1],
  head: [-0.2, -0.22],
  rear: [0.4, 0.18],
  belly: [0.1, 0.3]
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutBack = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
};
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export class StartScene {
  constructor(app) {
    this.app = app;
  }

  enter() {
    this.content = this.app.content.startScreen;
    this.time = 0;
    this.beat = 'title';
    this.queue = [];
    this.wait = null;
    this.hintShown = false;
    this.unsubs = [];
    this.musicOn = false;
    this.app.audio?.playBgm?.('bgm_00_intro');
    this.leaving = false;

    this.stamps = [];
    this.zs = [];
    this.zTimer = 0.4;
    this.puffs = [];
    this.label = null;

    this.logo = { y: 150, vy: 0, alpha: 1, out: false, pop: 0 };
    this.goat = {
      dir: 1, // 1 = mặt sang trái (sprite gốc), -1 = trở mình, mặt sang phải
      flipFrom: 1,
      flipT: -1,
      face: 'sleep',
      squash: 0,
      wiggle: 0,
      growl: 0,
      bubble: 0, // bán kính bong bóng mũi
      bubbleGrow: false
    };
    this.crab = {
      x: CRAB_HOME.x, y: CRAB_HOME.y, vx: 0, tx: null,
      hurt: 0, happy: 0, squash: 0, hopT: -1, spin: 0,
      basket: false, basketY: -120, basketVy: 0, basketDrop: false,
      run: false
    };
    this.dream = null;
    this.gardenGlow = 0;
    this.rub = { dist: 0, dragging: false, last: null, giggleT: 0 };

    this.backdrop = this._buildBackdrop();
    // canvas chỉ vẽ được font đã tải: gọi tải trước (thiếu mạng → lùi về Coiny, ghi log)
    document.fonts?.load?.(`800 62px "${LOGO_FONT}"`).catch((err) => console.warn('[Start] không tải được font logo:', err));
    this._bindInput();
    this._waitFor('tap', { hint: { mode: 'tap', x: GOAT.x - 10, y: GOAT.y - 10 }, label: this.content.stamps.tap, lock: 0.5 });
  }

  // ───────────────────────── nền ─────────────────────────

  _buildBackdrop() {
    const assets = this.app.assets;
    if (assets.missingSprites?.includes('v2_bg_start')) {
      console.warn('[Start] thiếu v2_bg_start.svg, dùng nền gradient dự phòng');
      return null;
    }
    const dpr = this.app.engine?.dpr || 1;
    const cv = document.createElement('canvas');
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    const c = cv.getContext('2d');
    c.scale(dpr, dpr);
    c.imageSmoothingQuality = 'high';
    c.drawImage(assets.getImage('v2_bg_start'), 0, 0, W, H);
    // tối nhẹ ở viền để nhân vật nổi lên
    const v = c.createRadialGradient(W / 2, H * 0.55, H * 0.3, W / 2, H * 0.55, H * 0.75);
    v.addColorStop(0, 'rgba(61, 35, 38, 0)');
    v.addColorStop(1, 'rgba(61, 35, 38, 0.2)');
    c.fillStyle = v;
    c.fillRect(0, 0, W, H);
    return cv;
  }

  // ───────────────────────── nhập liệu ─────────────────────────

  _bindInput() {
    const input = this.app.input;
    this.unsubs.push(
      input.onPointerDown((pos) => this._onDown(pos)),
      input.onPointerMove((pos) => this._onMove(pos)),
      input.onPointerUp(() => { this.rub.dragging = false; })
    );
  }

  _ready() {
    return this.wait && this.time - this.wait.since >= this.wait.lock;
  }

  _onDown(pos) {
    if (!this.musicOn) {
      this.musicOn = true;
      this.app.audio?.unlock?.();
      this.app.audio?.playBgm?.('bgm_00_intro');
    }
    if (!this._ready()) return;
    const kind = this.wait.kind;
    if (kind === 'rub') {
      this.rub.dragging = true;
      this.rub.last = { x: pos.x, y: pos.y };
      this._addRub(CFG.rubTapCredit, pos);
      return;
    }
    this._clearWait();
    if (this.beat === 'title') this._beatBubble();
    else if (this.beat === 'fart') this._beatGrowl();
    else if (this.beat === 'dream') this._beatGarden();
    else if (this.beat === 'go') this._beatRun();
  }

  _onMove(pos) {
    if (!this._ready() || this.wait.kind !== 'rub' || !this.rub.dragging || !this.rub.last) return;
    const d = Math.hypot(pos.x - this.rub.last.x, pos.y - this.rub.last.y);
    this.rub.last = { x: pos.x, y: pos.y };
    if (d > 0.5) this._addRub(Math.min(d, 80), pos);
  }

  _addRub(amount, pos) {
    const before = this.rub.dist;
    this.rub.dist += amount;
    this.goat.wiggle = 1;
    this.goat.face = 'giggle';
    this.rub.giggleT = 0.35;
    if (Math.floor(before / 220) !== Math.floor(this.rub.dist / 220)) {
      this.app.particles?.emitSparkles?.(pos.x, pos.y, 5, '#ff8fab');
      this.app.audio?.playSlot?.('intro_giggle', { volume: 0.5 });
    }
    if (this.rub.dist >= CFG.rubDistance) {
      this.rub.dragging = false;
      this._clearWait();
      this._beatFart();
    }
  }

  _waitFor(kind, { hint = null, label = '', labelAt = null, lock = CFG.tapLockSeconds } = {}) {
    this.wait = { kind, since: this.time, lock, hint };
    this.hintShown = false;
    this.label = label
      ? { text: label, x: labelAt?.x ?? hint?.x ?? W / 2, y: labelAt?.y ?? (hint ? hint.y - 120 : H / 2), t0: this.time }
      : null;
  }

  _clearWait() {
    this.wait = null;
    this.label = null;
    this.hintShown = false;
    this.app.ui?.coach?.hideGesture?.();
  }

  _at(delay, fn) {
    this.queue.push({ t: this.time + delay, fn });
  }

  // ───────────────────────── các nhịp ─────────────────────────

  // Chạm 1: bong bóng mũi phình → BỤP! → Dê trở mình (mông quay về phía Cua) → KHÒ...
  _beatBubble() {
    this.beat = 'bubble';
    this.logo.out = true;
    this.logo.vy = -60;
    this.goat.bubble = 4;
    this.goat.bubbleGrow = true;
    this.app.audio?.playSlot?.('intro_snore');
    this._at(1.15, () => {
      const p = this._goatPt('nose');
      this.goat.bubbleGrow = false;
      this.goat.bubble = 0;
      this._stamp(this.content.stamps.pop, p.x - 30, p.y - 40, { size: 40, color: '#bfe6ff' });
      this.app.particles?.emitBurst?.(p.x, p.y, { count: 12, colors: ['#bfe6ff', '#ffffff'], gravity: 300 });
      this.app.audio?.playSlot?.('intro_pop');
      this.goat.squash = 1;
    });
    this._at(1.55, () => {
      this.goat.flipFrom = this.goat.dir;
      this.goat.flipT = 0;
      this.app.audio?.playSlot?.('intro_flip');
    });
    this._at(2.1, () => {
      this.goat.dir = -this.goat.flipFrom;
      const h = this._goatPt('head');
      this._stamp(this.content.stamps.snore, h.x + 30, h.y - 30, { size: 34, color: '#ffffff', life: 1.4 });
    });
    this._at(2.9, () => {
      this.beat = 'rub';
      const b = this._goatPt('belly');
      this._waitFor('rub', { hint: { mode: 'drag-x', x: b.x, y: b.y }, label: this.content.stamps.rub, labelAt: { x: GOAT.x, y: GOAT.y - 128 }, lock: 0.3 });
    });
  }

  // Cù xong: HÍ HÍ! → BỦM! khói hất Cua văng
  _beatFart() {
    this.beat = 'fartIn';
    this.goat.face = 'giggle';
    this.goat.squash = 1;
    const h = this._goatPt('head');
    this._stamp(this.content.stamps.giggle, h.x + 20, h.y - 40, { size: 40, color: '#ff8fab', life: 1.1 });
    this.app.audio?.playSlot?.('intro_giggle');
    this._at(1.0, () => {
      const r = this._goatPt('rear');
      this.goat.face = 'sleep';
      this.goat.squash = -1;
      for (let i = 0; i < 14; i++) {
        this.puffs.push({
          x: r.x + Math.random() * 14, y: r.y - 16 + Math.random() * 36,
          vx: -(170 + Math.random() * 230), vy: -14 - Math.random() * 36,
          r: 18 + Math.random() * 14, grow: 26 + Math.random() * 20, age: 0, life: 1.8 + Math.random() * 0.7,
          tint: i % 3
        });
      }
      this._stamp(this.content.stamps.fart, r.x - 20, r.y - 120, { size: 58, color: '#a6e05c', life: 1.3 });
      this.app.shake?.(9, 0.35);
      this.app.audio?.playSlot?.('intro_fart');
    });
    this._at(1.25, () => {
      const c = this.crab;
      c.hurt = 2.2;
      c.vx = -260;
      c.spin = 1;
      c.squash = 1;
      this._stamp(this.content.stamps.ouch, c.x - 10, c.y - 40, { size: 40, color: '#ff4d4d', life: 1 });
      this.app.audio?.playSlot?.('intro_ouch');
      this.app.flash?.('#c8ff9a', 0.12);
    });
    this._at(3.1, () => {
      this.beat = 'fart';
      this._waitFor('tap', { hint: { mode: 'tap', x: GOAT.x, y: GOAT.y - 4 }, label: this.content.stamps.tap, labelAt: { x: GOAT.x, y: GOAT.y - 128 } });
    });
  }

  // Chạm: Cua lao tới lay Dê → bụng réo ỌT ỌT! → Dê hé mắt → mơ thấy rau
  _beatGrowl() {
    this.beat = 'growl';
    this.crab.tx = GOAT.x - 118;
    this._at(0.45, () => {
      this.crab.tx = null;
      this.crab.squash = 1;
      this.goat.squash = 1;
      this.app.particles?.emitSparkles?.(GOAT.x - 70, GOAT.y + 10, 6, '#ffffff');
    });
    this._at(0.75, () => {
      const b = this._goatPt('belly');
      this.goat.growl = 1.3;
      this.goat.face = 'lazy';
      this._stamp(this.content.stamps.growl, GOAT.x - 30, GOAT.y - 150, { size: 54, color: '#ffd166', life: 1.6 });
      this.app.shake?.(6, 0.5);
      this.app.audio?.playSlot?.('intro_growl');
      this.crab.tx = CRAB_HOME.x + 20;
    });
    this._at(2.2, () => {
      this.goat.face = 'dream';
      this.dream = { born: this.time, items: [], fly: -1 };
      this.app.audio?.playSlot?.('intro_dream');
    });
    const keys = ['v2_lettuce', 'v2_carrot', 'v2_broccoli_gold'];
    keys.forEach((key, i) => {
      this._at(2.2 + 0.55 + i * CFG.dreamItemEvery, () => {
        this.dream.items.push({ key, t0: this.time, slot: i });
        const p = this._dreamSlot(i);
        this.app.particles?.emitSparkles?.(p.x, p.y, 8, '#ffd166');
        this.app.audio?.playSlot?.('intro_ting');
      });
    });
    const snackAt = 2.2 + 0.55 + keys.length * CFG.dreamItemEvery;
    this._at(snackAt, () => {
      this.dream.items.push({ key: 'v2_oreo', t0: this.time, slot: 3 });
      this.dream.items.push({ key: 'v2_yogurt', t0: this.time + 0.15, slot: 4 });
    });
    this._at(snackAt + 0.9, () => {
      this.beat = 'dream';
      this._waitFor('tap', { hint: { mode: 'tap', x: DREAM.x, y: DREAM.y + 20 }, label: '', lock: 0.6 });
    });
  }

  // Chạm: giấc mơ bay lên vườn mây (nơi rau mọc), Dê ngủ tiếp, giỏ rơi BỘP! trúng đầu Cua
  _beatGarden() {
    this.beat = 'garden';
    this.dream.fly = 0;
    this.app.audio?.playSlot?.('intro_garden');
    this._at(1.1, () => {
      this.dream = null;
      this.gardenGlow = 1;
      this.app.particles?.emitSparkles?.(GARDEN.x, GARDEN.y, 22, '#ffd166');
      this.app.particles?.emitSparkles?.(GARDEN.x - 80, GARDEN.y + 10, 8, '#ffffff');
      this.app.particles?.emitSparkles?.(GARDEN.x + 80, GARDEN.y + 10, 8, '#ffffff');
      this.goat.face = 'sleep';
      this.goat.squash = -1;
    });
    this._at(2.0, () => {
      this.crab.basketDrop = true;
      this.crab.basketY = -90;
      this.crab.basketVy = 0;
    });
  }

  _onBasketLanded() {
    const c = this.crab;
    c.basket = true;
    c.basketDrop = false;
    c.squash = 1;
    c.happy = 99;
    this._stamp(this.content.stamps.thud, c.x + 50, c.y - 120, { size: 40, color: '#ffd166' });
    this.app.particles?.emitBurst?.(c.x, c.y - 70, { count: 10, colors: ['#e6c08a', '#ffffff'], gravity: 400 });
    this.app.audio?.playSlot?.('intro_basket');
    this._at(0.9, () => {
      this.beat = 'go';
      this._waitFor('tap', { hint: { mode: 'tap', x: c.x + 4, y: c.y - 20 }, label: this.content.stamps.go, labelAt: { x: c.x + 40, y: c.y - 190 } });
    });
  }

  // ĐI! → Cua chạy theo lối mòn ra mép phải → chặng 1
  _beatRun() {
    this.beat = 'run';
    this.crab.run = true;
    this.crab.hopT = 0;
    this.crab.runFrom = { x: this.crab.x, y: this.crab.y };
    this.app.audio?.playSlot?.('intro_go');
    this.app.particles?.emitSparkles?.(this.crab.x, this.crab.y - 40, 12, '#ffd166');
  }

  // ───────────────────────── cập nhật ─────────────────────────

  update(dt) {
    this.time += dt;

    // lịch diễn
    if (this.queue.length) {
      const due = this.queue.filter((e) => e.t <= this.time);
      this.queue = this.queue.filter((e) => e.t > this.time);
      for (const e of due) e.fn();
    }

    // tay mờ hiện khi người chơi đứng yên
    if (this.wait && !this.hintShown && this.wait.hint && this.time - this.wait.since >= Math.max(this.wait.lock, CFG.hintDelaySeconds)) {
      this.hintShown = true;
      this.app.ui?.coach?.showGesture?.({ ...this.wait.hint, label: '' });
    }

    this._updateLogo(dt);
    this._updateGoat(dt);
    this._updateCrab(dt);
    this._updateFx(dt);
  }

  _updateLogo(dt) {
    const L = this.logo;
    L.pop = Math.min(1, L.pop + dt * 2.2);
    if (L.out) {
      L.vy -= 900 * dt;
      L.y += L.vy * dt;
      L.alpha = Math.max(0, L.alpha - dt * 2.2);
    }
  }

  _updateGoat(dt) {
    const g = this.goat;
    g.squash *= Math.exp(-dt * 7);
    g.wiggle = Math.max(0, g.wiggle - dt * 2.2);
    g.growl = Math.max(0, g.growl - dt);
    if (g.bubbleGrow) g.bubble = Math.min(30, g.bubble + dt * 26);
    if (g.flipT >= 0) {
      g.flipT += dt / 0.55;
      if (g.flipT >= 1) {
        g.flipT = -1;
        g.dir = -g.flipFrom;
        g.squash = 1;
        this.app.particles?.emitBurst?.(GOAT.x, GOAT.y + 50, { count: 10, colors: ['#f2cf78', '#dfb45a'], gravity: 380 });
      }
    }
    if (this.rub.giggleT > 0) {
      this.rub.giggleT -= dt;
      if (this.rub.giggleT <= 0 && this.beat === 'rub') g.face = 'sleep';
    }
    // Z z bay lên khi Dê ngủ
    const sleeping = g.face === 'sleep' && g.flipT < 0 && !g.bubbleGrow;
    this.zTimer -= dt;
    if (sleeping && this.zTimer <= 0) {
      this.zTimer = 1.3;
      const h = this._goatPt('head');
      this.zs.push({ x: h.x + 14 * -g.dir, y: h.y - 10, age: 0, life: 2.4, dx: (Math.random() - 0.5) * 16 });
    }
  }

  _updateCrab(dt) {
    const c = this.crab;
    c.squash *= Math.exp(-dt * 8);
    c.hurt = Math.max(0, c.hurt - dt);
    c.spin = Math.max(0, c.spin - dt * 1.6);

    if (c.run) {
      c.hopT += dt;
      c.x += 250 * dt;
      const t = clamp((c.x - c.runFrom.x) / (PATH_END.x - c.runFrom.x), 0, 1);
      c.y = lerp(c.runFrom.y, PATH_END.y, easeInOut(t));
      if (Math.random() < dt * 14) {
        this.app.particles?.emitBurst?.(c.x - 30, c.y + 36, { count: 2, colors: ['#ead0ae', '#ffffff'], gravity: -40 });
      }
      if (c.x > W + 50 && !this.leaving) {
        this.leaving = true;
        this.app.scenes.goTo(SCENE_KEYS.CATCH_VEGGIES);
      }
      return;
    }

    if (c.vx !== 0) {
      c.x += c.vx * dt;
      c.vx *= Math.exp(-dt * 3.2);
      if (Math.abs(c.vx) < 8) c.vx = 0;
      c.x = clamp(c.x, 66, W - 66);
    } else if (c.tx != null) {
      const d = c.tx - c.x;
      c.x += clamp(d, -420 * dt, 420 * dt);
      if (Math.abs(d) < 2) c.x = c.tx;
    }

    if (c.basketDrop) {
      c.basketVy += 1500 * dt;
      c.basketY += c.basketVy * dt;
      const landY = c.y - 64;
      if (c.basketY >= landY) {
        c.basketY = landY;
        this._onBasketLanded();
      }
    }
  }

  _updateFx(dt) {
    for (const s of this.stamps) s.age += dt;
    this.stamps = this.stamps.filter((s) => s.age < s.life);
    for (const z of this.zs) {
      z.age += dt;
      z.y -= 26 * dt;
      z.x += Math.sin(z.age * 2.4) * 10 * dt + z.dx * dt;
    }
    this.zs = this.zs.filter((z) => z.age < z.life);
    for (const p of this.puffs) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.exp(-dt * 1.6);
      p.r += p.grow * dt;
    }
    this.puffs = this.puffs.filter((p) => p.age < p.life);
    if (this.gardenGlow > 0.35) this.gardenGlow = Math.max(0.35, this.gardenGlow - dt * 0.5);
    if (this.dream && this.dream.fly >= 0) this.dream.fly = Math.min(1, this.dream.fly + dt / 1.1);
  }

  _stamp(text, x, y, { size = 44, color = '#ffd166', life = 1.2 } = {}) {
    this.stamps.push({ text, x: clamp(x, 70, W - 70), y, size, color, life, age: 0, rot: (Math.random() - 0.5) * 0.24 });
  }

  // ───────────────────────── hình học ─────────────────────────

  _goatScaleX() {
    const g = this.goat;
    if (g.flipT >= 0) return Math.cos(Math.PI * g.flipT) * g.flipFrom;
    return g.dir;
  }

  _goatPt(name) {
    const [fx, fy] = GOAT_PTS[name];
    const dir = this.goat.flipT >= 0 ? -this.goat.flipFrom : this.goat.dir;
    return { x: GOAT.x + fx * GOAT.size * dir, y: GOAT.y + fy * GOAT.size };
  }

  _dreamSlot(i) {
    if (i < 3) return { x: DREAM.x + (i - 1) * 70, y: DREAM.y - 14 };
    return { x: DREAM.x + (i === 3 ? -26 : 26), y: DREAM.y + 50 };
  }

  // ───────────────────────── vẽ ─────────────────────────

  render(ctx) {
    if (this.backdrop) ctx.drawImage(this.backdrop, 0, 0, W, H);
    else this.app.assets.drawBackground(ctx, 'bg_start', this.time, W, H);

    this._renderGardenGlow(ctx);
    this._renderShadows(ctx);
    this._renderGoat(ctx);
    this._renderPuffs(ctx);
    this._renderCrab(ctx);
    this._renderZs(ctx);
    this._renderDream(ctx);
    this._renderStamps(ctx);
    this._renderLogo(ctx);
    this._renderLabel(ctx);
  }

  _renderGardenGlow(ctx) {
    if (this.gardenGlow <= 0) return;
    const pulse = 0.85 + 0.15 * Math.sin(this.time * 3);
    const a = this.gardenGlow * pulse;
    ctx.save();
    const g = ctx.createRadialGradient(GARDEN.x, GARDEN.y, 20, GARDEN.x, GARDEN.y, 190);
    g.addColorStop(0, `rgba(255, 241, 180, ${0.75 * a})`);
    g.addColorStop(1, 'rgba(255, 241, 180, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, GARDEN.y - 200, W, 400);
    // lấp lánh trên các luống rau
    for (let i = 0; i < 7; i++) {
      const tw = Math.max(0, Math.sin(this.time * 3.2 + i * 1.7));
      const x = 106 + i * 30;
      const y = GARDEN.y - 30 - (i % 2) * 10;
      this._sparkle(ctx, x, y, 3 + 5 * tw, `rgba(255, 246, 200, ${a * tw})`);
    }
    ctx.restore();
  }

  _sparkle(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.fill();
  }

  _renderShadows(ctx) {
    const c = this.crab;
    ctx.fillStyle = 'rgba(61, 35, 38, 0.2)';
    ctx.beginPath();
    ctx.ellipse(c.x, c.y + 30, 44, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  _renderGoat(ctx) {
    const g = this.goat;
    const key = {
      sleep: Math.sin(this.time * 1.6) > 0 ? 'v2_goat_inhale' : 'v2_goat_exhale',
      giggle: 'v2_goat_giggle',
      lazy: 'goat_lazy',
      dream: 'goat_eat'
    }[g.face] || 'goat_lazy';
    const img = this.app.assets.getImage(key);
    const breathe = g.face === 'sleep' ? Math.sin(this.time * 1.6) * 0.025 : 0;
    const sq = g.squash * 0.12;
    const sx = this._goatScaleX() * (1 + sq);
    const sy = 1 - sq + breathe;
    const hop = g.flipT >= 0 ? -Math.sin(Math.PI * g.flipT) * 34 : 0;
    const shakeX = g.growl > 0 ? Math.sin(this.time * 60) * 3 * g.growl : 0;
    const rot = Math.sin(this.time * 32) * 0.06 * g.wiggle;
    const s = GOAT.size;

    ctx.save();
    ctx.translate(GOAT.x + shakeX, GOAT.y + s * 0.42 + hop);
    ctx.rotate(rot);
    ctx.scale(sx, sy);
    ctx.drawImage(img, -s / 2, -s, s, s);
    ctx.restore();

    if (g.bubble > 0) {
      const p = this._goatPt('nose');
      const r = g.bubble * (1 + Math.sin(this.time * 9) * 0.05);
      ctx.save();
      ctx.fillStyle = 'rgba(190, 230, 255, 0.55)';
      ctx.strokeStyle = 'rgba(110, 160, 205, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(p.x - r * 0.6 * this.goat.dir, p.y - r * 0.4, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      ctx.ellipse(p.x - r * 0.6 * this.goat.dir - r * 0.35, p.y - r * 0.85, r * 0.28, r * 0.16, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (g.growl > 0) {
      // vạch réo quanh bụng
      const b = this._goatPt('belly');
      ctx.save();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.globalAlpha = Math.min(1, g.growl * 1.5);
      for (let i = 0; i < 3; i++) {
        const k = (this.time * 3 + i / 3) % 1;
        const rr = 34 + k * 40;
        ctx.globalAlpha = Math.min(1, g.growl * 1.5) * (1 - k);
        ctx.beginPath();
        ctx.arc(b.x, b.y, rr, -0.5, 0.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(b.x, b.y, rr, Math.PI - 0.5, Math.PI + 0.5);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  _renderPuffs(ctx) {
    const colors = ['#c9e48a', '#e7f3b8', '#f8c6d6'];
    for (const p of this.puffs) {
      const a = Math.min(1, (p.life - p.age) / 0.5) * 0.9;
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      ctx.fillStyle = colors[p.tint];
      ctx.strokeStyle = '#7a5650';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.beginPath();
      ctx.ellipse(p.x - p.r * 0.35, p.y - p.r * 0.4, p.r * 0.3, p.r * 0.16, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _renderCrab(ctx) {
    const c = this.crab;
    const key = c.hurt > 0 ? 'crab_hurt' : c.happy > 0 ? 'crab_happy' : 'crab_idle';
    const img = this.app.assets.getImage(key);
    const moving = c.run || Math.abs(c.vx) > 10 || (c.tx != null && Math.abs(c.tx - c.x) > 2);
    const bob = c.run
      ? Math.abs(Math.sin(c.hopT * 14)) * 16
      : moving ? Math.abs(Math.sin(this.time * 18)) * 8 : Math.abs(Math.sin(this.time * 4)) * 3;
    const sq = c.squash * 0.16;
    const tilt = c.run ? 0.14 : c.vx < -10 ? -0.25 : 0;
    const spin = c.spin > 0 ? c.spin * Math.PI * 4 : 0;

    // bẹp-giãn tính từ chân; lộn vòng (bị hất) quay quanh tâm thân
    const half = CRAB_SIZE / 2;
    ctx.save();
    ctx.translate(c.x, c.y + 48 - bob);
    ctx.scale(1 + sq, 1 - sq);
    ctx.translate(0, -half);
    ctx.rotate(tilt + spin);
    ctx.drawImage(img, -half, -half, CRAB_SIZE, CRAB_SIZE);
    if (c.basket) {
      const bw = 98;
      const bh = bw * (96 / 160);
      ctx.drawImage(this.app.assets.getImage('v2_basket'), -bw / 2, -half - bh + 30, bw, bh);
    }
    ctx.restore();

    if (c.basketDrop) {
      const bw = 98;
      const bh = bw * (96 / 160);
      ctx.drawImage(this.app.assets.getImage('v2_basket'), c.x - bw / 2, c.basketY - bh / 2, bw, bh);
    }

    if (c.hurt > 0 && c.spin <= 0.05) {
      // sao choáng xoay trên đầu
      for (let i = 0; i < 3; i++) {
        const a = this.time * 5 + (i * Math.PI * 2) / 3;
        this._star(ctx, c.x + Math.cos(a) * 30, c.y - 62 + Math.sin(a) * 8, 7);
      }
    }
  }

  _star(ctx, x, y, r) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 === 0 ? r : r * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _renderZs(ctx) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    for (const z of this.zs) {
      const k = z.age / z.life;
      ctx.globalAlpha = Math.min(1, z.age * 3) * (1 - k);
      ctx.font = `${Math.round(18 + k * 16)}px Coiny, sans-serif`;
      ctx.lineWidth = 5;
      ctx.strokeStyle = INK;
      ctx.strokeText('z', z.x, z.y);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('z', z.x, z.y);
    }
    ctx.restore();
  }

  _renderDream(ctx) {
    const d = this.dream;
    if (!d) return;
    const age = this.time - d.born;
    const pop = easeOutBack(clamp(age / 0.45, 0, 1));
    const fly = d.fly >= 0 ? easeInOut(d.fly) : 0;
    const cx = lerp(DREAM.x, GARDEN.x, fly);
    const cy = lerp(DREAM.y, GARDEN.y + 10, fly);
    const scale = pop * lerp(1, 0.28, fly) * (1 + Math.sin(this.time * 2.2) * 0.015);
    const alpha = 1 - Math.max(0, fly - 0.75) / 0.25;

    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);

    // chấm dẫn từ đầu Dê lên bong bóng
    if (fly === 0) {
      const h = this._goatPt('head');
      const dots = [[0.22, 7], [0.48, 11], [0.74, 15]];
      for (const [k, r] of dots) {
        if (age < k * 0.4) continue;
        const x = lerp(h.x, DREAM.x + 40, k);
        const y = lerp(h.y - 10, DREAM.y + DREAM.h / 2 - 6, k);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    // bong bóng hình mây: viền mực gộp từ nhiều vòng tròn
    const lobes = [];
    const n = 11;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      lobes.push([Math.cos(a) * (DREAM.w / 2 - 26), Math.sin(a) * (DREAM.h / 2 - 22), 34 + (i % 3) * 5]);
    }
    ctx.fillStyle = INK;
    for (const [x, y, r] of lobes) {
      ctx.beginPath();
      ctx.arc(x, y, r + 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(0, 0, DREAM.w / 2 - 20, DREAM.h / 2 - 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffaf3';
    for (const [x, y, r] of lobes) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(0, 0, DREAM.w / 2 - 20, DREAM.h / 2 - 16, 0, 0, Math.PI * 2);
    ctx.fill();
    // ánh sáng mơ màng bên trong
    const glow = ctx.createRadialGradient(0, -6, 6, 0, -6, DREAM.w / 2);
    glow.addColorStop(0, 'rgba(255, 233, 170, 0.75)');
    glow.addColorStop(1, 'rgba(255, 233, 170, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(0, 0, DREAM.w / 2 - 22, DREAM.h / 2 - 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.ellipse(-DREAM.w / 2 + 48, -DREAM.h / 2 + 30, 16, 7, -0.5, 0, Math.PI * 2);
    ctx.fill();

    for (const it of d.items) {
      const t = this.time - it.t0;
      if (t < 0) continue;
      const k = easeOutBack(clamp(t / 0.35, 0, 1));
      const p = this._dreamSlot(it.slot);
      const size = (it.slot < 3 ? 66 : 40) * k;
      const bob = Math.sin(this.time * 3 + it.slot) * 3;
      const wink = it.slot >= 3 ? 1 + Math.max(0, Math.sin(this.time * 4 + it.slot)) * 0.08 : 1;
      ctx.drawImage(
        this.app.assets.getImage(it.key),
        p.x - DREAM.x - (size * wink) / 2, p.y - DREAM.y - (size * wink) / 2 + bob, size * wink, size * wink
      );
    }
    ctx.restore();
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
      this._inkText(ctx, s.text, 0, 0, s.size, s.color);
      ctx.restore();
    }
  }

  _inkText(ctx, text, x, y, size, color, font = 'Coiny') {
    ctx.font = font === 'Coiny' ? `${size}px Coiny, sans-serif` : `800 ${size}px "${font}", Coiny, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(6, size * 0.2);
    ctx.strokeStyle = INK;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  _renderLogo(ctx) {
    const L = this.logo;
    if (L.alpha <= 0) return;
    const title = (this.app.content.meta?.title || 'Vườn Mây Nhỏ').toUpperCase();
    const words = title.split(' ');
    const tail = words.length > 1 ? words.pop() : '';
    const head = words.join(' ');
    const pop = easeOutBack(L.pop);
    const bob = Math.sin(this.time * 1.8) * 5;

    ctx.save();
    ctx.globalAlpha = L.alpha;
    ctx.translate(W / 2, L.y + bob);
    ctx.rotate(-0.035 + Math.sin(this.time * 1.3) * 0.015);
    ctx.scale(pop, pop);

    // bóng đổ
    ctx.save();
    ctx.globalAlpha = L.alpha * 0.25;
    ctx.translate(0, 7);
    this._inkText(ctx, head, 0, 0, 62, INK, LOGO_FONT);
    ctx.restore();
    this._inkText(ctx, head, 0, 0, 62, '#fffaf3', LOGO_FONT);
    // vệt sáng trên chữ
    ctx.save();
    ctx.globalAlpha = L.alpha * 0.55;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-92, -16, 18, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (tail) {
      // chữ cuối nằm trên miếng sticker hồng nghiêng
      ctx.save();
      ctx.translate(70, 52);
      ctx.rotate(0.1 + Math.sin(this.time * 2.4) * 0.03);
      ctx.font = `800 38px "${LOGO_FONT}", Coiny, sans-serif`;
      const tw = ctx.measureText(tail).width + 40;
      ctx.fillStyle = '#ffffff';
      this._roundRect(ctx, -tw / 2 - 5, -30, tw + 10, 60, 30);
      ctx.fill();
      ctx.fillStyle = '#ff6b9d';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      this._roundRect(ctx, -tw / 2, -25, tw, 50, 25);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath();
      ctx.ellipse(-tw / 2 + 22, -12, 10, 4, -0.4, 0, Math.PI * 2);
      ctx.fill();
      this._inkText(ctx, tail, 0, 4, 38, '#ffffff', LOGO_FONT);
      ctx.restore();
    }
    ctx.restore();
  }

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  _renderLabel(ctx) {
    const L = this.label;
    if (!L) return;
    const age = this.time - L.t0;
    const k = easeOutBack(clamp(age / 0.35, 0, 1));
    const pulse = 1 + Math.sin(this.time * 5) * 0.05;
    ctx.save();
    ctx.translate(clamp(L.x, 80, W - 80), L.y);
    ctx.rotate(-0.06);
    ctx.scale(k * pulse, k * pulse);
    this._inkText(ctx, L.text, 0, 0, 46, '#ffd166');
    ctx.restore();
  }

  exit() {
    this.app.ui?.coach?.hideGesture?.();
    for (const u of this.unsubs) u?.();
    this.unsubs = [];
    this.queue = [];
  }
}
