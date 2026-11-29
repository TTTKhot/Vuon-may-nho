import { BGM_MIX } from '../../config/bgmTracks.js';
import { GAME_WIDTH, GAME_HEIGHT, BALANCE } from '../../config/gameConfig.js';

/**
 * TAB BƠM MÁU (v2, 2026-11-28) — overlay khi Cua hẹo giữa trận Boss.
 *
 * Màn Boss vẫn vẽ phía sau (đóng băng, xám đi). Một trang truyện tranh trồi lên từ mép dưới với nhãn
 * "BƠM MÁU!": trên cùng là Cua nằm bẹp + đường điện tim (phẳng → đập lại theo số tim đã nạp), dưới là
 * 3 trái tim rỗng nạp lại từng trái. Ngẫu nhiên một trong hai món:
 *   Oreo:     TÁCH! (chạm bánh) → CHẤM! (kéo từng nửa vào ly sữa, giữ chút) → nửa bánh bay vào mồm Cua.
 *   Sữa chua: CẮM! (kéo ống hút cắm vào hộp) → HÚT! (giữ ngón tay trên hộp) ×2.
 * Mỗi bước 1 động từ to + tay mờ diễn mẫu. Xong → NO RỒI! → tab trượt xuống → về trận, đầy 3 tim.
 */

