import { GAME_WIDTH, GAME_HEIGHT, COLORS, SCENE_KEYS, BALANCE } from '../../config/gameConfig.js';
import { ICONS } from '../../ui/Icons.js';
import { drawFlorencePaper } from '../../ui/GameWidgets.js';

const HEART_CX = 195;
const HEART_CY = 370;
const HEART_SCALE = 1.0;

/**
 * Màn 3.1 + 3.2: Nhặt 3 mảnh kỷ niệm & Phẫu thuật Cute-Tech chữa lành trái tim.
 */
export class DoctorHeartScene {
  constructor(app) {
    this.app = app;
    this.content = null;
    this.phase = 'part1'; // 'part1' | 'part2' | 'completed'
    this.elapsed = 0;

    // Part 1 state
    this.memories = [];
    this.shards = [];
    this.activeModal = null;
    this.activeVideo = null;

    // Part 2 state
    this.steps = [];
    this.stepIndex = 0;
    this.stepTransitioning = false;
    this.confessionText = '';

    // Heart pieces geometry (0: left lobe, 1: right lobe, 2: bottom tip)
    this.pieces = [];
    this.thorns = [];

    // Step 2: Swab offscreen smudge mask
    this.smudgeCanvas = null;
    this.smudgeCtx = null;
    this.initialSmudgePixels = 1;
    this.cleanRatio = 0;
    this.lastSwabPos = null;
    this.lastSwabSoundAt = 0;
    this.lastCleanCheckAt = 0;

    // Step 3: Puzzle drag
    this.draggingPiece = null;
    this.dragOffset = { x: 0, y: 0 };

    // Step 4: Bandaids
    this.bandaidTargets = [];
    this.draggingBandaid = false;

    // Step 5: Heartbeat hold
    this.holdTime = 0;
    this.isHoldingHeart = false;
    this.beatCooldown = 0;
    this.beatPulse = 0;
    this.heartRings = [];

    // Tool cursor visual when dragging
    this.pointerToolPos = null;

    // DOM & cleanup tracking
    this._unsubs = [];
    this._timers = new Set();
    this.dom = {};
  }

  enter(params = {}) {
    this.content = this.app.content.act3.doctorHeart;
    this.app.audio.playBgm('musicLofi');

    this.elapsed = 0;
    this.phase = params.part === 2 ? 'part2' : 'part1';
    this.steps = this.content.steps || [];
    this.stepIndex = 0;
    this.stepTransitioning = false;
    this.confessionText = '';

    const rawMemories = this.app.assets.getMemories() || [];
    this.memories = [0, 1, 2].map((i) => rawMemories[i] || {
      id: `shard_${i + 1}`,
      type: 'image',
      src: '',
      available: false,
      title: `Mảnh ký ức #${i + 1}`,
      caption: '',
      placeholderSrc: ''
    });

    this.shards = [
      { id: 0, x: 108, y: 318, rot: -0.22, phase: 0.0, viewed: false },
      { id: 1, x: 282, y: 318, rot: 0.22, phase: 2.1, viewed: false },
      { id: 2, x: 195, y: 472, rot: 0.05, phase: 4.2, viewed: false }
    ];

    this._initPart2Data();
    this._buildDom();
    this._bindInputs();

    if (this.phase === 'part2') {
      this._enterPart2();
    } else {
      this._renderPart1Ui();
    }
  }

  _initPart2Data() {
    this.pieces = [
      { id: 0, x: 136, y: 314, startX: 136, startY: 314, rot: -0.14, snapped: false },
      { id: 1, x: 254, y: 314, startX: 254, startY: 314, rot: 0.14, snapped: false },
      { id: 2, x: 195, y: 446, startX: 195, startY: 446, rot: 0.05, snapped: false }
    ];

    // 5 dark thorns stuck onto the 3 separated heart pieces
    this.thorns = [
      { id: 0, pieceId: 0, ox: -42, oy: -48, angle: -2.4, removed: false, flyX: 0, flyY: 0, flyAlpha: 0 },
      { id: 1, pieceId: 0, ox: -68, oy: -12, angle: -2.9, removed: false, flyX: 0, flyY: 0, flyAlpha: 0 },
      { id: 2, pieceId: 1, ox: 44, oy: -50, angle: -0.7, removed: false, flyX: 0, flyY: 0, flyAlpha: 0 },
      { id: 3, pieceId: 1, ox: 66, oy: -8, angle: -0.2, removed: false, flyX: 0, flyY: 0, flyAlpha: 0 },
      { id: 4, pieceId: 2, ox: 8, oy: 56, angle: 1.35, removed: false, flyX: 0, flyY: 0, flyAlpha: 0 }
    ];

    // 3 crack spots on the assembled heart for Step 4
    this.bandaidTargets = [
      { id: 0, ox: 0, oy: -14, angle: 0.15, applied: false },
      { id: 1, ox: -44, oy: 2, angle: -0.52, applied: false },
      { id: 2, ox: 44, oy: 2, angle: 0.52, applied: false }
    ];

    this.cleanRatio = 0;
    this.holdTime = 0;
    this.isHoldingHeart = false;
    this.beatCooldown = 0;
    this.beatPulse = 0;
    this.heartRings = [];
    this.draggingPiece = null;
    this.draggingBandaid = false;
    this.pointerToolPos = null;
  }

