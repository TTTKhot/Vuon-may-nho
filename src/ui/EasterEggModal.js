export class EasterEggModal {
  constructor({ hudLayer, assets, audio, content }) {
    this.hudLayer = hudLayer;
    this.assets = assets;
    this.audio = audio;
    this.content = content;
    this.tapCount = 0;
    this.lastTapAt = 0;
    this.modalEl = null;

    this.hotspot = document.createElement('button');
    this.hotspot.type = 'button';
    this.hotspot.className = 'easter-egg-hotspot';
    this.hotspot.setAttribute('aria-label', 'Bí mật');
    this.hotspot.addEventListener('click', (e) => {
      e.stopPropagation();
      const now = performance.now();
      if (now - this.lastTapAt > 2500) {
        this.tapCount = 0;
      }
      this.lastTapAt = now;
      this.tapCount += 1;
      if (this.tapCount >= 3) {
        this.tapCount = 0;
        this.audio?.play?.('soundAchievement');
        this.open();
      }
    });
    this.hudLayer.appendChild(this.hotspot);
  }

  open() {
    this.close();
    const info = this.assets.getEasterEgg();
    const memes = this.assets.getAllMemes();
    const title = info.title || this.content.easterEgg.defaultTitle;
    const desc = info.description || this.content.easterEgg.defaultDesc;

    const backdrop = document.createElement('div');
    backdrop.className = 'hud-modal-backdrop';

    const videoHtml = info.featuredVideo
      ? `<div class="memory-media-box"><video src="${info.featuredVideo}" controls playsinline></video></div>`
      : '';

    const galleryHtml = memes.length > 0
      ? `<div class="egg-gallery-grid">
          ${memes.map((m) => `
            <div class="egg-gallery-card">
              <img src="${m.src}" alt="Meme bí mật" />
              <p>${m.caption || ''}</p>
            </div>
          `).join('')}
        </div>`
      : `<div style="padding: 16px; border-radius: 16px; background: #ffe6f0; text-align: center; font-size: 13px; font-weight: 700; color: #3d1e36; margin-top: 10px;">
          ${this.content.easterEgg.emptyHint}
        </div>`;

    backdrop.innerHTML = `
      <div class="hud-modal-panel">
        <div class="hud-modal-header">
          <h3 class="hud-modal-title">${title}</h3>
          <button type="button" class="hud-modal-close">✕</button>
        </div>
        <div class="hud-modal-scroll">
          <p style="margin: 0 0 8px; font-size: 13px; font-weight: 700; color: #6f4864;">${desc}</p>
          ${videoHtml}
          ${galleryHtml}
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
