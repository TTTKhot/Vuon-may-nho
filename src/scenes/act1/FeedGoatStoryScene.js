import { GAME_WIDTH, GAME_HEIGHT, SCENE_KEYS } from '../../config/gameConfig.js';

export class FeedGoatStoryScene {
  constructor(app) {
    this.app = app;

    this.rootEl = null;
    this.titleEl = null;
    this.subtitleEl = null;
    this.stageEl = null;
    this.trayEl = null;
    this.bubbleEl = null;
    this.goatImgEl = null;
    this.mouthZoneEl = null;
    this.poopBadgeEl = null;
    this.partsTrackEl = null;

    this.dragCloneEl = null;
    this.activeDrag = null;
    this.selectedTrayItem = null;

    this.step = 1; // 1: feed veggies, 2: assemble gun
    this.busy = false;
    this.darkening = false;
    this.darkProgress = 0;
    this.time = 0;

    this.fedVeggies = new Set();
    this.snappedParts = new Set();
    this.socketEls = new Map();
    this.trayCardEls = new Map();

    this._timers = new Set();
    this._cleanups = [];
    this.bgSparkles = [];
  }

  enter() {
    this.step = 1;
    this.busy = false;
    this.darkening = false;
    this.darkProgress = 0;
    this.time = 0;
    this.fedVeggies.clear();
    this.snappedParts.clear();
    this.socketEls.clear();
    this.trayCardEls.clear();
    this.selectedTrayItem = null;
    this.activeDrag = null;

    this.app.audio?.playBgm?.('musicAct1');

    this.bgSparkles = Array.from({ length: 26 }, () => ({
      x: Math.random() * GAME_WIDTH,
      y: Math.random() * GAME_HEIGHT,
      r: 2 + Math.random() * 4,
      speed: 14 + Math.random() * 22,
      phase: Math.random() * Math.PI * 2
    }));

    this._buildUI();
    this._renderStep1();
    this._bindGlobalPointer();
  }

  pause() {
    this._removeDragGhost();
    this.activeDrag = null;
  }

  resume() {}

  _setTimer(fn, ms) {
    const id = setTimeout(() => {
      this._timers.delete(id);
      fn();
    }, ms);
    this._timers.add(id);
    return id;
  }