  _initSmudgeLayer() {
    if (!this.smudgeCanvas) {
      this.smudgeCanvas = document.createElement('canvas');
      this.smudgeCanvas.width = GAME_WIDTH;
      this.smudgeCanvas.height = GAME_HEIGHT;
      this.smudgeCtx = this.smudgeCanvas.getContext('2d', { willReadFrequently: true });
    }
    const sctx = this.smudgeCtx;
    sctx.globalCompositeOperation = 'source-over';
    sctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Draw dark soot smudges clipped to each separated heart piece
    const blotches = [
      { pieceId: 0, ox: -36, oy: -32, r: 28 },
      { pieceId: 0, ox: -54, oy: -12, r: 22 },
      { pieceId: 0, ox: -18, oy: -16, r: 24 },
      { pieceId: 1, ox: 36, oy: -32, r: 28 },
      { pieceId: 1, ox: 54, oy: -10, r: 22 },
      { pieceId: 1, ox: 18, oy: -16, r: 24 },
      { pieceId: 2, ox: -18, oy: 34, r: 26 },
      { pieceId: 2, ox: 18, oy: 36, r: 26 },
      { pieceId: 2, ox: 0, oy: 56, r: 22 }
    ];

    for (const p of this.pieces) {
      sctx.save();
      sctx.translate(p.x, p.y);
      sctx.rotate(p.rot);
      this._clipHeartPiece(sctx, p.id, HEART_SCALE);

      for (const b of blotches) {
        if (b.pieceId !== p.id) continue;
        const grad = sctx.createRadialGradient(b.ox, b.oy, 2, b.ox, b.oy, b.r);
        grad.addColorStop(0, 'rgba(30, 18, 36, 0.88)');
        grad.addColorStop(0.65, 'rgba(54, 32, 58, 0.7)');
        grad.addColorStop(1, 'rgba(54, 32, 58, 0)');
        sctx.fillStyle = grad;
        sctx.beginPath();
        sctx.arc(b.ox, b.oy, b.r, 0, Math.PI * 2);
        sctx.fill();
      }
      sctx.restore();
    }

    this.initialSmudgePixels = Math.max(1, this._countSmudgePixels());
    this.cleanRatio = 0;
  }

  _countSmudgePixels() {
    if (!this.smudgeCtx) return 0;
    const x0 = 40;
    const y0 = 180;
    const w = 310;
    const h = 380;
    const data = this.smudgeCtx.getImageData(x0, y0, w, h).data;
    let count = 0;
    // Sample every 4th pixel for 60fps performance
    for (let i = 3; i < data.length; i += 16) {
      if (data[i] > 28) count += 1;
    }
    return count;
  }

  _buildDom() {
    this.app.uiLayer.innerHTML = '';

    const style = document.createElement('style');
    style.textContent = `
      .dh-root {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 54px 14px 16px;
        pointer-events: none;
      }
      .dh-header {
        background: rgba(255, 250, 251, 0.86);
        backdrop-filter: blur(8px);
        border: 1.5px solid rgba(255, 107, 157, 0.4);
        border-radius: 20px;
        padding: 10px 14px;
        text-align: center;
        box-shadow: 0 8px 20px rgba(61, 30, 54, 0.08);
      }
      .dh-progress-pill {
        display: inline-block;
        margin-top: 6px;
        padding: 3px 10px;
        border-radius: 999px;
        background: #ffe6f0;
        color: #ff0844;
        font-size: 11px;
        font-weight: 800;
      }
      .dh-bottom {
        display: flex;
        flex-direction: column;
        gap: 8px;
        align-items: center;
      }
      .dh-confession-card {
        width: 100%;
        padding: 10px 14px;
        border-radius: 18px;
        background: rgba(255, 250, 251, 0.94);
        border: 2px solid #ff6b9d;
        box-shadow: 0 10px 24px rgba(255, 8, 68, 0.16);
        font-size: 13px;
        font-weight: 700;
        line-height: 1.4;
        color: #3d1e36;
        text-align: center;
        opacity: 0;
        transform: translateY(8px);
        transition: opacity 0.25s ease, transform 0.25s ease;
      }
      .dh-confession-card.visible {
        opacity: 1;
        transform: translateY(0);
      }
      .dh-primary-btn {
        pointer-events: auto;
        border: none;
        border-radius: 999px;
        padding: 13px 22px;
        font-size: 15px;
        font-weight: 900;
        color: #fff;
        background: linear-gradient(135deg, #ff6b9d 0%, #ff0844 100%);
        box-shadow: 0 10px 24px rgba(255, 8, 68, 0.3);
        cursor: pointer;
        transition: transform 0.15s ease, opacity 0.2s ease;
      }
      .dh-primary-btn:active {
        transform: scale(0.96);
      }
      .dh-primary-btn:disabled {
        opacity: 0.45;
        cursor: default;
        box-shadow: none;
      }
      .dh-primary-btn.ready-pulse {
        animation: dhPulse 1.3s ease-in-out infinite;
      }
      @keyframes dhPulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
      }
      .dh-tool-tray {
        pointer-events: auto;
        width: 100%;
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 8px;
        padding: 10px;
        border-radius: 26px;
        background: linear-gradient(180deg, #fffdf8 0%, #f4e6d4 100%);
        border: 3px solid #c68b59;
        box-shadow: 0 5px 0 #9c6644, 0 12px 24px rgba(79, 43, 13, 0.18);
      }
      .dh-tool-slot {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 58px;
        padding: 6px;
        border-radius: 18px;
        border: 2px solid #e6ccb2;
        background: #fffdf8;
        box-shadow: 0 3px 0 #d5b492;
        opacity: 0.48;
        transition: transform 0.18s ease, border-color 0.18s ease, opacity 0.18s ease, background 0.18s ease;
        cursor: pointer;
      }
      .dh-tool-slot.active {
        opacity: 1;
        background: #ffffff;
        border-color: #ff6b9d;
        transform: translateY(-4px);
        box-shadow: 0 6px 14px rgba(255, 107, 157, 0.28);
      }
      .dh-tool-slot.done {
        opacity: 0.85;
        background: #e9fff1;
        border-color: #38b000;
      }
      .dh-tool-slot img {
        width: 32px;
        height: 32px;
        object-fit: contain;
        pointer-events: none;
      }
      .dh-tool-emoji {
        font-size: 26px;
        line-height: 32px;
        pointer-events: none;
      }
      .dh-tool-label {
        font-size: 9.5px;
        font-weight: 800;
        color: #3d1e36;
        text-align: center;
        line-height: 1.1;
      }
      .dh-tool-check {
        position: absolute;
        top: -5px;
        right: -4px;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: #38b000;
        color: #fff;
        font-size: 11px;
        font-weight: 900;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .dh-memory-note {
        font-size: 11.5px;
        font-weight: 700;
        color: #6f4864;
        background: #ffe6f0;
        border-radius: 10px;
        padding: 4px 10px;
        margin-top: 4px;
        display: inline-block;
      }
      .dh-memory-title {
        margin: 0;
        font-size: 17px;
        font-weight: 900;
        color: #ff0844;
      }
    `;

    const root = document.createElement('div');
    root.className = 'dh-root';

    const header = document.createElement('div');
    header.className = 'dh-header';

    const titleEl = document.createElement('h2');
    titleEl.className = 'storybook-title';
    const subtitleEl = document.createElement('p');
    subtitleEl.className = 'storybook-subtitle';
    const progressEl = document.createElement('div');
    progressEl.className = 'dh-progress-pill';

    header.appendChild(titleEl);
    header.appendChild(subtitleEl);
    header.appendChild(progressEl);

    const bottom = document.createElement('div');
    bottom.className = 'dh-bottom';

    const confessionEl = document.createElement('div');
    confessionEl.className = 'dh-confession-card';

    const actionArea = document.createElement('div');
    actionArea.style.width = '100%';
    actionArea.style.display = 'flex';
    actionArea.style.justifyContent = 'center';

    bottom.appendChild(confessionEl);
    bottom.appendChild(actionArea);

    root.appendChild(header);
    root.appendChild(bottom);

    this.app.uiLayer.appendChild(style);
    this.app.uiLayer.appendChild(root);

    this.dom = { root, titleEl, subtitleEl, progressEl, confessionEl, actionArea };
  }

