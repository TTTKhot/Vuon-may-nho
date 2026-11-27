import { ICONS } from './Icons.js';

export class AchievementModal {
  constructor({ hudLayer, achievements }) {
    this.hudLayer = hudLayer;
    this.achievements = achievements;
    this.modalEl = null;
    this.currentSceneKey = 'start';

    this.btnEl = document.createElement('button');
    this.btnEl.type = 'button';
    this.btnEl.className = 'hud-trophy-btn top-bar hidden-clean';
    this.btnEl.title = 'Bảng Thành Tựu';
    this.btnEl.innerHTML = `${ICONS.trophy}<span class="hud-trophy-badge">0/7</span>`;
    this.btnEl.addEventListener('click', () => this.open());
    this.hudLayer.appendChild(this.btnEl);

    this.achievements.onUnlock(() => this.refreshBadge());
    this.refreshBadge();
  }

  syncScene(sceneKey) {
    this.currentSceneKey = sceneKey;
    this.btnEl.classList.toggle('top-bar', sceneKey !== 'endingLetter');
    this.refreshBadge();
  }

  refreshBadge() {
    const list = this.achievements.getAll();
    const unlockedCount = list.filter((a) => a.unlocked).length;
    const badge = this.btnEl.querySelector('.hud-trophy-badge');
    if (badge) badge.textContent = `${unlockedCount}/${list.length}`;
    const shouldHide = unlockedCount === 0 && this.currentSceneKey !== 'endingLetter';
    this.btnEl.classList.toggle('hidden-clean', shouldHide);
  }

  setHighlighted(active) {
    this.btnEl.classList.toggle('pulse', Boolean(active));
  }

  open() {
    this.close();
    const list = this.achievements.getAll();
    const unlockedCount = list.filter((a) => a.unlocked).length;

    const backdrop = document.createElement('div');
    backdrop.className = 'hud-modal-backdrop';
    backdrop.innerHTML = `
      <div class="hud-modal-panel">
        <div class="hud-modal-header">
          <h3 class="hud-modal-title">🏆 Bảng Thành Tựu (${unlockedCount}/${list.length})</h3>
          <button type="button" class="hud-modal-close">✕</button>
        </div>
        <div class="hud-modal-scroll">
          ${list.map((a) => `
            <div class="ach-item ${a.unlocked ? 'unlocked' : 'locked'}">
              <div class="ach-item-icon">${a.icon}</div>
              <div>
                <div class="ach-item-name">${a.name} ${a.unlocked ? '✨' : '🔒'}</div>
                <div class="ach-item-desc">${a.unlocked ? a.desc : 'Chưa mở khóa — ráng phá đảo hoặc nghịch linh tinh coi!'}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    backdrop.querySelector('.hud-modal-close').addEventListener('click', () => this.close());
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) this.close();
    });

    this.hudLayer.appendChild(backdrop);
    this.modalEl = backdrop;
  }

  close() {
    this.modalEl?.remove();
    this.modalEl = null;
  }
}