  _buildUI() {
    const root = document.createElement('div');
    root.className = 'storybook-screen fg-storybook';
    root.innerHTML = `
      <style>
        .fg-storybook {
          background: linear-gradient(180deg, rgba(255, 245, 248, 0.72) 0%, rgba(255, 230, 239, 0.66) 60%, rgba(255, 233, 214, 0.72) 100%);
          transition: background 0.9s ease;
        }
        .fg-storybook.corrupted {
          background: linear-gradient(180deg, rgba(26, 16, 37, 0.84) 0%, rgba(20, 17, 24, 0.88) 100%);
        }
        .fg-storybook.corrupted .storybook-title,
        .fg-storybook.corrupted .storybook-subtitle {
          color: #fffafb;
        }
        .fg-storybook.corrupted .storybook-stage {
          background: rgba(26, 16, 37, 0.72);
          border-color: rgba(155, 93, 229, 0.75);
          box-shadow: 0 0 28px rgba(255, 8, 68, 0.35), inset 0 0 24px rgba(155, 93, 229, 0.3);
        }
        .fg-speech-bubble {
          position: relative;
          margin: 14px 14px 6px;
          padding: 12px 14px;
          border-radius: 18px;
          background: rgba(255, 250, 251, 0.96);
          border: 2px solid #ff6b9d;
          color: #3d1e36;
          font-size: 13.5px;
          font-weight: 800;
          line-height: 1.4;
          text-align: center;
          box-shadow: 0 6px 16px rgba(61, 30, 54, 0.1);
          z-index: 3;
        }
        .fg-goat-area {
          position: relative;
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }
        .fg-goat-wrap {
          position: relative;
          width: 196px;
          height: 196px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .fg-goat-img {
          width: 184px;
          height: 184px;
          object-fit: contain;
          transition: transform 0.14s ease, filter 0.2s ease;
          pointer-events: none;
        }
        .fg-goat-img.chewing {
          animation: fgChew 0.22s ease-in-out infinite alternate;
        }
        .fg-goat-img.straining {
          filter: saturate(1.75) drop-shadow(0 0 14px rgba(255, 8, 68, 0.65));
          animation: fgStrain 0.08s linear infinite;
        }
        .fg-mouth-target {
          position: absolute;
          left: 50%;
          top: 48%;
          transform: translate(-50%, -50%);
          width: 96px;
          height: 96px;
          border-radius: 50%;
          border: 2.5px dashed rgba(255, 107, 157, 0.55);
          background: rgba(255, 107, 157, 0.08);
          display: flex;
          align-items: flex-end;
          justify-content: center;
          padding-bottom: 6px;
          font-size: 12px;
          transition: transform 0.15s ease, border-color 0.15s ease, background 0.15s ease;
          cursor: pointer;
        }
        .fg-mouth-target.hot {
          transform: translate(-50%, -50%) scale(1.12);
          border-color: #ff0844;
          background: rgba(255, 8, 68, 0.16);
        }
        .fg-poop-badge {
          position: absolute;
          right: 12px;
          bottom: 18px;
          padding: 6px 12px;
          border-radius: 999px;
          background: #ffd166;
          border: 2px solid #3d1e36;
          color: #3d1e36;
          font-weight: 900;
          font-size: 14px;
          box-shadow: 0 6px 14px rgba(255, 209, 102, 0.5);
          opacity: 0;
          transform: scale(0.5);
          transition: opacity 0.18s ease, transform 0.22s cubic-bezier(0.2, 1.4, 0.4, 1);
          pointer-events: none;
        }
        .fg-poop-badge.show {
          opacity: 1;
          transform: scale(1) translateY(-8px);
        }
        .fg-parts-track {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 8px 12px 12px;
        }
        .fg-part-pill {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 10px;
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.8);
          border: 1.5px solid rgba(255, 107, 157, 0.35);
          opacity: 0.42;
          transform: scale(0.95);
          transition: all 0.25s ease;
        }
        .fg-part-pill.collected {
          opacity: 1;
          transform: scale(1);
          border-color: #ffd166;
          background: rgba(255, 249, 219, 0.96);
          box-shadow: 0 0 14px rgba(255, 209, 102, 0.65);
        }
        .fg-part-pill img {
          width: 26px;
          height: 26px;
          object-fit: contain;
        }
        .fg-part-pill span {
          font-size: 10px;
          font-weight: 800;
          color: #3d1e36;
        }
        .fg-stage-col {
          display: flex;
          flex-direction: column;
          height: 100%;
        }
        .draggable-item.selected {
          border-color: #ff0844;
          box-shadow: 0 0 0 3px rgba(255, 8, 68, 0.25), 0 8px 18px rgba(61, 30, 54, 0.18);
          transform: translateY(-4px) scale(1.04);
        }
        .fg-drag-ghost {
          position: absolute;
          width: 78px;
          height: 78px;
          transform: translate(-50%, -50%) scale(1.1);
          pointer-events: none;
          z-index: 90;
          border-radius: 18px;
          background: rgba(255, 255, 255, 0.96);
          border: 2.5px solid #ff0844;
          box-shadow: 0 12px 24px rgba(61, 30, 54, 0.25);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4px;
        }
        .fg-drag-ghost img {
          width: 48px;
          height: 48px;
          object-fit: contain;
        }
        .fg-drag-ghost span {
          font-size: 10px;
          font-weight: 800;
          color: #3d1e36;
        }
        .fg-blueprint-wrap {
          position: relative;
          flex: 1;
          margin: 8px 12px 12px;
          border-radius: 20px;
          background:
            linear-gradient(rgba(155, 93, 229, 0.08) 1px, transparent 1px),
            linear-gradient(90deg, rgba(155, 93, 229, 0.08) 1px, transparent 1px),
            radial-gradient(circle at center, rgba(255, 255, 255, 0.92), rgba(243, 232, 255, 0.72));
          background-size: 22px 22px, 22px 22px, 100% 100%;
          border: 2px solid rgba(155, 93, 229, 0.45);
          overflow: hidden;
        }
        .fg-blueprint-lines {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
        }
        .fg-socket {
          position: absolute;
          width: 92px;
          height: 92px;
          transform: translate(-50%, -50%);
          border-radius: 22px;
          border: 2.5px dashed rgba(155, 93, 229, 0.7);
          background: rgba(255, 250, 251, 0.78);
          box-shadow: 0 0 16px rgba(155, 93, 229, 0.22);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 3px;
          padding: 4px;
          cursor: pointer;
          transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
        }
        .fg-socket.hot {
          transform: translate(-50%, -50%) scale(1.1);
          border-color: #ff0844;
          box-shadow: 0 0 22px rgba(255, 8, 68, 0.45);
        }
        .fg-socket.filled {
          border-style: solid;
          border-color: #ff6b9d;
          background: rgba(255, 240, 246, 0.96);
          box-shadow: 0 0 20px rgba(255, 107, 157, 0.55);
        }
        .fg-socket img {
          width: 50px;
          height: 50px;
          object-fit: contain;
          pointer-events: none;
        }
        .fg-socket.empty img {
          opacity: 0.28;
          filter: grayscale(1) contrast(1.2);
        }
        .fg-socket span {
          font-size: 10px;
          font-weight: 800;
          color: #3d1e36;
          text-align: center;
          line-height: 1.05;
        }
        .fg-weapon-showcase {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 18px;
          text-align: center;
          animation: fgPopIn 0.35s cubic-bezier(0.2, 1.35, 0.4, 1);
        }
        .fg-weapon-img {
          width: 168px;
          height: 168px;
          object-fit: contain;
          filter: drop-shadow(0 0 22px rgba(255, 107, 157, 0.85));
          animation: fgFloat 2s ease-in-out infinite;
        }
        .fg-weapon-badge {
          padding: 8px 16px;
          border-radius: 999px;
          background: linear-gradient(90deg, #ff6b9d, #ff0844);
          color: #fffafb;
          font-size: 14px;
          font-weight: 900;
          letter-spacing: 0.3px;
          box-shadow: 0 8px 20px rgba(255, 8, 68, 0.35);
        }
        .fg-complete-line {
          padding: 10px 14px;
          border-radius: 16px;
          background: rgba(26, 16, 37, 0.88);
          border: 1.5px solid #ff0844;
          color: #fffafb;
          font-size: 13px;
          font-weight: 800;
          line-height: 1.4;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);
        }
        @keyframes fgChew {
          from { transform: scale(1) rotate(-2deg); }
          to { transform: scale(1.06, 0.94) rotate(2deg); }
        }
        @keyframes fgStrain {
          0% { transform: translate(-3px, 1px) scale(1.03); }
          50% { transform: translate(3px, -2px) scale(1.05); }
          100% { transform: translate(-2px, 2px) scale(1.03); }
        }
        @keyframes fgFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-7px); }
        }
        @keyframes fgPopIn {
          from { opacity: 0; transform: scale(0.75); }
          to { opacity: 1; transform: scale(1); }
        }
      </style>

      <div class="storybook-header glass-card" style="display:none;">
        <h2 class="storybook-title"></h2>
        <p class="storybook-subtitle"></p>
      </div>

      <div class="storybook-stage"></div>

      <div class="storybook-tray glass-card"></div>
    `;

    this.app.uiLayer.appendChild(root);
    this.rootEl = root;
    this.titleEl = root.querySelector('.storybook-title');
    this.subtitleEl = root.querySelector('.storybook-subtitle');
    this.stageEl = root.querySelector('.storybook-stage');
    this.trayEl = root.querySelector('.storybook-tray');
  }

