const STORAGE_KEY = 'cua_nuoi_de_save_v1';

export class GameState {
  constructor() {
    this.stats = {
      totalTaps: 0,
      centerSniperTaps: 0,
      maxCatchCombo: 0,
      marioDeaths: 0,
      bossPhase1BestSec: null,
      healTriggeredCount: 0,
      gameCompleted: false
    };
    this.unlockedAchievements = new Set();
    this._lastTapTimestamp = 0;
    this._achievementManager = null;
    this._load();
  }

  bindAchievementManager(manager) {
    this._achievementManager = manager;
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.stats) {
        Object.assign(this.stats, parsed.stats);
      }
      if (Array.isArray(parsed.unlocked)) {
        this.unlockedAchievements = new Set(parsed.unlocked);
      }
    } catch {
      // Ignore storage errors
    }
  }

  _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        stats: this.stats,
        unlocked: Array.from(this.unlockedAchievements)
      }));
    } catch {
      // Ignore quota errors
    }
  }

  hasAchievement(id) {
    return this.unlockedAchievements.has(id);
  }

  markAchievementUnlocked(id) {
    if (this.unlockedAchievements.has(id)) return false;
    this.unlockedAchievements.add(id);
    this._save();
    return true;
  }

  recordTap(x = null, y = null) {
    const now = performance.now();
    if (now - this._lastTapTimestamp < 18) return;
    this._lastTapTimestamp = now;

    this.stats.totalTaps += 1;
    if (typeof x === 'number' && typeof y === 'number') {
      const dist = Math.hypot(x - 195, y - 422);
      if (dist <= 50) {
        this.stats.centerSniperTaps += 1;
      }
    }
    this._save();
    this._achievementManager?.evaluate(this.stats);
  }

  recordCombo(count) {
    if (count > this.stats.maxCatchCombo) {
      this.stats.maxCatchCombo = count;
      this._save();
    }
    this._achievementManager?.evaluate(this.stats);
  }

  recordMarioDeath() {
    this.stats.marioDeaths += 1;
    this._save();
    this._achievementManager?.evaluate(this.stats);
    return this.stats.marioDeaths;
  }

  recordBossPhase1Time(seconds) {
    if (this.stats.bossPhase1BestSec === null || seconds < this.stats.bossPhase1BestSec) {
      this.stats.bossPhase1BestSec = seconds;
      this._save();
    }
    this._achievementManager?.evaluate(this.stats);
  }

  recordHealTriggered() {
    this.stats.healTriggeredCount += 1;
    this._save();
    this._achievementManager?.evaluate(this.stats);
  }

  // đếm chung cho thành tựu v2 (wormPulls, goatSpits, memesFlicked, rejectTaps…)
  bump(key, n = 1) {
    this.stats[key] = (Number(this.stats[key]) || 0) + n;
    this._save();
    this._achievementManager?.evaluate(this.stats);
    return this.stats[key];
  }

  markGameCompleted() {
    this.stats.gameCompleted = true;
    this._save();
    this._achievementManager?.evaluate(this.stats);
  }

  resetAll() {
    this.stats = {
      totalTaps: 0,
      centerSniperTaps: 0,
      maxCatchCombo: 0,
      marioDeaths: 0,
      bossPhase1BestSec: null,
      healTriggeredCount: 0,
      gameCompleted: false
    };
    this.unlockedAchievements.clear();
    this._save();
  }
}
