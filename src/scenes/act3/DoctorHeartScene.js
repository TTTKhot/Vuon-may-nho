import { BGM_MIX } from '../../config/bgmTracks.js';
import { GAME_WIDTH as W, GAME_HEIGHT as H, SCENE_KEYS, BALANCE } from '../../config/gameConfig.js';
import { memeCrop } from '../../core/AssetManager.js';

/**
 * Hồi 3 — SỔ VÁ TIM (key `doctorHeart`, "truyện ẩn" ngay sau Boss, không có điểm trên bản đồ).
 * Chất liệu: sổ dán kỷ niệm (giấy kraft, băng washi, polaroid). Hiệu ứng của chất liệu là luật:
 *   1. CÀO!  3 mảnh vỏ đen là lớp thẻ cào → lộ ảnh kỷ niệm (memory_1..3), ảnh phóng thành polaroid để ngắm.
 *   2. GHÉP! kéo 3 mảnh ảnh vào khuôn tim. Bất ngờ: lõi hồng tsundere giật mảnh thứ 3, ló mặt ở mép màn → CHẠM! 3 lần.
 *   3. DÁN!  kéo băng washi dọc 2 vết nứt (lệch quá → NHĂN!, rơi, kéo lại).
 *   Cao trào: GIỮ! tim (nét bút nhịp tim chạy dưới trang) → lõi hồng nhào vào giữa → GẤP! sổ → Thư.
 * Không có câu thoại: chỉ động từ + tượng thanh + khe âm thanh.
 * Dev: goTo('doctorHeart', { start: 'assemble' | 'snatch' | 'tape' | 'hold' })
 */

const INK = '#3d2326';
const TAU = Math.PI * 2;
const B = () => BALANCE.scrapbook;