  _renderStep1() {
    this.step = 1;
    const c = this.app.content.act1.feedGoatStory;
    this.titleEl.textContent = c.step1Title;
    this.subtitleEl.textContent = c.step1Subtitle;

    this.stageEl.innerHTML = `
      <div class="fg-stage-col">
        <div class="fg-speech-bubble">${c.goatDemandLine}</div>
        <div class="fg-goat-area">
          <div class="fg-goat-wrap">
            <img class="fg-goat-img" src="${this.app.assets.getImageSrc('goat_lazy')}" alt="Goat" />
            <div class="fg-mouth-target" title="Drop here">
              <span style="width:14px;height:14px;border-radius:50%;background:rgba(255,8,68,0.45);box-shadow:0 0 12px #ff0844;"></span>
            </div>
            <div class="fg-poop-badge">${c.poopBadgeText || 'BỦM!!'}</div>
          </div>
        </div>
        <div class="fg-parts-track"></div>
      </div>
    `;

    this.bubbleEl = this.stageEl.querySelector('.fg-speech-bubble');
    this.goatImgEl = this.stageEl.querySelector('.fg-goat-img');
    this.mouthZoneEl = this.stageEl.querySelector('.fg-mouth-target');
    this.poopBadgeEl = this.stageEl.querySelector('.fg-poop-badge');
    this.partsTrackEl = this.stageEl.querySelector('.fg-parts-track');

    c.gunParts.forEach((part) => {
      const pill = document.createElement('div');
      pill.className = 'fg-part-pill';
      pill.dataset.partId = part.id;
      pill.innerHTML = `
        <img src="${this.app.assets.getImageSrc(part.spriteKey)}" alt="${part.name}" />
        <span>${part.name}</span>
      `;
      this.partsTrackEl.appendChild(pill);
    });

    const onMouthClick = () => {
      if (this.busy || !this.selectedTrayItem) return;
      const veggie = this.selectedTrayItem;
      this._clearSelection();
      this._feedVeggie(veggie);
    };
    this.mouthZoneEl.addEventListener('click', onMouthClick);
    this._cleanups.push(() => this.mouthZoneEl?.removeEventListener('click', onMouthClick));

    this._renderTrayItems(c.veggies, 'veggie');
  }

