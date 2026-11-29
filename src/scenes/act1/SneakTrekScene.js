import { BGM_MIX } from '../../config/bgmTracks.js';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  SCENE_KEYS,
  BALANCE
} from '../../config/gameConfig.js';
import { ICONS } from '../../ui/Icons.js';

/**
 * CHẶNG 3 — RÌNH ĐÊM (gộp Rình trộm + Cat Mario, bản v2, phương án "3 cảnh sân khấu + rượt")
 *
 * Sân khấu giấy cắt. Mỗi cảnh trọn một màn hình (thấy hết đèn, bóng, bẫy), hết cảnh thì rèm kéo lại.
 * Nhân vật là sticker (viền trắng cắt bế) dán lên sân khấu.
 *
 * Luật (hiệu ứng = luật):
 *  - Cử động trong vùng sáng của Bác → hiện "!" + tim đập, quá susSeconds → BẮT (về checkpoint).
 *    Đứng yên giữa đèn thì an toàn (Cua hóa bụi cây). Ruộng nước: đứng yên vẫn gợn sóng nên vẫn lộ.
 *  - Mọi đồ giấy (rơm, bụi, ván, kiện rơm, quần áo phơi, mây) chắn đèn và đổ bóng thật
 *    (tia từ đèn tới Cua có cắt hình chữ nhật của vật không). Trong bóng thì đi lại thoải mái.
 *  - Ánh sáng làm lộ bẫy: vết nứt ván giả, viền khối tàng hình, vết nứt mây lật, mặt nạ Dê Trộm.
 *
 * Cảnh 1 Chiều tà — Sân rơm: dạy luật bằng hai lần soi dàn dựng; bụi cỏ biết đi (Dê Trộm đội bụi), ván giả.
 * Cảnh 2 Chạng vạng — Tháp rơm leo dọc: Bác trên thang quét đèn, ván sụp, bù nhìn phản bội, quần bay,
 *        khối tàng hình là lối lên duy nhất, Dê Trộm ngồi trên đỉnh đá kiện rơm xuống.
 * Cảnh 3 Đêm — Ruộng nước: Bác xuống ruộng đi tuần cầm đèn lồng (bóng dài), leo mây giấy di động,
 *        mây lật úp, mây ác; đích là Bông Cải Hoàng Kim trên đỉnh chòi.
 * Dê Trộm cướp (quay chậm, camera kéo sát) → rượt (cuộn ngang): đèn pha làm Dê Trộm đứng hình,
 * Dê ném vỏ chuối → dồn vào mép sân khấu → bông cải bừng sáng → thẻ phần thưởng → Đút Dê.
 *
 * Dê Trộm KHÁC Dê của Cua (lông xám tím, mặt nạ đen, khăn đỏ). Dê của Cua chỉ ở bản đồ + màn Đút Dê.
 */

const CFG = BALANCE.sneakTrek;
const INK = '#3d2326';
const W = GAME_WIDTH;
const H = GAME_HEIGHT;

const F = 712; // sàn sân khấu
const BOUNDS = { x1: 16, x2: 374 };
const CRAB_W = 36;
const CRAB_H = 38;
const CRAB_DRAW = 64;
const FARMER_SIZE = 88;
const HUD = { x: 18, y: 38, w: 354, h: 56 };
const DEG = Math.PI / 180;

const PROP_DIM = {
  bush: { key: 'v2_paper_bush', w: 104, h: 70 },
  hay: { key: 'v2_paper_hay', w: 84, h: 100 },
  scarecrow: { key: 'v2_paper_scarecrow', w: 86, h: 118 },
  shirt: { key: 'v2_paper_shirt', w: 56, h: 53 },
  pants: { key: 'v2_paper_pants', w: 46, h: 55 }
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => (Array.isArray(arr) ? arr[Math.floor(Math.random() * arr.length)] : arr);
const tri = (u) => (u < 0.5 ? u * 2 : 2 - u * 2);
function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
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
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mixColor(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return `rgb(${ca.map((v, i) => Math.round(lerp(v, cb[i], t))).join(',')})`;
}
function mix3(a, b, c, t) {
  return t < 0.5 ? mixColor(a, b, t * 2) : mixColor(b, c, (t - 0.5) * 2);
}
// Đoạn thẳng a→b có cắt hình chữ nhật r không (Liang–Barsky). Điểm cuối nằm trong r cũng tính.
function segHitsRect(ax, ay, bx, by, r) {
  let t0 = 0;
  let t1 = 1;
  const dx = bx - ax;
  const dy = by - ay;
  const p = [-dx, dx, -dy, dy];
  const q = [ax - r.x1, r.x2 - ax, ay - r.y1, r.y2 - ay];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return false;
    } else {
      const t = q[i] / p[i];
      if (p[i] < 0) {
        if (t > t1) return false;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return false;
        if (t < t1) t1 = t;
      }
    }
  }
  return true;
}
function convexHull(points) {
  const pts = points.slice().sort((a, b) => a.x - b.x || a.y - b.y);
  const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  upper.pop();
  lower.pop();
  return lower.concat(upper);
}
function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}
// Vị trí mặt kính đèn pin so với tâm sprite Bác (v2_farmer_alert, đèn chĩa sang trái).
function lensOf(cx, cy, flip) {
  return { x: cx + (flip ? 1 : -1) * ((64 - 19) / 128) * FARMER_SIZE, y: cy + ((98 - 64) / 128) * FARMER_SIZE };
}

// ───────────────────────── bố cục các cảnh ─────────────────────────
// Mọi tọa độ là tọa độ màn hình (cảnh không cuộn). Rượt Dê dùng tọa độ thế giới + camX.

function solid(x, y, w, h, kind, extra = {}) {
  return { x, y, w, h, kind, oneWay: kind === 'plank' || kind === 'cloud', state: 'idle', t: 0, oy: 0, vy: 0, ...extra };
}

function buildRoom(i) {
  if (i === 0) {
    // CẢNH 1 — CHIỀU TÀ: SÂN RƠM. Bác trên chòi bên trái soi sang phải.
    const feetY = 556;
    const fcx = 74;
    const fcy = feetY - FARMER_SIZE * (0.984 - 0.5);
    return {
      id: 0,
      night: 0.42,
      spawn: { x: 40, y: F },
      farmer: { kind: 'tower', x: fcx, y: fcy, flip: true, tower: { x: fcx, base: F, w: 108, h: (F - feetY) * (300 / 192) } },
      light: { type: 'spot', L: lensOf(fcx, fcy, true), from: -28, to: 80 },
      solids: [
        solid(0, F, W, H - F, 'ground'),
        solid(236, 640, 72, 72, 'bale'),
        solid(300, 568, 90, 144, 'bale'),
        solid(112, 488, 92, 14, 'plank'),
        solid(222, 488, 70, 14, 'plank', { crumble: 'fake0' }), // ván giả: trông như lối tắt
        solid(296, 420, 82, 14, 'plank')
      ],
      props: [
        { kind: 'hay', x: 150, y: F },
        { kind: 'goatbush', x: 214, y: F }
      ],
      exit: { x: 360, y: 340, w: 40, h: 82 },
      exitMark: { x: 364, y: 352, w: 24, h: 68, dir: 1, ax: 322, ay: 330 }, // lỗ rào sáng + mũi tên
      checkpoints: [{ x: 40, y: F }], // chỉ chỗ xuất phát: bị bắt là làm lại cả cảnh
      progress: (c) => clamp((c.x + (F - c.y) * 0.8) / (360 + 290 * 0.8), 0, 1)
    };
  }
  if (i === 1) {
    // CẢNH 2 — CHẠNG VẠNG: THÁP RƠM LEO DỌC. Bác đứng trên thang bên trái quét đèn lên xuống.
    const feetY = 474;
    const fcx = 58;
    const fcy = feetY - FARMER_SIZE * (0.984 - 0.5);
    return {
      id: 1,
      night: 0.7,
      spawn: { x: 340, y: F },
      farmer: { kind: 'ladder', x: fcx, y: fcy, flip: true, feetY },
      light: { type: 'spot', L: lensOf(fcx, fcy, true), from: -78, to: 72 },
      solids: [
        solid(0, F, W, H - F, 'ground'),
        solid(150, 630, 150, 14, 'plank'),
        solid(250, 545, 40, 14, 'plank'),
        solid(290, 545, 48, 14, 'plank', { crumble: 'c1' }),
        solid(338, 545, 40, 14, 'plank'),
        solid(120, 460, 130, 14, 'plank'),
        solid(230, 375, 146, 14, 'plank', { tag: 'p4' }),
        solid(175, 300, 38, 38, 'block', { revealed: false }),
        solid(22, 240, 140, 14, 'plank', { tag: 'p5' })
      ],
      props: [
        { kind: 'scarecrow', x: 172, y: 460 },
        { kind: 'shirt', x: 282, y: 300 },
        { kind: 'pants', x: 344, y: 300 }
      ],
      line: { x1: 238, x2: 376, y: 298 },
      // đèn lồng giấy treo đung đưa giữa tháp: luôn sáng, bóng các tầng ván quét qua lại theo nhịp lắc
      lamp: { px: 250, py: 118, len: 178, amp: 40, period: 3.4, r: 118 },
      levels: [F, 630, 545, 460, 375, 300], // các tầng để Bác "dò từng tầng"
      // gà mái ngủ trên ván: đi bộ sát là giật mình kêu → Bác soi ngay; phải nhảy qua
      hens: [{ x: 262, y: 630 }, { x: 214, y: 460 }],
      exit: { x: 0, y: 170, w: 36, h: 72 },
      exitMark: { x: 12, y: 168, w: 30, h: 70, dir: -1, ax: 70, ay: 156 }, // ô cửa sổ sáng + mũi tên
      checkpoints: [{ x: 340, y: F }],
      progress: (c) => clamp((F - c.y) / (F - 240), 0, 1)
    };
  }
  // CẢNH 3 — ĐÊM: RUỘNG NƯỚC. Bác xuống ruộng đi tuần cầm đèn lồng sát mặt nước.
  return {
    id: 2,
    night: 1,
    spawn: { x: 28, y: F },
    farmer: { kind: 'walk', patrol: [130, 290] },
    light: { type: 'lantern' },
    solids: [
      solid(0, F, 80, H - F, 'ground'),
      solid(80, F, W - 80, H - F, 'water'),
      solid(0, 628, 104, 24, 'cloud', { mover: { a: 150, b: 250, speed: CFG.cloudSpeed }, cx: 170 }),
      solid(0, 540, 96, 24, 'cloud', { flipper: true, cx: 205, standT: 0, flipT: 0, mover: { a: 178, b: 238, speed: CFG.cloudSpeed * 0.8 } }),
      solid(0, 452, 104, 24, 'cloud', { mover: { a: 112, b: 222, speed: CFG.cloudSpeed * 1.2 }, cx: 200 }),
      solid(290, 385, 88, 14, 'plank'),
      solid(280, 300, 98, 14, 'plank', { tag: 'top' }),
      solid(326, 314, 30, F - 314, 'post') // cột chòi (không đứng được, chỉ để vẽ + chắn đèn)
    ],
    props: [{ kind: 'bush', x: 64, y: F }],
    evil: { x: 260, y: 300, homeX: 260, homeY: 300, state: 'hang', t: 0, vy: 0, onT: 0 },
    broccoli: { x: 352, y: 300 },
    exit: null,
    checkpoints: [{ x: 28, y: F }],
    progress: (c) => clamp(((c.x - 20) / 330 + (F - c.y) / (F - 300)) / 2, 0, 1)
  };
}

// RƯỢT DÊ TRỘM — cuộn ngang (tọa độ thế giới)
const CHASE = {
  end: 1540,
  corner: 1460,
  platforms: [[0, 520], [600, 860], [964, 1540]],
  crumble: [{ x: 860, w: 52 }, { x: 912, w: 52 }],
  gaps: [[520, 600], [860, 964]],
  props: [{ kind: 'hay', x: 380 }, { kind: 'bush', x: 720 }, { kind: 'hay', x: 1130 }, { kind: 'bush', x: 1320 }],
  checkpoints: [40, 700]
};

// Gợi ý theo số lần dính cùng một bẫy (CFG.hintFails): 1 lộ bẫy, 2 vòng chỗ nhảy, 3 bóng Cua diễn mẫu.
const HINTS = {
  fake0: { room: 0, ring: [160, 488], jump: { from: [345, 568], to: [160, 488] } },
  c1: { room: 1, ring: [358, 545], jump: { from: [270, 630], to: [358, 545] } },
  block: { room: 1, ring: [246, 375], jump: { from: [246, 375], to: [194, 300] } },
  bale: { room: 1, ring: [300, 375] },
  flip: { room: 2, ring: [168, 452] },
  evil: { room: 2, ring: [338, 300] },
  gapC: { room: 3, ring: [500, F], jump: { from: [500, F], to: [636, F] } },
  crumbleC: { room: 3, ring: [842, F], jump: { from: [842, F], to: [990, F] } }
};

export class SneakTrekScene {
  constructor(app) {
    this.app = app;
    this.unsubs = [];
    this.timers = [];
    this.cleanups = [];
    this.paused = false;
    this.rootEl = null;
    this.btnEls = {};
  }

  enter() {
    this.paused = false;
    this.content = this.app.content.act1.sneakTrek;
    this.phase = 'intro'; // intro | play | cutscene | chase | win | done
    this.time = 0;
    this.k = Math.min(2, this.app.engine?.dpr || 1);
    this.timeScale = 1;
    this.slowT = 0;

    this.pointerSets = { left: new Set(), right: new Set(), jump: new Set() };
    this.keys = { left: false, right: false, jump: false };
    this.jumpBuffer = 0;
    this.coyote = 0;
    this.firstInput = false;

    this.deaths = 0;
    this.caughtCount = 0;
    this.caughtInRoom = 0;
    this.farmerSpoke = false;
    this.fails = {};
    for (const key of Object.keys(HINTS)) this.fails[key] = 0;
    this.tellLit = {};

    this.stamps = [];
    this.rings = [];
    this.ripples = [];
    this.rippleT = 0;
    this.bubble = null;
    this.badFlash = 0;
    this.barPulse = 0;
    this.cellPop = new Array(CFG.cells).fill(0);
    this.lastFilled = 0;
    this.progressMax = 0;
    this.bloom = 0;
    this.zoom = { k: 1, x: W / 2, y: H / 2 };
    this.curtain = null;
    this.sus = 0;
    this.susBeatT = 0;
    this.fireflies = Array.from({ length: 12 }, () => ({ x: rand(20, W - 20), y: rand(380, 690), phase: rand(0, 6), sp: rand(0.4, 1) }));

    this._stickers = new Map();
    this._papers = new Map();
    this._buildLayers();
    this.darkCv = makeCanvas(W * this.k, H * this.k);
    this.warmCv = makeCanvas(W * this.k, H * this.k);
    this.maskCv = makeCanvas(W * this.k, H * this.k);
    this.tmpCv = makeCanvas(W * this.k, H * this.k);

    this._loadRoom(0);
    this.night = this.room.night;

    this.app.audio?.playBgm?.('bgm_03_sneak');
    this._buildUI();
    this._bindKeyboard();

    this.app.ui.chapterCard.showIntro({
      chapterIndex: 2,
      label: this.content.chapterLabel,
      verb: this.content.verb,
      goalSprite: 'v2_broccoli_gold',
      onStart: () => this._startPlay()
    });
  }

  _startPlay() {
    if (this.phase !== 'intro') return;
    this.phase = 'play';
    this.app.audio?.playSlot?.('ch3_intro');
    this.app.ui?.coach?.showGesture?.({ mode: 'tap', label: '', x: 140, y: H - 62 });
  }

  pause() {
    this.paused = true;
    this._clearInputs();
  }

  resume() {
    this.paused = false;
  }

  // ───────────────────────── nạp cảnh ─────────────────────────

  _loadRoom(i) {
    this.roomIdx = i;
    this.room = buildRoom(i);
    this.camX = 0;
    this.cp = 0;
    this.caughtInRoom = 0;
    this.props = this.room.props.map((p) => ({ ...p, flip: 0, flipT: 0, flipBack: false, gone: false }));
    this.bales = [];
    this.peels = [];
    this.poops = [];
    this.hens = (this.room.hens || []).map((h) => ({ ...h, state: 'sleep', t: 0 }));
    this.thief = this._initThief(i);
    this.broccoliHeld = false;
    this.tut = i === 0 ? { stage: 0, scanCount: 0 } : null;
    this._resetFarmer();
    this._placeCrab(this.room.spawn);
    this.dead = false;
    this.stun = 0;
    this.slide = 0;
    this.sus = 0;
  }

  _startChase() {
    this.app.audio?.setBgmRate?.(BGM_MIX.chaseRate);
    this.roomIdx = 3;
    const solids = CHASE.platforms.map(([a, b]) => solid(a, F, b - a, H - F, 'ground'));
    for (const c of CHASE.crumble) solids.push(solid(c.x, F, c.w, 30, 'ground', { crumble: 'crumbleC' }));
    const fcx = 318;
    const fcy = 520;
    this.room = {
      id: 3,
      night: 1,
      spawn: { x: 60, y: F },
      farmer: { kind: 'tower', x: fcx, y: fcy, flip: false, fixed: true, tower: { x: fcx, base: fcy + 42.6 + 230 * (192 / 300), w: 100, h: 230 } },
      light: { type: 'spot', L: lensOf(fcx, fcy, false), from: 28, to: 172 }, // quét cả sân khấu: phải trước (chỗ Dê Trộm) rồi sang trái
      solids,
      exit: null,
      checkpoints: CHASE.checkpoints.map((x) => ({ x, y: F })),
      progress: () => clamp((this.chaseMax - 60) / (CHASE.corner - 60), 0, 1)
    };
    this.props = CHASE.props.map((p) => ({ ...p, y: F, flip: 0, flipT: 0, gone: false }));
    this.chaseMax = 60;
    this.cp = 0;
    this.caughtInRoom = 0;
    this.bales = [];
    this.peels = [];
    this.poops = [];
    this.hens = [];
    this.thief = { x: 300, hop: 0, state: 'wait', t: 0, facing: -1, frozenOnce: false, peelCd: 2, kind: 'chase' };
    this.broccoliHeld = true;
    this._resetFarmer();
    this.farmer.dur = 1.6;
    this._placeCrab(this.room.spawn);
    this.dead = false;
    this.stun = 0;
    this.slide = 0;
    this.sus = 0;
    this.camX = 0;
  }