  _renderPart1Ui() {
    const viewedCount = this.shards.filter((s) => s.viewed).length;
    this.dom.titleEl.style.display = 'none';
    this.dom.subtitleEl.style.display = 'none';
    this.dom.progressEl.style.display = 'none';
    this.dom.actionArea.innerHTML = '';

    // 3 quiet watercolor dots indicating viewed shards (no button clutter)
    const dots = document.createElement('div');
    dots.style.cssText = 'display:flex;gap:10px;padding:8px;';
    for (let i = 0; i < 3; i++) {
      const dot = document.createElement('span');
      const on = this.shards[i]?.viewed;
      dot.style.cssText = `width:10px;height:10px;border-radius:50%;background:${on ? '#ff6b9d' : 'rgba(156,102,68,0.22)'};transition:all 0.2s ease;`;
      dots.appendChild(dot);
    }
    this.dom.actionArea.appendChild(dots);

    if (viewedCount >= 3 && !this.activeModal && this.phase === 'part1') {
      this._setTimer(() => {
        if (this.phase === 'part1') {
          this.app.audio.play('soundEnergyFull');
          this._enterPart2();
        }
      }, 650);
    }
  }

  _enterPart2() {
    this.phase = 'part2';
    this.stepIndex = 0;
    this.stepTransitioning = false;
    this._initPart2Data();
    this._initSmudgeLayer();
    this._renderPart2Ui();
  }

  _renderPart2Ui() {
    this.dom.titleEl.style.display = 'none';
    this.dom.subtitleEl.style.display = 'none';
    this.dom.progressEl.style.display = 'none';

    if (this.confessionText) {
      this.dom.confessionEl.textContent = `"${this.confessionText}"`;
      this.dom.confessionEl.classList.add('visible');
    } else {
      this.dom.confessionEl.classList.remove('visible');
    }

    this.dom.actionArea.innerHTML = '';
    const tray = document.createElement('div');
    tray.className = 'dh-tool-tray';

    this.steps.forEach((s, idx) => {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'dh-tool-slot';
      if (idx < this.stepIndex || this.phase === 'completed') {
        slot.classList.add('done');
      } else if (idx === this.stepIndex) {
        slot.classList.add('active');
      }

      if (s.toolKey === 'puzzle' || s.toolKey === 'heartbeat') {
        const em = document.createElement('div');
        em.className = 'dh-tool-emoji';
        em.style.color = s.toolKey === 'heartbeat' ? '#ff0844' : '#7f4f24';
        em.innerHTML = s.toolKey === 'puzzle' ? ICONS.puzzle : ICONS.heart;
        slot.appendChild(em);
      } else {
        const img = document.createElement('img');
        img.src = this.app.assets.getImageSrc(s.toolKey);
        img.alt = s.toolLabel;
        slot.appendChild(img);
      }

      slot.addEventListener('click', (e) => {
        e.stopPropagation();
        if (idx === this.stepIndex && !this.stepTransitioning) {
          this.app.audio.play('soundHeartHit', { volume: 0.5 });
          slot.animate([{ transform: 'translateY(-4px) scale(1)' }, { transform: 'translateY(-7px) scale(1.1)' }, { transform: 'translateY(-4px) scale(1)' }], { duration: 240 });
        }
      });

      tray.appendChild(slot);
    });

    this.dom.actionArea.appendChild(tray);
  }

  _getStepStatusText() {
    if (this.phase === 'completed') return 'Hoàn tất hồi sinh! 💖';
    const step = this.steps[this.stepIndex];
    if (!step) return '';
    switch (step.id) {
      case 'tweezers': {
        const removed = this.thorns.filter((t) => t.removed).length;
        return `Bước 1/5 • Gai đã nhổ: ${removed}/${this.thorns.length}`;
      }
      case 'swab': {
        const pct = Math.min(100, Math.round((this.cleanRatio / 0.85) * 100));
        return `Bước 2/5 • Độ sạch sẽ: ${pct}%`;
      }
      case 'puzzle': {
        const placed = this.pieces.filter((p) => p.snapped).length;
        return `Bước 3/5 • Đã ghép: ${placed}/3 mảnh`;
      }
      case 'bandaid': {
        const taped = this.bandaidTargets.filter((b) => b.applied).length;
        return `Bước 4/5 • Đã dán băng keo: ${taped}/3`;
      }
      case 'heartbeat': {
        const sec = Math.min(BALANCE.doctorHeart.heartbeatHoldSeconds, this.holdTime).toFixed(1);
        return `Bước 5/5 • Giữ tim: ${sec}s / ${BALANCE.doctorHeart.heartbeatHoldSeconds.toFixed(1)}s`;
      }
      default:
        return '';
    }
  }

