import { ICONS } from './Icons.js';

export class VisualCoach {
  constructor({ hudLayer, assets }) {
    this.hudLayer = hudLayer;
    this.assets = assets;
    this.gestureEl = null;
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

  destroy() {
    this.hideGesture();
  }
}