  _initThief(i) {
    if (i === 0) return { kind: 'bush', state: 'hide', x: 214, y: F, t: 0, path: null };
    if (i === 1) return { kind: 'sit', state: 'sit', x: 100, y: 240, t: 0, kickT: 1.2, poopT: 1.5 };
    return { kind: 'peek', state: 'hide', x: 352, y: 300, t: 0, rise: 0, throwT: 2.2, throwRise: 0 };
  }

  _resetFarmer() {
    const L = this.room.light;
    this.farmer = {
      state: 'phone', t: 0, dur: this._phoneDur() + (this.roomIdx === 0 ? 0.8 : 0), a: L.from, sneezed: false,
      wx: this.room.farmer.patrol ? this.room.farmer.patrol[1] : 0, dir: -1, raiseK: 0
    };
    this.beamAlpha = 0;
    this.scanGrace = 0;
  }

  _placeCrab(p) {
    this.crab = {
      x: p.x - CRAB_W / 2, y: p.y - CRAB_H, w: CRAB_W, h: CRAB_H, vx: 0, vy: 0, facing: 1,
      grounded: true, on: null, walk: 0, squash: 0, hurt: 0, happy: 0
    };
    this.safeT = CFG.respawnSafeSeconds;
  }

  // ───────────────────────── điều khiển ─────────────────────────

  _buildUI() {
    const root = document.createElement('div');
    root.className = 'st-ui';
    root.innerHTML = `
      <style>
        .st-ui { position:absolute; inset:0; pointer-events:none; user-select:none; -webkit-user-select:none; }
        .st-bar { position:absolute; left:14px; right:14px; bottom:18px; display:flex; align-items:flex-end; justify-content:space-between; }
        .st-dpad { display:flex; gap:12px; }
        .st-btn { pointer-events:auto; touch-action:none; -webkit-touch-callout:none; user-select:none;
          display:flex; align-items:center; justify-content:center; color:${INK};
          border:4px solid ${INK}; background:linear-gradient(180deg,#fffaf3 0%,#f3e3cf 100%);
          box-shadow:0 0 0 3px #fffaf3, 0 6px 0 3px rgba(61,35,38,.55); cursor:pointer;
          transition:transform .06s ease, box-shadow .06s ease; }
        .st-btn svg { width:30px; height:30px; }
        .st-dir { width:76px; height:70px; border-radius:24px; }
        .st-jump { width:122px; height:72px; border-radius:26px; color:#fffaf3;
          background:linear-gradient(180deg,#ff8fb8 0%,#ff4f86 100%); }
        .st-btn.pressed { transform:translateY(4px); box-shadow:0 0 0 3px #fffaf3, 0 2px 0 3px rgba(61,35,38,.55); }
      </style>
      <div class="st-bar">
        <div class="st-dpad">
          <button type="button" class="st-btn st-dir" data-ctrl="left" aria-label="Trái">${ICONS.chevronLeft}</button>
          <button type="button" class="st-btn st-dir" data-ctrl="right" aria-label="Phải">${ICONS.chevronRight}</button>
        </div>
        <button type="button" class="st-btn st-jump" data-ctrl="jump" aria-label="Nhảy">${ICONS.arrowUp}</button>
      </div>`;
    this.app.uiLayer.appendChild(root);
    this.rootEl = root;
    root.querySelectorAll('.st-btn').forEach((btn) => {
      const action = btn.dataset.ctrl;
      this.btnEls[action] = btn;
      this._bindTouchButton(btn, action);
    });
  }