  _bindInputs() {
    this._unsubs.push(
      this.app.input.onTap((pt) => this._handleTap(pt)),
      this.app.input.onPointerDown((pt) => this._handlePointerDown(pt)),
      this.app.input.onPointerMove((pt) => this._handlePointerMove(pt)),
      this.app.input.onPointerUp((pt) => this._handlePointerUp(pt))
    );
  }

  _isUiBlockingTarget(event) {
    const target = event?.target;
    if (!target) return false;
    return Boolean(target.closest('button, .memory-card-modal, .hud-modal-backdrop, .dh-tool-tray'));
  }

  _handleTap({ x, y, event }) {
    if (this.activeModal || this.phase === 'completed') return;
    if (this._isUiBlockingTarget(event)) return;

    if (this.phase === 'part1') {
      for (const shard of this.shards) {
        if (Math.hypot(x - shard.x, y - shard.y) <= 58) {
          this._openMemoryModal(shard);
          break;
        }
      }
      return;
    }

    if (this.phase === 'part2' && !this.stepTransitioning) {
      const step = this.steps[this.stepIndex];
      if (!step) return;
      if (step.id === 'tweezers') {
        this._tryPluckThornAt(x, y);
      } else if (step.id === 'bandaid') {
        this._tryApplyBandaidAt(x, y);
      }
    }
  }

  _handlePointerDown({ x, y, event }) {
    if (this.activeModal || this.phase !== 'part2' || this.stepTransitioning) return;
    if (this._isUiBlockingTarget(event)) return;

    const step = this.steps[this.stepIndex];
    if (!step) return;
    this.pointerToolPos = { x, y };

    if (step.id === 'tweezers') {
      this._tryPluckThornAt(x, y);
    } else if (step.id === 'swab') {
      this.lastSwabPos = { x, y };
      this._wipeSmudgeSegment(x, y, x, y);
    } else if (step.id === 'puzzle') {
      let best = null;
      let bestDist = 66;
      for (const p of this.pieces) {
        if (p.snapped) continue;
        const d = Math.hypot(x - p.x, y - p.y);
        if (d < bestDist) {
          bestDist = d;
          best = p;
        }
      }
      if (best) {
        this.draggingPiece = best;
        this.dragOffset = { x: best.x - x, y: best.y - y };
        this.app.audio.play('soundHeartHit', { volume: 0.45 });
      }
    } else if (step.id === 'bandaid') {
      this.draggingBandaid = true;
      this._tryApplyBandaidAt(x, y);
    } else if (step.id === 'heartbeat') {
      if (Math.hypot(x - HEART_CX, y - HEART_CY) <= 115) {
        this.isHoldingHeart = true;
      }
    }
  }

  _handlePointerMove({ x, y, isDown }) {
    if (this.activeModal || this.phase !== 'part2' || this.stepTransitioning) return;
    const step = this.steps[this.stepIndex];
    if (!step) return;

    if (isDown) {
      this.pointerToolPos = { x, y };
    }

    if (step.id === 'tweezers' && isDown) {
      this._tryPluckThornAt(x, y);
    } else if (step.id === 'swab' && isDown) {
      const prev = this.lastSwabPos || { x, y };
      this._wipeSmudgeSegment(prev.x, prev.y, x, y);
      this.lastSwabPos = { x, y };
    } else if (step.id === 'puzzle' && this.draggingPiece) {
      this.draggingPiece.x = Math.max(55, Math.min(GAME_WIDTH - 55, x + this.dragOffset.x));
      this.draggingPiece.y = Math.max(190, Math.min(540, y + this.dragOffset.y));
      // Magnetic snap while dragging close to center
      if (Math.hypot(this.draggingPiece.x - HEART_CX, this.draggingPiece.y - HEART_CY) <= 44) {
        this._snapPiece(this.draggingPiece);
        this.draggingPiece = null;
      }
    } else if (step.id === 'bandaid' && (isDown || this.draggingBandaid)) {
      this._tryApplyBandaidAt(x, y);
    } else if (step.id === 'heartbeat') {
      this.isHoldingHeart = isDown && Math.hypot(x - HEART_CX, y - HEART_CY) <= 125;
    }
  }

  _handlePointerUp() {
    this.pointerToolPos = null;
    this.lastSwabPos = null;
    this.draggingBandaid = false;
    this.isHoldingHeart = false;

    if (this.draggingPiece) {
      const p = this.draggingPiece;
      this.draggingPiece = null;
      if (Math.hypot(p.x - HEART_CX, p.y - HEART_CY) <= 64) {
        this._snapPiece(p);
      }
    }

    if (this.phase === 'part2' && this.steps[this.stepIndex]?.id === 'swab' && !this.stepTransitioning) {
      this._evaluateSmudgeClean();
    }
  }

