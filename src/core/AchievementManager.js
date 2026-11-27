import { BALANCE } from '../config/gameConfig.js';

export class AchievementManager {
  constructor({ hudLayer, state, audio, content }) {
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

  evaluate(stats) {
    if (stats.centerSniperTaps >= 5) this.unlock('sniper');
    if (stats.maxCatchCombo >= BALANCE.catchVeggies.comboAchievementTarget) this.unlock('perfect');
    if (stats.bossPhase1BestSec !== null && stats.bossPhase1BestSec < BALANCE.bossFight.speedrunThresholdSec) {
      this.unlock('speedrun');
    }
    if (stats.marioDeaths >= BALANCE.trapMario.deathAchievementTarget) this.unlock('cat_mario');
    if (stats.healTriggeredCount >= 1) this.unlock('snack_lover');
    if (stats.totalTaps >= 100) this.unlock('click_god');
    if (stats.gameCompleted) this.unlock('patient');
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
    el.innerHTML = `
      <div class="achievement-toast-icon">${def.icon}</div>
      <div>
        <div class="achievement-toast-title">Mở khóa thành tựu!</div>
        <div class="achievement-toast-name">${def.name}</div>
        <div class="achievement-toast-desc">${def.desc}</div>
      </div>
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
