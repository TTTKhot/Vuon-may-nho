import { BALANCE } from '../config/gameConfig.js';

export class AchievementManager {
  constructor({ hudLayer, state, audio, content, assets }) {
    this.assets = assets;
    this.hudLayer = hudLayer;
    this.state = state;
    this.audio = audio;
    this.content = content;
    this.queue = [];
    this.activeToast = null;
    this._onUnlockListeners = new Set();

    this.state.bindAchievementManager(this);
  }

  onUnlock(cb) {
    this._onUnlockListeners.add(cb);
    return () => this._onUnlockListeners.delete(cb);
  }

  getAll() {
    return Object.values(this.content.achievements || {}).map((item) => ({
      ...item,
      unlocked: this.state.hasAchievement(item.id)
    }));
  }

  // Thành tựu v2: mỗi mục khai báo `stat` + `min` trong storyContent.achievements
  // (min là số, true, hoặc đường dẫn trong BALANCE như 'catchVeggies.comboAchievementTarget').
  evaluate(stats) {
    for (const def of Object.values(this.content.achievements || {})) {
      if (!def.stat) continue;
      const v = stats[def.stat];
      let min = def.min;
      if (typeof min === 'string') min = min.split('.').reduce((o, k) => o?.[k], BALANCE);
      const ok = min === true ? v === true : typeof v === 'number' && typeof min === 'number' && v >= min;
      if (ok) this.unlock(def.id);
    }
  }

  unlock(achievementId) {
    const def = this.content.achievements?.[achievementId];
    if (!def) return false;
    const newlyUnlocked = this.state.markAchievementUnlocked(achievementId);
    if (!newlyUnlocked) return false;

    this.queue.push(def);
    for (const cb of this._onUnlockListeners) cb(def);
    this._drainQueue();
    return true;
  }

  _drainQueue() {
    if (this.activeToast || this.queue.length === 0) return;
    const def = this.queue.shift();

    this.audio?.play?.('soundAchievement');

    const el = document.createElement('div');
    el.className = 'achievement-toast';
    el.classList.add('v2');
    const img = def.sprite ? this.assets?.getImageSrc?.(def.sprite) : '';
    el.innerHTML = `
      <div class="achievement-toast-icon">${img ? `<img src="${img}" alt="">` : def.icon || '★'}</div>
      <div class="achievement-toast-name">${def.name}</div>
    `;
    this.hudLayer.appendChild(el);
    this.activeToast = el;

    setTimeout(() => {
      el.remove();
      this.activeToast = null;
      this._drainQueue();
    }, 3000);
  }
}
