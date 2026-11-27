import { ICONS } from './Icons.js';

export class VisualCoach {
  constructor({ hudLayer, assets }) {
    this.hudLayer = hudLayer;
    this.assets = assets;
    this.gestureEl = null;
    this.basketEl = null;
    this._basketTimer = null;
  }

  showGesture({ mode = 'drag-x', label = '', x = 195, y = 690 } = {}) {
    this.hideGesture();

    const wrap = document.createElement('div');
    wrap.className = `vc-gesture-wrap vc-mode-${mode}`;
    wrap.style.left = `${x}px`;
    wrap.style.top = `${y}px`;

    const trackHtml = mode === 'drag-x'
      ? '<div class="vc-track"><div class="vc-track-dot"></div></div>'
      : mode === 'hold'
        ? '<div class="vc-pulse-ring"></div><div class="vc-pulse-ring delay"></div>'
        : '<div class="vc-tap-ring"></div>';

    wrap.innerHTML = `
      ${trackHtml}
      <div class="vc-hand">${ICONS.handPointer}</div>
      ${label ? `<div class="vc-label">${label}</div>` : ''}
    `;

    this.hudLayer.appendChild(wrap);
    this.gestureEl = wrap;
  }

  hideGesture() {
    this.gestureEl?.remove();
    this.gestureEl = null;
  }

  showBasketCollect({ collectedCount = 1, spriteKey = 'veggie_lettuce', onComplete } = {}) {
    this.hideBasket();
    this.hideGesture();

    const slotKeys = ['veggie_lettuce', 'veggie_carrot', 'veggie_broccoli'];
    const wrap = document.createElement('div');
    wrap.className = 'vc-basket-overlay';
    wrap.innerHTML = `
      <div class="vc-basket-card">
        <div class="vc-basket-flying">
          <img src="${this.assets.getImageSrc(spriteKey)}" alt="" />
        </div>
        <div class="vc-basket-slots">
          ${slotKeys.map((k, idx) => {
            const filled = idx < collectedCount;
            const isNew = idx === collectedCount - 1;
            return `
              <div class="vc-basket-slot ${filled ? 'filled' : ''} ${isNew ? 'pop-in' : ''}">
                <img src="${this.assets.getImageSrc(k)}" alt="" />
              </div>
            `;
          }).join('')}
        </div>
        <div class="vc-basket-dots">
          ${[0, 1, 2].map((i) => `<span class="vc-dot ${i < collectedCount ? 'on' : ''}"></span>`).join('')}
        </div>
      </div>
    `;

    this.hudLayer.appendChild(wrap);
    this.basketEl = wrap;

    this._basketTimer = setTimeout(() => {
      this.hideBasket();
      onComplete?.();
    }, 1650);
  }

  hideBasket() {
    if (this._basketTimer) {
      clearTimeout(this._basketTimer);
      this._basketTimer = null;
    }
    this.basketEl?.remove();
    this.basketEl = null;
  }

  destroy() {
    this.hideGesture();
    this.hideBasket();
  }
}