  _renderTrayItems(items, kind) {
    this.trayEl.innerHTML = '';
    this.trayCardEls.clear();

    items.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'draggable-item';
      card.dataset.id = item.id;
      card.innerHTML = `
        <img src="${this.app.assets.getImageSrc(item.spriteKey)}" alt="${item.name}" />
      `;

      const onPointerDown = (e) => {
        if (this.busy || card.classList.contains('used')) return;
        e.preventDefault();
        this.app.audio?.unlock?.();
        const pos = this.app.input.toLogical(e.clientX, e.clientY);
        this.activeDrag = {
          kind,
          item,
          card,
          pointerId: e.pointerId,
          startX: pos.x,
          startY: pos.y,
          moved: false
        };
      };

      card.addEventListener('pointerdown', onPointerDown);
      this._cleanups.push(() => card.removeEventListener('pointerdown', onPointerDown));

      this.trayEl.appendChild(card);
      this.trayCardEls.set(item.id, card);
    });
  }

  _bindGlobalPointer() {
    const onMove = (e) => {
      if (!this.activeDrag || e.pointerId !== this.activeDrag.pointerId) return;
      const pos = this.app.input.toLogical(e.clientX, e.clientY);
      const dist = Math.hypot(pos.x - this.activeDrag.startX, pos.y - this.activeDrag.startY);
      if (!this.activeDrag.moved && dist > 8) {
        this.activeDrag.moved = true;
        this._clearSelection();
        this._spawnDragGhost(this.activeDrag.item, pos.x, pos.y);
      }
      if (this.activeDrag.moved && this.dragCloneEl) {
        this.dragCloneEl.style.left = `${pos.x}px`;
        this.dragCloneEl.style.top = `${pos.y}px`;
        this._updateHoverTarget(pos.x, pos.y);
      }
    };

    const onUp = (e) => {
      if (!this.activeDrag || e.pointerId !== this.activeDrag.pointerId) return;
      const drag = this.activeDrag;
      this.activeDrag = null;
      const pos = this.app.input.toLogical(e.clientX, e.clientY);

      if (!drag.moved) {
        // Tap-select fallback for accessibility
        this._toggleSelect(drag.item, drag.card);
        this._clearHoverTargets();
        return;
      }

      this._removeDragGhost();
      this._clearHoverTargets();

      if (drag.kind === 'veggie') {
        if (this._isNearElement(pos.x, pos.y, this.mouthZoneEl, 72)) {
          this._feedVeggie(drag.item);
        }
      } else if (drag.kind === 'part') {
        const socketEl = this.socketEls.get(drag.item.id);
        if (socketEl && !this.snappedParts.has(drag.item.id) && this._isNearElement(pos.x, pos.y, socketEl, 48)) {
          this._snapPart(drag.item, socketEl);
        } else {
          // Check if dropped on wrong socket for gentle wiggle feedback
          for (const [sid, sEl] of this.socketEls.entries()) {
            if (sid !== drag.item.id && this._isNearElement(pos.x, pos.y, sEl, 48)) {
              sEl.classList.add('hot');
              this._setTimer(() => sEl.classList.remove('hot'), 220);
              break;
            }
          }
        }
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    this._cleanups.push(() => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    });
  }

  _spawnDragGhost(item, x, y) {
    this._removeDragGhost();
    const ghost = document.createElement('div');
    ghost.className = 'fg-drag-ghost';
    ghost.style.left = `${x}px`;
    ghost.style.top = `${y}px`;
    ghost.innerHTML = `
      <img src="${this.app.assets.getImageSrc(item.spriteKey)}" alt="${item.name}" />
      <span>${item.name}</span>
    `;
    this.rootEl.appendChild(ghost);
    this.dragCloneEl = ghost;
  }

  _removeDragGhost() {
    this.dragCloneEl?.remove();
    this.dragCloneEl = null;
  }

  _toggleSelect(item, card) {
    if (this.selectedTrayItem?.id === item.id) {
      this._clearSelection();
      return;
    }
    this._clearSelection();
    this.selectedTrayItem = item;
    card.classList.add('selected');
  }

  _clearSelection() {
    this.selectedTrayItem = null;
    for (const c of this.trayCardEls.values()) {
      c.classList.remove('selected');
    }
  }

  _getElementLogicalCenter(el) {
    const rect = el.getBoundingClientRect();
    return this.app.input.toLogical(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
  }

  _isNearElement(lx, ly, el, radius) {
    if (!el) return false;
    const center = this._getElementLogicalCenter(el);
    return Math.hypot(lx - center.x, ly - center.y) <= radius;
  }

  _updateHoverTarget(lx, ly) {
    if (this.step === 1 && this.mouthZoneEl) {
      this.mouthZoneEl.classList.toggle('hot', this._isNearElement(lx, ly, this.mouthZoneEl, 72));
    } else if (this.step === 2 && this.activeDrag) {
      const targetSocket = this.socketEls.get(this.activeDrag.item.id);
      if (targetSocket && !this.snappedParts.has(this.activeDrag.item.id)) {
        targetSocket.classList.toggle('hot', this._isNearElement(lx, ly, targetSocket, 48));
      }
    }
  }

  _clearHoverTargets() {
    this.mouthZoneEl?.classList.remove('hot');
    for (const sEl of this.socketEls.values()) {
      sEl.classList.remove('hot');
    }
  }

  _feedVeggie(veggie) {
    if (this.busy || this.fedVeggies.has(veggie.id)) return;
    this.busy = true;
    this.fedVeggies.add(veggie.id);

    const card = this.trayCardEls.get(veggie.id);
    card?.classList.add('used');

    // Phase 1: Goat eats
    this.goatImgEl.src = this.app.assets.getImageSrc('goat_eat');
    this.goatImgEl.classList.remove('straining');
    this.goatImgEl.classList.add('chewing');
    this.bubbleEl.textContent = veggie.eatLine;
    this.app.audio?.play?.('soundGoatEat');

    const center = this._getElementLogicalCenter(this.mouthZoneEl);
    this.app.particles?.emitBurst?.(center.x, center.y, {
      count: 8,
      colors: ['#38b000', '#ffd166', '#ff6b9d'],
      speedMin: 30,
      speedMax: 110,
      gravity: 160
    });

    // Phase 2: Goat strains ("Khoan từ từ, khoan từ từ...")
    this._setTimer(() => {
      if (!this.rootEl) return;
      const c = this.app.content.act1.feedGoatStory;
      this.goatImgEl.src = this.app.assets.getImageSrc('goat_strain');
      this.goatImgEl.classList.remove('chewing');
      this.goatImgEl.classList.add('straining');
      this.bubbleEl.textContent = veggie.strainLine || c.goatStrainLine;
      this.app.audio?.play?.('soundKhoanTuTu');
    }, 620);

    // Phase 3: BỦM!! Poop out glowing gun part
    this._setTimer(() => {
      if (!this.rootEl) return;
      this.goatImgEl.classList.remove('straining');
      this.goatImgEl.src = this.app.assets.getImageSrc('goat_lazy');
      this.bubbleEl.textContent = veggie.poopLine;
      this.app.audio?.play?.('soundGoatPoop');

      this.poopBadgeEl.classList.add('show');
      this._setTimer(() => this.poopBadgeEl?.classList.remove('show'), 750);

      const pill = this.partsTrackEl.querySelector(`[data-part-id="${veggie.partId}"]`);
      pill?.classList.add('collected');

      const gc = this._getElementLogicalCenter(this.goatImgEl);
      this.app.particles?.emitSparkles?.(gc.x + 28, gc.y + 34, 18, '#ffd166');

      this.busy = false;

      if (this.fedVeggies.size >= this.app.content.act1.feedGoatStory.veggies.length) {
        this.busy = true;
        this._setTimer(() => this._renderStep2(), 1250);
      }
    }, 1600);
  }

  _renderStep2() {
    this.step = 2;
    this.busy = false;
    this._clearSelection();
    const c = this.app.content.act1.feedGoatStory;

    this.titleEl.textContent = c.step2Title;
    this.subtitleEl.textContent = c.step2Subtitle;

    this.stageEl.innerHTML = `
      <div class="fg-stage-col">
        <div class="fg-blueprint-wrap">
          <svg class="fg-blueprint-lines" viewBox="0 0 320 360" preserveAspectRatio="none">
            <line x1="108" y1="138" x2="160" y2="195" stroke="#9b5de5" stroke-width="2.5" stroke-dasharray="6 5" opacity="0.55" />
            <line x1="160" y1="195" x2="238" y2="152" stroke="#ff6b9d" stroke-width="2.5" stroke-dasharray="6 5" opacity="0.55" />
            <circle cx="160" cy="195" r="98" fill="none" stroke="#ff6b9d" stroke-width="1.5" stroke-dasharray="4 6" opacity="0.35" />
          </svg>
        </div>
      </div>
    `;

    const blueprintWrap = this.stageEl.querySelector('.fg-blueprint-wrap');
    this.socketEls.clear();

    const layout = {
      core: { left: '32%', top: '36%' },
      body: { left: '50%', top: '62%' },
      barrel: { left: '72%', top: '40%' }
    };

    c.gunParts.forEach((part) => {
      const pos = layout[part.id] || { left: '50%', top: '50%' };
      const socket = document.createElement('div');
      socket.className = 'fg-socket empty';
      socket.style.left = pos.left;
      socket.style.top = pos.top;
      socket.dataset.partId = part.id;
      socket.innerHTML = `
        <img src="${this.app.assets.getImageSrc(part.spriteKey)}" alt="${part.name}" />
      `;

      const onSocketClick = () => {
        if (this.busy || this.snappedParts.has(part.id)) return;
        if (this.selectedTrayItem?.id === part.id) {
          this._clearSelection();
          this._snapPart(part, socket);
        } else if (this.selectedTrayItem) {
          socket.classList.add('hot');
          this._setTimer(() => socket.classList.remove('hot'), 220);
        }
      };

      socket.addEventListener('click', onSocketClick);
      this._cleanups.push(() => socket.removeEventListener('click', onSocketClick));

      blueprintWrap.appendChild(socket);
      this.socketEls.set(part.id, socket);
    });

    this._renderTrayItems(c.gunParts, 'part');
  }

  _snapPart(part, socketEl) {
    if (this.busy || this.snappedParts.has(part.id)) return;
    this.snappedParts.add(part.id);

    socketEl.classList.remove('empty', 'hot');
    socketEl.classList.add('filled');

    const card = this.trayCardEls.get(part.id);
    card?.classList.add('used');

    this.app.audio?.play?.('soundHeartHit');
    const center = this._getElementLogicalCenter(socketEl);
    this.app.particles?.emitSparkles?.(center.x, center.y, 16, '#ff6b9d');

    if (this.snappedParts.size >= this.app.content.act1.feedGoatStory.gunParts.length) {
      this._completeAssembly();
    }
  }

  _completeAssembly() {
    this.busy = true;
    const c = this.app.content.act1.feedGoatStory;

    this._setTimer(() => {
      if (!this.rootEl) return;

      if (typeof this.app.flash === 'function') {
        this.app.flash('#fffafb', 0.15);
      } else {
        this.app.engine?.flash?.('#fffafb', 0.15);
      }
      this.app.audio?.play?.('soundVictory');
      this.app.particles?.emitConfetti?.(GAME_WIDTH * 0.5, GAME_HEIGHT * 0.44, 34);
      this.app.particles?.emitHearts?.(GAME_WIDTH * 0.5, GAME_HEIGHT * 0.44, 16);

      this.stageEl.innerHTML = `
        <div class="fg-weapon-showcase">
          <img class="fg-weapon-img" src="${this.app.assets.getImageSrc('gun_full')}" alt="${c.weaponName}" />
          <div class="fg-weapon-badge">${c.weaponName}</div>
        </div>
      `;

      // Sky darkening & love energy corruption effect
      this._setTimer(() => {
        if (!this.rootEl) return;
        this.darkening = true;
        this.rootEl.classList.add('corrupted');
        this.app.audio?.play?.('soundBossWarning');
        if (typeof this.app.shake === 'function') {
          this.app.shake(5, 0.35);
        } else {
          this.app.engine?.shake?.(5, 0.35);
        }

        this.app.particles?.emitBurst?.(GAME_WIDTH * 0.5, GAME_HEIGHT * 0.32, {
          count: 26,
          colors: ['#9b5de5', '#ff0844', '#141118'],
          speedMin: 60,
          speedMax: 220,
          gravity: -40,
          shape: 'star'
        });

        const showcase = this.stageEl.querySelector('.fg-weapon-showcase');
        if (showcase) {
          const lineEl = document.createElement('div');
          lineEl.className = 'fg-complete-line';
          lineEl.textContent = c.completeLine;
          showcase.appendChild(lineEl);
        }

        this._setTimer(() => {
          this.app.scenes.goTo(SCENE_KEYS.BOSS_FIGHT);
        }, 2150);
      }, 1250);
    }, 260);
  }

  update(dt) {
    this.time += dt;
    if (this.darkening) {
      this.darkProgress = Math.min(1, this.darkProgress + dt * 1.15);
    }

    for (const s of this.bgSparkles) {
      s.y -= s.speed * dt;
      if (s.y < -10) {
        s.y = GAME_HEIGHT + 10;
        s.x = Math.random() * GAME_WIDTH;
      }
    }
  }

  render(ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    grad.addColorStop(0, '#fff5f8');
    grad.addColorStop(0.55, '#ffe6ef');
    grad.addColorStop(1, '#ffe9d6');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    if (this.darkProgress > 0) {
      ctx.save();
      ctx.globalAlpha = this.darkProgress;
      const darkGrad = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
      darkGrad.addColorStop(0, '#1a1025');
      darkGrad.addColorStop(1, '#141118');
      ctx.fillStyle = darkGrad;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      ctx.restore();
    }

    // Floating sparkles / corrupted love energy particles
    for (const s of this.bgSparkles) {
      const pulse = 0.35 + 0.55 * Math.abs(Math.sin(this.time * 2.4 + s.phase));
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = this.darkening ? '#9b5de5' : '#ffd166';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (this.darkening) {
      ctx.save();
      ctx.globalAlpha = this.darkProgress * 0.45;
      const aura = ctx.createRadialGradient(
        GAME_WIDTH * 0.5,
        GAME_HEIGHT * 0.25,
        12,
        GAME_WIDTH * 0.5,
        GAME_HEIGHT * 0.25,
        210
      );
      aura.addColorStop(0, '#ff0844');
      aura.addColorStop(0.5, '#9b5de5');
      aura.addColorStop(1, 'transparent');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      ctx.restore();
    }
  }

  exit() {
    for (const id of this._timers) {
      clearTimeout(id);
    }
    this._timers.clear();

    for (const fn of this._cleanups) {
      fn();
    }
    this._cleanups.length = 0;

    this._removeDragGhost();
    this.activeDrag = null;
    this.selectedTrayItem = null;
    this.socketEls.clear();
    this.trayCardEls.clear();

    this.rootEl?.remove();
    this.rootEl = null;
    this.stageEl = null;
    this.trayEl = null;
  }
}
