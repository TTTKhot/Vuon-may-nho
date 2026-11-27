import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig.js';

export class InputManager {
  constructor({ stageEl, state, audio }) {
    this.stageEl = stageEl;
    this.state = state;
    this.audio = audio;

    this.pointer = {
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT / 2,
      isDown: false,
      justPressed: false,
      justReleased: false,
      activeId: null
    };

    this.pointers = new Map();
    this._tapListeners = new Set();
    this._downListeners = new Set();
    this._moveListeners = new Set();
    this._upListeners = new Set();

    this._bindEvents();
  }

  toLogical(clientX, clientY) {
    const rect = this.stageEl.getBoundingClientRect();
    const x = ((clientX - rect.left) / (rect.width || GAME_WIDTH)) * GAME_WIDTH;
    const y = ((clientY - rect.top) / (rect.height || GAME_HEIGHT)) * GAME_HEIGHT;
    return {
      x: Math.max(0, Math.min(GAME_WIDTH, x)),
      y: Math.max(0, Math.min(GAME_HEIGHT, y))
    };
  }

  _bindEvents() {
    this._onDown = (e) => {
      this.audio?.unlock?.();
      const pos = this.toLogical(e.clientX, e.clientY);
      const info = {
        id: e.pointerId,
        x: pos.x,
        y: pos.y,
        startX: pos.x,
        startY: pos.y,
        startTime: performance.now(),
        target: e.target
      };
      this.pointers.set(e.pointerId, info);

      if (this.pointer.activeId === null || !this.pointer.isDown) {
        this.pointer.activeId = e.pointerId;
        this.pointer.x = pos.x;
        this.pointer.y = pos.y;
        this.pointer.isDown = true;
        this.pointer.justPressed = true;
      }

      this.state?.recordTap(pos.x, pos.y);
      for (const cb of this._downListeners) cb({ ...pos, id: e.pointerId, event: e });
    };

    this._onMove = (e) => {
      const pos = this.toLogical(e.clientX, e.clientY);
      const existing = this.pointers.get(e.pointerId);
      if (existing) {
        existing.x = pos.x;
        existing.y = pos.y;
      }
      if (e.pointerId === this.pointer.activeId || !this.pointer.isDown) {
        this.pointer.x = pos.x;
        this.pointer.y = pos.y;
      }
      for (const cb of this._moveListeners) cb({ ...pos, id: e.pointerId, isDown: this.pointers.has(e.pointerId), event: e });
    };

    this._onUp = (e) => {
      const pos = this.toLogical(e.clientX, e.clientY);
      const existing = this.pointers.get(e.pointerId);
      this.pointers.delete(e.pointerId);

      if (e.pointerId === this.pointer.activeId) {
        this.pointer.x = pos.x;
        this.pointer.y = pos.y;
        this.pointer.isDown = false;
        this.pointer.justReleased = true;
        this.pointer.activeId = null;
      }

      for (const cb of this._upListeners) cb({ ...pos, id: e.pointerId, event: e });

      if (existing) {
        const dist = Math.hypot(pos.x - existing.startX, pos.y - existing.startY);
        const elapsed = performance.now() - existing.startTime;
        if (dist < 24 && elapsed < 450) {
          for (const cb of this._tapListeners) cb({ ...pos, id: e.pointerId, event: e });
        }
      }
    };

    this.stageEl.addEventListener('pointerdown', this._onDown);
    window.addEventListener('pointermove', this._onMove);
    window.addEventListener('pointerup', this._onUp);
    window.addEventListener('pointercancel', this._onUp);
  }

  onTap(cb) {
    this._tapListeners.add(cb);
    return () => this._tapListeners.delete(cb);
  }

  onPointerDown(cb) {
    this._downListeners.add(cb);
    return () => this._downListeners.delete(cb);
  }

  onPointerMove(cb) {
    this._moveListeners.add(cb);
    return () => this._moveListeners.delete(cb);
  }

  onPointerUp(cb) {
    this._upListeners.add(cb);
    return () => this._upListeners.delete(cb);
  }

  endFrame() {
    this.pointer.justPressed = false;
    this.pointer.justReleased = false;
  }

  destroy() {
    this.stageEl.removeEventListener('pointerdown', this._onDown);
    window.removeEventListener('pointermove', this._onMove);
    window.removeEventListener('pointerup', this._onUp);
    window.removeEventListener('pointercancel', this._onUp);
  }
}