  _bindTouchButton(btn, action) {
    const set = this.pointerSets[action];
    const onDown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.app.audio?.unlock?.();
      try {
        btn.setPointerCapture?.(e.pointerId);
      } catch {
        // trình duyệt không hỗ trợ capture: vẫn chạy được
      }
      const was = set.size > 0;
      set.add(e.pointerId);
      if (action === 'jump' && !was) this.jumpBuffer = 0.14;
      this._noteInput();
      this._syncButtons();
    };
    const onUp = (e) => {
      if (set.delete(e.pointerId)) this._syncButtons();
    };
    btn.addEventListener('pointerdown', onDown);
    btn.addEventListener('pointerup', onUp);
    btn.addEventListener('pointercancel', onUp);
    btn.addEventListener('lostpointercapture', onUp);
    this.cleanups.push(() => {
      btn.removeEventListener('pointerdown', onDown);
      btn.removeEventListener('pointerup', onUp);
      btn.removeEventListener('pointercancel', onUp);
      btn.removeEventListener('lostpointercapture', onUp);
    });
  }

  _bindKeyboard() {
    const onKeyDown = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(e.code)) e.preventDefault();
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = true;
      if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
        if (!this.keys.jump) this.jumpBuffer = 0.14;
        this.keys.jump = true;
      }
      this._noteInput();
      this._syncButtons();
    };
    const onKeyUp = (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = false;
      if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') this.keys.jump = false;
      this._syncButtons();
    };
    const onBlur = () => this._clearInputs();
    const onVis = () => {
      if (document.hidden) this._clearInputs();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVis);
    this.cleanups.push(() => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVis);
    });
  }

  _noteInput() {
    if (!this.firstInput && (this.phase === 'play' || this.phase === 'chase')) {
      this.firstInput = true;
      this.app.ui?.coach?.hideGesture?.();
    }
  }

  _clearInputs() {
    if (!this.pointerSets) return;
    for (const s of Object.values(this.pointerSets)) s.clear();
    this.keys.left = false;
    this.keys.right = false;
    this.keys.jump = false;
    this._syncButtons();
  }

  _syncButtons() {
    for (const a of ['left', 'right', 'jump']) {
      this.btnEls[a]?.classList.toggle('pressed', this.pointerSets[a].size > 0 || this.keys[a]);
    }
  }

  _down(action) {
    return this.pointerSets[action].size > 0 || this.keys[action];
  }

  _canControl() {
    return (this.phase === 'play' || this.phase === 'chase') && !this.curtain && !this.dead
      && this.stun <= 0 && this.slide <= 0;
  }

  // ───────────────────────── vật cản, ánh sáng, bóng ─────────────────────────

  _sx(wx) {
    return wx - this.camX;
  }

  _cloudX(s) {
    return s.cx - s.w / 2;
  }

  _solidsNow() {
    const list = [];
    for (const s of this.room.solids) {
      if (s.kind === 'post') continue;
      if (s.state === 'falling' || s.state === 'gone') continue;
      if (s.kind === 'cloud') {
        if (s.flipT > 0) continue;
        s.x = this._cloudX(s);
      }
      list.push(s);
    }
    return list;
  }

  // Vật chắn đèn, tọa độ màn hình. Mọi đồ giấy đều đổ bóng.
  _computeOccluders() {
    const list = [];
    const add = (x1, x2, y1, y2, ref) => {
      const sx1 = this._sx(x1);
      const sx2 = this._sx(x2);
      if (sx2 < -200 || sx1 > W + 200) return;
      list.push({ x1: sx1, x2: sx2, y1, y2, ref });
    };
    for (const p of this.props) {
      if (p.gone) continue;
      const d = PROP_DIM[p.kind === 'goatbush' ? 'bush' : p.kind];
      if (p.kind === 'goatbush' && this.thief?.state !== 'hide') continue;
      if (p.kind === 'bush' || p.kind === 'goatbush') add(p.x - d.w * 0.42, p.x + d.w * 0.42, p.y - d.h * 0.72, p.y, p);
      else if (p.kind === 'hay') add(p.x - d.w * 0.36, p.x + d.w * 0.36, p.y - d.h * 0.86, p.y, p);
      else if (p.kind === 'scarecrow') {
        const s = Math.max(0.06, Math.abs(Math.cos((p.flip * Math.PI) / 2)));
        add(p.x - d.w * 0.28 * s, p.x + d.w * 0.28 * s, p.y - d.h * 0.84, p.y - d.h * 0.26, p);
      } else if (p.kind === 'shirt' || p.kind === 'pants') {
        add(p.x - d.w * 0.4, p.x + d.w * 0.4, p.y + 4, p.y + d.h * 0.9, p);
      }
    }
    for (const s of this.room.solids) {
      if (s.kind === 'ground' || s.kind === 'water') continue;
      if (s.state === 'falling' || s.state === 'gone') continue;
      if (s.kind === 'cloud') {
        if (s.flipT > 0) continue;
        const x = this._cloudX(s);
        add(x + 6, x + s.w - 6, s.y - 2, s.y + 26, s);
      } else if (s.kind === 'block' && !s.revealed) {
        continue; // khối tàng hình không đổ bóng (bóng lộ nó ra thì hết bất ngờ)
      } else {
        add(s.x, s.x + s.w, s.y + s.oy, s.y + s.oy + (s.kind === 'bale' || s.kind === 'post' ? s.h : Math.min(s.h, 16)), s);
      }
    }
    const e = this.room.evil;
    if (e && (e.state === 'hang' || e.state === 'windup' || e.state === 'rise')) add(e.x - 50, e.x + 50, e.y - 12, e.y + 22, e);
    this.occ = list;
  }

  _lightL() {
    const L = this.room.light;
    if (L.type === 'spot') return L.L;
    const f = this.farmer;
    return { x: f.wx + 30 * f.dir, y: F - 70 - 150 * f.raiseK };
  }

  _lightRadius() {
    return lerp(CFG.lanternRadius, CFG.lanternRaiseRadius, this.farmer.raiseK);
  }

  _beamOn() {
    if (this.bloom > 0 || this.phase === 'cutscene' || this.curtain) return false;
    if (this.room.light.type === 'lantern') return this.phase === 'play';
    return this.farmer.state === 'scan';
  }

  _flickerOn() {
    const f = this.farmer;
    if (this.room.light.type !== 'spot' || f.state !== 'warn') return false;
    const u = f.t / f.dur;
    return (u > 0.3 && u < 0.4) || (u > 0.58 && u < 0.7);
  }

  _inShape(px, py) {
    const L = this._lightL();
    const dx = px - L.x;
    const dy = py - L.y;
    const d = Math.hypot(dx, dy);
    if (this.room.light.type === 'lantern') return d < this._lightRadius();
    if (d > CFG.spotRange) return false;
    let diff = Math.atan2(dy, dx) / DEG - this.farmer.a;
    diff = ((diff + 540) % 360) - 180;
    return Math.abs(diff) <= CFG.spotSpread;
  }

  _blocked(px, py, L = this._lightL()) {
    for (const r of this.occ || []) {
      if (segHitsRect(L.x, L.y, px, py, r)) return r;
    }
    return null;
  }

  // Đèn lồng con lắc (cảnh 2): vị trí theo thời gian.
  _lampPos() {
    const m = this.room.lamp;
    if (!m) return null;
    const th = m.amp * DEG * Math.sin((this.time * Math.PI * 2) / m.period);
    return { x: m.px + Math.sin(th) * m.len, y: m.py + Math.cos(th) * m.len, th };
  }

  _lampOn() {
    return !!this.room.lamp && this.bloom <= 0 && this.phase !== 'cutscene' && !this.curtain;
  }

  _lampLit(px, py) {
    if (!this._lampOn()) return false;
    const P = this._lampPos();
    if (Math.hypot(px - P.x, py - P.y) > this.room.lamp.r) return false;
    return !this._blocked(px, py, P);
  }

  // Điểm (tọa độ màn hình) có đang bị rọi thẳng vào không (đèn của Bác hoặc đèn lồng con lắc).
  _litAt(px, py, { flicker = true } = {}) {
    if (this._lampLit(px, py)) return true;
    if (!this._beamOn() && !(flicker && this._flickerOn())) return false;
    return this._inShape(px, py) && !this._blocked(px, py);
  }

  // ───────────────────────── Bác nông dân ─────────────────────────

  _stage() {
    return this.roomIdx;
  }

  _phoneDur() {
    return rand(...CFG.phoneSeconds[this._stage()]);
  }

  _updateFarmer(dt) {
    const f = this.farmer;
    const st = this._stage();
    const lantern = this.room.light.type === 'lantern';
    f.t += dt;
    if (lantern) {
      // đi tuần qua lại, giơ đèn lên cao khi soi
      if (f.state === 'phone') {
        const [a, b] = this.room.farmer.patrol;
        const cc = this._crabCenter();
        const splashing = !this.dead && this._inWater() && this._isMoving() && Math.abs(cc.x - f.wx) < CFG.hearRadius;
        if (splashing) {
          if (!(f.hear > 0)) {
            const fp = this._farmerScreenPos();
            this._stamp('?', fp.x, fp.y - 70, { size: 40, color: '#ffd166', life: 0.9, screen: true });
          }
          f.hear = (f.hear || 0) + dt;
          f.dir = cc.x > f.wx ? 1 : -1; // quay về phía tiếng nước
        } else {
          f.hear = Math.max(0, (f.hear || 0) - dt * 0.5);
        }
        const speed = CFG.farmerWalkSpeed * (f.hear > 0 ? CFG.hurryFactor : 1);
        f.wx = clamp(f.wx + f.dir * speed * dt, a - 40, b + 40);
        if (!(f.hear > 0)) {
          if (f.wx > b) f.dir = -1;
          if (f.wx < a) f.dir = 1;
        }
        if (f.hear >= CFG.hearSeconds) {
          f.hear = 0;
          f.t = f.dur; // nghe rõ rồi: giơ đèn ngay
        }
      }
      f.raiseK += ((f.state === 'scan' ? 1 : 0) - f.raiseK) * Math.min(1, dt * 5);
    }
    if (f.state === 'phone') {
      if (this.tut && this.tut.stage === 0 && this._crabCenter().x > 96 && f.t < f.dur) f.t = f.dur; // lần soi dạy luật
      if (f.t >= f.dur) {
        f.t = 0;
        const fake = !this.tut && Math.random() < CFG.fakeChance[st];
        f.state = fake ? 'fake' : 'warn';
        f.sneezed = false;
        f.snap = !fake && !lantern && !this.tut && Math.random() < CFG.snapChance[st];
        let warn = f.snap ? CFG.snapWarnSeconds : CFG.warnSeconds[st];
        if (this.caughtInRoom >= CFG.assistAfterCaught) warn += CFG.assistWarnBonus;
        if (this.tut && this.tut.stage === 0) warn = 1.4;
        f.dur = warn;
        this.app.audio?.playSlot?.('farmer_warn');
        const fp = this._farmerScreenPos();
        this._stamp(this.content.stamps.warn, fp.x, fp.y - 62, { size: 40, color: '#ffd166', life: f.dur, screen: true });
        if (this.tut && this.tut.stage === 0) {
          const c = this._crabCenter();
          this._stamp(this.content.stamps.freeze, this._sx(c.x), c.y - 90, { size: 46, color: '#fff3b0', life: 2.4, screen: true });
        }
      }
    } else if (f.state === 'fake') {
      if (!f.sneezed && f.t >= f.dur * 0.7) {
        f.sneezed = true;
        this.app.audio?.playSlot?.('farmer_sneeze');
        const fp = this._farmerScreenPos();
        this._stamp(this.content.stamps.sneeze, fp.x, fp.y - 40, { size: 32, color: '#ffffff', screen: true });
      }
      if (f.t >= f.dur) this._toPhone();
    } else if (f.state === 'warn') {
      if (f.t >= f.dur) {
        f.state = 'scan';
        f.t = 0;
        f.dur = lantern ? CFG.lanternRaiseSeconds : rand(...CFG.scanSeconds[st]);
        if (this.tut) {
          this.tut.scanCount += 1;
          if (this.tut.stage === 0) this.slowT = 1.6;
          if (this.tut.stage === 1) {
            f.dur *= 1.6;
            const hay = this.props.find((p) => p.kind === 'hay');
            if (hay) this._stamp(this.content.stamps.hide, hay.x + 70, F - 150, { size: 40, color: '#c6f08f', life: 2.6 });
          }
        }
        this.scanGrace = CFG.scanGrace;
        if (!lantern) this._pickScanPattern();
        this.app.audio?.playSlot?.(lantern ? 'farmer_warn' : 'farmer_light');
        this._onScanStart();
      }
    } else if (f.state === 'scan') {
      if (!lantern) {
        const L = this.room.light;
        const u = clamp(f.t / f.dur, 0, 1);
        const sweep = f.rev ? lerp(L.to, L.from, tri(u)) : lerp(L.from, L.to, tri(u));
        if (f.aim !== undefined && f.aim !== null) {
          f.a = f.aim + Math.sin(f.t * 3.2) * (f.pattern === 'snap' ? 6 : 16); // rọi quanh chỗ nghi ngờ
        } else if (f.pattern === 'step' && f.steps) {
          // dò từng tầng: giật tới một tầng, đứng soi một nhịp, rồi giật sang tầng khác
          const i = Math.min(f.steps.length - 1, Math.floor(f.t / CFG.stepHold));
          f.a += (f.steps[i] - f.a) * Math.min(1, dt * 16);
        } else {
          f.a = sweep;
        }
      }
      if (f.t >= f.dur) {
        if (f.pattern === 'double' && !f.doubled) {
          // tưởng xong rồi... quay lại liền, nhanh hơn, ngược chiều, không báo trước
          f.doubled = true;
          f.rev = !f.rev;
          f.t = 0;
          f.dur *= 0.55;
          this.app.audio?.playSlot?.('farmer_light');
        } else {
          this._toPhone();
        }
      }
    }
    if (this.scanGrace > 0) this.scanGrace -= dt;
    this.beamAlpha += ((this._beamOn() ? 1 : this._flickerOn() ? 0.5 : 0) - this.beamAlpha) * Math.min(1, dt * 18);
  }

  // Cảnh 2: mỗi lượt soi một kiểu (quét / quay lại liền / dò từng tầng / chớp đèn vào chỗ Cua).
  _pickScanPattern() {
    const f = this.farmer;
    f.rev = false;
    f.doubled = false;
    f.steps = null;
    f.pattern = 'sweep';
    if (f.aim !== undefined && f.aim !== null) return;
    if (f.snap) {
      f.pattern = 'snap';
      const L = this._lightL();
      const cc = this._crabCenter();
      f.aim = Math.atan2(cc.y - L.y, this._sx(cc.x) - L.x) / DEG;
      f.dur = CFG.snapSeconds;
      return;
    }
    const w = CFG.scanPatterns[this._stage()];
    if (!w) return;
    let r = Math.random() * (w.sweep + w.double + w.step);
    if ((r -= w.sweep) < 0) f.pattern = 'sweep';
    else if ((r -= w.double) < 0) f.pattern = 'double';
    else f.pattern = 'step';
    f.rev = Math.random() < 0.5;
    if (f.pattern === 'step') {
      const L = this._lightL();
      const levels = (this.room.levels || [F]).slice().sort(() => Math.random() - 0.5).slice(0, 4);
      f.steps = levels.map((y) => Math.atan2(y - 20 - L.y, rand(150, 340) - L.x) / DEG);
      f.dur = f.steps.length * CFG.stepHold;
    }
  }

  _toPhone() {
    const f = this.farmer;
    f.aim = null;
    f.pattern = 'sweep';
    f.snap = false;
    f.state = 'phone';
    f.t = 0;
    f.dur = this._phoneDur();
    if (this.tut && this.tut.stage < 2) {
      this.tut.stage += 1;
      if (this.tut.stage === 1) f.dur = 1.6;
    }
    for (const p of this.props) {
      if (p.kind === 'scarecrow' && p.flipT > 0) p.flipBack = true;
    }
  }

  _farmerScreenPos() {
    const rf = this.room.farmer;
    if (rf.kind === 'walk') return { x: this.farmer.wx, y: F - 44 };
    return { x: rf.x, y: rf.y };
  }

  // Đèn vừa bật: bù nhìn phản bội / quần bay / bụi cỏ biết đi nếu Cua đang núp sau chúng.
  _onScanStart() {
    this._computeOccluders();
    const c = this._crabCenter();
    const r = this._blocked(this._sx(c.x), c.y);
    const p = r?.ref;
    if (!p) return;
    if (p.kind === 'scarecrow') {
      p.flipT = 0.001;
      p.flipBack = false;
      this.app.audio?.playSlot?.('scarecrow_betray');
      this._stamp(this.content.stamps.betray, p.x, p.y - 150, { size: 38, color: '#ff9ec2' });
    } else if (p.kind === 'pants' && !p.gone) {
      p.gone = true;
      p.flyT = 0;
      this.app.audio?.playSlot?.('pants_fly');
      this._stamp(this.content.stamps.pants, p.x - 40, p.y - 30, { size: 36, color: '#ff9ec2' });
    } else if (p.kind === 'goatbush' && this.thief.state === 'hide') {
      this._thiefBushWalk();
    }
  }

  // ───────────────────────── Cua ─────────────────────────

  _crabCenter() {
    return { x: this.crab.x + CRAB_W / 2, y: this.crab.y + CRAB_H / 2 };
  }

  _overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  _inWater() {
    return this.crab.grounded && this.crab.on?.kind === 'water';
  }

  _isMoving() {
    const c = this.crab;
    return Math.abs(c.vx) > 1 || !c.grounded;
  }

  _updateCrab(dt) {
    const c = this.crab;
    if (c.hurt > 0) c.hurt -= dt;
    if (c.happy > 0) c.happy -= dt;
    c.squash *= Math.max(0, 1 - dt * 10);
    if (this.dead) {
      this.respawnT -= dt;
      if (this.respawnT <= 0) this._respawn();
      return;
    }
    if (this.safeT > 0) this.safeT -= dt;
    if (this.stun > 0) this.stun -= dt;
    if (this.hitImmune > 0) this.hitImmune -= dt;
    // đứng trên mây di động thì trôi theo mây
    if (c.grounded && c.on?.dx) c.x += c.on.dx;

    let dir = 0;
    if (this._canControl()) dir = (this._down('right') ? 1 : 0) - (this._down('left') ? 1 : 0);
    if (this.slide > 0) {
      this.slide -= dt;
      c.vx = CFG.moveSpeed * 1.7 * c.facing;
    } else if (this.stun > 0) {
      c.vx *= c.grounded ? Math.max(0, 1 - dt * 6) : 1;
    } else {
      const wade = this._inWater() ? CFG.waterSlow : 1;
      c.vx = dir * CFG.moveSpeed * wade;
      if (dir !== 0) c.facing = dir;
    }
    if (Math.abs(c.vx) > 1) c.walk += dt * 11;
    if (this.jumpBuffer > 0) this.jumpBuffer -= dt;
    if (c.grounded) this.coyote = 0.08;
    else if (this.coyote > 0) this.coyote -= dt;
    if (this._canControl() && this.jumpBuffer > 0 && this.coyote > 0) {
      c.vy = CFG.jumpVelocity;
      c.grounded = false;
      c.on = null;
      c.squash = -0.18;
      this.jumpBuffer = 0;
      this.coyote = 0;
      this.app.audio?.play?.('soundJump');
    }
    c.vy = Math.min(920, c.vy + CFG.gravity * dt);

    const solids = this._solidsNow();
    const minX = this.roomIdx === 3 ? 0 : BOUNDS.x1;
    const maxX = this.roomIdx === 3 ? CHASE.end - CRAB_W : BOUNDS.x2 - CRAB_W;
    c.x = clamp(c.x + c.vx * dt, minX, maxX);
    for (const s of solids) {
      if (s.oneWay) continue;
      if (!this._overlap(c, { x: s.x, y: s.y + s.oy, w: s.w, h: s.h })) continue;
      if (c.y + CRAB_H <= s.y + s.oy + 10) continue;
      if (c.vx > 0) c.x = s.x - CRAB_W;
      else if (c.vx < 0) c.x = s.x + s.w;
    }

    const prevY = c.y;
    c.y += c.vy * dt;
    const wasGrounded = c.grounded;
    c.grounded = false;
    c.on = null;
    for (const s of solids) {
      const top = s.y + s.oy;
      if (!this._overlap(c, { x: s.x, y: top, w: s.w, h: s.h })) continue;
      if (c.vy >= 0 && prevY + CRAB_H <= top + (s.oneWay ? 10 : 16)) {
        c.y = top - CRAB_H;
        if (!wasGrounded && c.vy > 220) c.squash = 0.22;
        c.vy = 0;
        c.grounded = true;
        c.on = s;
        this._onLand(s);
      } else if (!s.oneWay && c.vy < 0 && prevY >= top + s.h - 12) {
        c.y = top + s.h;
        c.vy = 80;
        if (s.kind === 'block') this._bonk(s);
      }
    }

    if (c.grounded && Math.abs(c.vx) > 1) {
      this.stepT = (this.stepT || 0) - dt;
      if (this.stepT <= 0) {
        this.stepT = 0.3;
        this.app.audio?.playSlot?.('sneak_step', { volume: 0.25 });
      }
    }

    // rơi xuống hố (chỉ có ở đoạn rượt)
    if (c.y > F + 150) {
      const cx = c.x + CRAB_W / 2;
      const key = cx > 840 && cx < 990 ? 'crumbleC' : 'gapC';
      this._hit(key, pick(this.content.stamps.fall), 'trap_floor');
      return;
    }
    if (this.roomIdx === 3) this.chaseMax = Math.max(this.chaseMax, c.x + CRAB_W / 2);
  }

  _onLand(s) {
    if (s.crumble && s.state === 'idle') {
      s.state = 'triggered';
      s.t = CFG.crumbleDelay;
      this._stamp(this.content.stamps.crack, s.x + s.w / 2, s.y - 60, { size: 34, color: '#f0c48f', life: 0.8 });
    }
    if (s.kind === 'block' && !s.revealed) {
      s.revealed = true;
      s.bump = 0.25;
      this.app.particles?.emitSparkles?.(this._sx(s.x + s.w / 2), s.y + 6, 10, '#ffd166');
    }
  }

  _bonk(s) {
    s.bump = 0.25;
    if (s.revealed) return;
    s.revealed = true;
    this._knock('block', this.content.stamps.bonk, 'trap_bonk', 0, 160, 1.0);
  }

  // Tiếng động (dính bẫy) → Bác soi NGAY về phía Cua, không báo trước.
  _alarmFarmer(at = null) {
    if (this.phase !== 'play' && this.phase !== 'chase') return;
    const f = this.farmer;
    if (f.state === 'scan') return;
    const lantern = this.room.light.type === 'lantern';
    f.state = 'scan';
    f.t = 0;
    f.dur = lantern ? CFG.lanternRaiseSeconds : rand(...CFG.scanSeconds[this._stage()]);
    this.scanGrace = 0.15;
    if (!lantern) {
      const L = this._lightL();
      const cc = at || this._crabCenter();
      f.aim = Math.atan2(cc.y - L.y, this._sx(cc.x) - L.x) / DEG;
      f.pattern = 'alarm';
    }
    this.app.audio?.playSlot?.('farmer_warn');
    const fp = this._farmerScreenPos();
    this._stamp(this.content.stamps.warn, fp.x, fp.y - 62, { size: 44, color: '#ff8fb8', life: 1, screen: true });
  }

  // Bị bẫy hất văng + choáng (sao xoay); tiếng động làm Bác soi ngay → văng giữa đèn là bị bắt.
  _knock(key, text, slot, vx, vy, stun = CFG.stunSeconds) {
    if (this.phase !== 'play' && this.phase !== 'chase') return;
    this.fails[key] = (this.fails[key] || 0) + 1;
    this.deaths += 1;
    this.app.state?.recordMarioDeath?.();
    const c = this.crab;
    c.vx = vx;
    c.vy = vy;
    c.grounded = false;
    c.on = null;
    c.hurt = stun;
    this.stun = stun;
    this.hitImmune = stun + CFG.hitImmuneSeconds;
    this.badFlash = 0.6;
    this.app.shake?.(9, 0.3);
    this.app.audio?.playSlot?.(slot);
    const cc = this._crabCenter();
    this._stamp(text, cc.x, cc.y - 70, { size: 46, color: '#ffffff' });
    this._alarmFarmer();
  }

  _updateSus(dt) {
    if (this.dead || this.safeT > 0 || this.scanGrace > 0 || (this.phase !== 'play' && this.phase !== 'chase')) {
      this.sus = Math.max(0, this.sus - dt * 3);
      return;
    }
    const cc = this._crabCenter();
    const exposed = (this._isMoving() || this._inWater()) && this._litAt(this._sx(cc.x), cc.y, { flicker: false });
    const limit = CFG.susSeconds * (this.tut && this.tut.stage === 0 ? 3 : 1);
    if (exposed) {
      if (this.sus <= 0) {
        this.susBeatT = 0;
      }
      this.sus += dt;
      this.susPeak = Math.max(this.susPeak || 0, this.sus);
      this.susBeatT -= dt;
      if (this.susBeatT <= 0) {
        this.susBeatT = 0.28;
        this.app.audio?.playSlot?.('sus_beat', { volume: 0.6 });
      }
      if (this.sus >= limit) this._caught();
    } else {
      if (this.sus > 0 && (this.susPeak || 0) > limit * 0.35 && !this.dead) {
        this._stamp(this.content.stamps.phew, cc.x, cc.y - 64, { size: 30, color: '#c6f08f', life: 0.9 });
        this.app.audio?.playSlot?.('phew', { volume: 0.6 });
      }
      this.sus = 0;
      this.susPeak = 0;
    }
  }

  _caught() {
    if (this.phase !== 'play' && this.phase !== 'chase') return;
    this.caughtCount += 1;
    this.caughtInRoom += 1;
    this.deaths += 1;
    this.sus = 0;
    this.susPeak = 0;
    this.dead = true;
    this.respawnT = CFG.respawnDelay + 0.2;
    this.crab.hurt = this.respawnT;
    this.crab.vx = 0;
    this.badFlash = 1;
    this.app.shake?.(8, 0.3);
    this.app.audio?.playSlot?.('caught');
    const cc = this._crabCenter();
    this._stamp(this.content.stamps.caught, cc.x, cc.y - 80, { size: 54, color: '#ff8fb8' });
    this.app.ui?.memePopup?.show?.({ duration: 900, shake: false, tag: 'sulk', cooldown: 9000, realOnly: true });
    if (!this.farmerSpoke) {
      this.farmerSpoke = true;
      this._say(this.content.lines.farmerCatch, 'farmer');
    }
  }

  _hit(key, text, slot) {
    if (this.dead || (this.phase !== 'play' && this.phase !== 'chase')) return;
    this.fails[key] = (this.fails[key] || 0) + 1;
    this.deaths += 1;
    this.app.state?.recordMarioDeath?.();
    this.dead = true;
    this.respawnT = CFG.respawnDelay;
    this.crab.hurt = this.respawnT;
    this.badFlash = 0.8;
    this.app.shake?.(9, 0.3);
    this.app.audio?.playSlot?.(slot);
    const cc = this._crabCenter();
    this._stamp(text, cc.x, Math.min(cc.y, F) - 80, { size: 50, color: '#ffffff' });
  }

  _respawn() {
    this.dead = false;
    this.stun = 0;
    this.slide = 0;
    const p = this.room.checkpoints[this.cp];
    this._placeCrab(p);
    this.jumpBuffer = 0;
    for (const s of this.room.solids) {
      if (s.crumble) {
        s.state = 'idle';
        s.oy = 0;
        s.vy = 0;
      }
      if (s.flipper) {
        s.flipT = 0;
        s.standT = 0;
      }
    }
    const e = this.room.evil;
    if (e && e.state !== 'hang') {
      e.state = 'rise';
      e.x = e.homeX;
    }
    this.bales = [];
    this.peels = [];
    this.app.particles?.emitSparkles?.(this._sx(p.x), p.y - 30, 10, '#c6f08f');
  }

  _updateCheckpoints() {
    const c = this.crab;
    if (!c.grounded) return;
    const cc = this._crabCenter();
    const list = this.room.checkpoints;
    for (let i = this.cp + 1; i < list.length; i++) {
      const p = list[i];
      if (Math.abs(cc.x - p.x) < 40 && Math.abs(c.y + CRAB_H - p.y) < 6) {
        this.cp = i;
        this.app.audio?.playSlot?.('checkpoint', { volume: 0.5 });
        this.app.particles?.emitSparkles?.(this._sx(p.x), p.y - 40, 12, '#c6f08f');
      }
    }
  }

  // ───────────────────────── bẫy & vật di động ─────────────────────────

  _updateSolids(dt) {
    for (const s of this.room.solids) {
      if (s.mover) {
        const m = s.mover;
        m.dir = m.dir || 1;
        const before = s.cx;
        s.cx += m.dir * m.speed * dt;
        if (s.cx > m.b) {
          s.cx = m.b;
          m.dir = -1;
        }
        if (s.cx < m.a) {
          s.cx = m.a;
          m.dir = 1;
        }
        s.dx = s.cx - before;
      }
      if (s.flipper) {
        if (s.flipT > 0) {
          s.flipT -= dt;
          if (s.flipT <= 0) s.standT = 0;
        } else if (this.crab.grounded && this.crab.on === s && !this.dead) {
          s.standT += dt;
          if (s.standT >= CFG.flipCloudSeconds) {
            s.flipT = CFG.flipBackSeconds;
            this.app.audio?.playSlot?.('cloud_flip');
            this._knock('flip', this.content.stamps.flip, 'cloud_flip', -200, -220, 1.0);
          }
        } else {
          s.standT = Math.max(0, s.standT - dt * 0.5);
        }
      }
      if (s.crumble) {
        if (s.state === 'triggered') {
          s.t -= dt;
          if (s.t <= 0) {
            s.state = 'falling';
            s.vy = 160;
            this.app.audio?.playSlot?.('trap_floor', { volume: 0.6 });
            // Cua chỉ đứng trên tấm này (không chạm tấm bên cạnh) → bị lừa thật
            const c = this.crab;
            const onlyThis = c.grounded && c.x + 6 > s.x && c.x + CRAB_W - 6 < s.x + s.w;
            if (onlyThis) {
              this.fails[s.crumble] = (this.fails[s.crumble] || 0) + 1;
              this.deaths += 1;
              this.app.state?.recordMarioDeath?.();
              this._alarmFarmer();
            }
          }
        } else if (s.state === 'falling') {
          s.vy += 1300 * dt;
          s.oy += s.vy * dt;
          if (s.oy > H) {
            s.state = 'gone';
            s.t = 2.5;
          }
        } else if (s.state === 'gone' && this.roomIdx !== 3) {
          s.t -= dt;
          if (s.t <= 0) {
            s.state = 'idle';
            s.oy = 0;
            this.app.particles?.emitSparkles?.(this._sx(s.x + s.w / 2), s.y, 6, '#f0c48f');
          }
        }
      }
      if (s.bump > 0) s.bump -= dt;
    }
    for (const p of this.props) {
      if (p.kind === 'scarecrow') {
        if (p.flipT > 0 && !p.flipBack) p.flipT = Math.min(1, p.flipT + dt / 0.3);
        else if (p.flipBack) {
          p.flipT = Math.max(0, p.flipT - dt / 0.6);
          if (p.flipT <= 0) p.flipBack = false;
        }
        p.flip = p.flipT;
      }
      if (p.kind === 'pants' && p.gone) p.flyT = (p.flyT || 0) + dt;
    }
    this._updateEvil(dt);
    this._updateBales(dt);
    this._updatePeels(dt);
    this._updatePoops(dt);
    this._updateHens(dt);
  }

  // Mây ác cảnh 3: Cua đứng trên bậc giữa chòi chừng 0,4s là mây lượn tới vồ.
  _updateEvil(dt) {
    const e = this.room.evil;
    if (!e || this.phase !== 'play') return; // vào cảnh cướp rồi thì mây ác đứng yên
    const cc = this._crabCenter();
    if (e.state === 'hang') {
      e.x = e.homeX + Math.sin(this.time * 1.2) * 8;
      const onLedge = this.crab.grounded && this.crab.on && this.crab.on.y === 385;
      e.onT = onLedge && !this.dead ? e.onT + dt : 0;
      if (e.onT > 0.4) {
        e.state = 'windup';
        e.t = CFG.cloudWindup;
        this.app.audio?.playSlot?.('cloud_evil');
      }
    } else if (e.state === 'windup') {
      e.t -= dt;
      if (e.t > 0.5 && !this.dead) e.x += clamp(cc.x - e.x, -150 * dt, 150 * dt);
      if (e.t <= 0) {
        e.state = 'drop';
        e.vy = 260;
      }
    } else if (e.state === 'drop') {
      e.vy += 2400 * dt;
      e.y += e.vy * dt;
      if (!this.dead && this._overlap(this.crab, { x: e.x - 42, y: e.y - 26, w: 84, h: 52 })) {
        this._hit('evil', this.content.stamps.cloud, 'trap_bonk');
      }
      if (e.y >= 370) {
        e.y = 370;
        e.state = 'splat';
        e.t = 0.7;
        this.app.shake?.(5, 0.2);
      }
    } else if (e.state === 'splat') {
      e.t -= dt;
      if (e.t <= 0) e.state = 'rise';
    } else if (e.state === 'rise') {
      e.y += (e.homeY - e.y) * Math.min(1, dt * 3);
      e.x += (e.homeX - e.x) * Math.min(1, dt * 3);
      if (Math.abs(e.y - e.homeY) < 3) {
        e.y = e.homeY;
        e.state = 'hang';
        e.onT = -1.5; // nghỉ một chút rồi mới vồ tiếp
      }
    }
  }

  // Cảnh 2: Dê Trộm đá kiện rơm từ đỉnh xuống ván P4.
  _updateBales(dt) {
    const p4 = this.room.solids.find((s) => s.tag === 'p4');
    for (let i = this.bales.length - 1; i >= 0; i--) {
      const b = this.bales[i];
      b.vy += 1300 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rot += (b.vx / 18) * dt;
      if (p4 && !b.off && b.vy > 0 && b.y + 17 >= p4.y && b.y + 17 <= p4.y + 24 && b.x > p4.x && b.x < p4.x + p4.w) {
        b.y = p4.y - 17;
        b.vy = 0;
      }
      if (p4 && b.x > p4.x + p4.w + 10) b.off = true;
      const box = { x: b.x - 18, y: b.y - 16, w: 36, h: 32 };
      if (!this.dead && this.stun <= 0 && !(this.hitImmune > 0) && this._overlap(this.crab, box)) {
        // kiện rơm lăn đè qua: Cua bẹp dí một nhịp (mất thời gian), rơm lăn tiếp rồi rơi khỏi ván
        this._knock('bale', this.content.stamps.bale, 'bale_kick', -260, -300, 0.9);
        this.crab.squash = 0.3;
      }
      if (b.y > H + 40) this.bales.splice(i, 1);
    }
  }

  // Gà mái ngủ: Cua ĐI BỘ sát (không phải nhảy qua) hoặc kiện rơm lăn trúng → TÁC TÁC → Bác soi ngay chỗ đó.
  _updateHens(dt) {
    const c = this.crab;
    const cc = this._crabCenter();
    for (const h of this.hens) {
      if (h.state === 'awake') {
        h.t -= dt;
        if (h.t <= 0) h.state = 'sleep';
        continue;
      }
      let byCrab = false;
      let near = false;
      // đi bộ sát gà một chút (không tính cú đáp còn trớn) mới làm gà giật mình
      const walking = !this.dead && c.grounded && Math.abs(c.vx) > 1 && Math.abs(cc.x - h.x) < 38 && Math.abs(c.y + CRAB_H - h.y) < 8;
      h.noise = walking ? (h.noise || 0) + dt : Math.max(0, (h.noise || 0) - dt * 2);
      if (h.noise >= 0.15) {
        near = true;
        byCrab = true;
        h.noise = 0;
      }
      for (const b of this.bales) if (Math.abs(b.x - h.x) < 26 && Math.abs(b.y + 16 - h.y) < 20) near = true;
      if (near) this._wakeHen(h, byCrab);
    }
  }

  _wakeHen(h, byCrab) {
    h.state = 'awake';
    h.t = CFG.henAwakeSeconds;
    if (byCrab) {
      this.fails.hen = (this.fails.hen || 0) + 1;
      this.deaths += 1;
    }
    this.app.audio?.playSlot?.('hen_cluck');
    this._stamp(this.content.stamps.hen, h.x, h.y - 70, { size: 34, color: '#fff3b0' });
    this.app.particles?.emitBurst?.(this._sx(h.x), h.y - 20, { count: 12, colors: ['#ffffff', '#fbf1e4', '#ff5a5f'], speedMin: 40, speedMax: 160, gravity: 120, lifeMax: 0.9 });
    this._alarmFarmer({ x: h.x, y: h.y - 20 });
  }

  // Viên "đạn" Dê Trộm ị ra, bay vòng cung nhắm vào chỗ Cua đang đứng (tọa độ thế giới).
  _throwPoop(x, y) {
    const cc = this._crabCenter();
    const T = 0.85;
    const g = 900;
    const tx = cc.x + this.crab.vx * 0.3;
    const ty = cc.y;
    this.poops.push({ x, y, vx: (tx - x) / T, vy: (ty - y - 0.5 * g * T * T) / T, g, rot: 0 });
    this.app.audio?.playSlot?.('thief_poop', { volume: 0.7 });
  }

  _updatePoops(dt) {
    for (let i = this.poops.length - 1; i >= 0; i--) {
      const p = this.poops[i];
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += dt * 12;
      const box = { x: p.x - 9, y: p.y - 9, w: 18, h: 18 };
      if (!this.dead && this.stun <= 0 && !(this.hitImmune > 0) && this._overlap(this.crab, box)) {
        this.poops.splice(i, 1);
        this.splat = { t: 1.6, blobs: Array.from({ length: 7 }, () => ({ x: rand(40, W - 40), y: rand(160, 640), r: rand(26, 52) })) };
        this._knock('poop', this.content.stamps.poop, 'poop_hit', Math.sign(p.vx || 1) * 240, -320, 1.0);
        continue;
      }
      if (p.y > H + 40) this.poops.splice(i, 1);
    }
    if (this.splat) {
      this.splat.t -= dt;
      if (this.splat.t <= 0) this.splat = null;
    }
  }

  // Đoạn rượt: vỏ chuối Dê Trộm ném ra; dẫm phải thì trượt vèo về phía trước.
  _updatePeels(dt) {
    for (let i = this.peels.length - 1; i >= 0; i--) {
      const p = this.peels[i];
      if (p.state === 'fly') {
        p.vy += 1300 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += dt * 10;
        const onGround = CHASE.platforms.some(([a, b]) => p.x > a && p.x < b);
        if (p.y >= F - 6 && onGround) {
          p.y = F - 6;
          p.state = 'ground';
          p.rot = 0;
        }
        if (p.y > H + 40) this.peels.splice(i, 1);
      } else if (!this.dead && this.crab.grounded && Math.abs(this._crabCenter().x - p.x) < 20) {
        this.peels.splice(i, 1);
        this.slide = CFG.slideSeconds;
        this.fails.peel = (this.fails.peel || 0) + 1;
        this.deaths += 1;
        this.app.audio?.playSlot?.('peel_slide');
        this._alarmFarmer();
        const cc = this._crabCenter();
        this._stamp(this.content.stamps.slide, cc.x, cc.y - 70, { size: 40, color: '#ffd166' });
      }
    }
  }

  // ───────────────────────── Dê Trộm ─────────────────────────

  // Cảnh 1: bụi cỏ mọc chân, chạy theo đúng lối ra (bỏ qua ván giả) — vừa troll vừa chỉ đường.
  _thiefBushWalk() {
    const t = this.thief;
    if (t.state !== 'hide') return;
    t.state = 'walk';
    t.t = 0;
    t.path = [[214, F], [272, 640], [345, 568], [158, 488], [345, 420], [410, 400]];
    t.seg = 0;
    this.app.audio?.playSlot?.('thief_laugh');
    this._stamp(this.content.stamps.hihi, 214, F - 110, { size: 40, color: '#d9c2ff' });
  }

  _updateThief(dt) {
    const t = this.thief;
    if (!t) return;
    t.t += dt;
    if (t.kind === 'bush') {
      if (t.state === 'hide') {
        const cc = this._crabCenter();
        if (this.tut && this.tut.stage >= 2 && (cc.x > 262 || cc.y < 640)) this._thiefBushWalk();
      } else if (t.state === 'walk') {
        const seg = t.seg;
        const [x0, y0] = t.path[seg];
        const [x1, y1] = t.path[seg + 1];
        const u = clamp(t.t / 0.5, 0, 1);
        t.x = lerp(x0, x1, u);
        t.y = lerp(y0, y1, u) - Math.sin(u * Math.PI) * 50;
        if (u >= 1) {
          t.t = -0.12;
          t.seg += 1;
          if (t.seg >= t.path.length - 1) t.state = 'gone';
        }
      }
    } else if (t.kind === 'sit') {
      const c = this.crab;
      if (t.state === 'sit') {
        // Dê Trộm cũng sợ Bác: không giở trò lúc Bác đang báo/soi (để đứng yên né đèn vẫn là cách đúng)
        const farmerBusy = this.farmer.state === 'warn' || this.farmer.state === 'scan';
        const high = c.grounded && c.y + CRAB_H <= 462;
        if (high && !this.dead && !farmerBusy) {
          t.kickT -= dt;
          if (t.kickT <= 0) {
            t.kickT = CFG.baleEvery;
            t.kick = 0.35;
            this.bales.push({ x: 168, y: 222, vx: CFG.baleSpeed, vy: -80, rot: 0 });
            this.app.audio?.playSlot?.('bale_kick', { volume: 0.7 });
          }
        } else {
          t.kickT = Math.min(t.kickT, 0.9);
        }
        if (t.kick > 0) t.kick -= dt;
        // Cua leo tới tầng 2 trở lên: Dê Trộm quay đít ị nhắm thẳng vào Cua
        const feet = c.y + CRAB_H;
        const inRange = feet <= 640 && feet > 470 && !this.dead && !farmerBusy; // phân: tầng 1–2; kiện rơm: tầng 3–4
        if (inRange) {
          t.poopT -= dt;
          if (t.poopT <= 0) {
            t.poopT = CFG.poopEvery;
            t.poop = 0.45;
            this._throwPoop(t.x + 26, t.y - 24);
          }
        } else {
          t.poopT = Math.min(t.poopT, 1.2);
        }
        if (t.poop > 0) t.poop -= dt;
        const blk = this.room.solids.find((s) => s.kind === 'block');
        if ((c.on === blk || c.on?.tag === 'p5') && c.grounded) {
          t.state = 'flee';
          t.t = 0;
          this.app.audio?.playSlot?.('thief_laugh');
          this._stamp(this.content.stamps.hihi, t.x, t.y - 90, { size: 38, color: '#d9c2ff' });
        }
      } else if (t.state === 'flee') {
        const u = clamp(t.t / 0.7, 0, 1);
        t.x = lerp(100, -40, u);
        t.hop = Math.sin(u * Math.PI) * 40;
        if (u >= 1) t.state = 'gone';
      }
    } else if (t.kind === 'peek' && this.phase !== 'cutscene') {
      // ló mặt nạ sau bông cải theo nhịp; Cua lên mây/bậc chòi là ló hẳn lên ném phân xuống
      const cyc = (this.time % 4.2) / 4.2;
      let rise = cyc > 0.7 && cyc < 0.9 ? Math.sin(((cyc - 0.7) / 0.2) * Math.PI) : 0;
      const c = this.crab;
      const farmerBusy = this.farmer.state === 'warn' || this.farmer.state === 'scan';
      const up = !this.dead && c.grounded && c.y + CRAB_H <= 640 && this.phase === 'play';
      if (up && !farmerBusy) {
        t.throwT -= dt;
        if (t.throwT <= 0.45 && t.throwT + dt > 0.45) this.app.audio?.playSlot?.('thief_laugh', { volume: 0.5 });
        if (t.throwT <= 0) {
          t.throwT = CFG.thiefThrowEvery;
          t.throwRise = 0.7;
          const b = this.room.broccoli;
          this._throwPoop(b.x + 2, b.y - 60);
        }
      } else {
        t.throwT = Math.max(t.throwT, 1.2);
      }
      if (t.throwRise > 0) t.throwRise -= dt;
      if (t.throwT < 0.45 || t.throwRise > 0) rise = 1; // ló lên trước khi ném (báo trước)
      t.rise = rise;
    } else if (t.kind === 'chase') {
      this._updateChaseThief(dt);
    }
  }

  _thiefHop(x) {
    for (const [a, b] of CHASE.gaps) {
      const s = a - 30;
      const e = b + 30;
      if (x > s && x < e) return Math.sin(((x - s) / (e - s)) * Math.PI) * 70;
    }
    return 0;
  }

  _updateChaseThief(dt) {
    const g = this.thief;
    const cc = this._crabCenter();
    const dist = Math.abs(g.x - cc.x);
    const away = g.x >= cc.x ? 1 : -1; // Dê Trộm luôn chạy ra xa Cua
    const gsx = this._sx(g.x);
    const lit = this._beamOn() && this._inShape(gsx, F - 26) && !this._blocked(gsx, F - 26);
    if (g.peelCd > 0) g.peelCd -= dt;
    if (g.immune > 0) g.immune -= dt;
    if ((g.state === 'run' || g.state === 'wait' || g.state === 'cornered') && lit && g.hop < 4 && !(g.immune > 0)) {
      g.state = 'frozen';
      g.t = 0;
      this.app.audio?.playSlot?.('goat_freeze');
      if (!g.frozenOnce) {
        g.frozenOnce = true;
        this.slowT = 1.3; // lần đầu: quay chậm để thấy "đèn làm Dê Trộm đứng hình"
        this._stamp(this.content.stamps.goatFreeze, g.x, F - 150, { size: 40, color: '#fff3b0', life: 1.8 });
      }
      return;
    }
    if (g.state === 'frozen') {
      // đèn quét đi chỗ khác (hoặc tắt) là hết đứng hình → còn lóa một nhịp ngắn
      if (!lit) {
        g.state = 'daze';
        g.t = 0;
      }
      return;
    }
    if (g.state === 'daze') {
      if (g.t >= CFG.goatDazeSeconds) {
        g.state = dist < CFG.goatLead ? 'run' : 'wait';
        g.immune = CFG.goatImmuneSeconds; // quen đèn: lượt quét ngược lại không làm đứng hình nữa
      }
      return;
    }
    if (g.state === 'cornered') {
      // bị dồn vào mép sân khấu: Cua tới gần là Dê Trộm nhảy vọt qua đầu chạy ngược lại (bựa) —
      // chỉ bắt được lúc nó đứng hình/lóa vì đèn của Bác.
      g.facing = -away;
      if (dist < 80 && !this.dead) {
        g.state = 'dodge';
        g.t = 0;
        g.fromX = g.x;
        g.toX = clamp(cc.x - away * 230, 60, CHASE.corner);
        this.app.audio?.playSlot?.('thief_laugh');
        this._stamp(this.content.stamps.hihi, g.x, F - 140, { size: 34, color: '#d9c2ff' });
      }
      return;
    }
    if (g.state === 'dodge') {
      const u = clamp(g.t / 0.75, 0, 1);
      g.x = lerp(g.fromX, g.toX, u);
      g.hop = Math.sin(u * Math.PI) * 130;
      g.facing = g.toX > g.fromX ? 1 : -1;
      if (u >= 1) {
        g.hop = 0;
        g.state = 'wait';
      }
      return;
    }
    if (g.state === 'wait') {
      g.facing = -away;
      g.hop = 0;
      if (dist < CFG.goatLead * 0.85) g.state = 'run';
      return;
    }
    if (g.state === 'run') {
      g.facing = away;
      if (dist < CFG.goatLead) g.x += away * CFG.goatSpeed * dt;
      else g.state = 'wait';
      g.hop = this._thiefHop(g.x);
      if (dist < 220 && g.peelCd <= 0 && g.hop < 4 && g.x > 160 && g.x < CHASE.corner - 120) {
        g.peelCd = CFG.peelCooldown;
        g.throwN = (g.throwN || 0) + 1;
        if (g.throwN % 2 === 0) {
          this._throwPoop(g.x - away * 20, F - 40);
        } else {
          this.peels.push({ x: g.x - away * 10, y: F - 50, vx: -away * 150, vy: -260, rot: 0, state: 'fly' });
          this.app.audio?.playSlot?.('thief_laugh', { volume: 0.6 });
        }
      }
      const lo = 60;
      if (g.x >= CHASE.corner || g.x <= lo) {
        g.x = clamp(g.x, lo, CHASE.corner);
        g.hop = 0;
        g.state = 'cornered';
      }
    }
  }

  _checkThiefCaught() {
    if (this.phase !== 'chase' || this.dead) return;
    const g = this.thief;
    if (g.hop > 12) return;
    const box = { x: g.x - 26, y: F - 46 - g.hop, w: 52, h: 46 };
    if (this._overlap(this.crab, box)) this._win();
  }

  // ───────────────────────── chuyển cảnh, cướp, thắng ─────────────────────────

  _checkExit() {
    if (this.phase !== 'play' || this.curtain || this.dead) return;
    const ex = this.room.exit;
    if (ex && this._overlap(this.crab, ex)) {
      this._closeCurtain(() => {
        this._loadRoom(this.roomIdx + 1);
        const st = this.content.stamps;
        this.app.audio?.playSlot?.(this.roomIdx === 1 ? 'wave_dusk' : 'wave_night');
        this._stamp(this.roomIdx === 1 ? st.dusk : st.night, W / 2, 240, { size: 50, color: this.roomIdx === 1 ? '#d9c2ff' : '#9fdcff', life: 1.8, screen: true });
      });
      return;
    }
    const b = this.room.broccoli;
    if (b && this._overlap(this.crab, { x: b.x - 24, y: b.y - 60, w: 48, h: 60 })) this._startSnatch();
  }

  _closeCurtain(onMid) {
    this.curtain = { t: 0, mid: onMid, done: false };
    this.app.audio?.playSlot?.('curtain', { volume: 0.6 });
    this._clearInputs();
  }

  _updateCurtain(dt) {
    const c = this.curtain;
    if (!c) return;
    c.t += dt;
    if (!c.done && c.t >= 0.75) {
      c.done = true;
      c.mid?.();
      this.barPulse = 1;
    }
    if (c.t >= 1.95) this.curtain = null;
  }

  _curtainCover() {
    const c = this.curtain;
    if (!c) return 0;
    if (c.t < 0.7) return easeOutBack(c.t / 0.7) * 0.5 + (c.t / 0.7) * 0.5;
    if (c.t < 1.2) return 1;
    return 1 - clamp((c.t - 1.2) / 0.75, 0, 1);
  }

  // Dê Trộm cướp bông cải: quay chậm, camera kéo sát, có nhịp dừng cho hiểu chuyện.
  _startSnatch() {
    this.phase = 'cutscene';
    this.cut = { t: 0, stage: 0 };
    // dọn mọi mối nguy đang bay để cảnh cướp không lẫn với bị đánh
    const e = this.room.evil;
    if (e && e.state !== 'hang') {
      e.state = 'rise';
      e.x = e.homeX;
    }
    this.poops = [];
    this.bales = [];
    this.stun = 0;
    this.slide = 0;
    this.dead = false;
    this.sus = 0;
    this.splat = null;
    this._clearInputs();
    this.app.ui?.coach?.hideGesture?.();
    // Cua đứng sang trái bông cải để thấy rõ Dê Trộm ló ra từ phía sau
    const b = this.room.broccoli;
    this.crab.vx = 0;
    this.crab.vy = 0;
    this.crab.x = b.x - 56 - CRAB_W / 2;
    this.crab.y = b.y - CRAB_H;
    this.crab.facing = 1;
    const cc = this._crabCenter();
    this._stamp('!', cc.x, cc.y - 70, { size: 54, color: '#ff8fb8', life: 1 });
    this.app.audio?.playSlot?.('farmer_warn', { volume: 0.5 });
  }

  _updateCutscene(dt) {
    const c = this.cut;
    c.t += dt;
    const b = this.room.broccoli;
    const zk = clamp(c.t / 0.6, 0, 1);
    this.zoom = { k: lerp(1, 1.55, zk * (c.t < 3.6 ? 1 : Math.max(0, 1 - (c.t - 3.6) / 0.4))), x: W - 24, y: b.y - 20 };
    const th = this.thief;
    if (c.t > 0.7) th.rise = Math.min(1, (c.t - 0.7) / 0.6);
    if (c.stage === 0 && c.t > 0.9) {
      c.stage = 1;
      this.app.audio?.playSlot?.('thief_laugh');
      this._stamp(this.content.stamps.hihi, b.x + 6, b.y - 120, { size: 34, color: '#d9c2ff', life: 1.2 });
    }
    if (c.stage === 1 && c.t > 1.5) {
      c.stage = 2;
      this._say(this.content.lines.thiefSnatch, 'thiefPeek');
    }
    if (c.stage === 2 && c.t > 3.0) {
      c.stage = 3;
      this.broccoliHeld = true;
      this.app.audio?.playSlot?.('goat_snatch');
      this.app.shake?.(6, 0.3);
      this._stamp(this.content.stamps.snatch, b.x - 110, b.y - 40, { size: 46, color: '#ffd166', life: 1.4 });
    }
    if (c.stage === 3 && c.t > 3.3) {
      th.kind = 'leap';
      th.leapT = (th.leapT || 0) + dt;
    }
    if (c.stage === 3 && c.t > 4.2) {
      c.stage = 4;
      this._closeCurtain(() => {
        this._startChase();
        this.phase = 'chase';
        this.zoom = { k: 1, x: W / 2, y: H / 2 };
        this._stamp(this.content.stamps.chase, W / 2, 240, { size: 54, color: '#ff9ec2', life: 1.6, screen: true });
      });
    }
  }

  _win() {
    this.phase = 'win';
    this.winT = 0;
    this.thief.state = 'caught';
    this.broccoliHeld = false;
    this.flyB = { fromX: this._sx(this.thief.x) + 30, fromY: F - 50, rise: 0 };
    this.crab.happy = 99;
    this.farmer.state = 'phone';
    this.farmer.dur = 999;
    this.beamAlpha = 0;
    this.sus = 0;
    this._clearInputs();
    this.app.ui?.coach?.hideGesture?.();
    this.app.audio?.playSlot?.('goat_caught');
    this.app.shake?.(6, 0.3);
    this.app.particles?.emitHearts?.(this._sx(this.thief.x), F - 60, 14);
    this.timers.push(setTimeout(() => {
      this.app.audio?.playSlot?.('ch3_win');
      this.app.flash?.('#fff3b0', 0.3);
      this._stamp(this.content.stamps.win, W / 2, 210, { size: 50, color: '#ffd166', life: 2.4, screen: true });
      this.app.particles?.emitConfetti?.(W / 2, 330, 46);
      this._say(this.content.lines.thiefCaught, 'thief');
    }, 900));
    this.timers.push(setTimeout(() => {
      this.phase = 'done';
      this.app.ui.chapterCard.showReward({
        chapterIndex: 2,
        rewardSprite: 'v2_broccoli_gold',
        rewardName: this.content.rewardName,
        onContinue: () => this.app.scenes.goTo(SCENE_KEYS.FEED_GOAT_STORY)
      });
    }, 3800));
  }

  // ───────────────────────── gợi ý ─────────────────────────

  _hintLevel(key) {
    const d = this.fails[key] || 0;
    const [a, b, c] = CFG.hintFails;
    return d >= c ? 3 : d >= b ? 2 : d >= a ? 1 : 0;
  }

  // ───────────────────────── update ─────────────────────────

  update(dt) {
    if (this.paused) return;
    const raw = dt;
    if (this.slowT > 0) this.slowT -= raw;
    this.timeScale = this.slowT > 0 ? 0.4 : 1;
    dt = raw * this.timeScale;
    this.time += dt;

    this._updateCurtain(raw);
    const active = (this.phase === 'play' || this.phase === 'chase') && !this.curtain;
    const targetNight = this.room.night;
    this.night += (targetNight - this.night) * Math.min(1, raw * 1.2);
    if (this.phase === 'win' || this.phase === 'done') {
      this.winT += raw;
      this.bloom = Math.min(1, this.bloom + raw / 1.6);
      this.flyB.rise = Math.min(1, this.flyB.rise + raw / 1.2);
    }

    this._computeOccluders();
    if (active) this._updateFarmer(dt);
    if (this.phase === 'cutscene') this._updateCutscene(raw);
    this._updateSolids(dt);
    this._updateCrab(dt);
    this._updateThief(dt);
    if (active) {
      this._updateSus(dt);
      this._updateCheckpoints();
      this._checkExit();
      this._checkThiefCaught();
    }
    this._updateCamera(raw);
    this._updateFx(dt);
  }

  _updateCamera(dt) {
    if (this.roomIdx !== 3) {
      this.camX = 0;
      return;
    }
    if (this.dead) return;
    const cc = this._crabCenter();
    const target = clamp(cc.x - W * 0.3, 0, CHASE.end - W);
    this.camX += (target - this.camX) * Math.min(1, dt * 8);
  }

  _updateFx(dt) {
    this.badFlash = Math.max(0, this.badFlash - dt * 2.2);
    this.barPulse = Math.max(0, this.barPulse - dt * 2);
    if (this.bubble) {
      this.bubble.t -= dt;
      if (this.bubble.t <= 0) this.bubble = null;
    }
    for (let i = this.stamps.length - 1; i >= 0; i--) {
      const s = this.stamps[i];
      s.age += dt;
      if (s.age >= s.life) this.stamps.splice(i, 1);
    }
    for (const f of this.fireflies) {
      f.phase += dt * f.sp;
      f.x += Math.cos(f.phase * 1.3) * 12 * dt;
      f.y += Math.sin(f.phase) * 10 * dt;
    }
    if (!this.dead && this._inWater()) {
      this.rippleT -= dt;
      if (this.rippleT <= 0) {
        this.rippleT = this._isMoving() ? 0.22 : 0.55;
        this.ripples.push({ x: this._crabCenter().x, age: 0 });
      }
    }
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      this.ripples[i].age += dt;
      if (this.ripples[i].age > 1.3) this.ripples.splice(i, 1);
    }
    // tiến độ (chỉ tăng)
    const p = this.phase === 'win' || this.phase === 'done' ? 1 : (this.roomIdx + this.room.progress(this.crab)) / 4;
    this.progressMax = Math.max(this.progressMax, p);
    const filled = this._filledCells();
    if (filled > this.lastFilled) {
      for (let i = this.lastFilled; i < filled; i++) this.cellPop[i] = 1;
      this.lastFilled = filled;
    }
    for (let i = 0; i < CFG.cells; i++) if (this.cellPop[i] > 0) this.cellPop[i] = Math.max(0, this.cellPop[i] - dt * 3);
    // manh mối chỉ lộ khi có đèn
    for (const [key, x, y] of this._tellPoints()) {
      const lit = this._litAt(this._sx(x), y) ? 1 : 0;
      const prev = this.tellLit[key] || 0;
      this.tellLit[key] = lit > prev ? Math.min(1, prev + dt * 8) : Math.max(0, prev - dt * 1.2);
    }
  }

  _tellPoints() {
    const pts = [];
    for (const s of this.room.solids) {
      if (s.crumble) pts.push([s.crumble + ':' + s.x, s.x + s.w / 2, s.y + 4]);
      if (s.kind === 'block') pts.push(['block', s.x + s.w / 2, s.y + s.h / 2]);
      if (s.flipper) pts.push(['flip', s.cx, s.y + 8]);
    }
    if (this.room.broccoli) pts.push(['peek', this.room.broccoli.x, this.room.broccoli.y - 40]);
    return pts;
  }

  _filledCells() {
    return Math.floor(this.progressMax * CFG.cells + 1e-6);
  }

  _stamp(text, x, y, { size = 48, color = '#ffffff', life = 1.2, screen = false } = {}) {
    if (!text) return;
    const half = Math.min(W / 2 - 12, (text.length * size * 0.62) / 2 + 12);
    this.stamps.push({ text, wx: x, y, size, color, life, age: 0, rot: (Math.random() - 0.5) * 0.2, screen, half });
  }

  _say(text, who) {
    if (!text) return;
    this.bubble = { text, who, t: 2.8, life: 2.8 };
  }

  // ───────────────────────── dựng hình một lần ─────────────────────────

  _img(key) {
    return this.app.assets.getImage(key);
  }

  // Sticker cắt bế: viền trắng + bóng đổ mềm (nhân vật dán lên sân khấu giấy).
  _sticker(key) {
    if (this._stickers.has(key)) return this._stickers.get(key);
    const img = this._img(key);
    const iw = img.width || 128;
    const ih = img.height || 128;
    const pad = Math.round(Math.max(iw, ih) * 0.045);
    const sh = pad * 2;
    const base = makeCanvas(iw + pad * 2, ih + pad * 2);
    const b = base.getContext('2d');
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      b.drawImage(img, pad + Math.cos(a) * pad, pad + Math.sin(a) * pad, iw, ih);
    }
    b.globalCompositeOperation = 'source-in';
    b.fillStyle = '#fffaf3';
    b.fillRect(0, 0, base.width, base.height);
    b.globalCompositeOperation = 'source-over';
    b.drawImage(img, pad, pad, iw, ih);
    const out = makeCanvas(base.width + sh * 2, base.height + sh * 2);
    const o = out.getContext('2d');
    o.shadowColor = 'rgba(30, 18, 48, 0.4)';
    o.shadowBlur = sh * 0.8;
    o.shadowOffsetY = sh * 0.35;
    o.drawImage(base, sh, sh);
    const entry = { canvas: out, scale: out.width / iw, scaleY: out.height / ih };
    this._stickers.set(key, entry);
    return entry;
  }

  _paper(key) {
    if (this._papers.has(key)) return this._papers.get(key);
    const img = this._img(key);
    const iw = img.width || 128;
    const ih = img.height || 128;
    const sh = Math.round(Math.max(iw, ih) * 0.06);
    const out = makeCanvas(iw + sh * 2, ih + sh * 2);
    const o = out.getContext('2d');
    o.shadowColor = 'rgba(30, 18, 48, 0.4)';
    o.shadowBlur = sh * 0.9;
    o.shadowOffsetX = sh * 0.15;
    o.shadowOffsetY = sh * 0.3;
    o.drawImage(img, sh, sh, iw, ih);
    const entry = { canvas: out, scale: out.width / iw, scaleY: out.height / ih };
    this._papers.set(key, entry);
    return entry;
  }

  _drawCut(ctx, entry, cx, cy, size, { flipX = false, rot = 0, sx = 1, sy = 1, alpha = 1, aspect = null } = {}) {
    const w = size * entry.scale;
    const h = (aspect ? size * aspect : size) * entry.scaleY;
    ctx.save();
    if (alpha < 1) ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    if (rot) ctx.rotate(rot);
    ctx.scale((flipX ? -1 : 1) * sx, sy);
    ctx.drawImage(entry.canvas, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  _drawSticker(ctx, key, cx, cy, size, opts = {}) {
    const img = this._img(key);
    const aspect = (img.height || 1) / (img.width || 1);
    this._drawCut(ctx, this._sticker(key), cx, cy, size, { ...opts, aspect });
  }

  _drawPaperProp(ctx, key, x, bottomY, w, h, opts = {}) {
    this._drawCut(ctx, this._paper(key), x, bottomY - h / 2, w, { ...opts, aspect: h / w });
  }

  // Các lớp giấy nền (dải lặp 780px, có bóng đổ lên lớp sau). Đặt thấp cho khớp sàn F.
  _buildLayers() {
    const k = this.k;
    const TILE = 780;
    const DY = F - 600;
    const bake = (top, height, draw) => {
      const cv = makeCanvas(TILE * k, height * k);
      const c = cv.getContext('2d');
      c.scale(k, k);
      c.translate(0, -top);
      c.shadowColor = 'rgba(30, 18, 48, 0.4)';
      c.shadowBlur = 12;
      c.shadowOffsetY = 5;
      draw(c);
      return { canvas: cv, top, height, tile: TILE };
    };
    const hills = (c, base, amps, color, bottom) => {
      const n = amps.length;
      const step = TILE / n;
      const pts = [];
      for (let i = 0; i <= n + 1; i++) pts.push({ x: i * step - step, y: base - amps[(i + n - 1) % n] });
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(-step, bottom);
      c.lineTo(pts[0].x, pts[0].y);
      for (let i = 0; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) / 2;
        const my = (pts[i].y + pts[i + 1].y) / 2;
        c.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
      }
      c.lineTo(TILE + step, bottom);
      c.closePath();
      c.fill();
    };
    const tree = (c, x, y, r, color, trunk) => {
      c.fillStyle = trunk;
      c.fillRect(x - 3, y, 6, r * 1.4);
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    };
    this.layers = [
      { p: 0.05, ...bake(340 + DY, 300, (c) => hills(c, 470 + DY, [40, 80, 30, 90, 50, 70], '#d6c2df', 640 + DY)) },
      {
        p: 0.14,
        ...bake(400 + DY, 240, (c) => {
          hills(c, 505 + DY, [20, 46, 26, 54, 18, 40, 30, 50], '#bba4cd', 640 + DY);
          for (const [x, r] of [[60, 16], [210, 20], [330, 13], [470, 18], [610, 15], [720, 21]]) {
            tree(c, x, 505 + DY - 30 - r, r, '#a58cbd', '#8f78a8');
          }
        })
      },
      {
        p: 0.34,
        ...bake(440 + DY, 200, (c) => {
          hills(c, 548 + DY, [16, 30, 12, 34, 20, 26], '#9fbd93', 640 + DY);
          c.fillStyle = '#d8bfa3';
          for (let x = 8; x < TILE; x += 26) {
            c.beginPath();
            c.moveTo(x, 560 + DY);
            c.lineTo(x, 532 + DY);
            c.lineTo(x + 5, 526 + DY);
            c.lineTo(x + 10, 532 + DY);
            c.lineTo(x + 10, 560 + DY);
            c.closePath();
            c.fill();
          }
          c.fillRect(0, 538 + DY, TILE, 5);
          c.fillRect(0, 549 + DY, TILE, 5);
        })
      }
    ];
    // bụi cỏ sát mép dưới (trước sàn, sau nút bấm)
    this.front = bake(F + 30, 110, (c) => {
      for (const [col, dy, off] of [['#5e8f55', 0, 0], ['#79ab68', 14, 48]]) {
        c.fillStyle = col;
        for (let x = off; x < TILE + 40; x += 96) {
          const r = 22 + ((x * 13) % 11);
          c.beginPath();
          c.arc(x - 18, F + 94 + dy, r * 0.8, Math.PI, 0);
          c.arc(x + 6, F + 88 + dy, r, Math.PI, 0);
          c.arc(x + 30, F + 96 + dy, r * 0.7, Math.PI, 0);
          c.lineTo(x + 30 + r * 0.7, F + 140);
          c.lineTo(x - 18 - r * 0.8, F + 140);
          c.closePath();
          c.fill();
        }
      }
    });
    const noise = makeCanvas(128, 128);
    const n = noise.getContext('2d');
    const data = n.createImageData(128, 128);
    for (let i = 0; i < data.data.length; i += 4) {
      const v = 190 + Math.random() * 65;
      data.data[i] = v;
      data.data[i + 1] = v;
      data.data[i + 2] = v;
      data.data[i + 3] = Math.random() * 60;
    }
    n.putImageData(data, 0, 0);
    this._noiseCanvas = noise;
    this.noisePattern = null;
  }

  // ───────────────────────── render ─────────────────────────

  render(ctx) {
    ctx.save();
    if (this.zoom.k !== 1) {
      ctx.translate(this.zoom.x, this.zoom.y);
      ctx.scale(this.zoom.k, this.zoom.k);
      ctx.translate(-this.zoom.x, -this.zoom.y);
    }
    this._renderSky(ctx);
    this._renderLayers(ctx);
    this._renderGoalGlow(ctx);
    this._renderFarmerBack(ctx);
    this._renderExitMark(ctx);
    this._renderSolids(ctx);
    this._renderTells(ctx);
    this._renderLine(ctx);
    this._renderBroccoli(ctx);
    if (this.phase === 'play' || this.phase === 'chase') this._renderHints(ctx);
    const winning = this.phase === 'win' || this.phase === 'done';
    if (!winning) this._renderCrab(ctx);
    this._renderRipples(ctx);
    this._renderProps(ctx);
    if (this.phase === 'play') this._renderTutGhost(ctx);
    if (winning) this._renderCrab(ctx);
    this._renderHens(ctx);
    this._renderLamp(ctx);
    this._renderThief(ctx);
    this._renderBales(ctx);
    this._renderPeels(ctx);
    this._renderPoops(ctx);
    this._renderEvil(ctx);
    this._renderFarmerFront(ctx);
    this._renderFront(ctx);
    this._renderLighting(ctx);
    this._renderStageFrame(ctx);
    this._renderPaperGrain(ctx);
    this._renderFlyingBroccoli(ctx);
    this._renderSus(ctx);
    this._renderDizzy(ctx);
    this._renderStamps(ctx);
    ctx.restore();
    this._renderSplat(ctx);
    this._renderBubble(ctx); // ngoài phần phóng to: neo theo tọa độ đã phóng để không bị lẹm
    this._renderCurtain(ctx);
    this._renderHud(ctx);

    if (this.badFlash > 0) {
      const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.62);
      g.addColorStop(0, 'rgba(255, 40, 70, 0)');
      g.addColorStop(1, `rgba(255, 40, 70, ${0.55 * this.badFlash})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
  }

  _renderSky(ctx) {
    const t = clamp(this.night, 0, 1) * (1 - this.bloom * 0.75);
    const g = ctx.createLinearGradient(0, 0, 0, F);
    g.addColorStop(0, mix3('#f7a8a0', '#8f7fc9', '#2c3170', t));
    g.addColorStop(0.6, mix3('#ffcfa8', '#d4a3c8', '#5a5594', t));
    g.addColorStop(1, mix3('#ffe6c4', '#f2c7c2', '#8a79b0', t));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    const mx = this.roomIdx === 2 ? 300 : 210;
    const my = lerp(300, 180, t);
    ctx.strokeStyle = 'rgba(255, 250, 243, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(mx, 0);
    ctx.lineTo(mx, my - 30);
    ctx.stroke();
    ctx.save();
    ctx.shadowColor = 'rgba(30, 18, 48, 0.35)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = mixColor('#fff1c9', '#fff8e1', t);
    ctx.beginPath();
    ctx.arc(mx, my, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(230, 210, 160, 0.5)';
    ctx.beginPath();
    ctx.arc(mx + 9, my - 5, 6, 0, Math.PI * 2);
    ctx.arc(mx - 10, my + 9, 4.5, 0, Math.PI * 2);
    ctx.fill();
    this._moon = { x: mx, y: my };
  }

  _renderLayers(ctx) {
    const base = this.roomIdx === 3 ? this.camX : this.roomIdx * 260;
    for (const L of this.layers) {
      const off = -((base * L.p + this.roomIdx * 90) % L.tile);
      for (let x = off; x < W; x += L.tile) ctx.drawImage(L.canvas, x, L.top, L.tile, L.height);
    }
  }

  // Bông Cải Hoàng Kim phát sáng trên đồi xa: mục tiêu nhìn thấy từ cảnh 1 (gần dần qua mỗi cảnh).
  _renderGoalGlow(ctx) {
    if (this.roomIdx !== 0) return; // cảnh 2 leo dọc kín màn: không vẽ để khỏi nhầm là vật nhặt được
    const x = 206;
    const y = 606;
    const s = 18;
    const g = ctx.createRadialGradient(x, y, 2, x, y, s * 2.2);
    g.addColorStop(0, 'rgba(255, 226, 120, 0.85)');
    g.addColorStop(1, 'rgba(255, 226, 120, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - s * 2.2, y - s * 2.2, s * 4.4, s * 4.4);
    ctx.drawImage(this._img('v2_broccoli_gold'), x - s / 2, y - s / 2 + Math.sin(this.time * 2) * 2, s, s);
  }

  // Chòi / thang + Bác đứng trên đó (đằng sau sân khấu). Bác đi tuần dưới ruộng thì vẽ ở lớp trước.
  _renderFarmerBack(ctx) {
    const rf = this.room.farmer;
    if (rf.kind === 'walk') return;
    if (rf.tower) {
      const t = rf.tower;
      this._drawCut(ctx, this._paper('v2_paper_tower'), t.x, t.base - t.h / 2, t.w, { aspect: t.h / t.w });
    }
    if (rf.kind === 'ladder') {
      ctx.save();
      ctx.shadowColor = 'rgba(30, 18, 48, 0.4)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 3;
      ctx.strokeStyle = '#9a6a45';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rf.x - 26, F);
      ctx.lineTo(rf.x - 20, rf.feetY - 4);
      ctx.moveTo(rf.x + 26, F);
      ctx.lineTo(rf.x + 20, rf.feetY - 4);
      ctx.stroke();
      ctx.lineWidth = 5;
      for (let y = rf.feetY + 26; y < F; y += 30) {
        ctx.beginPath();
        ctx.moveTo(rf.x - 24, y);
        ctx.lineTo(rf.x + 24, y);
        ctx.stroke();
      }
      ctx.fillStyle = '#b98257';
      roundRectPath(ctx, rf.x - 34, rf.feetY - 4, 68, 12, 4);
      ctx.fill();
      ctx.restore();
    }
    this._drawFarmerSprite(ctx, rf.x, rf.y, rf.flip);
  }

  _drawFarmerSprite(ctx, x, y, flip) {
    const f = this.farmer;
    const alert = f.state === 'warn' || f.state === 'scan';
    const key = alert ? 'v2_farmer_alert' : 'v2_farmer';
    let rot = 0;
    let dy = 0;
    if (f.state === 'phone') dy = Math.abs(Math.sin(this.time * 3)) * -2;
    if (f.state === 'warn') rot = Math.sin(this.time * 40) * (f.snap ? 0.12 : 0.05);
    if (f.state === 'fake') rot = Math.sin(this.time * 6) * 0.12;
    const sx = this.roomIdx === 3 ? x : x;
    this._drawSticker(ctx, key, sx, y + dy, FARMER_SIZE, { rot, flipX: flip });
  }

  _renderFarmerFront(ctx) {
    const rf = this.room.farmer;
    if (rf.kind !== 'walk') return;
    const f = this.farmer;
    const x = f.wx;
    const bob = f.state === 'phone' ? -Math.abs(Math.sin(this.time * 6)) * 3 : 0;
    const L = this._lightL();
    // cán đèn lồng
    ctx.strokeStyle = '#7a5650';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 12 * f.dir, F - 50 + bob);
    ctx.lineTo(L.x, L.y - 14);
    ctx.stroke();
    this._drawSticker(ctx, 'v2_farmer', x, F - 40 + bob, 80, { flipX: f.dir > 0 });
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundRectPath(ctx, L.x - 9, L.y - 12, 18, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff3b0';
    roundRectPath(ctx, L.x - 5, L.y - 7, 10, 12, 3);
    ctx.fill();
  }

  // Lối ra của cảnh: ô sáng ấm trên rèm/hàng rào + mũi tên giấy nảy chỉ hướng.
  _renderExitMark(ctx) {
    const m = this.room.exitMark;
    if (!m) return;
    const pulse = 0.75 + Math.sin(this.time * 4) * 0.25;
    const g = ctx.createRadialGradient(m.x + m.w / 2, m.y + m.h / 2, 4, m.x + m.w / 2, m.y + m.h / 2, 70);
    g.addColorStop(0, `rgba(255, 226, 140, ${0.6 * pulse})`);
    g.addColorStop(1, 'rgba(255, 226, 140, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(m.x - 60, m.y - 50, m.w + 120, m.h + 100);
    ctx.save();
    this._paperShadow(ctx, 8);
    ctx.fillStyle = '#7a5650';
    roundRectPath(ctx, m.x - 5, m.y - 5, m.w + 10, m.h + 10, 10);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ffe9a8';
    roundRectPath(ctx, m.x, m.y, m.w, m.h, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    roundRectPath(ctx, m.x + 4, m.y + 4, m.w * 0.35, m.h - 8, 5);
    ctx.fill();
    // mũi tên giấy vàng viền mực, nảy theo hướng đi
    const bob = Math.sin(this.time * 6) * 6 * m.dir;
    ctx.save();
    ctx.translate(m.ax + bob, m.ay);
    ctx.scale(m.dir, 1);
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-20, -8);
    ctx.lineTo(2, -8);
    ctx.lineTo(2, -18);
    ctx.lineTo(22, 0);
    ctx.lineTo(2, 18);
    ctx.lineTo(2, 8);
    ctx.lineTo(-20, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _renderSolids(ctx) {
    for (const s of this.room.solids) {
      if (s.state === 'gone') continue;
      const sx = this._sx(s.x);
      if (s.kind !== 'cloud' && (sx + s.w < -20 || sx > W + 20)) continue;
      if (s.kind === 'ground') this._drawGround(ctx, s, sx);
      else if (s.kind === 'water') this._drawWater(ctx, s, sx);
      else if (s.kind === 'bale') this._drawBale(ctx, sx, s.y, s.w, s.h);
      else if (s.kind === 'plank') this._drawPlank(ctx, s, sx);
      else if (s.kind === 'post') this._drawPost(ctx, sx, s.y, s.w, s.h);
      else if (s.kind === 'cloud') this._drawCloudPlatform(ctx, s);
      else if (s.kind === 'block' && s.revealed) this._drawBlock(ctx, s, sx);
    }
  }

  _paperShadow(ctx, blur = 10) {
    ctx.shadowColor = 'rgba(30, 18, 48, 0.42)';
    ctx.shadowBlur = blur;
    ctx.shadowOffsetY = 4;
  }

  _drawGround(ctx, s, sx) {
    const y = s.y + s.oy;
    const shake = s.state === 'triggered' ? Math.sin(this.time * 75) * 3 : 0;
    const x1 = sx + shake;
    const w = s.w;
    ctx.save();
    this._paperShadow(ctx);
    ctx.fillStyle = '#b48760';
    ctx.beginPath();
    ctx.moveTo(x1, y + 8);
    // mép giấy xé ở hai đầu
    ctx.lineTo(x1 + w, y + 8);
    for (let yy = y + 8; yy < y + s.h; yy += 14) ctx.lineTo(x1 + w + ((yy / 14) % 2 ? 3 : -2), yy);
    ctx.lineTo(x1, y + s.h);
    for (let yy = y + s.h; yy > y + 8; yy -= 14) ctx.lineTo(x1 + ((yy / 14) % 2 ? -3 : 2), yy);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#9c7151';
    ctx.fillRect(x1 + 4, y + 40, w - 8, 5);
    ctx.fillStyle = '#8a6347';
    ctx.fillRect(x1 + 4, y + 78, w - 8, 4);
    ctx.fillStyle = '#93c977';
    ctx.beginPath();
    ctx.moveTo(x1, y + 18);
    ctx.lineTo(x1, y + 4);
    for (let x = x1; x < x1 + w; x += 16) {
      const nx = Math.min(x1 + w, x + 16);
      ctx.quadraticCurveTo((x + nx) / 2, y - 6, nx, y + 4);
    }
    ctx.lineTo(x1 + w, y + 18);
    ctx.quadraticCurveTo(x1 + w / 2, y + 24, x1, y + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(x1 + 6, y + 5, w - 12, 3);
  }

  _drawWater(ctx, s, sx) {
    ctx.fillStyle = '#5d8fb8';
    ctx.fillRect(sx, s.y + 8, s.w, s.h);
    ctx.fillStyle = '#6fa6cf';
    ctx.fillRect(sx, s.y - 2, s.w, 30);
    ctx.fillStyle = '#93c4e4';
    ctx.beginPath();
    ctx.moveTo(sx, s.y + 10);
    for (let x = sx; x < sx + s.w; x += 22) {
      const nx = Math.min(sx + s.w, x + 22);
      ctx.quadraticCurveTo((x + nx) / 2, s.y - 4 + Math.sin(this.time * 2 + x * 0.05) * 2, nx, s.y + 2);
    }
    ctx.lineTo(sx + s.w, s.y + 14);
    ctx.lineTo(sx, s.y + 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8fca77';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let x = sx + 30; x < sx + s.w - 10; x += 46) {
      ctx.beginPath();
      ctx.moveTo(x, s.y + 8);
      ctx.quadraticCurveTo(x - 4, s.y - 6, x - 7, s.y - 12);
      ctx.moveTo(x, s.y + 8);
      ctx.quadraticCurveTo(x + 3, s.y - 8, x + 6, s.y - 14);
      ctx.stroke();
    }
  }

  _drawBale(ctx, x, y, w, h, rot = 0) {
    ctx.save();
    if (rot) {
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate(rot);
      ctx.translate(-(x + w / 2), -(y + h / 2));
    }
    this._paperShadow(ctx, 8);
    ctx.fillStyle = '#f2c35c';
    roundRectPath(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.restore();
    ctx.save();
    if (rot) {
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate(rot);
      ctx.translate(-(x + w / 2), -(y + h / 2));
    }
    ctx.fillStyle = '#f8d77e';
    roundRectPath(ctx, x + 4, y + 4, w - 8, Math.min(16, h * 0.3), 5);
    ctx.fill();
    ctx.strokeStyle = '#d9a33f';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let i = 0; i < Math.floor(w / 14); i++) {
      const lx = x + 8 + i * 14;
      ctx.beginPath();
      ctx.moveTo(lx, y + h * 0.4);
      ctx.lineTo(lx + 5, y + h * 0.4 + 8);
      ctx.stroke();
    }
    ctx.fillStyle = '#c9784a';
    ctx.fillRect(x + w * 0.22, y, 5, h);
    ctx.fillRect(x + w * 0.72, y, 5, h);
    ctx.restore();
  }

  _drawPlank(ctx, s, sx) {
    const y = s.y + s.oy;
    const shake = s.state === 'triggered' ? Math.sin(this.time * 75) * 3 : 0;
    const x = sx + shake;
    // que chống (đạo cụ sân khấu)
    if (s.oy === 0 && s.y < F - 30) {
      ctx.fillStyle = 'rgba(122, 86, 80, 0.55)';
      ctx.fillRect(x + 10, y + 12, 4, Math.min(60, F - y - 12));
      ctx.fillRect(x + s.w - 14, y + 12, 4, Math.min(60, F - y - 12));
    }
    ctx.save();
    this._paperShadow(ctx, 8);
    ctx.fillStyle = '#c98e5e';
    roundRectPath(ctx, x, y, s.w, s.h, 5);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#e0ab7c';
    roundRectPath(ctx, x + 3, y + 2, s.w - 6, 4, 2);
    ctx.fill();
    ctx.fillStyle = '#9a6a45';
    for (let i = 1; i < Math.floor(s.w / 34) + 1; i++) {
      ctx.beginPath();
      ctx.arc(x + i * (s.w / (Math.floor(s.w / 34) + 1)), y + s.h / 2 + 1, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawPost(ctx, x, y, w, h) {
    ctx.save();
    this._paperShadow(ctx, 8);
    ctx.fillStyle = '#9a6a45';
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    ctx.strokeStyle = '#b98257';
    ctx.lineWidth = 5;
    for (let yy = y + 40; yy < y + h - 20; yy += 60) {
      ctx.beginPath();
      ctx.moveTo(x - 20, yy);
      ctx.lineTo(x + w + 20, yy + 36);
      ctx.stroke();
    }
  }

  _drawCloudPlatform(ctx, s) {
    const x = this._cloudX(s);
    const cx = this._sx(x + s.w / 2);
    // dây treo
    ctx.strokeStyle = 'rgba(255, 250, 243, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - s.w * 0.3, 120);
    ctx.lineTo(cx - s.w * 0.3, s.y + 6);
    ctx.moveTo(cx + s.w * 0.3, 120);
    ctx.lineTo(cx + s.w * 0.3, s.y + 6);
    ctx.stroke();
    let rot = 0;
    let sy = 1;
    if (s.flipper) {
      if (s.flipT > 0) sy = -1;
      else if (s.standT > 0) rot = Math.sin(this.time * 40) * 0.05 * (s.standT / CFG.flipCloudSeconds);
    }
    const w = s.w + 28;
    this._drawCut(ctx, this._paper('v2_paper_cloud'), cx, s.y + 18, w, { aspect: 90 / 160, rot, sy });
  }

  _drawBlock(ctx, s, sx) {
    const bump = s.bump > 0 ? -Math.sin((s.bump / 0.25) * Math.PI) * 8 : 0;
    ctx.save();
    this._paperShadow(ctx, 8);
    ctx.fillStyle = '#ffd166';
    roundRectPath(ctx, sx, s.y + bump, s.w, s.h, 6);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#f0a330';
    roundRectPath(ctx, sx + 3, s.y + bump + s.h - 9, s.w - 6, 6, 3);
    ctx.fill();
    ctx.font = '24px Coiny, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fffaf3';
    ctx.fillText('?', sx + s.w / 2, s.y + bump + s.h / 2 + 1);
  }

  // Manh mối chỉ lộ dưới đèn (hoặc khi gợi ý nấc 1 bật).
  _renderTells(ctx) {
    const reveal = (key) => (this._hintLevel(key) >= 1 ? 0.8 : 0);
    const crack = (x, y, alpha) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#3b2a40';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 16, y + 2);
      ctx.lineTo(x - 6, y + 8);
      ctx.lineTo(x - 10, y + 13);
      ctx.moveTo(x - 6, y + 8);
      ctx.lineTo(x + 6, y + 5);
      ctx.lineTo(x + 14, y + 12);
      ctx.stroke();
      ctx.restore();
    };
    for (const s of this.room.solids) {
      if (s.crumble && s.state === 'idle') {
        const a = Math.max(this.tellLit[s.crumble + ':' + s.x] || 0, reveal(s.crumble));
        crack(this._sx(s.x + s.w / 2), s.y, a);
      }
      if (s.kind === 'block' && !s.revealed) {
        const a = Math.max(this.tellLit.block || 0, reveal('block'));
        if (a > 0.01) {
          ctx.save();
          ctx.globalAlpha = a;
          ctx.setLineDash([6, 5]);
          ctx.strokeStyle = '#fff3b0';
          ctx.lineWidth = 3;
          roundRectPath(ctx, this._sx(s.x), s.y, s.w, s.h, 6);
          ctx.stroke();
          ctx.restore();
        }
      }
      if (s.flipper && s.flipT <= 0) crack(s.cx, s.y + 6, Math.max(this.tellLit.flip || 0, reveal('flip')));
    }
  }

  _renderLine(ctx) {
    const l = this.room.line;
    if (!l) return;
    ctx.strokeStyle = '#fffaf3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(l.x1, l.y);
    ctx.quadraticCurveTo((l.x1 + l.x2) / 2, l.y + 10, l.x2, l.y);
    ctx.stroke();
    ctx.fillStyle = '#9a6a45';
    ctx.fillRect(l.x1 - 3, l.y - 4, 6, 80);
  }

  _renderBroccoli(ctx) {
    const b = this.room.broccoli;
    if (!b || this.broccoliHeld) return;
    // Dê Trộm nấp sau bông cải: chỉ ló mặt nạ + sừng
    const th = this.thief;
    if (th && th.kind === 'peek' && (th.rise > 0.01)) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, b.y);
      ctx.clip();
      const r = th.rise;
      this._drawSticker(ctx, 'v2_thief_sit', b.x + 2, b.y + 30 - r * 100, 82); // ló hẳn mặt nạ lên trên ngọn bông cải
      ctx.restore();
    }
    const bob = Math.sin(this.time * 2.4) * 3;
    const g = ctx.createRadialGradient(b.x, b.y - 34, 4, b.x, b.y - 34, 70);
    g.addColorStop(0, 'rgba(255, 226, 120, 0.6)');
    g.addColorStop(1, 'rgba(255, 226, 120, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(b.x - 70, b.y - 104, 140, 140);
    this._drawSticker(ctx, 'v2_broccoli_gold', b.x - 4, b.y - 32 + bob, 58);
  }

  _renderProps(ctx) {
    for (const p of this.props) {
      const sx = this._sx(p.x);
      if (sx < -120 || sx > W + 120) continue;
      if (p.kind === 'goatbush') {
        if (this.thief.state === 'hide') {
          const wob = Math.sin(this.time * 2.2) * 0.02;
          this._drawPaperProp(ctx, 'v2_paper_bush', sx, p.y + 4, 104, 70, { rot: wob });
        }
        continue;
      }
      const d = PROP_DIM[p.kind];
      if (p.kind === 'shirt' || p.kind === 'pants') {
        let x = sx;
        let y = p.y;
        let rot = Math.sin(this.time * 1.5 + p.x) * 0.05;
        if (p.gone) {
          const t = p.flyT || 0;
          x = sx + t * 160;
          y = p.y - t * 220 + t * t * 30;
          rot = t * 6;
          if (y < -80) continue;
        }
        this._drawCut(ctx, this._paper(d.key), x, y + d.h / 2, d.w, { aspect: d.h / d.w, rot });
        continue;
      }
      let sxScale = 1;
      if (p.kind === 'scarecrow') sxScale = Math.max(0.06, Math.abs(Math.cos((p.flip * Math.PI) / 2)));
      this._drawPaperProp(ctx, d.key, sx, p.y + 4, d.w, d.h, { sx: sxScale });
    }
  }

  _renderRipples(ctx) {
    for (const r of this.ripples) {
      const t = r.age / 1.3;
      ctx.strokeStyle = `rgba(230, 246, 255, ${0.85 * (1 - t)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(this._sx(r.x), F + 4, 18 + t * 46, 4 + t * 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  _renderCrab(ctx) {
    const c = this.crab;
    if (this.dead && c.hurt > 0 && Math.floor(c.hurt * 14) % 2 === 0) return;
    const cc = this._crabCenter();
    const sx = this._sx(cc.x);
    const lightOnMe = this._litAt(sx, cc.y, { flicker: false });
    let key = 'crab_idle';
    if (this.dead || this.stun > 0) key = 'crab_hurt';
    else if (this.phase === 'win' || this.phase === 'done') key = 'crab_happy';
    else if (lightOnMe && !this._isMoving() && !this._inWater()) key = 'crab_hide';
    const tilt = c.grounded && Math.abs(c.vx) > 1 ? Math.sin(c.walk) * 0.08 : c.grounded ? 0 : c.vy * 0.0004 * c.facing;
    const happyHop = key === 'crab_happy' ? -Math.abs(Math.sin(this.time * 7)) * 18 : 0;
    const hop = c.grounded && Math.abs(c.vx) > 1 ? -Math.abs(Math.sin(c.walk)) * 4 : 0;
    const bottom = c.y + CRAB_H + 6 + hop + happyHop;
    ctx.fillStyle = 'rgba(30, 18, 48, 0.25)';
    ctx.beginPath();
    ctx.ellipse(sx, c.y + CRAB_H + 2, 22, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(sx, bottom);
    ctx.scale(1 + c.squash, 1 - c.squash);
    const slideRot = this.slide > 0 ? -0.5 : 0;
    this._drawSticker(ctx, key, 0, -CRAB_DRAW / 2, CRAB_DRAW, { flipX: c.facing < 0 && key !== 'crab_hide', rot: tilt + slideRot });
    ctx.restore();
  }

  _renderThief(ctx) {
    const t = this.thief;
    if (!t) return;
    if (t.kind === 'bush') {
      if (t.state !== 'walk') return;
      const step = Math.sin(this.time * 24) * 0.08;
      this._drawSticker(ctx, 'v2_thief_bush', t.x, t.y - 44, 100, { rot: step });
      return;
    }
    if (t.kind === 'sit') {
      if (t.state === 'gone') return;
      const x = t.x;
      const y = t.y - (t.hop || 0);
      const chew = t.state === 'sit' ? Math.abs(Math.sin(this.time * 8)) * 2 : 0;
      const kick = t.kick > 0 ? -0.25 : 0;
      const pooping = t.poop > 0; // quay đít về phía Cua, rặn
      this._drawSticker(ctx, t.state === 'flee' || pooping ? 'v2_thief_run' : 'v2_thief_sit', x, y - 34 + chew, 80, {
        rot: kick + (pooping ? Math.sin(this.time * 40) * 0.06 : 0), flipX: t.state === 'flee' || pooping
      });
      if (t.state === 'sit') {
        // mũ bù nhìn đang bị gặm dở
        ctx.save();
        ctx.translate(x + 2, y - 26 + chew);
        ctx.rotate(-0.3);
        ctx.fillStyle = '#c98a4a';
        ctx.beginPath();
        ctx.moveTo(-16, 4);
        ctx.lineTo(16, 4);
        ctx.lineTo(10, -2);
        ctx.lineTo(6, -12);
        ctx.lineTo(-6, -12);
        ctx.lineTo(-10, -2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      return;
    }
    if (t.kind === 'leap') {
      const b = this.room.broccoli;
      // nhảy vọt qua đầu Cua rồi lao xuống ruộng
      const u = clamp((t.leapT || 0) / 0.9, 0, 1);
      const x = lerp(b.x, -60, u);
      const y = lerp(b.y - 40, F - 40, u * u) - Math.sin(u * Math.PI) * 150;
      this._drawSticker(ctx, 'v2_thief_run', x, y, 84, { rot: -u * 0.8, flipX: true });
      this._drawSticker(ctx, 'v2_broccoli_gold', x - 30, y + 6, 40, { rot: -0.3 });
      return;
    }
    if (t.kind === 'chase') this._renderChaseThief(ctx);
  }

  _renderChaseThief(ctx) {
    const g = this.thief;
    const sx = this._sx(g.x);
    if (sx < -100 || sx > W + 100) return;
    let key = 'v2_thief_run';
    let bob = 0;
    let rot = 0;
    let shakeX = 0;
    if (g.state === 'run') {
      bob = -Math.abs(Math.sin(this.time * 16)) * 6;
      rot = Math.sin(this.time * 16) * 0.05;
    } else if (g.state === 'wait') {
      bob = Math.sin(this.time * 5) * 3;
    } else if (g.state === 'cornered') {
      key = 'v2_thief_sit';
      shakeX = Math.sin(this.time * 40) * 2;
    } else if (g.state === 'caught') {
      key = 'v2_thief_sit';
    }
    const size = 84;
    const cy = F - size * 0.4 - g.hop + bob;
    ctx.fillStyle = 'rgba(30, 18, 48, 0.22)';
    ctx.beginPath();
    ctx.ellipse(sx, F + 2, 30 * (1 - Math.min(0.6, g.hop / 150)), 7, 0, 0, Math.PI * 2);
    ctx.fill();
    const flip = g.facing < 0 && key === 'v2_thief_run';
    this._drawSticker(ctx, key, sx + shakeX, cy, size, { flipX: flip, rot });
    if (this.broccoliHeld) {
      const mx = sx + (flip ? -1 : 1) * size * 0.36;
      this._drawSticker(ctx, 'v2_broccoli_gold', mx, cy + size * 0.06, 40, { rot: 0.3 * (flip ? -1 : 1) });
    }
    if (g.state === 'frozen') {
      ctx.save();
      ctx.globalAlpha = 0.6 + Math.sin(this.time * 20) * 0.2;
      ctx.strokeStyle = '#fff3b0';
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.ellipse(sx, cy, size * 0.62, size * 0.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (g.state === 'daze') {
      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const a = this.time * 6 + (i * Math.PI * 2) / 3;
        this._starPath(ctx, sx + Math.cos(a) * 26, cy - 44 + Math.sin(a) * 8, 7);
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  _renderHens(ctx) {
    for (const h of this.hens || []) {
      const awake = h.state === 'awake';
      const bob = awake ? -Math.abs(Math.sin(this.time * 18)) * 8 : Math.sin(this.time * 2 + h.x) * 1.5;
      this._drawSticker(ctx, awake ? 'v2_hen_awake' : 'v2_hen_sleep', this._sx(h.x), h.y - 22 + bob, 48, {
        rot: awake ? Math.sin(this.time * 30) * 0.12 : 0
      });
      if (!awake) {
        ctx.save();
        ctx.font = '16px Coiny, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = INK;
        ctx.fillStyle = '#d9c2ff';
        const t = (this.time * 0.5 + h.x * 0.01) % 1;
        ctx.globalAlpha = 1 - t;
        ctx.strokeText('z', this._sx(h.x) + 18 + t * 10, h.y - 46 - t * 24);
        ctx.fillText('z', this._sx(h.x) + 18 + t * 10, h.y - 46 - t * 24);
        ctx.restore();
      }
    }
  }

  // Đèn lồng giấy treo dây đung đưa (cảnh 2).
  _renderLamp(ctx) {
    const P = this._lampPos();
    if (!P) return;
    const m = this.room.lamp;
    ctx.save();
    this._paperShadow(ctx, 6);
    ctx.fillStyle = '#9a6a45';
    roundRectPath(ctx, m.px - 60, m.py - 8, 120, 10, 4);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#fffaf3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(m.px, m.py);
    ctx.lineTo(P.x, P.y - 18);
    ctx.stroke();
    ctx.save();
    ctx.translate(P.x, P.y);
    ctx.rotate(-P.th);
    this._paperShadow(ctx, 8);
    ctx.fillStyle = '#e8737a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(P.x, P.y);
    ctx.rotate(-P.th);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(-9, -22, 18, 6);
    ctx.fillRect(-9, 16, 18, 6);
    ctx.fillStyle = 'rgba(255, 243, 176, 0.85)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c95b66';
    ctx.lineWidth = 1.5;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(dx, -16);
      ctx.quadraticCurveTo(dx * 1.6, 0, dx, 16);
      ctx.stroke();
    }
    ctx.restore();
  }

  _renderPoops(ctx) {
    for (const p of this.poops) {
      const x = this._sx(p.x);
      ctx.save();
      ctx.translate(x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = '#6b4226';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(-3, -3, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // vệt bay
      ctx.fillStyle = 'rgba(107, 66, 38, 0.35)';
      ctx.beginPath();
      ctx.arc(x - p.vx * 0.04, p.y - p.vy * 0.04, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Bị Dê Trộm ị trúng mặt: màn hình dính bẩn mờ dần.
  _renderSplat(ctx) {
    const sp = this.splat;
    if (!sp) return;
    const a = clamp(sp.t / 0.8, 0, 1);
    ctx.save();
    ctx.globalAlpha = 0.85 * a;
    for (const b of sp.blobs) {
      ctx.fillStyle = '#6b4226';
      ctx.beginPath();
      for (let i = 0; i < 9; i++) {
        const ang = (i / 9) * Math.PI * 2;
        const rr = b.r * (i % 2 ? 0.7 : 1);
        ctx.lineTo(b.x + Math.cos(ang) * rr, b.y + Math.sin(ang) * rr + (1.6 - sp.t) * 20);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _renderDizzy(ctx) {
    if (this.stun <= 0 || this.dead) return;
    const cc = this._crabCenter();
    const x = this._sx(cc.x);
    const y = this.crab.y - 14;
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const a = this.time * 8 + (i * Math.PI * 2) / 3;
      this._starPath(ctx, x + Math.cos(a) * 22, y + Math.sin(a) * 6, 7);
      ctx.fill();
      ctx.stroke();
    }
  }

  _renderBales(ctx) {
    for (const b of this.bales) this._drawBale(ctx, b.x - 18, b.y - 16, 36, 32, b.rot);
  }

  _renderPeels(ctx) {
    for (const p of this.peels) {
      this._drawCut(ctx, this._paper('v2_paper_peel'), this._sx(p.x), p.y, 40, { aspect: 36 / 64, rot: p.rot });
    }
  }

  _renderEvil(ctx) {
    const e = this.room.evil;
    if (!e) return;
    const evil = e.state !== 'hang' && e.state !== 'rise';
    const hanging = e.state !== 'drop' && e.state !== 'splat';
    const shake = e.state === 'windup' ? Math.sin(this.time * 60) * 4 : 0;
    if (hanging) {
      ctx.strokeStyle = 'rgba(255, 250, 243, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(e.x - 34 + shake, 120);
      ctx.lineTo(e.x - 34 + shake, e.y - 8);
      ctx.moveTo(e.x + 34 + shake, 120);
      ctx.lineTo(e.x + 34 + shake, e.y - 8);
      ctx.stroke();
    }
    const squash = e.state === 'splat' ? 0.25 : 0;
    this._drawCut(ctx, this._paper(evil ? 'v2_paper_cloud_evil' : 'v2_paper_cloud'), e.x + shake, e.y, 120, {
      aspect: 90 / 160, sx: 1 + squash, sy: 1 - squash, rot: hanging ? Math.sin(this.time * 1.6) * 0.03 : 0
    });
  }

  _renderFront(ctx) {
    const L = this.front;
    const base = this.roomIdx === 3 ? this.camX * 1.25 : this.roomIdx * 140;
    const off = -(base % L.tile);
    for (let x = off; x < W; x += L.tile) ctx.drawImage(L.canvas, x, L.top, L.tile, L.height);
  }

  _starPath(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 === 0 ? r : r * 0.45;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
  }

  _renderHints(ctx) {
    for (const [key, h] of Object.entries(HINTS)) {
      if (h.room !== this.roomIdx) continue;
      const lvl = this._hintLevel(key);
      if (lvl < 2) continue;
      const p = 1 + Math.sin(this.time * 5) * 0.1;
      if (h.ring) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 214, 102, 0.95)';
        ctx.lineWidth = 5;
        ctx.shadowColor = 'rgba(255, 214, 102, 0.9)';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.ellipse(this._sx(h.ring[0]), h.ring[1] + 2, 28 * p, 9 * p, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (lvl >= 3 && h.jump) {
        const u = (this.time % 1.3) / 1.0;
        if (u > 1) continue;
        const fx = this._sx(h.jump.from[0]);
        const tx = this._sx(h.jump.to[0]);
        const fy = h.jump.from[1] - CRAB_H / 2;
        const ty = h.jump.to[1] - CRAB_H / 2;
        const cy = Math.min(fy, ty) - 90;
        const x = lerp(fx, tx, u);
        const y = (1 - u) * (1 - u) * fy + 2 * (1 - u) * u * cy + u * u * ty;
        ctx.save();
        ctx.globalAlpha = 0.45;
        this._drawSticker(ctx, 'crab_idle', x, y, CRAB_DRAW * 0.9);
        ctx.restore();
      }
    }
  }

  // Dạy luật lần 2: bóng Cua mờ đi qua đi lại trong bóng đống rơm lúc đèn quét (vẽ trước mặt đồ giấy).
  _renderTutGhost(ctx) {
    if (this.tut && this.tut.stage === 1 && this.farmer.state === 'scan') {
      const hay = this.props.find((p) => p.kind === 'hay');
      if (hay) {
        const u = (Math.sin(this.time * 2) + 1) / 2;
        ctx.save();
        ctx.globalAlpha = 0.5;
        this._drawSticker(ctx, 'crab_idle', lerp(hay.x + 50, hay.x + 110, u), F - CRAB_DRAW / 2 + 4, CRAB_DRAW * 0.9, { rot: Math.sin(this.time * 14) * 0.08 });
        ctx.restore();
      }
    }
  }

  // Lớp tối + nguồn sáng (đèn pin quay góc hoặc đèn lồng). Bóng của đồ giấy vẽ lại vào trong vùng sáng.
  _renderLighting(ctx) {
    const k = this.k;
    const dark = this.darkCv.getContext('2d');
    const warm = this.warmCv.getContext('2d');
    const night = clamp(this.night, 0, 1) * (1 - this.bloom);
    const tint = `rgba(${Math.round(lerp(150, 26, night))}, ${Math.round(lerp(90, 30, night))}, ${Math.round(lerp(130, 84, night))}, ${lerp(0.38, 0.8, night)})`;

    dark.setTransform(k, 0, 0, k, 0, 0);
    dark.globalCompositeOperation = 'source-over';
    dark.clearRect(0, 0, W, H);
    dark.fillStyle = tint;
    dark.fillRect(0, 0, W, H);
    dark.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a) => {
      const g = dark.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(0,0,0,${a})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      dark.fillStyle = g;
      dark.fillRect(x - r, y - r, r * 2, r * 2);
    };
    if (this._moon) hole(this._moon.x, this._moon.y, 110, 0.85);
    const cc = this._crabCenter();
    hole(this._sx(cc.x), cc.y, 66, 0.5);
    if (this.room.broccoli && !this.broccoliHeld) hole(this.room.broccoli.x, this.room.broccoli.y - 34, 90, 0.85);
    if (this.roomIdx === 0) hole(206, 606, 40, 0.8);
    const em = this.room.exitMark;
    if (em) hole(em.x + em.w / 2, em.y + em.h / 2, 80, 0.85);
    if (this.thief?.kind === 'chase') hole(this._sx(this.thief.x), F - 40 - this.thief.hop, 70, 0.6);
    const fp = this._farmerScreenPos();
    if (this.farmer.state === 'phone' || this.farmer.state === 'fake') hole(fp.x, fp.y + 14, 34, 0.6);
    for (const f of this.fireflies) hole(f.x, f.y, 18, 0.55 * night);
    if (this.bloom > 0) hole(W / 2, 360, 60 + this.bloom * 900, 1);

    const lantern = this.room.light.type === 'lantern';
    const beam = lantern ? (this._beamOn() ? 1 : 0) : this.beamAlpha;
    const L = this._lightL();
    const R = lantern ? this._lightRadius() : CFG.spotRange;
    const lights = [];
    if (beam > 0.02) {
      lights.push({
        L, R, alpha: beam, cut: lantern ? 0.7 : 0.8,
        path: (c) => {
          c.beginPath();
          if (lantern) {
            c.arc(L.x, L.y, R, 0, Math.PI * 2);
          } else {
            c.moveTo(L.x, L.y);
            c.arc(L.x, L.y, R, (this.farmer.a - CFG.spotSpread) * DEG, (this.farmer.a + CFG.spotSpread) * DEG);
            c.closePath();
          }
        },
        edge: !lantern
      });
    }
    if (this._lampOn()) {
      const P = this._lampPos();
      const r = this.room.lamp.r;
      lights.push({ L: P, R: r, alpha: 1, cut: 0.6, path: (c) => { c.beginPath(); c.arc(P.x, P.y, r, 0, Math.PI * 2); }, edge: true });
    }
    // mặt nạ ánh sáng = hợp của (vùng sáng − bóng đồ giấy) của từng đèn
    const mask = this.maskCv.getContext('2d');
    const tmp = this.tmpCv.getContext('2d');
    mask.setTransform(1, 0, 0, 1, 0, 0);
    mask.clearRect(0, 0, this.maskCv.width, this.maskCv.height);
    for (const lt of lights) {
      tmp.setTransform(k, 0, 0, k, 0, 0);
      tmp.globalCompositeOperation = 'source-over';
      tmp.clearRect(0, 0, W, H);
      tmp.save();
      lt.path(tmp);
      tmp.clip();
      const g = tmp.createRadialGradient(lt.L.x, lt.L.y, 0, lt.L.x, lt.L.y, lt.R);
      g.addColorStop(0, `rgba(0,0,0,${0.98 * lt.alpha})`);
      g.addColorStop(lt.cut, `rgba(0,0,0,${0.9 * lt.alpha})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      tmp.fillStyle = g;
      tmp.fillRect(0, 0, W, H);
      tmp.globalCompositeOperation = 'destination-out';
      tmp.fillStyle = '#000';
      for (const r of this.occ || []) {
        const corners = [{ x: r.x1, y: r.y1 }, { x: r.x2, y: r.y1 }, { x: r.x1, y: r.y2 }, { x: r.x2, y: r.y2 }];
        const pts = [...corners];
        for (const c of corners) {
          const dx = c.x - lt.L.x;
          const dy = c.y - lt.L.y;
          const d = Math.hypot(dx, dy) || 1;
          pts.push({ x: c.x + (dx / d) * 1400, y: c.y + (dy / d) * 1400 });
        }
        this._poly(tmp, convexHull(pts));
      }
      tmp.restore();
      mask.globalCompositeOperation = 'lighter';
      mask.drawImage(this.tmpCv, 0, 0);
    }
    if (lights.length) {
      dark.setTransform(1, 0, 0, 1, 0, 0);
      dark.globalCompositeOperation = 'destination-out';
      dark.drawImage(this.maskCv, 0, 0);
      dark.setTransform(k, 0, 0, k, 0, 0);
    }

    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(this.darkCv, 0, 0, W, H);
    ctx.restore();

    if (lights.length) {
      warm.setTransform(1, 0, 0, 1, 0, 0);
      warm.globalCompositeOperation = 'source-over';
      warm.clearRect(0, 0, this.warmCv.width, this.warmCv.height);
      warm.drawImage(this.maskCv, 0, 0);
      warm.globalCompositeOperation = 'source-in';
      warm.fillStyle = 'rgba(255, 232, 170, 0.72)';
      warm.fillRect(0, 0, this.warmCv.width, this.warmCv.height);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(this.warmCv, 0, 0, W, H);
      ctx.restore();
      // mép vùng sáng: viền vàng mảnh nét đứt cho dễ đọc "đây là đèn"
      for (const lt of lights) {
        if (!lt.edge) continue;
        ctx.save();
        lt.path(ctx);
        ctx.strokeStyle = `rgba(255, 236, 160, ${0.35 * lt.alpha})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 8]);
        ctx.stroke();
        ctx.restore();
      }
    }

    if (night > 0.3) {
      ctx.save();
      ctx.fillStyle = '#fff8e1';
      for (let i = 0; i < 26; i++) {
        const x = (i * 97 + 31) % W;
        const y = 110 + ((i * 53) % 230);
        const tw = 0.6 + Math.sin(this.time * 2 + i) * 0.4;
        ctx.globalAlpha = clamp((night - 0.3) / 0.5, 0, 1) * tw;
        this._starPath(ctx, x, y, i % 3 === 0 ? 3.4 : 2.2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (night > 0.2) {
      for (const f of this.fireflies) {
        const a = (0.5 + Math.sin(f.phase * 3) * 0.5) * clamp((night - 0.2) / 0.4, 0, 1);
        ctx.fillStyle = `rgba(255, 240, 150, ${a})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  _poly(c, poly) {
    c.beginPath();
    poly.forEach((p, i) => (i === 0 ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y)));
    c.closePath();
    c.fill();
  }

  // Khung sân khấu: diềm rèm trên + rèm hai bên (giấy).
  _renderStageFrame(ctx) {
    ctx.save();
    this._paperShadow(ctx, 10);
    ctx.fillStyle = '#b84d5c';
    ctx.fillRect(0, 0, 12, H);
    ctx.fillRect(W - 12, 0, 12, H);
    ctx.fillStyle = '#c95b66';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, 22);
    for (let x = W; x > 0; x -= 30) ctx.quadraticCurveTo(x - 15, 44, x - 30, 22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#e8737a';
    ctx.lineWidth = 3;
    for (const x of [5, W - 6]) {
      ctx.beginPath();
      ctx.moveTo(x, 30);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd166';
    for (let x = 15; x < W; x += 30) {
      ctx.beginPath();
      ctx.arc(x, 40, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _renderCurtain(ctx) {
    const cover = this._curtainCover();
    if (cover <= 0) return;
    const half = (W / 2 + 20) * cover;
    for (const side of [-1, 1]) {
      ctx.save();
      const x0 = side < 0 ? -20 : W + 20 - half;
      this._paperShadow(ctx, 16);
      ctx.fillStyle = '#c95b66';
      ctx.fillRect(x0, 0, half, H);
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, 0, half, H);
      ctx.clip();
      for (let i = 0; i < 8; i++) {
        const fx = side < 0 ? x0 + half - i * 28 - 10 : x0 + 10 + i * 28;
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.12)' : 'rgba(90,20,40,0.18)';
        ctx.fillRect(fx - 6, 0, 12, H);
      }
      ctx.restore();
    }
  }

  _renderPaperGrain(ctx) {
    if (!this.noisePattern) this.noisePattern = ctx.createPattern(this._noiseCanvas, 'repeat');
    ctx.save();
    ctx.globalAlpha = 0.75;
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = this.noisePattern;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  _renderFlyingBroccoli(ctx) {
    if (this.phase !== 'win' && this.phase !== 'done') return;
    const b = this.flyB;
    const u = easeOutBack(clamp(b.rise, 0, 1));
    const x = lerp(b.fromX, W / 2, clamp(b.rise, 0, 1));
    const y = lerp(b.fromY, 360, u);
    const s = lerp(40, 130, u);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(this.time * 0.5);
    ctx.fillStyle = 'rgba(255, 222, 130, 0.32)';
    for (let i = 0; i < 12; i++) {
      ctx.rotate((Math.PI * 2) / 12);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-18, -240 * u);
      ctx.lineTo(18, -240 * u);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    this._drawSticker(ctx, 'v2_broccoli_gold', x, y, s * (1 + Math.sin(this.time * 4) * 0.04));
  }

  // "!" trên đầu Cua khi đang bị nhìn thấy (đầy dần tới lúc bị bắt).
  _renderSus(ctx) {
    if (this.sus <= 0 || this.dead) return;
    const limit = CFG.susSeconds * (this.tut && this.tut.stage === 0 ? 3 : 1);
    const k = clamp(this.sus / limit, 0, 1);
    const cc = this._crabCenter();
    const x = this._sx(cc.x);
    const y = this.crab.y - 34 - k * 6;
    const s = 1 + k * 0.4 + Math.sin(this.time * 30) * 0.05;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = mixColor('#fff3b0', '#ff4d6d', k);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = '22px Coiny, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = INK;
    ctx.fillText('!', 0, 2);
    ctx.restore();
  }

  _renderStamps(ctx) {
    for (const s of this.stamps) {
      const inT = Math.min(1, s.age / 0.22);
      const scale = s.age < 0.22 ? lerp(2.2, 1, easeOutBack(inT)) : 1;
      const alpha = Math.min(1, (s.life - s.age) / 0.3);
      const x = clamp(s.screen ? s.wx : this._sx(s.wx), s.half, W - s.half);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(x, s.y - s.age * 18);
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

  _renderBubble(ctx) {
    const b = this.bubble;
    if (!b) return;
    const a = Math.min(1, b.t / 0.3, (b.life - b.t) / 0.2);
    let tx;
    let ty;
    if (b.who === 'farmer') {
      const fp = this._farmerScreenPos();
      tx = fp.x;
      ty = fp.y - 40;
    } else if (b.who === 'thiefPeek') {
      tx = this.room.broccoli.x;
      ty = this.room.broccoli.y - 70;
    } else {
      tx = this._sx(this.thief.x);
      ty = F - 90 - (this.thief.hop || 0);
    }
    if (this.zoom.k !== 1) {
      tx = (tx - this.zoom.x) * this.zoom.k + this.zoom.x;
      ty = (ty - this.zoom.y) * this.zoom.k + this.zoom.y;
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
    const bx = clamp(tx - bw * 0.6, 16, W - bw - 16);
    const by = clamp(ty - bh - 34, 110, H - 200);
    ctx.fillStyle = '#fffaf3';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    const ax = clamp(tx, bx + 20, bx + bw - 20);
    const ay = by + bh;
    [[0.35, 7], [0.7, 5]].forEach(([t, r]) => {
      ctx.beginPath();
      ctx.arc(lerp(ax, tx, t), lerp(ay + 8, ty, t), r, 0, Math.PI * 2);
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

  _renderHud(ctx) {
    const { x, y, w, h } = HUD;
    const n = CFG.cells;
    const gold = this.phase === 'win' || this.phase === 'done';
    const pulse = 1 + 0.05 * easeOutBack(this.barPulse);
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.scale(pulse, pulse);
    ctx.translate(-(x + w / 2), -(y + h / 2));
    ctx.fillStyle = 'rgba(30, 18, 48, 0.35)';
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
    const gap = 3;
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
      const color = gold ? mixColor('#ffe08a', '#ffb703', t) : mix3('#ffb38a', '#b89cff', '#6fa8ff', t);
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
    }
    // vạch chia 4 đoạn (3 cảnh + rượt)
    for (let i = 1; i < 4; i++) {
      const mx = left + (i / 4) * (right - left);
      ctx.fillStyle = '#fffaf3';
      ctx.beginPath();
      ctx.arc(mx, top + ch + 7, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    const iconL = { x: x + 26, y: y + h / 2 };
    ctx.fillStyle = '#ffd6d6';
    ctx.beginPath();
    ctx.arc(iconL.x, iconL.y, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.drawImage(this._img('crab_idle'), iconL.x - 27, iconL.y - 27, 54, 54);
    const iconR = { x: x + w - 28, y: y + h / 2 };
    const gp = gold ? 1 + Math.sin(this.time * 8) * 0.08 : 1;
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath();
    ctx.arc(iconR.x, iconR.y, 26 * gp, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (gold) {
      ctx.drawImage(this._img('v2_broccoli_gold'), iconR.x - 24, iconR.y - 24, 48, 48);
    } else {
      ctx.font = '30px Coiny, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 6;
      ctx.strokeText('?', iconR.x, iconR.y + 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('?', iconR.x, iconR.y + 2);
    }
    ctx.restore();

    if (this.deaths > 0) {
      const bx = 22;
      const by = y + h + 14;
      ctx.fillStyle = 'rgba(255, 250, 243, 0.92)';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      roundRectPath(ctx, bx, by, 82, 34, 17);
      ctx.fill();
      ctx.stroke();
      ctx.drawImage(this._img('crab_hurt'), bx + 4, by + 2, 30, 30);
      ctx.font = '20px Coiny, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = INK;
      ctx.fillText(`×${this.deaths}`, bx + 38, by + 18);
    }
  }

  exit() {
    this.app.audio?.setBgmRate?.(1);
    this.app.ui?.coach?.hideGesture?.();
    this.app.ui?.chapterCard?.hide?.();
    for (const unsub of this.unsubs) unsub?.();
    this.unsubs = [];
    for (const id of this.timers) clearTimeout(id);
    this.timers = [];
    for (const fn of this.cleanups) fn();
    this.cleanups = [];
    this.rootEl?.remove();
    this.rootEl = null;
    this.btnEls = {};
    this.app.ui?.memePopup?.hide?.();
    if (this.app.uiLayer) this.app.uiLayer.innerHTML = '';
  }
}