const CFG = BALANCE.bossFight.v2.heal;
const W = GAME_WIDTH;
const H = GAME_HEIGHT;
const INK = '#3d2326';
const TAU = Math.PI * 2;
const TAB_Y = 296;
const TAB_X = 10;
const TAB_W = W - 20;
const HAND = new Path2D('M13 6.5a2.5 2.5 0 0 1 5 0V14h1.5a2.3 2.3 0 0 1 2.3 2.3V17h1.2a2.2 2.2 0 0 1 2.2 2.2v3.6c0 4.2-3.4 7.2-7.8 7.2h-2.1c-3.1 0-5.4-1.6-7.2-4.6l-2.3-3.7a2.1 2.1 0 0 1 3.4-2.5L13 21V6.5Z');

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const easeOutBack = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export class HealStoryScene {
  constructor(app) {
    this.app = app;
    this.unsubs = [];
  }

  enter(params = {}) {
    this.app.audio?.setBgmLevel?.('healOverlay', BGM_MIX.healDuck);
    this.content = this.app.content.act2.healStory;
    this.mode = params.mode || (Math.random() < 0.5 ? 'oreo' : 'yogurt');
    this.time = 0;
    this.slide = 0; // 0 → 1 trồi lên
    this.leaving = -1;
    this.hp = 0;
    this.popHeart = [0, 0, 0];
    this.stamps = [];
    this.hand = null;
    this.grab = null;
    this.ptr = { down: false, x: 0, y: 0 };
    this.done = false;
    this.popped = false;
    this.tasks = [];
    this.k = Math.min(2, this.app.engine?.dpr || 1);
    this.tabCv = this._buildTab();
    this.stats = { taps: 0, wrong: 0 };
    if (this.mode === 'oreo') {
      this.step = 'split';
      this.oreo = { x: 140, y: 330, split: 0 };
      this.halves = [
        { x: 140, y: 330, hx: 96, hy: 340, rot: -0.3, state: 'hidden', dunk: 0, fly: -1 },
        { x: 140, y: 330, hx: 192, hy: 340, rot: 0.25, state: 'hidden', dunk: 0, fly: -1 }
      ];
      this.glass = { x: 300, y: 318, w: 92, h: 150, splash: 0 };
    } else {
      this.step = 'stab';
      this.box = { x: 170, y: 350, size: 160, squeeze: 0, sip: 0 };
      this.straw = { x: 318, y: 230, hx: 318, hy: 230, rot: -0.45, state: 'free' };
      this.sips = 0;
    }
    this.unsubs.push(
      this.app.input.onPointerDown((p) => this._onDown(p)),
      this.app.input.onPointerMove((p) => this._onMove(p)),
      this.app.input.onPointerUp((p) => this._onUp(p))
    );
    this.app.audio?.playSlot?.('heal_tab');
    this._after(0.55, () => this._teach());
  }

  exit() {
    this.app.audio?.setBgmLevel?.('healOverlay', 1);
    for (const u of this.unsubs) u?.();
    this.unsubs = [];
    this.tasks = [];
  }

  _after(sec, fn) {
    this.tasks.push({ t: sec, fn });
  }

  _img(key) {
    return this.app.assets.getImage(key);
  }

  _oy() {
    // tọa độ y của mép trên tab (trồi lên rồi trượt xuống)
    const inE = easeOutBack(clamp(this.slide, 0, 1));
    const outE = this.leaving >= 0 ? easeInOut(clamp(this.leaving / 0.4, 0, 1)) : 0;
    return lerp(H + 20, TAB_Y, inE) + outE * (H - TAB_Y + 40);
  }

  _stamp(text, x, y, { size = 50, color = '#ffd166', life = 0.9 } = {}) {
    this.stamps.push({ text, x, y, size, color, life, age: 0, rot: rand(-0.12, 0.12) });
  }

  _teach() {
    const S = this.content[this.mode];
    const oy = TAB_Y;
    if (this.step === 'split') {
      this._stamp(S.split, W / 2, oy + 196, { size: 54, life: 1.3 });
      this.hand = { kind: 'tap', x: 140, y: oy + 340, t: 0 };
    } else if (this.step === 'dunk') {
      this._stamp(S.dunk, W / 2, oy + 196, { size: 54, life: 1.3 });
      const h = this.halves.find((q) => q.state === 'home');
      if (h) this.hand = { kind: 'drag', fx: h.hx, fy: oy + h.hy, tx: this.glass.x, ty: oy + this.glass.y, t: 0 };
    } else if (this.step === 'stab') {
      this._stamp(S.stab, W / 2, oy + 196, { size: 54, life: 1.3 });
      this.hand = { kind: 'drag', fx: this.straw.hx, fy: oy + this.straw.hy + 30, tx: this.box.x + Math.sin(this.straw.rot) * 60, ty: oy + this.box.y - 62 - Math.cos(this.straw.rot) * 60, t: 0 };
    } else if (this.step === 'sip') {
      this._stamp(S.sip, W / 2, oy + 196, { size: 54, life: 1.3 });
      this.hand = { kind: 'hold', x: this.box.x, y: oy + this.box.y + 20, t: 0 };
    }
  }

  _gain() {
    this.hp = Math.min(3, this.hp + 1);
    this.popHeart[this.hp - 1] = 1;
    this.app.audio?.playSlot?.('heal_step');
    this.app.particles?.emitSparkles?.(150 + (this.hp - 1) * 50, this._oy() + 140, 12, '#ff6b9d');
    if (this.hp >= 3) this._finish();
  }

  _finish() {
    if (this.done) return;
    this.done = true;
    this.hand = null;
    this.app.state?.recordHealTriggered?.();
    this._after(0.35, () => {
      this.app.audio?.playSlot?.('heal_done');
      this._stamp(this.content.done, W / 2, TAB_Y + 260, { size: 60, color: '#7cf7c0', life: 1.3 });
      this.app.particles?.emitHearts?.(70, TAB_Y + 70, 14);
    });
    this._after(1.5, () => {
      this.leaving = 0;
    });
    this._after(1.95, () => this._pop());
  }

  _pop() {
    if (this.popped) return;
    this.popped = true;
    this.app.scenes.popOverlay({ healed: true, hp: 3 });
  }

  // ───────────────────────── nhập liệu ─────────────────────────

  _onDown(p) {
    if (this.slide < 0.9 || this.done) return;
    this.stats.taps += 1;
    this.ptr = { down: true, x: p.x, y: p.y };
    const oy = this._oy();
    const S = this.content[this.mode];
    if (this.step === 'split') {
      if (Math.hypot(p.x - this.oreo.x, p.y - (oy + this.oreo.y)) < 80) {
        this.step = 'dunk';
        this.oreo.split = 0.001;
        this.halves.forEach((h) => (h.state = 'home'));
        this._stamp(S.crack, this.oreo.x, oy + this.oreo.y - 90, { size: 46, color: '#ffffff' });
        this.app.shake?.(5, 0.2);
        this.hand = null;
        this._gain();
        this._after(0.8, () => this.step === 'dunk' && this._teach());
      } else this.stats.wrong += 1;
    } else if (this.step === 'dunk') {
      for (const h of this.halves) {
        if (h.state === 'home' && Math.hypot(p.x - h.x, p.y - (oy + h.y)) < 64) {
          h.state = 'drag';
          this.grab = { obj: h, dx: h.x - p.x, dy: oy + h.y - p.y };
          this.hand = null;
          return;
        }
      }
    } else if (this.step === 'stab') {
      const s = this.straw;
      if (Math.hypot(p.x - s.x, p.y - (oy + s.y)) < 80) {
        s.state = 'drag';
        this.grab = { obj: s, dx: s.x - p.x, dy: oy + s.y - p.y };
        this.hand = null;
      }
    } else if (this.step === 'sip') {
      const b = this.box;
      if (Math.abs(p.x - b.x) < 90 && Math.abs(p.y - (oy + b.y)) < 110) {
        this.grab = { obj: b, sip: true };
        this.hand = null;
      }
    }
  }

  _onMove(p) {
    this.ptr.x = p.x;
    this.ptr.y = p.y;
    const g = this.grab;
    if (!g || g.sip) return;
    const oy = this._oy();
    g.obj.x = clamp(p.x + g.dx, 30, W - 30);
    g.obj.y = clamp(p.y + g.dy - oy, 160, H - oy - 30);
  }

  _onUp() {
    this.ptr.down = false;
    const g = this.grab;
    if (!g) return;
    this.grab = null;
    if (g.sip) {
      this.box.sip = 0;
      return;
    }
    if (g.obj.state === 'drag') g.obj.state = g.obj === this.straw ? 'back' : 'back';
  }

  // ───────────────────────── vòng lặp ─────────────────────────

  update(dt) {
    this.time += dt;
    this.slide = Math.min(1, this.slide + dt / 0.45);
    if (this.leaving >= 0) this.leaving += dt;
    for (const task of this.tasks.slice()) {
      task.t -= dt;
      if (task.t <= 0) {
        const i = this.tasks.indexOf(task);
        if (i >= 0) this.tasks.splice(i, 1);
        task.fn();
      }
    }
    for (const s of this.stamps) s.age += dt;
    this.stamps = this.stamps.filter((s) => s.age < s.life);
    this.popHeart = this.popHeart.map((v) => Math.max(0, v - dt * 2.5));
    if (this.hand) this.hand.t += dt;
    const S = this.content[this.mode];
    const oy = this._oy();

    if (this.mode === 'oreo') {
      if (this.oreo.split > 0) this.oreo.split = Math.min(1, this.oreo.split + dt / 0.3);
      this.glass.splash = Math.max(0, this.glass.splash - dt * 2);
      for (const h of this.halves) {
        if (h.state === 'home' && this.oreo.split < 1) {
          const e = easeOutBack(this.oreo.split);
          h.x = lerp(this.oreo.x, h.hx, e);
          h.y = lerp(this.oreo.y, h.hy, e);
        } else if (h.state === 'back') {
          h.x += (h.hx - h.x) * (1 - Math.exp(-12 * dt));
          h.y += (h.hy - h.y) * (1 - Math.exp(-12 * dt));
          if (Math.hypot(h.x - h.hx, h.y - h.hy) < 2) h.state = 'home';
        } else if (h.state === 'drag') {
          const gl = this.glass;
          const inside = Math.abs(h.x - gl.x) < gl.w / 2 && h.y > gl.y - gl.h / 2 + 10 && h.y < gl.y + gl.h / 2;
          h.dunk = inside ? h.dunk + dt : Math.max(0, h.dunk - dt * 2);
          if (h.dunk >= CFG.dunkHold) {
            h.state = 'fly';
            h.fly = 0;
            h.fx = h.x;
            h.fy = h.y;
            this.grab = null;
            gl.splash = 1;
            this.app.particles?.emitBubbles?.(gl.x, oy + gl.y - 40, 8);
          }
        } else if (h.state === 'fly') {
          h.fly += dt;
          const e = easeInOut(clamp(h.fly / 0.55, 0, 1));
          h.x = lerp(h.fx, 72, e);
          h.y = lerp(h.fy, 74, e) - Math.sin(Math.PI * e) * 80;
          h.rot += dt * 8;
          if (h.fly >= 0.55) {
            h.state = 'eaten';
            this._stamp(S.eat, 110, oy + 40, { size: 40, color: '#ffffff' });
            this._gain();
            if (!this.done) this._after(0.5, () => this._teach());
          }
        }
      }
    } else {
      const s = this.straw;
      const b = this.box;
      if (s.state === 'back') {
        s.x += (s.hx - s.x) * (1 - Math.exp(-12 * dt));
        s.y += (s.hy - s.y) * (1 - Math.exp(-12 * dt));
        if (Math.hypot(s.x - s.hx, s.y - s.hy) < 2) s.state = 'free';
      } else if (s.state === 'drag') {
        // đầu ống hút (đầu dưới) gần nắp hộp → PHẬP!
        const tipX = s.x - Math.sin(s.rot) * 60;
        const tipY = s.y + Math.cos(s.rot) * 60;
        if (Math.hypot(tipX - b.x, tipY - (b.y - 62)) < 44) {
          s.state = 'in';
          this.grab = null;
          s.rot = 0.12;
          s.x = b.x + 4 + Math.sin(s.rot) * 60;
          s.y = b.y - 62 - Math.cos(s.rot) * 60;
          this._stamp(S.pop, b.x, oy + b.y - 150, { size: 44, color: '#ffffff' });
          this.app.shake?.(4, 0.15);
          this.step = 'sip';
          this._gain();
          this._after(0.6, () => this.step === 'sip' && this._teach());
        }
      }
      if (this.step === 'sip' && this.grab?.sip) {
        b.sip += dt;
        b.squeeze = Math.min(1, b.sip / CFG.sipHold);
        if (Math.random() < 0.3) this.app.particles?.emitBubbles?.(b.x + 18, oy + b.y - 160, 1);
        if (b.sip >= CFG.sipHold) {
          b.sip = 0;
          this.sips += 1;
          this.grab = null;
          this._stamp(S.slurp, b.x, oy + b.y - 170, { size: 40, color: '#ffffff' });
          this._gain();
          if (!this.done) this._after(0.6, () => this._teach());
        }
      } else {
        b.squeeze = Math.max(0, b.squeeze - dt * 3);
      }
    }
  }

  // ───────────────────────── vẽ ─────────────────────────

  _buildTab() {
    const k = this.k;
    const h = H - TAB_Y + 60;
    const cv = document.createElement('canvas');
    cv.width = Math.round(TAB_W * k);
    cv.height = Math.round(h * k);
    const g = cv.getContext('2d');
    g.scale(k, k);
    const r = 22;
    g.beginPath();
    g.moveTo(r, 0);
    g.lineTo(TAB_W - r, 0);
    g.quadraticCurveTo(TAB_W, 0, TAB_W, r);
    g.lineTo(TAB_W, h);
    g.lineTo(0, h);
    g.lineTo(0, r);
    g.quadraticCurveTo(0, 0, r, 0);
    g.closePath();
    g.fillStyle = '#fbf1de';
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = 'rgba(214, 196, 160, 0.4)';
    for (let y = 4; y < h; y += 7) for (let x = (y % 14 ? 3 : 0); x < TAB_W; x += 7) g.fillRect(x, y, 1.1, 1.1);
    // khung mực bên trong
    g.strokeStyle = INK;
    g.lineWidth = 3.5;
    g.strokeRect(14, 16, TAB_W - 28, 112);
    g.strokeRect(14, 140, TAB_W - 28, h - 160);
    g.restore();
    g.lineWidth = 5;
    g.strokeStyle = INK;
    g.stroke();
    return cv;
  }

  render(ctx) {
    const oy = this._oy();
    const dim = clamp(this.slide, 0, 1) * (this.leaving >= 0 ? 1 - clamp(this.leaving / 0.4, 0, 1) : 1);
    ctx.save();
    ctx.fillStyle = `rgba(16, 8, 16, ${0.4 * dim})`;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = -6;
    ctx.drawImage(this.tabCv, TAB_X, oy, TAB_W, H - TAB_Y + 60);
    ctx.restore();

    // nhãn BƠM MÁU!
    ctx.save();
    ctx.translate(TAB_X + 92, oy - 4);
    ctx.rotate(-0.05);
    ctx.font = '26px Coiny, sans-serif';
    const tw = ctx.measureText(this.content.tag).width;
    ctx.fillStyle = '#ff0844';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    const rx = -tw / 2 - 16;
    const rw = tw + 32;
    ctx.beginPath();
    ctx.moveTo(rx + 12, -22);
    ctx.arcTo(rx + rw, -22, rx + rw, 22, 12);
    ctx.arcTo(rx + rw, 22, rx, 22, 12);
    ctx.arcTo(rx, 22, rx, -22, 12);
    ctx.arcTo(rx, -22, rx + rw, -22, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.content.tag, 0, 2);
    ctx.restore();

    this._renderMonitor(ctx, oy);
    this._renderHearts(ctx, oy);
    if (this.mode === 'oreo') this._renderOreo(ctx, oy);
    else this._renderYogurt(ctx, oy);
    this._renderHand(ctx);
    this._renderStamps(ctx);
  }

  _renderMonitor(ctx, oy) {
    const img = this._img(this.done ? 'crab_happy' : 'crab_hurt');
    const cy = oy + 74;
    if (img) {
      ctx.save();
      ctx.translate(72, cy + 10);
      const flat = this.done ? 1 : lerp(0.6, 0.9, this.hp / 3);
      ctx.scale(1, flat);
      ctx.drawImage(img, -44, -70, 88, 88);
      ctx.restore();
    }
    // điện tim: phẳng → đập theo số tim đã nạp
    ctx.save();
    ctx.strokeStyle = this.hp > 0 ? '#2fbf86' : '#9b8aa6';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const x0 = 128;
    const x1 = W - 34;
    ctx.moveTo(x0, cy);
    if (this.hp === 0) {
      ctx.lineTo(x1, cy);
    } else {
      const speed = 120 + this.hp * 60;
      const head = x0 + ((this.time * speed) % (x1 - x0));
      const amp = 14 + this.hp * 8;
      ctx.lineTo(Math.max(x0, head - 26), cy);
      ctx.lineTo(Math.max(x0, head - 14), cy - amp * 0.3);
      ctx.lineTo(Math.max(x0, head - 6), cy);
      ctx.lineTo(head, cy - amp);
      ctx.lineTo(Math.min(x1, head + 8), cy + amp * 0.6);
      ctx.lineTo(Math.min(x1, head + 16), cy);
      ctx.lineTo(x1, cy);
    }
    ctx.stroke();
    ctx.restore();
  }

  _renderHearts(ctx, oy) {
    const heart = this._img('v2_heart');
    if (!heart) return;
    for (let i = 0; i < 3; i++) {
      const full = i < this.hp;
      const sz = 44 * (1 + this.popHeart[i] * 0.5);
      ctx.save();
      ctx.globalAlpha = full ? 1 : 0.25;
      ctx.drawImage(heart, 150 + i * 56 - sz / 2, oy + 150 - sz / 2, sz, sz);
      ctx.restore();
    }
  }

  _renderOreo(ctx, oy) {
    const img = this._img('v2_oreo_plain');
    const gl = this.glass;
    // ly sữa
    const gx = gl.x;
    const gy = oy + gl.y;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(gx - gl.w / 2, gy - gl.h / 2);
    ctx.lineTo(gx + gl.w / 2, gy - gl.h / 2);
    ctx.lineTo(gx + gl.w / 2 - 10, gy + gl.h / 2);
    ctx.lineTo(gx - gl.w / 2 + 10, gy + gl.h / 2);
    ctx.closePath();
    ctx.fillStyle = 'rgba(220, 240, 255, 0.5)';
    ctx.fill();
    ctx.save();
    ctx.clip();
    const milkTop = gy - gl.h / 2 + 46 + Math.sin(this.time * 3) * 2 - gl.splash * 8;
    ctx.fillStyle = '#fffdf8';
    ctx.fillRect(gx - gl.w, milkTop, gl.w * 2, gl.h);
    ctx.fillStyle = 'rgba(214, 196, 160, 0.35)';
    ctx.fillRect(gx - gl.w, milkTop, gl.w * 2, 6);
    ctx.restore();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();
    if (!img) return;
    if (this.oreo.split <= 0) {
      const bob = Math.sin(this.time * 4) * 3;
      ctx.drawImage(img, this.oreo.x - 75, oy + this.oreo.y - 75 + bob, 150, 150);
      return;
    }
    for (const h of this.halves) {
      if (h.state === 'eaten' || h.state === 'hidden') continue;
      ctx.save();
      ctx.translate(h.x, oy + h.y);
      ctx.rotate(h.rot);
      const sc = h.state === 'fly' ? 1 - clamp(h.fly / 0.55, 0, 1) * 0.5 : 1;
      ctx.scale(sc, sc);
      ctx.drawImage(img, -55, -55, 110, 110);
      // nhân kem lộ ra
      ctx.fillStyle = 'rgba(255, 250, 240, 0.9)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 32, 32, 0, 0, TAU);
      ctx.fill();
      if (h.dunk > 0 || h.state === 'fly') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.beginPath();
        ctx.ellipse(0, 30, 46, 22, 0, 0, Math.PI);
        ctx.fill();
      }
      ctx.restore();
      if (h.state === 'drag' && h.dunk > 0) {
        ctx.save();
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(h.x, oy + h.y, 64, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(h.dunk / CFG.dunkHold, 0, 1));
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  _renderYogurt(ctx, oy) {
    const img = this._img('v2_yogurt_plain');
    const b = this.box;
    const s = this.straw;
    const drawStraw = () => {
      ctx.save();
      ctx.translate(s.x, oy + s.y);
      ctx.rotate(s.rot);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.rect(-8, -60, 16, 120);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = '#ff6b9d';
      ctx.lineWidth = 6;
      for (let y = -80; y < 80; y += 18) {
        ctx.beginPath();
        ctx.moveTo(-10, y);
        ctx.lineTo(10, y + 12);
        ctx.stroke();
      }
      ctx.restore();
      ctx.restore();
    };
    if (s.state === 'in') drawStraw();
    if (img) {
      const sq = b.squeeze;
      ctx.save();
      ctx.translate(b.x, oy + b.y + b.size / 2);
      ctx.scale(1 - sq * 0.16, 1 - sq * 0.06);
      ctx.drawImage(img, -b.size / 2, -b.size, b.size, b.size);
      ctx.restore();
    }
    if (s.state !== 'in') drawStraw();
    if (this.grab?.sip) {
      ctx.save();
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(b.x, oy + b.y + 10, 96, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(b.sip / CFG.sipHold, 0, 1));
      ctx.stroke();
      ctx.restore();
    }
  }

  _renderHand(ctx) {
    const h = this.hand;
    if (!h || this.slide < 1) return;
    let x = h.x;
    let y = h.y;
    let press = 0;
    if (h.kind === 'tap') {
      press = (Math.sin(h.t * 10) + 1) / 2;
    } else if (h.kind === 'drag') {
      const u = (h.t % 1.8) / 1.8;
      const e = easeInOut(clamp((u - 0.15) / 0.65, 0, 1));
      x = lerp(h.fx, h.tx, e);
      y = lerp(h.fy, h.ty, e);
      press = u > 0.1 && u < 0.85 ? 1 : 0;
    } else if (h.kind === 'hold') {
      press = 1;
    }
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.translate(x - 20, y - 10 + press * 6);
    ctx.scale(1.8, 1.8);
    ctx.fillStyle = '#ffffff';
    ctx.fill(HAND);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke(HAND);
    ctx.restore();
    if (h.kind === 'hold') {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.8)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(x + 4, y - 10, 40, -Math.PI / 2, -Math.PI / 2 + TAU * ((h.t % 1.4) / 1.4));
      ctx.stroke();
      ctx.restore();
    }
  }

  _renderStamps(ctx) {
    for (const s of this.stamps) {
      const inT = Math.min(1, s.age / 0.2);
      const scale = s.age < 0.2 ? lerp(2.2, 1, easeOutBack(inT)) : 1;
      const alpha = Math.min(1, (s.life - s.age) / 0.3);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(s.x, s.y - s.age * 12);
      ctx.rotate(s.rot);
      ctx.scale(scale, scale);
      ctx.font = `${s.size}px Coiny, sans-serif`;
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
}
