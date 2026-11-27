import { ICONS } from './Icons.js';

/**
 * Thẻ mở màn / thẻ phần thưởng dùng chung cho mọi chặng.
 * Người chơi luôn là người chạm để đi tiếp — game không tự lướt qua.
 */
const TAP_LOCK_MS = 1100;

export class ChapterCard {
  constructor({ hudLayer, assets, journey = [] }) {
    this.hudLayer = hudLayer;
    this.assets = assets;
    this.journey = journey;
    this.el = null;
    this._timers = [];
  }

  _journeyHtml(currentIndex, { reachedUpTo = currentIndex } = {}) {
    const n = this.journey.length;
    const nodes = this.journey.map((stop, i) => {
      const known = i <= reachedUpTo;
      const done = i < currentIndex;
      const inner = known
        ? `<img src="${this.assets.getImageSrc(stop.sprite)}" alt="" />`
        : '<span class="cc-node-q">?</span>';
      return `<div class="cc-node ${done ? 'done' : ''} ${known ? 'known' : 'locked'}" style="left:${(i / (n - 1)) * 100}%">${inner}</div>`;
    }).join('');
    return `
      <div class="cc-journey">
        <div class="cc-path"></div>
        ${nodes}
        <img class="cc-walker" src="${this.assets.getImageSrc('crab_idle')}" alt=""
             style="left:${(currentIndex / (n - 1)) * 100}%" />
      </div>`;
  }

  _mount(html, className) {
    this.hide();
    const el = document.createElement('div');
    el.className = `cc-overlay ${className}`;
    el.innerHTML = html;
    this.hudLayer.appendChild(el);
    this.el = el;
    return el;
  }

  _armTap(el, onTap) {
    let armed = false;
    this._timers.push(setTimeout(() => {
      armed = true;
      el.classList.add('cc-armed');
    }, TAP_LOCK_MS));
    const handler = (e) => {
      e.stopPropagation();
      if (!armed) return;
      el.removeEventListener('pointerdown', handler);
      el.classList.add('cc-leaving');
      this._timers.push(setTimeout(() => {
        this.hide();
        onTap?.();
      }, 380));
    };
    el.addEventListener('pointerdown', handler);
  }

  showIntro({ chapterIndex = 0, label = '', verb = '', goalSprite = '', onStart } = {}) {
    const el = this._mount(`
      <div class="cc-rays"></div>
      <div class="cc-label">${label}</div>
      <div class="cc-goal"><img src="${this.assets.getImageSrc(goalSprite)}" alt="" /></div>
      <div class="cc-verb">${verb}</div>
      ${this._journeyHtml(chapterIndex)}
      <div class="cc-tap">${ICONS.handPointer}</div>
    `, 'cc-intro');
    this._armTap(el, onStart);
  }

  showReward({ chapterIndex = 0, rewardSprite = '', rewardName = '', onContinue } = {}) {
    const el = this._mount(`
      <div class="cc-rays gold"></div>
      <div class="cc-reward-item"><img src="${this.assets.getImageSrc(rewardSprite)}" alt="" /></div>
      <div class="cc-reward-name">${rewardName}</div>
      ${this._journeyHtml(chapterIndex, { reachedUpTo: chapterIndex + 1 })}
      <div class="cc-tap">${ICONS.handPointer}</div>
    `, 'cc-reward');

    // Cua đi bộ từ chặng hiện tại sang chặng kế tiếp trên bản đồ.
    const walker = el.querySelector('.cc-walker');
    const n = this.journey.length;
    this._timers.push(setTimeout(() => {
      if (walker) {
        walker.classList.add('walking');
        walker.style.left = `${(Math.min(chapterIndex + 1, n - 1) / (n - 1)) * 100}%`;
      }
    }, 900));
    this._armTap(el, onContinue);
  }

  hide() {
    for (const id of this._timers) clearTimeout(id);
    this._timers = [];
    this.el?.remove();
    this.el = null;
  }
}
