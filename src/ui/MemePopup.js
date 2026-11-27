export class MemePopup {
  constructor({ hudLayer, assets, engine }) {
    this.hudLayer = hudLayer;
    this.assets = assets;
    this.engine = engine;
    this.el = null;
    this.timer = null;
  }

  show({ caption = null, duration = 1200, shake = true } = {}) {
    this.hide();
    if (shake) {
      this.engine?.shake?.(7, 0.28);
    }

    const meme = this.assets.getRandomMeme();
    const card = document.createElement('div');
    card.className = 'meme-popup-card';
    const rot = ((Math.random() - 0.5) * 10).toFixed(1);
    card.style.transform = `translate(-50%, -50%) rotate(${rot}deg)`;

    const img = document.createElement('img');
    img.className = 'meme-popup-img';
    img.src = meme.src;
    img.alt = 'Meme bựa';

    const cap = document.createElement('div');
    cap.className = 'meme-popup-caption';
    cap.textContent = caption || meme.caption || 'Ủa alo?!';

    card.appendChild(img);
    card.appendChild(cap);
    this.hudLayer.appendChild(card);
    this.el = card;

    this.timer = setTimeout(() => this.hide(), duration);
  }

  hide() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.el?.remove();
    this.el = null;
  }
}