// Trái tim trong khung 128 (cùng khung với mảnh vỏ của Boss). Tâm 64,66.
const HEART = new Path2D('M64 112 C 30 88 14 68 14 46 C 14 30 26 20 40 20 C 52 20 60 28 64 36 C 68 28 76 20 88 20 C 102 20 114 30 114 46 C 114 68 98 88 64 112 Z');
const SHARD_POLYS = [
  [[0, 0], [52, 0], [46, 40], [56, 70], [46, 128], [0, 128]],
  [[52, 0], [84, 0], [78, 50], [90, 80], [80, 128], [46, 128], [56, 70], [46, 40]],
  [[84, 0], [128, 0], [128, 128], [80, 128], [90, 80], [78, 50]]
];
const SHARD_PATHS = SHARD_POLYS.map((pts) => {
  const p = new Path2D();
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  p.closePath();
  return p;
});
// vết nứt giữa các mảnh (để dán băng), trong khung 128
const SEAMS = [
  [[50, 14], [46, 40], [56, 70], [47, 106]],
  [[84, 12], [78, 50], [90, 80], [82, 100]]
];
const HC = { x: 195, y: 372 };
const HS = 2.7; // tim rộng 100 đơn vị → 270px
const BROKEN = [{ dx: -34, dy: 8, rot: -0.13 }, { dx: 0, dy: -8, rot: 0.03 }, { dx: 34, dy: 10, rot: 0.14 }];
const SCATTER = [{ x: 92, y: 684, rot: -0.3 }, { x: 196, y: 708, rot: 0.1 }, { x: 300, y: 680, rot: 0.32 }];
const SCATTER_SC = 0.58;
const PAGE = { x: 22, y: 88, w: 346, h: 712 };
const LID_RES = 3;
const PHOTO_TINTS = ['#ffd6e0', '#d8f3dc', '#fff1c1'];
const HAND = new Path2D('M13 6.5a2.5 2.5 0 0 1 5 0V14h1.5a2.3 2.3 0 0 1 2.3 2.3V17h1.2a2.2 2.2 0 0 1 2.2 2.2v3.6c0 4.2-3.4 7.2-7.8 7.2h-2.1c-3.1 0-5.4-1.6-7.2-4.6l-2.3-3.7a2.1 2.1 0 0 1 3.4-2.5L13 21V6.5Z');

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const easeOutBack = (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

export class DoctorHeartScene {
  constructor(app) {
    this.app = app;
    this._unsubs = [];
  }

  enter(params = {}) {
    this.S = this.app.content.act3.scrapbook.stamps;
    this.time = 0;
    this.timers = [];
    this.tweens = [];
    this.stamps = [];
    this.hands = [];
    this.crumples = [];
    this.state = 'intro';
    this.lastAction = 0;
    this.pointer = { x: 0, y: 0, down: false };
    this.drag = null;
    this.zoom = null;
    this.peek = null;
    this.catches = 0;
    this.hold = { p: 0, beatT: 0, pulse: 0, holding: false };
    this.ecg = new Array(150).fill(0);
    this.ecgSpike = 0;
    this.ecgAlpha = 0;
    this.outlineA = 0;
    this.glow = 0;
    this.fold = null;
    this.done = false;
    this.stats = { scratchSec: 0, snaps: 0, misses: 0, catches: 0, peeks: 0, wrinkles: 0, total: 0 };
    this.mctx = makeCanvas(4, 4).getContext('2d');
    this.hitCtx = makeCanvas(1, 1).getContext('2d');

    this.app.uiLayer.innerHTML = '';
    this.app.audio.playBgm('bgm_09_scrapbook');
    this._loadArt();
    this._buildBg();
    this._buildPhotos();
    this._buildPieces();
    this._buildTapes();
    this.core = { x: W + 120, y: 520, size: 120, face: 'shy', rot: 0, visible: false, carry: -1, bounce: 0, hurt: 0 };
    this._bindInputs();

    const start = params.start;
    if (start === 'assemble' || start === 'snatch' || start === 'tape' || start === 'hold') {
      this.pieces.forEach((p) => { p.revealed = true; p.lidA = 0; });
      if (start === 'assemble' || start === 'snatch') {
        this.pieces.forEach((p, i) => Object.assign(p, this._scatterPose(i)));
        this.outlineA = 1;
        this.state = 'assemble';
        if (start === 'snatch') {
          [0, 1].forEach((i) => this._place(i, true));
          this._startSnatch();
        } else {
          this._verb(this.S.fit);
          this._handDrag(0);
        }
      } else {
        this.pieces.forEach((p, i) => { Object.assign(p, this._homePose(i)); p.placed = true; });
        if (start === 'tape') this._startTape();
        else {
          this.tapes.forEach((t) => { t.prog = t.len; t.done = true; });
          this._startHold();
        }
      }
    } else {
      this._startIntro();
    }
  }

  exit() {
    this.app.audio.setBgmLevel('scrapbookHold', 1, 0);
    for (const u of this._unsubs) u();
    this._unsubs = [];
    this.app.uiLayer.innerHTML = '';
  }

  // ───────────────────────── chuẩn bị ─────────────────────────

  _loadArt() {
    const A = this.app.assets;
    const get = (k) => (A.hasImage(k) ? A.getImage(k) : null);
    const art = { pink: get('boss_body_pink'), faces: {} };
    for (const f of ['shy', 'fluster', 'smug', 'laugh', 'hurt', 'shock', 'talk', 'tantrum']) art.faces[f] = get(`boss_face_${f}`);
    if (art.pink) {
      // khung tim thật trong ảnh (bỏ vương miện): giống BossFightScene
      const b = art.pink;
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
      const inside = body.filter((r) => r.y >= top.y);
      const x0 = Math.min(...inside.map((r) => r.a));
      const x1 = Math.max(...inside.map((r) => r.z));
      art.box = { x0, y0: top.y, w: Math.max(1, x1 - x0), h: Math.max(1, bottom.y - top.y) };
    } else {
      console.warn('[Scrapbook] thiếu boss_body_pink — vẽ lõi hồng bằng canvas');
    }
    this.art = art;
  }

  _buildBg() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cv = makeCanvas(W * dpr, H * dpr);
    const g = cv.getContext('2d');
    g.scale(dpr, dpr);
    // bàn gỗ sáng
    const desk = g.createLinearGradient(0, 0, 0, H);
    desk.addColorStop(0, '#f2d6bd');
    desk.addColorStop(1, '#e6c09f');
    g.fillStyle = desk;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(169, 143, 134, 0.18)';
    g.lineWidth = 1.2;
    for (let y = 30; y < H; y += 64) {
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(W * 0.3, y + 8, W * 0.7, y - 8, W, y + 4);
      g.stroke();
    }
    const P = PAGE;
    // bóng + trang kraft
    g.fillStyle = 'rgba(61, 35, 38, 0.2)';
    this._rr(g, P.x + 6, P.y + 9, P.w, P.h, 14);
    g.fill();
    g.fillStyle = '#ecd3ad';
    this._rr(g, P.x, P.y, P.w, P.h, 14);
    g.fill();
    g.save();
    this._rr(g, P.x, P.y, P.w, P.h, 14);
    g.clip();
    // sợi giấy (cố định, không random mỗi lần)
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    g.strokeStyle = 'rgba(122, 86, 80, 0.09)';
    g.lineWidth = 1;
    for (let i = 0; i < 700; i++) {
      const x = P.x + rnd() * P.w;
      const y = P.y + rnd() * P.h;
      const a = rnd() * TAU;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5);
      g.stroke();
    }
    // điểm tụ ấm sau trái tim
    const glow = g.createRadialGradient(HC.x, HC.y, 30, HC.x, HC.y, 260);
    glow.addColorStop(0, 'rgba(255, 250, 238, 0.75)');
    glow.addColorStop(1, 'rgba(255, 250, 238, 0)');
    g.fillStyle = glow;
    g.fillRect(P.x, P.y, P.w, P.h);
    // mép trang tối dần
    const edge = g.createLinearGradient(P.x, 0, P.x + 40, 0);
    edge.addColorStop(0, 'rgba(122, 86, 80, 0.22)');
    edge.addColorStop(1, 'rgba(122, 86, 80, 0)');
    g.fillStyle = edge;
    g.fillRect(P.x, P.y, 40, P.h);
    g.restore();
    g.strokeStyle = '#a98f86';
    g.lineWidth = 2;
    this._rr(g, P.x, P.y, P.w, P.h, 14);
    g.stroke();
    // gáy lò xo
    for (let y = P.y + 30; y < P.y + P.h - 20; y += 44) {
      g.fillStyle = '#7a5650';
      g.beginPath();
      g.arc(P.x + 14, y, 5, 0, TAU);
      g.fill();
      g.strokeStyle = '#8d8a93';
      g.lineWidth = 5;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(P.x + 2, y, 12, -Math.PI * 0.55, Math.PI * 0.55);
      g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.6)';
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(P.x + 2, y, 12, -Math.PI * 0.4, -Math.PI * 0.1);
      g.stroke();
    }
    // băng washi ở 2 góc
    this._washi(g, P.x + P.w - 56, P.y + 4, 110, 30, 0.7, 'rgba(191, 232, 208, 0.9)');
    this._washi(g, P.x + 40, P.y + P.h - 4, 110, 30, 0.6, 'rgba(255, 209, 102, 0.85)');
    // nét vẽ nguệch ngoạc ở lề (chỉ trang trí, màu nền)
    g.strokeStyle = '#a98f86';
    g.lineWidth = 2;
    g.lineCap = 'round';
    const doodleHeart = (x, y, s) => {
      g.save();
      g.translate(x, y);
      g.scale(s / 100, s / 100);
      g.translate(-64, -66);
      g.lineWidth = 200 / s;
      g.stroke(HEART);
      g.restore();
    };
    doodleHeart(70, 140, 34);
    doodleHeart(318, 560, 26);
    doodleHeart(62, 520, 22);
    const star = (x, y, r) => {
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rr = i % 2 ? r * 0.45 : r;
        g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      g.closePath();
      g.stroke();
    };
    star(316, 152, 13);
    star(110, 168, 8);
    star(330, 760, 10);
    this.bg = cv;
  }

  _washi(g, x, y, w, h, rot, color) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(-w / 2, -h / 2);
    for (let i = 0; i <= 6; i++) g.lineTo(-w / 2 + (i % 2 ? 3 : 0), -h / 2 + (i * h) / 6);
    for (let i = 0; i <= 6; i++) g.lineTo(w / 2 - (i % 2 ? 3 : 0), h / 2 - (i * h) / 6);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.65)';
    for (let i = -w / 2 + 10; i < w / 2 - 6; i += 14) {
      g.beginPath();
      g.arc(i, -h / 4, 2.4, 0, TAU);
      g.arc(i + 7, h / 4, 2.4, 0, TAU);
      g.fill();
    }
    g.restore();
  }

  _rr(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  _buildPhotos() {
    const mems = this.app.assets.getMemories();
    this.memories = [0, 1, 2].map((i) => mems[i] || {});
    this.photos = this.memories.map((mem, i) => {
      const ph = { img: this._placeholderPhoto(i), real: false, focus: typeof mem.focus === 'number' ? mem.focus : 0.45 };
      if (mem.available && mem.type !== 'video' && mem.src) {
        const img = new Image();
        img.onload = () => {
          ph.img = img;
          ph.real = true;
        };
        img.onerror = () => console.warn('[Scrapbook] không tải được ảnh', mem.src);
        img.src = mem.src;
      } else {
        console.warn(`[Scrapbook] chưa có ảnh memory_${i + 1} — dùng ảnh giữ chỗ`);
      }
      return ph;
    });
  }

  _placeholderPhoto(i) {
    const c = makeCanvas(300, 300);
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 300);
    gr.addColorStop(0, '#fffaf3');
    gr.addColorStop(1, PHOTO_TINTS[i]);
    g.fillStyle = gr;
    g.fillRect(0, 0, 300, 300);
    const A = this.app.assets;
    g.drawImage(A.getImage('crab_happy'), 36, 120, 120, 120);
    g.drawImage(A.getImage('goat_lazy'), 150, 110, 130, 130);
    g.font = '76px Coiny, sans-serif';
    g.textAlign = 'center';
    g.lineWidth = 10;
    g.strokeStyle = INK;
    g.fillStyle = '#ffd166';
    g.strokeText(String(i + 1), 150, 96);
    g.fillText(String(i + 1), 150, 96);
    return c;
  }

  _buildPieces() {
    this.pieces = [0, 1, 2].map((i) => {
      // điểm mẫu bên trong mảnh ∩ tim (để đo phần đã cào) + khung chữ nhật của mảnh
      const samples = [];
      let x0 = 128;
      let x1 = 0;
      let y0 = 128;
      let y1 = 0;
      for (let y = 1; y < 128; y += 3) {
        for (let x = 1; x < 128; x += 3) {
          if (this.hitCtx.isPointInPath(SHARD_PATHS[i], x, y) && this.hitCtx.isPointInPath(HEART, x, y)) {
            samples.push([x, y]);
            x0 = Math.min(x0, x); x1 = Math.max(x1, x);
            y0 = Math.min(y0, y); y1 = Math.max(y1, y);
          }
        }
      }
      const cx = (x0 + x1) / 2;
      const cy = (y0 + y1) / 2;
      const lid = makeCanvas(128 * LID_RES, 128 * LID_RES);
      this._paintLid(lid.getContext('2d'), i);
      const p = {
        i, samples, box: { x0: x0 - 2, y0: y0 - 2, w: x1 - x0 + 4, h: y1 - y0 + 4 }, cx, cy, lid,
        vx: 0, vy: 0, rot: 0, sc: 1, revealed: false, lidA: 1, cleared: 0, placed: false, carried: false, lift: 0, flash: 0
      };
      Object.assign(p, this._brokenPose(i, p));
      return p;
    });
  }

  _paintLid(g, i) {
    const s = LID_RES;
    g.save();
    g.scale(s, s);
    const gr = g.createLinearGradient(0, 10, 0, 118);
    gr.addColorStop(0, '#6a3a6e');
    gr.addColorStop(0.55, '#46284f');
    gr.addColorStop(1, '#2a1830');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    let seed = 31 + i * 17;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < 26; k++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '26,12,30' : '120,70,130'}, ${0.25 + rnd() * 0.25})`;
      g.beginPath();
      g.ellipse(rnd() * 128, rnd() * 128, 3 + rnd() * 9, 2 + rnd() * 6, rnd() * 3, 0, TAU);
      g.fill();
    }
    // vết nứt đỏ phát sáng (luật màu Boss: hồng-đỏ trên nền tím đen)
    g.strokeStyle = 'rgba(255, 77, 109, 0.55)';
    g.lineWidth = 1.2;
    for (let k = 0; k < 5; k++) {
      let x = 20 + rnd() * 90;
      let y = 25 + rnd() * 70;
      g.beginPath();
      g.moveTo(x, y);
      for (let j = 0; j < 4; j++) {
        x += rnd() * 14 - 7;
        y += rnd() * 12 - 3;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    // lấp lánh tinh thể
    g.strokeStyle = 'rgba(255,255,255,0.55)';
    g.lineWidth = 1.6;
    g.lineCap = 'round';
    for (let k = 0; k < 7; k++) {
      const x = 15 + rnd() * 100;
      const y = 25 + rnd() * 70;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 5, y - 5);
      g.stroke();
    }
    g.restore();
  }

  _buildTapes() {
    this.tapes = SEAMS.map((pts) => {
      const sp = pts.map(([x, y]) => ({ x: HC.x + (x - 64) * HS, y: HC.y + (y - 66) * HS }));
      const cum = [0];
      for (let k = 1; k < sp.length; k++) cum.push(cum[k - 1] + Math.hypot(sp[k].x - sp[k - 1].x, sp[k].y - sp[k - 1].y));
      return { pts: sp, cum, len: cum[cum.length - 1], prog: 0, active: false, wobble: 0, done: false, stuck: 0 };
    });
    this.tapeIdx = 0;
  }

  // ───────────────────────── tư thế mảnh ─────────────────────────
  // (vx, vy) = tâm nhìn thấy của mảnh trên màn hình
  _homePose(i) {
    const p = this.pieces?.[i];
    const cx = p ? p.cx : 64;
    const cy = p ? p.cy : 66;
    return { vx: HC.x + (cx - 64) * HS, vy: HC.y + (cy - 66) * HS, rot: 0, sc: 1 };
  }

  _brokenPose(i, p) {
    const b = BROKEN[i];
    return { vx: HC.x + (p.cx - 64) * HS + b.dx, vy: HC.y + (p.cy - 66) * HS + b.dy, rot: b.rot, sc: 1 };
  }

  _scatterPose(i) {
    const s = SCATTER[i];
    return { vx: s.x, vy: s.y, rot: s.rot, sc: SCATTER_SC };
  }

  _toLocal(p, x, y) {
    const k = HS * p.sc;
    const dx = x - p.vx;
    const dy = y - p.vy;
    const c = Math.cos(-p.rot);
    const s = Math.sin(-p.rot);
    return { x: (dx * c - dy * s) / k + p.cx, y: (dx * s + dy * c) / k + p.cy };
  }

  _hitPiece(p, x, y, pad = 0) {
    const l = this._toLocal(p, x, y);
    if (pad <= 0) return this.hitCtx.isPointInPath(SHARD_PATHS[p.i], l.x, l.y) && this.hitCtx.isPointInPath(HEART, l.x, l.y);
    return l.x > p.box.x0 - pad && l.x < p.box.x0 + p.box.w + pad && l.y > p.box.y0 - pad && l.y < p.box.y0 + p.box.h + pad;
  }

  // ───────────────────────── tiện ích ─────────────────────────

  _after(sec, fn) {
    this.timers.push({ t: this.time + sec, fn });
  }

  _tween(obj, to, dur, ease = easeOutCubic, done = null) {
    this.tweens = this.tweens.filter((tw) => !(tw.obj === obj && Object.keys(to).some((k) => k in tw.to)));
    const from = {};
    for (const k of Object.keys(to)) from[k] = obj[k];
    this.tweens.push({ obj, from, to, dur, t: 0, ease, done });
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

  _verb(text, y = 150) {
    this._stamp(text, W / 2, y, { size: 60, color: '#ffd166', life: 1.7, burst: true, rise: 0 });
  }

  _hand(kind, life, x, y, extra = {}) {
    this.hands = [{ kind, t: 0, life, x, y, ...extra }];
  }

  _handDrag(i) {
    const p = this.pieces[i];
    const h = this._homePose(i);
    this._hand('drag', 3.4, p.vx, p.vy, { x2: h.vx, y2: h.vy });
  }

  _act() {
    this.lastAction = this.time;
    this.hands = [];
  }

  // ───────────────────────── luồng chơi ─────────────────────────

  _startIntro() {
    this.state = 'intro';
    this.pieces.forEach((p, i) => {
      const target = { vy: p.vy };
      p.vy = -160;
      p.rot += (i - 1) * 0.6;
      const rotTo = BROKEN[i].rot;
      this._after(0.35 + i * 0.32, () => {
        this._tween(p, { vy: target.vy, rot: rotTo }, 0.5, easeOutBack, () => {
          this._shake(6, 0.15);
          this._slot('book_drop');
          this.app.particles?.emitSparkles?.(p.vx, p.vy + 60, 8, '#a98f86');
          if (i === 2) this._stamp(this.S.thud, W / 2, 560, { size: 40, color: '#fffaf3', life: 0.8, burst: true });
        });
      });
    });
    // lõi hồng ló mặt nhìn trộm (cài nhân vật cho cú giật ở đợt 2)
    this._after(1.8, () => this._quickPeek('right', 'smug', 1.2));
    this._after(3.4, () => {
      this.state = 'scratch';
      this.lastAction = this.time;
      this._verb(this.S.scratch);
      const p = this.pieces[0];
      this._hand('circle', 3.2, p.vx, p.vy);
    });
  }

  _quickPeek(side, face, dur) {
    const c = this.core;
    const pose = this._peekPose(side, rand(260, 520));
    c.visible = true;
    c.face = face;
    c.size = 120;
    c.x = pose.fromX;
    c.y = pose.fromY;
    c.rot = pose.rot;
    this._slot('core_peek', { volume: 0.6 });
    this._tween(c, { x: pose.x, y: pose.y }, 0.3, easeOutBack, () => {
      this._after(dur, () => this._tween(c, { x: pose.fromX, y: pose.fromY }, 0.28, easeInOut, () => { c.visible = false; }));
    });
  }

  _peekPose(side, along) {
    if (side === 'left') return { x: 34, y: along, fromX: -90, fromY: along, rot: 0.38 };
    if (side === 'right') return { x: W - 34, y: along, fromX: W + 90, fromY: along, rot: -0.38 };
    return { x: along, y: H - 46, fromX: along, fromY: H + 90, rot: 0 };
  }

  // —— đợt 1: cào ——
  _scratchAt(x0, y0, x1, y1) {
    for (const p of this.pieces) {
      if (p.revealed) continue;
      if (!this._hitPiece(p, x1, y1, 6) && !this._hitPiece(p, x0, y0, 6)) continue;
      const a = this._toLocal(p, x0, y0);
      const b = this._toLocal(p, x1, y1);
      const g = p.lid.getContext('2d');
      g.save();
      g.globalCompositeOperation = 'destination-out';
      g.lineCap = 'round';
      g.lineWidth = ((B().scratchRadius * 2) / (HS * p.sc)) * LID_RES;
      g.beginPath();
      g.moveTo(a.x * LID_RES, a.y * LID_RES);
      g.lineTo(b.x * LID_RES + 0.01, b.y * LID_RES);
      g.stroke();
      g.restore();
      p.dirty = true;
      p.shakeT = 0.08;
      if (Math.random() < 0.35) this.app.particles?.emitSparkles?.(x1, y1, 2, '#46284f');
      if (this.time - (this.lastScratchSound || 0) > 0.12) {
        this.lastScratchSound = this.time;
        this._slot('scratch', { volume: 0.4 });
      }
      this._act();
    }
  }

  _measureLid(p) {
    const g = p.lid.getContext('2d');
    const data = g.getImageData(0, 0, p.lid.width, p.lid.height).data;
    let clear = 0;
    for (const [x, y] of p.samples) {
      const idx = ((Math.round(y * LID_RES) * p.lid.width) + Math.round(x * LID_RES)) * 4 + 3;
      if (data[idx] < 60) clear++;
    }
    p.cleared = clear / Math.max(1, p.samples.length);
    if (p.cleared >= B().scratchDone) this._reveal(p);
  }

  _reveal(p) {
    if (p.revealed) return;
    p.revealed = true;
    p.flash = 1;
    this._tween(p, { lidA: 0 }, 0.35);
    this._slot('photo_reveal');
    this._stamp(this.S.ting, p.vx, p.vy - 80, { size: 40, color: '#ffd166', life: 0.9, burst: true });
    this.app.particles?.emitSparkles?.(p.vx, p.vy, 20, '#ffd166');
    this._shake(4, 0.12);
    this.drag = null;
    this._after(0.5, () => this._openZoom(p.i));
  }

  _openZoom(i) {
    const p = this.pieces[i];
    this.zoom = { i, t: 0, k: 0, fromX: p.vx, fromY: p.vy, closing: false };
    this.state = 'zoom';
    this._slot('photo_zoom', { volume: 0.6 });
    this._tween(this.zoom, { k: 1 }, 0.5, easeOutBack);
  }

  _closeZoom() {
    const z = this.zoom;
    if (!z || z.closing || z.t < B().photoMinView) return;
    z.closing = true;
    this._act();
    this._tween(z, { k: 0 }, 0.35, easeInOut, () => {
      this.zoom = null;
      const revealed = this.pieces.filter((q) => q.revealed).length;
      if (revealed >= 3) {
        this.state = 'scatter';
        this._after(0.4, () => this._startAssemble());
      } else {
        this.state = 'scratch';
        // lõi hồng ló mặt rình (đỏ mặt dần)
        this._after(0.5, () => this._quickPeek(revealed === 1 ? 'left' : 'right', revealed === 1 ? 'shy' : 'fluster', 1.3));
      }
    });
  }

  // —— đợt 2: ghép ——
  _startAssemble() {
    this._tween(this, { outlineA: 1 }, 0.6);
    this.pieces.forEach((p, i) => this._tween(p, this._scatterPose(i), 0.8, easeOutBack));
    this._after(0.9, () => {
      this.state = 'assemble';
      this.lastAction = this.time;
      this._verb(this.S.fit);
      this._handDrag(0);
    });
  }

  _place(i, instant = false) {
    const p = this.pieces[i];
    p.placed = true;
    p.carried = false;
    p.lift = 0;
    const h = this._homePose(i);
    if (instant) Object.assign(p, h);
    else this._tween(p, h, 0.18, easeOutBack);
    p.flash = 1;
    if (!instant) {
      this.stats.snaps++;
      this._slot('piece_snap');
      this._stamp(this.S.snap, h.vx, h.vy - 40, { size: 36, color: '#ffd166', life: 0.7, burst: true });
      this._shake(5, 0.12);
      this.app.particles?.emitSparkles?.(h.vx, h.vy, 14, '#ffd166');
    }
    const placed = this.pieces.filter((q) => q.placed).length;
    if (!instant && placed === 2 && !this.snatched) this._after(0.5, () => this._startSnatch());
    if (!instant && placed === 3) this._after(0.8, () => this._startTape());
  }

  // —— bất ngờ: lõi hồng giật mảnh ——
  _startSnatch() {
    const idx = this.pieces.findIndex((q) => !q.placed);
    if (idx < 0 || this.snatched) return;
    this.snatched = true;
    this.state = 'snatch';
    const p = this.pieces[idx];
    if (this.drag?.i === idx) {
      this.drag = null;
      p.lift = 0;
    }
    this.snatchIdx = idx;
    const c = this.core;
    c.visible = true;
    c.face = 'laugh';
    c.size = 120;
    c.rot = -0.2;
    c.x = W + 90;
    c.y = p.vy - 30;
    this._slot('core_snatch');
    this._tween(c, { x: p.vx + 40, y: p.vy - 40 }, 0.42, easeOutCubic, () => {
      p.carried = true;
      this._stamp(this.S.snatch, c.x, c.y - 70, { size: 48, color: '#ff8fab', life: 0.9, burst: true });
      this._shake(6, 0.2);
      this._tween(c, { x: -120, y: 430, rot: 0.3 }, 0.55, (t) => t * t, () => {
        c.visible = false;
        this.catches = 0;
        this._after(0.5, () => this._nextPeek(true));
      });
    });
  }

  _nextPeek(first = false) {
    if (this.state !== 'snatch') return;
    const sides = ['left', 'right', 'bottom'].filter((s) => s !== this.peek?.side);
    const side = sides[Math.floor(Math.random() * sides.length)];
    const along = side === 'bottom' ? rand(90, 300) : rand(240, 640);
    const pose = this._peekPose(side, along);
    const c = this.core;
    c.visible = true;
    c.face = Math.random() < 0.5 ? 'smug' : 'laugh';
    c.x = pose.fromX;
    c.y = pose.fromY;
    c.rot = pose.rot;
    this.peek = { side, pose, out: false, hit: false };
    this.stats.peeks++;
    this._slot('core_peek', { volume: 0.55 });
    this._tween(c, { x: pose.x, y: pose.y }, 0.26, easeOutBack, () => {
      if (!this.peek || this.peek.hit) return;
      this.peek.out = true;
      if (first) {
        this._verb(this.S.tap);
        this._hand('tap', 2.2, pose.x, pose.y);
      }
      const my = this.peek;
      this._after(B().peekSeconds + (first ? 1.2 : 0), () => {
        if (this.peek !== my || my.hit) return;
        this._hidePeek(false);
      });
    });
  }

  _hidePeek(hit) {
    const c = this.core;
    const pose = this.peek.pose;
    this.peek.out = false;
    this._tween(c, { x: pose.fromX, y: pose.fromY }, hit ? 0.18 : 0.28, easeInOut, () => {
      c.visible = false;
      if (this.state !== 'snatch') return;
      const [a, b] = B().peekGap;
      this._after(rand(a, b), () => this._nextPeek(false));
    });
  }

  _tryCatch(x, y) {
    const c = this.core;
    if (!this.peek || this.peek.hit || !c.visible) return false;
    if (Math.hypot(x - c.x, y - c.y) > 82) {
      this.stats.misses++;
      return false;
    }
    this.peek.hit = true;
    this.catches++;
    this.stats.catches++;
    this._act();
    c.face = 'hurt';
    c.hurt = 1;
    this._slot('core_caught');
    this._stamp(this.S.caught, c.x + (c.x > W / 2 ? -60 : c.x < 60 ? 60 : 0), c.y - 70, { size: 44, color: '#ffd166', life: 0.8, burst: true });
    this._shake(7, 0.18);
    this.app.particles?.emitSparkles?.(c.x, c.y, 12, '#ff8fab');
    if (this.catches >= B().catchesNeeded) {
      this.state = 'give';
      this._after(0.45, () => this._giveBack());
    } else {
      this._after(0.25, () => this._hidePeek(true));
    }
    return true;
  }

  _giveBack() {
    const c = this.core;
    const p = this.pieces[this.snatchIdx];
    this.peek = null;
    this.tweens = this.tweens.filter((tw) => tw.obj !== c);
    c.visible = true;
    c.face = 'shy';
    c.rot = 0;
    c.x = W / 2;
    c.y = H + 100;
    c.size = 140;
    this._tween(c, { y: 560 }, 0.5, easeOutBack, () => {
      this._slot('core_give');
      this._stamp(this.S.hmph, c.x + 70, c.y - 80, { size: 52, color: '#ff8fab', life: 1.3, burst: true });
      this._after(0.9, () => {
        p.carried = false;
        p.vx = c.x - 50;
        p.vy = c.y + 10;
        this._tween(p, this._scatterPose(this.snatchIdx), 0.5, easeOutBack);
        c.face = 'fluster';
        this._after(0.5, () => {
          this._tween(c, { y: -140, rot: 0.2 }, 0.6, (t) => t * t, () => { c.visible = false; });
          this.state = 'assemble';
          this.lastAction = this.time;
          this._after(0.6, () => this._handDrag(this.snatchIdx));
        });
      });
    });
  }

  // —— đợt 3: dán băng ——
  _startTape() {
    this.state = 'tape';
    this.tapeIdx = this.tapes.findIndex((t) => !t.done);
    this._tween(this, { outlineA: 0 }, 0.5);
    this.lastAction = this.time;
    this._verb(this.S.tape);
    this._handTape();
  }

  _handTape() {
    const t = this.tapes[this.tapeIdx];
    if (t) this._hand('path', 3.4, t.pts[0].x, t.pts[0].y, { pts: t.pts });
  }

  _closestOnTape(t, x, y) {
    let best = { d: Infinity, s: 0, x: 0, y: 0 };
    for (let k = 1; k < t.pts.length; k++) {
      const a = t.pts[k - 1];
      const b = t.pts[k];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const L2 = dx * dx + dy * dy;
      const u = clamp(((x - a.x) * dx + (y - a.y) * dy) / L2, 0, 1);
      const px = a.x + dx * u;
      const py = a.y + dy * u;
      const d = Math.hypot(x - px, y - py);
      if (d < best.d) best = { d, s: t.cum[k - 1] + Math.sqrt(L2) * u, x: px, y: py };
    }
    return best;
  }

  _tapeAt(s, t) {
    for (let k = 1; k < t.pts.length; k++) {
      if (s <= t.cum[k] || k === t.pts.length - 1) {
        const a = t.pts[k - 1];
        const b = t.pts[k];
        const u = clamp((s - t.cum[k - 1]) / (t.cum[k] - t.cum[k - 1]), 0, 1);
        return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), ang: Math.atan2(b.y - a.y, b.x - a.x) };
      }
    }
    return { ...t.pts[0], ang: 0 };
  }

  _updateTape(dt) {
    const t = this.tapes[this.tapeIdx];
    if (!t || t.done || !t.active) return;
    if (!this.pointer.down) {
      // thả tay giữa chừng: băng dính tới đó, kéo tiếp từ đầu băng
      t.active = false;
      return;
    }
    const c = this._closestOnTape(t, this.pointer.x, this.pointer.y);
    if (c.d > B().tapeTolerance) t.wobble += dt;
    else {
      t.wobble = Math.max(0, t.wobble - dt * 2);
      if (c.s > t.prog && c.s < t.prog + 70) {
        const before = t.prog;
        t.prog = c.s;
        if (Math.floor(before / 40) !== Math.floor(t.prog / 40)) this._slot('tape_pull', { volume: 0.45 });
      }
    }
    if (t.wobble > B().tapeWobbleSeconds) {
      this._wrinkle(t);
      return;
    }
    if (t.prog >= t.len - 10) {
      t.prog = t.len;
      t.done = true;
      t.active = false;
      t.stuck = 1;
      this._slot('tape_stick');
      const m = this._tapeAt(t.len / 2, t);
      this._stamp(this.S.stick, m.x + 60, m.y, { size: 38, color: '#ffd166', life: 0.8, burst: true });
      this._shake(4, 0.12);
      this.app.particles?.emitSparkles?.(m.x, m.y, 16, '#ff8fab');
      this.tapeIdx = this.tapes.findIndex((q) => !q.done);
      if (this.tapeIdx < 0) this._after(0.7, () => this._startHold());
      else this._after(0.6, () => this._handTape());
    }
  }

  _wrinkle(t) {
    const tip = this._tapeAt(t.prog, t);
    this.crumples.push({ x: tip.x, y: tip.y, vx: rand(-60, 60), vy: -180, rot: 0, vr: rand(-6, 6), len: Math.max(30, t.prog * 0.4), life: 1.2, age: 0 });
    this.stats.wrinkles++;
    t.prog = 0;
    t.active = false;
    t.wobble = 0;
    this._slot('tape_wrinkle');
    this._stamp(this.S.wrinkle, tip.x, tip.y - 40, { size: 40, color: '#ff8fab', life: 0.9, burst: true });
    this._shake(5, 0.15);
    this.app.engine?.flash?.('#ff4d4d', 0.12);
    this._after(0.8, () => this._handTape());
  }

  // —— cao trào: giữ tim ——
  _startHold() {
    this.state = 'hold';
    this.lastAction = this.time;
    this._tween(this, { ecgAlpha: 1 }, 0.6);
    this._verb(this.S.hold);
    this._hand('hold', 3, HC.x, HC.y);
    const c = this.core;
    c.visible = true;
    c.face = 'fluster';
    c.size = 110;
    c.rot = 0;
    c.x = W / 2 + 92;
    c.y = -80;
  }

  _updateHold(dt) {
    const h = this.hold;
    const holding = this.pointer.down && Math.hypot(this.pointer.x - HC.x, this.pointer.y - HC.y) < 150;
    if (holding && !h.holding) this._act();
    h.holding = holding;
    if (holding) h.p = Math.min(1, h.p + dt / B().holdSeconds);
    else h.p = Math.max(0, h.p - dt * B().holdDecay);
    this.app.audio.setBgmLevel('scrapbookHold', lerp(1, BGM_MIX.holdFloor, h.p), 0);
    if (holding) {
      h.beatT -= dt;
      if (h.beatT <= 0) {
        h.beatT = lerp(0.8, 0.26, h.p);
        h.pulse = 1;
        this.ecgSpike = 1;
        this._slot('heart_beat', { volume: 0.5 + h.p * 0.4 });
        try { navigator.vibrate?.(20 + Math.round(h.p * 30)); } catch { /* không rung được thì thôi */ }
        if (h.p > 0.35 && Math.random() < 0.5) this._stamp(this.S.beat, HC.x + rand(-120, 120), HC.y - 150, { size: 30, color: '#ff8fab', life: 0.6 });
      }
    }
    // lõi hồng ló xuống từ mép trên, đỏ mặt dần theo nhịp
    const c = this.core;
    c.y = lerp(c.y, lerp(-80, 96, h.p), 1 - Math.exp(-6 * dt));
    c.face = h.p > 0.6 ? 'shy' : 'fluster';
    if (h.p >= 1) this._alive();
  }

  _alive() {
    this.state = 'alive';
    this.hands = [];
    const c = this.core;
    this._slot('heart_alive');
    this._tween(c, { x: HC.x, y: HC.y + 6, size: 150, rot: 0 }, 0.7, easeOutBack, () => {
      c.face = 'shy';
      c.bounce = 1;
      this._shake(10, 0.35);
      this.app.engine?.flash?.('#fff0f6', 0.35);
      this.app.particles?.emitHearts?.(HC.x, HC.y, 26);
      this.app.particles?.emitConfetti?.(HC.x, HC.y - 60, 30);
      this._stamp(this.S.beat, W / 2, HC.y - 190, { size: 64, color: '#ff6b9d', life: 1.6, burst: true, rise: 0 });
      this._tween(this, { glow: 1 }, 0.8);
      this._after(2.4, () => {
        this.state = 'foldReady';
        this.lastAction = this.time;
        this._verb(this.S.fold, 720);
        this._hand('swipe', 3, W / 2 + 90, 650);
      });
    });
  }

  _startFold() {
    this.state = 'fold';
    this._act();
    this.fold = { k: 0 };
    this._slot('book_close');
    this._tween(this.fold, { k: 1 }, 0.85, easeInOut, () => {
      this.state = 'closed';
      this._shake(9, 0.25);
      this._stamp(this.S.thud, W / 2, 700, { size: 50, color: '#fffaf3', life: 1, burst: true });
      this.app.particles?.emitHearts?.(W / 2, 420, 14);
      this._after(1.4, () => {
        this.state = 'closedReady';
        this._hand('tap', 4, W / 2, 470);
      });
    });
  }

  _finish() {
    if (this.done) return;
    this.done = true;
    this.stats.total = +this.time.toFixed(1);
    console.info('[Scrapbook] xong', JSON.stringify(this.stats));
    this.app.scenes.goTo(SCENE_KEYS.ENDING_LETTER);
  }

  // ───────────────────────── input ─────────────────────────

  _bindInputs() {
    this._unsubs.push(
      this.app.input.onPointerDown((pt) => this._onDown(pt)),
      this.app.input.onPointerMove((pt) => this._onMove(pt)),
      this.app.input.onPointerUp((pt) => this._onUp(pt))
    );
  }

  _onDown({ x, y }) {
    this.pointer = { x, y, down: true, sx: x, sy: y, lx: x, ly: y };
    if (this.state === 'zoom') {
      this._closeZoom();
      return;
    }
    if (this.state === 'scratch') {
      this._scratchAt(x, y, x + 0.5, y);
      return;
    }
    if (this.state === 'assemble') {
      for (let k = this.pieces.length - 1; k >= 0; k--) {
        const p = this.pieces[k];
        if (p.placed || p.carried || !this._hitPiece(p, x, y, 10)) continue;
        this.drag = { i: k, ox: p.vx - x, oy: p.vy - y };
        this.tweens = this.tweens.filter((tw) => tw.obj !== p);
        this._tween(p, { sc: 1 }, 0.15);
        p.lift = 1;
        this._slot('piece_pick', { volume: 0.5 });
        this._act();
        // mảnh đang kéo vẽ trên cùng
        this.order = [...this.pieces.filter((q) => q !== p), p];
        return;
      }
      return;
    }
    if (this.state === 'snatch') {
      this._tryCatch(x, y);
      return;
    }
    if (this.state === 'tape') {
      const t = this.tapes[this.tapeIdx];
      if (!t || t.done) return;
      const tip = this._tapeAt(t.prog, t);
      if (Math.hypot(x - tip.x, y - tip.y) < 48) {
        t.active = true;
        t.wobble = 0;
        this._act();
      }
      return;
    }
    if (this.state === 'closedReady') this._finish();
  }

  _onMove({ x, y, isDown }) {
    const pt = this.pointer;
    if (!isDown && !pt.down) return;
    const lx = pt.lx ?? x;
    const ly = pt.ly ?? y;
    pt.x = x;
    pt.y = y;
    pt.lx = x;
    pt.ly = y;
    if (this.state === 'scratch') this._scratchAt(lx, ly, x, y);
    if (this.state === 'assemble' && this.drag) {
      const p = this.pieces[this.drag.i];
      p.vx = x + this.drag.ox;
      p.vy = y + this.drag.oy;
      p.rot *= 0.8;
    }
  }

  _onUp({ x, y } = {}) {
    const pt = this.pointer;
    const dx = (x ?? pt.x) - (pt.sx ?? 0);
    pt.down = false;
    if (this.state === 'assemble' && this.drag) {
      const i = this.drag.i;
      const p = this.pieces[i];
      this.drag = null;
      p.lift = 0;
      const h = this._homePose(i);
      if (Math.hypot(p.vx - h.vx, p.vy - h.vy) < B().snapDist) this._place(i);
      else {
        this.stats.misses++;
        this._tween(p, this._scatterPose(i), 0.35, easeOutBack);
      }
    }
    if (this.state === 'foldReady' && Math.abs(dx) > 60) this._startFold();
  }

  // ───────────────────────── update ─────────────────────────

  update(dt) {
    this.time += dt;
    const due = this.timers.filter((t) => t.t <= this.time);
    this.timers = this.timers.filter((t) => t.t > this.time);
    due.forEach((t) => t.fn());

    for (const tw of this.tweens) {
      tw.t += dt;
      const k = tw.ease(clamp(tw.t / tw.dur, 0, 1));
      for (const key of Object.keys(tw.to)) tw.obj[key] = lerp(tw.from[key], tw.to[key], k);
    }
    const ended = this.tweens.filter((tw) => tw.t >= tw.dur);
    this.tweens = this.tweens.filter((tw) => tw.t < tw.dur);
    ended.forEach((tw) => tw.done?.());

    for (const s of this.stamps) s.age += dt;
    this.stamps = this.stamps.filter((s) => s.age < s.life);
    for (const h of this.hands) h.t += dt;
    this.hands = this.hands.filter((h) => h.t < h.life);
    for (const c of this.crumples) {
      c.age += dt;
      c.vy += 700 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.vr * dt;
    }
    this.crumples = this.crumples.filter((c) => c.age < c.life);

    for (const p of this.pieces) {
      p.flash = Math.max(0, p.flash - dt * 2.5);
      p.shakeT = Math.max(0, (p.shakeT || 0) - dt);
      if (p.dirty && this.time - (p.measuredAt || 0) > 0.12) {
        p.dirty = false;
        p.measuredAt = this.time;
        this._measureLid(p);
      }
    }
    if (this.state === 'scratch') this.stats.scratchSec += dt;
    if (this.zoom) this.zoom.t += dt;

    const c = this.core;
    c.bounce = Math.max(0, c.bounce - dt * 1.5);
    c.hurt = Math.max(0, c.hurt - dt * 3);
    const carried = this.pieces.find((q) => q.carried);
    if (carried) {
      carried.vx = c.x + (c.x < W / 2 ? 46 : -46);
      carried.vy = c.y + 20;
      carried.sc = 0.42;
      carried.rot = Math.sin(this.time * 6) * 0.2;
    }

    if (this.state === 'tape') this._updateTape(dt);
    if (this.state === 'hold') this._updateHold(dt);
    this.hold.pulse = Math.max(0, this.hold.pulse - dt * 3.2);
    // nét bút nhịp tim (chạy dưới trang)
    this.ecg.shift();
    let v = 0;
    if (this.ecgSpike > 0) {
      const ph = 1 - this.ecgSpike;
      v = ph < 0.25 ? -ph * 4 : ph < 0.5 ? (ph - 0.25) * 8 - 1 : ph < 0.7 ? 1 - (ph - 0.5) * 6 : 0;
      this.ecgSpike = Math.max(0, this.ecgSpike - dt * 6);
    }
    this.ecg.push(v + Math.sin(this.time * 9) * 0.03);

    // gợi ý khi đứng yên
    const idle = this.time - this.lastAction;
    if (idle > B().hintIdle && this.hands.length === 0) {
      this.lastAction = this.time;
      if (this.state === 'scratch') {
        const p = this.pieces.find((q) => !q.revealed);
        if (p) this._hand('circle', 3, p.vx, p.vy);
      } else if (this.state === 'assemble') {
        const k = this.pieces.findIndex((q) => !q.placed && !q.carried);
        if (k >= 0) this._handDrag(k);
      } else if (this.state === 'tape') this._handTape();
      else if (this.state === 'hold') this._hand('hold', 3, HC.x, HC.y);
      else if (this.state === 'foldReady') this._hand('swipe', 3, W / 2 + 90, 650);
    }
  }

  // ───────────────────────── vẽ ─────────────────────────

  render(ctx) {
    ctx.drawImage(this.bg, 0, 0, W, H);
    if (this.fold && this.fold.k >= 1) {
      this._renderCover(ctx, 1);
    } else {
      this._renderPage(ctx);
      if (this.fold) this._renderCover(ctx, this.fold.k);
    }
    this._renderZoom(ctx);
    this._renderStamps(ctx);
    this._renderHands(ctx);
  }

  _renderPage(ctx) {
    // khuôn tim nét đứt (đợt ghép)
    if (this.outlineA > 0.01) {
      ctx.save();
      ctx.globalAlpha = this.outlineA;
      ctx.translate(HC.x, HC.y);
      ctx.scale(HS, HS);
      ctx.translate(-64, -66);
      ctx.fillStyle = 'rgba(255, 143, 171, 0.16)';
      ctx.fill(HEART);
      ctx.setLineDash([5, 4]);
      ctx.lineDashOffset = -this.time * 6;
      ctx.lineWidth = 3 / HS;
      ctx.strokeStyle = '#7a5650';
      ctx.stroke(HEART);
      ctx.restore();
    }
    // quầng sáng khi tim sống lại
    const glow = Math.max(this.glow, this.hold.p * 0.7);
    if (glow > 0) {
      const r = 200 + this.hold.pulse * 30;
      const g = ctx.createRadialGradient(HC.x, HC.y, 20, HC.x, HC.y, r);
      g.addColorStop(0, `rgba(255, 143, 171, ${0.5 * glow})`);
      g.addColorStop(1, 'rgba(255, 143, 171, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(HC.x - r, HC.y - r, r * 2, r * 2);
    }
    const pulse = 1 + this.hold.pulse * 0.06 + (this.state === 'alive' || this.state === 'foldReady' ? Math.sin(this.time * 5) * 0.015 : 0);
    ctx.save();
    ctx.translate(HC.x, HC.y);
    ctx.scale(pulse, pulse);
    ctx.translate(-HC.x, -HC.y);
    const order = this.order || this.pieces;
    for (const p of order) if (!p.carried) this._renderPiece(ctx, p);
    for (let k = 0; k < this.tapes.length; k++) this._renderTape(ctx, this.tapes[k], k);
    ctx.restore();
    this._renderEcg(ctx);
    for (const c of this.crumples) this._renderCrumple(ctx, c);
    this._renderCore(ctx);
    const carried = this.pieces.find((q) => q.carried);
    if (carried && this.core.visible) this._renderPiece(ctx, carried);
  }

  _renderPiece(ctx, p) {
    const k = HS * p.sc;
    const jig = p.shakeT > 0 ? rand(-1.5, 1.5) : 0;
    ctx.save();
    ctx.translate(p.vx + jig, p.vy - p.lift * 6);
    ctx.rotate(p.rot);
    // bóng đổ (đồ giấy tách lớp bằng bóng mềm)
    ctx.save();
    ctx.translate(4 + p.lift * 6, 6 + p.lift * 10);
    ctx.scale(k, k);
    ctx.translate(-p.cx, -p.cy);
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = INK;
    ctx.save();
    ctx.clip(SHARD_PATHS[p.i]);
    ctx.fill(HEART);
    ctx.restore();
    ctx.restore();
    ctx.scale(k, k);
    ctx.translate(-p.cx, -p.cy);
    ctx.save();
    ctx.clip(SHARD_PATHS[p.i]);
    ctx.clip(HEART);
    // ảnh kỷ niệm (phủ kín khung mảnh)
    const ph = this.photos[p.i];
    const bx = p.box;
    ctx.fillStyle = '#fffaf3';
    ctx.fillRect(bx.x0, bx.y0, bx.w, bx.h);
    if (p.revealed || p.lidA < 1 || p.cleared > 0 || this.state === 'scratch') {
      const cr = memeCrop(ph.img, bx.w, bx.h, ph.focus);
      ctx.drawImage(ph.img, cr.sx, cr.sy, cr.sw, cr.sh, bx.x0, bx.y0, bx.w, bx.h);
    }
    // lớp vỏ đen để cào
    if (p.lidA > 0.01) {
      ctx.globalAlpha = p.lidA;
      ctx.drawImage(p.lid, 0, 0, 128, 128);
      ctx.globalAlpha = 1;
    }
    if (p.flash > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${p.flash * 0.7})`;
      ctx.fillRect(bx.x0, bx.y0, bx.w, bx.h);
    }
    ctx.restore();
    // viền: mảnh đã lộ ảnh = viền trắng cắt bế + mực; còn vỏ = mực tím
    ctx.save();
    ctx.clip(SHARD_PATHS[p.i]);
    ctx.lineJoin = 'round';
    if (p.revealed) {
      ctx.lineWidth = 9 / k;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke(HEART);
    }
    ctx.restore();
    ctx.save();
    const clipPath = new Path2D();
    clipPath.addPath(HEART);
    ctx.clip(HEART);
    ctx.lineWidth = (p.revealed ? 7 : 4) / k;
    ctx.strokeStyle = p.revealed ? '#ffffff' : INK;
    ctx.stroke(SHARD_PATHS[p.i]);
    ctx.restore();
    ctx.save();
    ctx.clip(SHARD_PATHS[p.i]);
    ctx.lineWidth = 3.2 / k;
    ctx.strokeStyle = INK;
    ctx.stroke(HEART);
    ctx.restore();
    // vùng đang chờ cào: viền sáng nhấp nháy
    if (this.state === 'scratch' && !p.revealed) {
      ctx.save();
      ctx.clip(HEART);
      ctx.globalAlpha = 0.35 + Math.sin(this.time * 4 + p.i) * 0.25;
      ctx.lineWidth = 3 / k;
      ctx.strokeStyle = '#ffd166';
      ctx.stroke(SHARD_PATHS[p.i]);
      ctx.restore();
    }
    ctx.restore();
  }

  _renderTape(ctx, t, k) {
    const active = k === this.tapeIdx && this.state === 'tape';
    if (active && !t.done) {
      // đường chỉ dẫn nét đứt dọc vết nứt + đầu băng nhấp nháy
      ctx.save();
      ctx.setLineDash([6, 7]);
      ctx.lineDashOffset = -this.time * 20;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.85)';
      ctx.beginPath();
      t.pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.stroke();
      ctx.restore();
      const tip = this._tapeAt(t.prog, t);
      const end = t.pts[t.pts.length - 1];
      ctx.save();
      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(end.x, end.y, 9, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 0.5 + Math.sin(this.time * 6) * 0.3;
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#fffaf3';
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, 24 + Math.sin(this.time * 6) * 4, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    if (t.prog <= 1) {
      if (active) this._drawTapeRoll(ctx, t.pts[0].x, t.pts[0].y, this._tapeAt(0, t).ang);
      return;
    }
    // băng washi: dải hồng trong mờ + chấm trắng + mép răng cưa
    const pts = [];
    const step = 6;
    for (let s = 0; s <= t.prog; s += step) pts.push(this._tapeAt(s, t));
    pts.push(this._tapeAt(t.prog, t));
    const wob = t.active && t.wobble > 0 ? Math.sin(this.time * 60) * t.wobble * 20 : 0;
    ctx.save();
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p.x + wob, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.lineWidth = 32;
    ctx.strokeStyle = 'rgba(61, 35, 38, 0.15)';
    ctx.translate(2, 3);
    ctx.stroke();
    ctx.translate(-2, -3);
    ctx.strokeStyle = t.done ? 'rgba(255, 143, 171, 0.86)' : 'rgba(255, 143, 171, 0.72)';
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    for (let s = 8; s < t.prog - 4; s += 14) {
      const p = this._tapeAt(s, t);
      const nx = -Math.sin(p.ang);
      const ny = Math.cos(p.ang);
      const off = ((s / 14) | 0) % 2 ? 7 : -7;
      ctx.beginPath();
      ctx.arc(p.x + nx * off + wob, p.y + ny * off, 2.6, 0, TAU);
      ctx.fill();
    }
    if (t.stuck > 0) {
      ctx.globalAlpha = t.stuck;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 32;
      ctx.stroke();
      t.stuck = Math.max(0, t.stuck - 0.04);
    }
    ctx.restore();
    if (!t.done) {
      const tip = this._tapeAt(t.prog, t);
      this._drawTapeRoll(ctx, tip.x + wob, tip.y, tip.ang);
    }
  }

  _drawTapeRoll(ctx, x, y, ang) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = '#ff8fab';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(10, 0, 12, 20, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ecd3ad';
    ctx.beginPath();
    ctx.ellipse(10, 0, 5, 9, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _renderCrumple(ctx, c) {
    ctx.save();
    ctx.globalAlpha = clamp((c.life - c.age) / 0.3, 0, 1);
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = 'rgba(255, 143, 171, 0.85)';
    ctx.strokeStyle = '#c75b7a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const r = 14 + Math.min(20, c.len * 0.1);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      const rr = r * (i % 2 ? 0.65 : 1);
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _renderEcg(ctx) {
    if (this.ecgAlpha <= 0.01) return;
    const x0 = 52;
    const x1 = 338;
    const y = 600;
    ctx.save();
    ctx.globalAlpha = this.ecgAlpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    this.ecg.forEach((v, i) => {
      const x = lerp(x0, x1, i / (this.ecg.length - 1));
      const yy = y - v * 46;
      if (i) ctx.lineTo(x, yy);
      else ctx.moveTo(x, yy);
    });
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#fffaf3';
    ctx.stroke();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#ff6b9d';
    ctx.stroke();
    // đầu bút
    const vy = y - this.ecg[this.ecg.length - 1] * 46;
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(x1, vy, 5, 0, TAU);
    ctx.fill();
    // vòng tiến độ giữ tim
    if (this.state === 'hold' && this.hold.p > 0) {
      ctx.lineWidth = 8;
      ctx.strokeStyle = 'rgba(61, 35, 38, 0.2)';
      ctx.beginPath();
      ctx.arc(HC.x, HC.y, 158, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = '#ff6b9d';
      ctx.beginPath();
      ctx.arc(HC.x, HC.y, 158, -Math.PI / 2, -Math.PI / 2 + this.hold.p * TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  _renderCore(ctx) {
    const c = this.core;
    if (!c.visible) return;
    const s = 1 + c.bounce * 0.12 * Math.sin(this.time * 18);
    const sq = 1 - c.hurt * 0.2;
    this._drawCore(ctx, c.x, c.y + Math.sin(this.time * 3) * 3, c.size, c.face, c.rot, s / sq, s * sq);
  }

  _drawCore(ctx, x, y, heartW, face, rot = 0, sx = 1, sy = 1) {
    const art = this.art;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(sx, sy);
    if (art.pink && art.box) {
      const bx = art.box;
      const k = heartW / bx.w;
      const cxImg = bx.x0 + bx.w / 2;
      const cyImg = bx.y0 + bx.h * (46 / 92);
      ctx.drawImage(art.pink, -cxImg * k, -cyImg * k, art.pink.width * k, art.pink.height * k);
      const img = art.faces[face] || art.faces.shy;
      if (img) {
        const fw = heartW * 0.66;
        const fh = fw * (img.height / img.width);
        ctx.drawImage(img, -fw / 2, -fh / 2 + heartW * 0.04, fw, fh);
      }
    } else {
      // dự phòng: tim hồng sticker tự vẽ
      const k = heartW / 100;
      ctx.save();
      ctx.scale(k, k);
      ctx.translate(-64, -66);
      ctx.fillStyle = '#ff8fab';
      ctx.fill(HEART);
      ctx.lineWidth = 7;
      ctx.strokeStyle = INK;
      ctx.stroke(HEART);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(50, 60, 5, 7, 0, 0, TAU);
      ctx.ellipse(78, 60, 5, 7, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 8, 68, 0.45)';
      ctx.beginPath();
      ctx.ellipse(40, 74, 8, 5, 0, 0, TAU);
      ctx.ellipse(88, 74, 8, 5, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  _renderZoom(ctx) {
    const z = this.zoom;
    if (!z) return;
    const k = clamp(z.k, 0, 1.2);
    const ph = this.photos[z.i];
    const mem = this.memories[z.i] || {};
    ctx.save();
    ctx.fillStyle = `rgba(61, 35, 38, ${0.45 * clamp(z.k, 0, 1)})`;
    ctx.fillRect(0, 0, W, H);
    const cx = lerp(z.fromX, W / 2, clamp(z.k, 0, 1));
    const cy = lerp(z.fromY, 420, clamp(z.k, 0, 1));
    const fw = 316;
    const caption = (mem.caption || '').trim();
    const pw = fw - 32;
    const phH = Math.round((pw * 4) / 3); // ảnh điện thoại thường dọc 3:4
    const fh = 16 + phH + (caption ? 62 : 24);
    ctx.translate(cx, cy);
    ctx.rotate(-0.04 + (1 - clamp(z.k, 0, 1)) * 0.3);
    ctx.scale(Math.max(0.05, k), Math.max(0.05, k));
    // polaroid
    ctx.fillStyle = 'rgba(61, 35, 38, 0.3)';
    this._rr(ctx, -fw / 2 + 6, -fh / 2 + 9, fw, fh, 6);
    ctx.fill();
    ctx.fillStyle = '#fffdf7';
    this._rr(ctx, -fw / 2, -fh / 2, fw, fh, 6);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();
    const px = -pw / 2;
    const py = -fh / 2 + 16;
    const cr = memeCrop(ph.img, pw, phH, ph.focus);
    ctx.drawImage(ph.img, cr.sx, cr.sy, cr.sw, cr.sh, px, py, pw, phH);
    ctx.lineWidth = 2;
    ctx.strokeRect(px, py, pw, phH);
    if (caption) {
      ctx.font = '600 20px Mali, sans-serif';
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(caption, 0, py + phH + 32, pw);
    }
    // băng dính trên đầu
    this._washi(ctx, 0, -fh / 2 - 2, 120, 32, 0.06, 'rgba(255, 143, 171, 0.85)');
    ctx.restore();
    // chạm để cất ảnh
    if (z.t > B().photoMinView && !z.closing) {
      ctx.save();
      ctx.globalAlpha = 0.6 + Math.sin(this.time * 5) * 0.3;
      this._drawHandAt(ctx, W / 2 + 130, 700, (Math.sin(this.time * 10) + 1) / 2);
      ctx.restore();
    }
  }

  _renderCover(ctx, k) {
    const P = PAGE;
    const w = P.w * k;
    ctx.save();
    // bìa sổ vải hồng quét từ gáy sang
    ctx.fillStyle = 'rgba(61, 35, 38, 0.25)';
    this._rr(ctx, P.x + 6, P.y + 9, Math.max(20, w), P.h, 16);
    ctx.fill();
    const g = ctx.createLinearGradient(P.x, 0, P.x + Math.max(20, w), 0);
    g.addColorStop(0, '#c9456e');
    g.addColorStop(0.2, '#ff6b9d');
    g.addColorStop(1, '#ff8fab');
    ctx.fillStyle = g;
    this._rr(ctx, P.x - 4, P.y - 4, Math.max(20, w + 8), P.h + 8, 16);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    if (k >= 1) {
      // khâu viền
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(255, 250, 243, 0.8)';
      this._rr(ctx, P.x + 12, P.y + 12, P.w - 24, P.h - 24, 10);
      ctx.stroke();
      ctx.setLineDash([]);
      // nhãn sticker: trái tim đã vá + lõi hồng
      const bob = Math.sin(this.time * 2) * 3;
      ctx.save();
      ctx.translate(W / 2, 400 + bob);
      ctx.rotate(-0.04);
      ctx.fillStyle = '#fffaf3';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      this._rr(ctx, -130, -130, 260, 250, 22);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(W / 2, 392 + bob);
      ctx.scale(0.72, 0.72);
      ctx.translate(-HC.x, -HC.y);
      for (const p of this.pieces) this._renderPiece(ctx, p);
      for (let i = 0; i < this.tapes.length; i++) this._renderTape(ctx, this.tapes[i], i);
      this._drawCore(ctx, HC.x, HC.y + 6, 150, 'shy');
      ctx.restore();
      const A = this.app.assets;
      ctx.drawImage(A.getImage('crab_happy'), 52, 640, 110, 110);
      ctx.drawImage(A.getImage('goat_lazy'), 226, 632, 120, 120);
      this._washi(ctx, W / 2 + 112, 278, 100, 28, 0.7, 'rgba(255, 209, 102, 0.9)');
    }
    ctx.restore();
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

  _burst(ctx, rx, ry, seed) {
    const n = 16;
    ctx.beginPath();
    for (let i = 0; i <= n * 2; i++) {
      const a = (i / (n * 2)) * TAU;
      const j = 1 + Math.sin(seed * 7 + i * 1.7) * 0.08;
      const rr = i % 2 === 0 ? 1.22 * j : 0.92;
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
      const a = clamp(Math.min(1, h.t / 0.25, (h.life - h.t) / 0.3), 0, 1);
      let x = h.x;
      let y = h.y;
      let press = 0;
      if (h.kind === 'circle') {
        x = h.x + Math.cos(h.t * 4) * 34;
        y = h.y + Math.sin(h.t * 4) * 50;
        press = 1;
      } else if (h.kind === 'tap') {
        press = (Math.sin(h.t * 12) + 1) / 2;
      } else if (h.kind === 'hold') {
        press = 1;
      } else if (h.kind === 'drag') {
        const u = easeInOut(clamp((h.t % 1.7) / 1.3, 0, 1));
        x = lerp(h.x, h.x2, u);
        y = lerp(h.y, h.y2, u);
        press = 1;
      } else if (h.kind === 'path') {
        const t = { pts: h.pts, cum: [0] };
        for (let k = 1; k < h.pts.length; k++) t.cum.push(t.cum[k - 1] + Math.hypot(h.pts[k].x - h.pts[k - 1].x, h.pts[k].y - h.pts[k - 1].y));
        const len = t.cum[t.cum.length - 1];
        const p = this._tapeAt(easeInOut(clamp((h.t % 1.8) / 1.4, 0, 1)) * len, t);
        x = p.x;
        y = p.y;
        press = 1;
      } else if (h.kind === 'swipe') {
        const u = easeInOut(clamp((h.t % 1.4) / 1, 0, 1));
        x = h.x - u * 180;
        press = 1;
      }
      ctx.save();
      ctx.globalAlpha = a * 0.9;
      this._drawHandAt(ctx, x, y, press);
      if (h.kind === 'hold') {
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(x + 4, y - 14, 22 + ((h.t * 40) % 30), 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  _drawHandAt(ctx, x, y, press) {
    ctx.save();
    ctx.translate(x - 20, y - 10 + press * 8);
    ctx.scale(1.8 - press * 0.15, 1.8 - press * 0.15);
    ctx.fillStyle = '#ffffff';
    ctx.fill(HAND);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke(HAND);
    ctx.restore();
  }
}
