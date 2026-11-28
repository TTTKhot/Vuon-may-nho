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
    this.btnEl.innerHTML = `${ICONS.trophy}<span class="hud-trophy-badge">0</span>`;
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

  // Bảng huy hiệu v2: sticker chibi, chưa mở = bóng xám + "?" (không lộ tên)
  open() {
    this.close();
    const list = this.achievements.getAll();
    const unlockedCount = list.filter((a) => a.unlocked).length;
    const assets = this.achievements.assets;

    const backdrop = document.createElement('div');
    backdrop.className = 'hud-modal-backdrop badge-board-backdrop';
    backdrop.innerHTML = `
      <div class="badge-board">
        <div class="badge-board-tape"></div>
        <div class="badge-board-title">HUY HIỆU <span>${unlockedCount}/${list.length}</span></div>
        <div class="badge-grid">
          ${list.map((a) => {
            const src = a.sprite ? assets?.getImageSrc?.(a.sprite) : '';
            return `
            <div class="badge ${a.unlocked ? 'on' : 'off'}">
              <div class="badge-disc">${src ? `<img src="${src}" alt="">` : ''}${a.unlocked ? '' : '<b>?</b>'}</div>
              <div class="badge-name">${a.unlocked ? a.name : '???'}</div>
              ${a.unlocked && a.desc ? `<div class="badge-desc">${a.desc}</div>` : ''}
            </div>`;
          }).join('')}
        </div>
        <button type="button" class="hud-modal-close badge-close">✕</button>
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