  _openMemoryModal(shard) {
    this._closeMemoryModal();
    shard.viewed = true;
    this.app.audio.play('soundHeartHit');
    this.app.particles.emitSparkles(shard.x, shard.y, 16);
    this._renderPart1Ui();

    const mem = this.memories[shard.id];
    const modal = document.createElement('div');
    modal.className = 'memory-card-modal';

    const inner = document.createElement('div');
    inner.className = 'memory-card-inner';

    const title = document.createElement('h3');
    title.className = 'dh-memory-title';
    title.textContent = mem.title || `Mảnh ký ức #${shard.id + 1}`;
    inner.appendChild(title);

    const mediaBox = document.createElement('div');
    mediaBox.className = 'memory-media-box';

    const noteEl = document.createElement('div');
    noteEl.className = 'dh-memory-note';
    noteEl.style.display = 'none';

    const caption = document.createElement('p');
    caption.className = 'memory-caption';
    caption.textContent = mem.caption || '';

    const renderFallbackImg = (noteText) => {
      mediaBox.innerHTML = '';
      const img = document.createElement('img');
      img.src = mem.placeholderSrc || this.app.assets.getImageSrc('crab_happy');
      img.alt = title.textContent;
      mediaBox.appendChild(img);
      if (noteText) {
        noteEl.textContent = noteText;
        noteEl.style.display = 'inline-block';
      }
    };

    if (mem.type === 'video' && mem.available && mem.src) {
      const video = document.createElement('video');
      video.src = mem.src;
      video.playsInline = true;
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
      video.controls = true;
      video.autoplay = true;
      video.muted = true;
      if (mem.poster) {
        video.poster = mem.poster;
      }
      video.addEventListener('error', () => {
        renderFallbackImg('Video tạm chưa phát được — hiển thị thẻ kỷ niệm mẫu 💗');
      });
      this.activeVideo = video;
      mediaBox.appendChild(video);
    } else {
      const img = document.createElement('img');
      img.src = mem.available && mem.src ? mem.src : mem.placeholderSrc;
      img.alt = title.textContent;
      img.addEventListener('error', () => {
        if (mem.placeholderSrc && img.src !== mem.placeholderSrc) {
          img.src = mem.placeholderSrc;
        }
      });
      mediaBox.appendChild(img);
      if (mem.type === 'video' && !mem.available) {
        noteEl.textContent = '🎬 Video kỷ niệm (thêm file vào memories để phát clip thật)';
        noteEl.style.display = 'inline-block';
      }
    }

    inner.appendChild(mediaBox);
    inner.appendChild(noteEl);
    inner.appendChild(caption);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'cute-btn';
    closeBtn.textContent = 'Đóng';
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._closeMemoryModal();
    });

    inner.appendChild(closeBtn);
    modal.appendChild(inner);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this._closeMemoryModal();
      }
    });

    this.app.uiLayer.appendChild(modal);
    this.activeModal = modal;
  }

  _closeMemoryModal() {
    if (this.activeVideo) {
      try {
        this.activeVideo.pause();
        this.activeVideo.removeAttribute('src');
        this.activeVideo.load();
      } catch {}
      this.activeVideo = null;
    }
    if (this.activeModal) {
      this.activeModal.remove();
      this.activeModal = null;
    }
    if (this.phase === 'part1') {
      this._renderPart1Ui();
    }
  }

  _getThornWorldPos(thorn) {
    const p = this.pieces[thorn.pieceId];
    const cos = Math.cos(p.rot);
    const sin = Math.sin(p.rot);
    return {
      x: p.x + thorn.ox * cos - thorn.oy * sin,
      y: p.y + thorn.ox * sin + thorn.oy * cos
    };
  }

  _tryPluckThornAt(x, y) {
    for (const t of this.thorns) {
      if (t.removed) continue;
      const pos = this._getThornWorldPos(t);
      if (Math.hypot(x - pos.x, y - pos.y) <= 36) {
        t.removed = true;
        t.flyX = pos.x;
        t.flyY = pos.y;
        t.flyAlpha = 1;
        this.app.audio.play('soundHeartHit');
        this.app.particles.emitSparkles(pos.x, pos.y, 12);
        this.app.engine?.shake?.(3, 0.12);
        this.dom.progressEl.textContent = this._getStepStatusText();

        if (this.thorns.every((item) => item.removed)) {
          this._completeCurrentStep();
        }
        return true;
      }
    }
    return false;
  }

  _wipeSmudgeSegment(x1, y1, x2, y2) {
    if (!this.smudgeCtx) return;
    const sctx = this.smudgeCtx;
    sctx.save();
    sctx.globalCompositeOperation = 'destination-out';
    sctx.lineCap = 'round';
    sctx.lineJoin = 'round';
    sctx.lineWidth = 52;
    sctx.strokeStyle = 'rgba(0,0,0,1)';
    sctx.beginPath();
    sctx.moveTo(x1, y1);
    sctx.lineTo(x2 === x1 && y2 === y1 ? x2 + 0.1 : x2, y2);
    sctx.stroke();
    sctx.restore();

    const dist = Math.hypot(x2 - x1, y2 - y1);
    if (dist > 4 && Math.hypot(x2 - HEART_CX, y2 - HEART_CY) <= 165) {
      this.app.particles.emitBubbles(x2, y2, 3);
      const now = performance.now();
      if (now - this.lastSwabSoundAt > 190) {
        this.lastSwabSoundAt = now;
        this.app.audio.play('soundHeal', { volume: 0.45, rate: 1.1 });
      }
      if (now - this.lastCleanCheckAt > 110) {
        this.lastCleanCheckAt = now;
        this._evaluateSmudgeClean();
      }
    }
  }

  _evaluateSmudgeClean() {
    const remaining = this._countSmudgePixels();
    this.cleanRatio = Math.max(0, Math.min(1, 1 - remaining / this.initialSmudgePixels));
    this.dom.progressEl.textContent = this._getStepStatusText();

    if (this.cleanRatio >= 0.85) {
      this.smudgeCtx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      this.cleanRatio = 1;
      this.app.particles.emitBubbles(HEART_CX, HEART_CY, 18);
      this._completeCurrentStep();
    }
  }

  _snapPiece(piece) {
    piece.snapped = true;
    piece.x = HEART_CX;
    piece.y = HEART_CY;
    piece.rot = 0;
    this.app.audio.play('soundHeartHit');
    this.app.particles.emitHearts(HEART_CX, HEART_CY, 10);
    this.app.particles.emitSparkles(HEART_CX, HEART_CY, 12);
    this.dom.progressEl.textContent = this._getStepStatusText();

    if (this.pieces.every((p) => p.snapped)) {
      this._completeCurrentStep();
    }
  }

  _tryApplyBandaidAt(x, y) {
    for (const b of this.bandaidTargets) {
      if (b.applied) continue;
      const bx = HEART_CX + b.ox;
      const by = HEART_CY + b.oy;
      if (Math.hypot(x - bx, y - by) <= 38) {
        b.applied = true;
        this.app.audio.play('soundHeal');
        this.app.particles.emitHearts(bx, by, 9);
        this.dom.progressEl.textContent = this._getStepStatusText();

        if (this.bandaidTargets.every((item) => item.applied)) {
          this._completeCurrentStep();
        }
        return true;
      }
    }
    return false;
  }

  _completeCurrentStep() {
    if (this.stepTransitioning) return;
    this.stepTransitioning = true;

    const finishedStep = this.steps[this.stepIndex];
    if (finishedStep?.confession) {
      this.confessionText = finishedStep.confession;
    }

    this.app.audio.play('soundHeal');
    this.app.particles.emitSparkles(HEART_CX, HEART_CY, 18);
    this._renderPart2Ui();

    if (this.stepIndex >= this.steps.length - 1) {
      this._finishSurgery();
      return;
    }

    const timer = setTimeout(() => {
      this._timers.delete(timer);
      this.stepIndex += 1;
      this.stepTransitioning = false;
      this._renderPart2Ui();
    }, 1150);
    this._timers.add(timer);
  }

  _finishSurgery() {
    this.phase = 'completed';
    this.isHoldingHeart = false;
    this.app.audio.play('soundVictory');
    this.app.engine?.flash?.('#fff0f6', 0.35);
    this.app.particles.emitHearts(HEART_CX, HEART_CY, 26);
    this.app.particles.emitSparkles(HEART_CX, HEART_CY, 24);
    this.app.particles.emitConfetti(HEART_CX, HEART_CY - 40, 26);

    this.heartRings.push({ r: 20, alpha: 1, speed: 180 });
    this.dom.subtitleEl.textContent = this.content.completeLine;
    this._renderPart2Ui();

    const timer = setTimeout(() => {
      this._timers.delete(timer);
      this.app.scenes.goTo(SCENE_KEYS.ENDING_LETTER);
    }, 2400);
    this._timers.add(timer);
  }

  update(dt) {
    this.elapsed += dt;

    // Animate removed thorns flying away
    for (const t of this.thorns) {
      if (t.removed && t.flyAlpha > 0) {
        t.flyX += Math.cos(t.angle) * 220 * dt;
        t.flyY += Math.sin(t.angle) * 220 * dt - 40 * dt;
        t.flyAlpha = Math.max(0, t.flyAlpha - dt * 2.2);
      }
    }

    // Update expanding heartbeat rings
    for (let i = this.heartRings.length - 1; i >= 0; i--) {
      const ring = this.heartRings[i];
      ring.r += ring.speed * dt;
      ring.alpha -= dt * 1.1;
      if (ring.alpha <= 0) {
        this.heartRings.splice(i, 1);
      }
    }

    this.beatPulse = Math.max(0, this.beatPulse - dt * 3.5);

    // Step 5: Heartbeat hold progression
    if (this.phase === 'part2' && !this.stepTransitioning && this.steps[this.stepIndex]?.id === 'heartbeat') {
      const targetSec = BALANCE.doctorHeart.heartbeatHoldSeconds;
      if (this.isHoldingHeart) {
        this.holdTime = Math.min(targetSec, this.holdTime + dt);
        const progress = this.holdTime / targetSec;
        const interval = 0.6 - progress * 0.25; // 0.6s -> 0.35s

        this.beatCooldown -= dt;
        if (this.beatCooldown <= 0) {
          this.beatCooldown = interval;
          this.beatPulse = 1;
          this.heartRings.push({ r: 50, alpha: 0.9, speed: 150 + progress * 90 });
          this.app.audio.play('soundHeartbeat');
          try {
            navigator.vibrate?.(40);
          } catch {}
          this.app.particles.emitHearts(HEART_CX, HEART_CY, 4);
        }

        this.dom.progressEl.textContent = this._getStepStatusText();

        if (this.holdTime >= targetSec) {
          this._completeCurrentStep();
        }
      } else if (this.holdTime > 0) {
        this.holdTime = Math.max(0, this.holdTime - dt * 1.4);
        this.dom.progressEl.textContent = this._getStepStatusText();
      }
    }
  }

  render(ctx) {
    drawFlorencePaper(ctx, GAME_WIDTH, GAME_HEIGHT, this.elapsed);

    if (this.phase === 'part1') {
      this._renderPart1Shards(ctx);
      return;
    }

    this._renderPart2Surgery(ctx);
  }

  _renderPart1Shards(ctx) {
    // Faint connecting heart halo
    ctx.save();
    ctx.translate(195, 390);
    ctx.strokeStyle = 'rgba(255, 107, 157, 0.22)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    this._traceFullHeartPath(ctx, 1.05);
    ctx.stroke();
    ctx.restore();

    for (const shard of this.shards) {
      const bob = Math.sin(this.elapsed * 2.4 + shard.phase) * 6;
      const pulse = 1 + Math.sin(this.elapsed * 3.2 + shard.phase) * 0.05;
      const sx = shard.x;
      const sy = shard.y + bob;

      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(pulse, pulse);

      // Glow aura
      const aura = ctx.createRadialGradient(0, 0, 8, 0, 0, 62);
      aura.addColorStop(0, shard.viewed ? 'rgba(56, 176, 0, 0.25)' : 'rgba(255, 107, 157, 0.45)');
      aura.addColorStop(0.6, 'rgba(255, 209, 102, 0.2)');
      aura.addColorStop(1, 'rgba(255, 107, 157, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 62, 0, Math.PI * 2);
      ctx.fill();

      // Shard shape (offset piece local center so it sits nicely around (0,0))
      ctx.save();
      ctx.rotate(shard.rot);
      const localShift = shard.id === 0 ? { x: 38, y: 28 } : shard.id === 1 ? { x: -38, y: 28 } : { x: 0, y: -38 };
      ctx.translate(localShift.x, localShift.y);
      this._drawHeartPiece(ctx, shard.id, 0.78, shard.viewed ? '#ff9ebb' : '#ff5d8f');
      ctx.restore();

      // Minimal clean watercolor dot instead of numbered text badge
      if (shard.viewed) {
        ctx.fillStyle = '#52b788';
        ctx.strokeStyle = '#fffdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 42, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  _renderPart2Surgery(ctx) {
    const activeStep = this.steps[this.stepIndex];
    const stepId = this.phase === 'completed' ? 'completed' : activeStep?.id;

    // Central silhouette target during puzzle step
    if (stepId === 'puzzle') {
      ctx.save();
      ctx.translate(HEART_CX, HEART_CY);
      const glow = 0.25 + Math.sin(this.elapsed * 4) * 0.08;
      ctx.fillStyle = `rgba(255, 107, 157, ${glow * 0.4})`;
      ctx.strokeStyle = `rgba(255, 8, 68, ${glow + 0.25})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 6]);
      this._traceFullHeartPath(ctx, HEART_SCALE);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Expanding heartbeat rings
    for (const ring of this.heartRings) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 8, 68, ${Math.max(0, ring.alpha)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(HEART_CX, HEART_CY, ring.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Completed glow halo
    if (this.phase === 'completed' || (stepId === 'heartbeat' && this.holdTime > 0)) {
      const progress = this.phase === 'completed' ? 1 : this.holdTime / BALANCE.doctorHeart.heartbeatHoldSeconds;
      const glowR = 110 + progress * 55;
      const g = ctx.createRadialGradient(HEART_CX, HEART_CY, 12, HEART_CX, HEART_CY, glowR);
      g.addColorStop(0, `rgba(255, 255, 255, ${0.4 + progress * 0.4})`);
      g.addColorStop(0.5, `rgba(255, 107, 157, ${0.25 + progress * 0.35})`);
      g.addColorStop(1, 'rgba(255, 107, 157, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(HEART_CX, HEART_CY, glowR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw the 3 heart pieces
    const pulseScale = 1 + this.beatPulse * 0.12 + (this.phase === 'completed' ? Math.sin(this.elapsed * 4) * 0.03 : 0);
    for (const p of this.pieces) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      const lift = this.draggingPiece === p ? 1.07 : 1;
      const sc = HEART_SCALE * lift * (p.snapped ? pulseScale : 1);
      this._drawHeartPiece(ctx, p.id, sc, '#ff6b9d');
      ctx.restore();
    }

    // Step 2 smudge canvas overlay
    if (stepId === 'swab' && this.smudgeCanvas) {
      ctx.drawImage(this.smudgeCanvas, 0, 0);
    }

    // Draw thorns (Step 1 + flying animation)
    for (const t of this.thorns) {
      if (!t.removed) {
        const pos = this._getThornWorldPos(t);
        this._drawThorn(ctx, pos.x, pos.y, t.angle, 1);
      } else if (t.flyAlpha > 0) {
        this._drawThorn(ctx, t.flyX, t.flyY, t.angle, t.flyAlpha);
      }
    }

    // Step 4 crack highlights & applied bandaids
    if (stepId === 'bandaid' || stepId === 'heartbeat' || this.phase === 'completed') {
      for (const b of this.bandaidTargets) {
        const bx = HEART_CX + b.ox;
        const by = HEART_CY + b.oy;
        if (!b.applied && stepId === 'bandaid') {
          const pulse = 1 + Math.sin(this.elapsed * 5 + b.id) * 0.14;
          ctx.save();
          ctx.translate(bx, by);
          ctx.scale(pulse, pulse);
          ctx.strokeStyle = '#ff0844';
          ctx.lineWidth = 2.5;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(0, 0, 20, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else if (b.applied) {
          this._drawBandaid(ctx, bx, by, b.angle);
        }
      }
    }

    // Step 5 hold ring indicator
    if (stepId === 'heartbeat' && !this.stepTransitioning) {
      const progress = Math.min(1, this.holdTime / BALANCE.doctorHeart.heartbeatHoldSeconds);
      ctx.save();
      ctx.translate(HEART_CX, HEART_CY);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(0, 0, 108, 0, Math.PI * 2);
      ctx.stroke();

      if (progress > 0) {
        ctx.strokeStyle = '#ff0844';
        ctx.lineCap = 'round';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(0, 0, 108, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(255, 250, 251, 0.9)';
      ctx.beginPath();
      ctx.roundRect(-52, -16, 104, 32, 16);
      ctx.fill();
      ctx.fillStyle = '#ff0844';
      ctx.font = 'bold 13px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.isHoldingHeart ? 'Đang truyền 💓' : 'GIỮ 3s 💓', 0, 0);
      ctx.restore();
    }

    // Active tool floating near finger while dragging (offset upward so finger doesn't cover)
    if (this.pointerToolPos && activeStep && (activeStep.toolKey === 'tool_tweezers' || activeStep.toolKey === 'tool_swab' || activeStep.toolKey === 'tool_bandaid')) {
      const img = this.app.assets.getImage(activeStep.toolKey);
      if (img) {
        ctx.save();
        ctx.globalAlpha = 0.92;
        ctx.drawImage(img, this.pointerToolPos.x - 16, this.pointerToolPos.y - 54, 48, 48);
        ctx.restore();
      }
    }
  }

  _traceFullHeartPath(ctx, scale = 1) {
    const s = scale;
    ctx.beginPath();
    ctx.moveTo(0, -28 * s);
    ctx.bezierCurveTo(-18 * s, -86 * s, -96 * s, -72 * s, -94 * s, -12 * s);
    ctx.bezierCurveTo(-92 * s, 32 * s, -42 * s, 60 * s, 0, 86 * s);
    ctx.bezierCurveTo(42 * s, 60 * s, 92 * s, 32 * s, 94 * s, -12 * s);
    ctx.bezierCurveTo(96 * s, -72 * s, 18 * s, -86 * s, 0, -28 * s);
    ctx.closePath();
  }

  _clipHeartPiece(ctx, pieceId, scale = 1) {
    const s = scale;
    ctx.beginPath();
    if (pieceId === 0) {
      // Top-left lobe
      ctx.moveTo(0, -100 * s);
      ctx.lineTo(0, -28 * s);
      ctx.lineTo(-4 * s, -8 * s);
      ctx.lineTo(4 * s, 10 * s);
      ctx.lineTo(-24 * s, 4 * s);
      ctx.lineTo(-50 * s, -4 * s);
      ctx.lineTo(-105 * s, 10 * s);
      ctx.lineTo(-105 * s, -100 * s);
    } else if (pieceId === 1) {
      // Top-right lobe
      ctx.moveTo(0, -100 * s);
      ctx.lineTo(105 * s, -100 * s);
      ctx.lineTo(105 * s, 10 * s);
      ctx.lineTo(50 * s, -4 * s);
      ctx.lineTo(24 * s, 4 * s);
      ctx.lineTo(4 * s, 10 * s);
      ctx.lineTo(-4 * s, -8 * s);
      ctx.lineTo(0, -28 * s);
    } else {
      // Bottom point
      ctx.moveTo(-105 * s, 10 * s);
      ctx.lineTo(-50 * s, -4 * s);
      ctx.lineTo(-24 * s, 4 * s);
      ctx.lineTo(4 * s, 10 * s);
      ctx.lineTo(24 * s, 4 * s);
      ctx.lineTo(50 * s, -4 * s);
      ctx.lineTo(105 * s, 10 * s);
      ctx.lineTo(105 * s, 105 * s);
      ctx.lineTo(-105 * s, 105 * s);
    }
    ctx.closePath();
    ctx.clip();
  }

  _drawHeartPiece(ctx, pieceId, scale = 1, baseColor = '#ff6b9d') {
    const s = scale;
    ctx.save();
    this._clipHeartPiece(ctx, pieceId, s);

    // Heart fill gradient
    const grad = ctx.createLinearGradient(-60 * s, -70 * s, 60 * s, 80 * s);
    grad.addColorStop(0, '#ff9ebb');
    grad.addColorStop(0.55, baseColor);
    grad.addColorStop(1, '#ff3d6e');
    ctx.fillStyle = grad;
    this._traceFullHeartPath(ctx, s);
    ctx.fill();

    // Soft glossy highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-44 * s, -36 * s, 20 * s, 12 * s, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // Outer heart plum stroke
    ctx.strokeStyle = COLORS.inkPlum;
    ctx.lineWidth = 3.5;
    this._traceFullHeartPath(ctx, s);
    ctx.stroke();

    ctx.restore();

    // Draw fracture edge lines along the cut so pieces look distinct
    ctx.save();
    ctx.strokeStyle = COLORS.inkPlum;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (pieceId === 0) {
      ctx.moveTo(0, -28 * s);
      ctx.lineTo(-4 * s, -8 * s);
      ctx.lineTo(4 * s, 10 * s);
      ctx.lineTo(-24 * s, 4 * s);
      ctx.lineTo(-50 * s, -4 * s);
      ctx.lineTo(-88 * s, 4 * s);
    } else if (pieceId === 1) {
      ctx.moveTo(0, -28 * s);
      ctx.lineTo(-4 * s, -8 * s);
      ctx.lineTo(4 * s, 10 * s);
      ctx.lineTo(24 * s, 4 * s);
      ctx.lineTo(50 * s, -4 * s);
      ctx.lineTo(88 * s, 4 * s);
    } else {
      ctx.moveTo(-88 * s, 4 * s);
      ctx.lineTo(-50 * s, -4 * s);
      ctx.lineTo(-24 * s, 4 * s);
      ctx.lineTo(4 * s, 10 * s);
      ctx.lineTo(24 * s, 4 * s);
      ctx.lineTo(50 * s, -4 * s);
      ctx.lineTo(88 * s, 4 * s);
    }
    ctx.stroke();
    ctx.restore();
  }

  _drawThorn(ctx, x, y, angle, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.fillStyle = '#141118';
    ctx.strokeStyle = '#9b5de5';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-4, -5);
    ctx.lineTo(24, 0);
    ctx.lineTo(-4, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  _drawBandaid(ctx, x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.fillStyle = '#ffb3c6';
    ctx.strokeStyle = COLORS.inkPlum;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-24, -10, 48, 20, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff5f8';
    ctx.beginPath();
    ctx.roundRect(-10, -8, 20, 16, 4);
    ctx.fill();

    // Vector tiny heart on bandaid instead of emoji
    ctx.fillStyle = '#ff0844';
    ctx.beginPath();
    ctx.arc(-2.6, -1, 2.8, 0, Math.PI * 2);
    ctx.arc(2.6, -1, 2.8, 0, Math.PI * 2);
    ctx.moveTo(-5.4, 0);
    ctx.lineTo(0, 5.4);
    ctx.lineTo(5.4, 0);
    ctx.fill();
    ctx.restore();
  }

  exit() {
    this._closeMemoryModal();
    for (const t of this._timers) clearTimeout(t);
    this._timers.clear();
    for (const unsub of this._unsubs) unsub();
    this._unsubs = [];
    this.app.uiLayer.innerHTML = '';
    this.dom = {};
    this.smudgeCanvas = null;
    this.smudgeCtx = null;
  }
}
