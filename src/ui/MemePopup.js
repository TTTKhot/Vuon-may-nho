export class MemePopup {
  constructor({ hudLayer, assets, engine }) {
    this.hudLayer = hudLayer;
    this.assets = assets;
    this.engine = engine;
    this.el = null;
    this.timer = null;
  }

  // tag: chọn ảnh theo tâm trạng; cooldown (ms): không hiện lại quá dày; realOnly: chỉ hiện khi đã có ảnh meme thật
  show({ caption = null, duration = 1200, shake = true, tag = null, cooldown = 0, realOnly = false } = {}) {
    if (realOnly && (this.assets.getAllMemes?.() || []).length === 0) return false;
    const now = performance.now();
    if (cooldown && this.lastShownAt && now - this.lastShownAt < cooldown) return false;
    this.lastShownAt = now;
    this.hide();
    if (shake) {
      this.engine?.shake?.(7, 0.28);
    }

    const meme = this.assets.getRandomMeme(tag);
    const card = document.createElement('div');
    card.className = 'meme-popup-card';
    const rot = ((Math.random() - 0.5) * 10).toFixed(1);
    card.style.setProperty('--rot', `${rot}deg`);

    const img = document.createElement('img');
    img.className = 'meme-popup-img';
    img.src = meme.src;
    img.alt = 'Meme bựa';
    img.style.objectPosition = `50% ${Math.round((meme.focus ?? 0.5) * 100)}%`;

    const cap = document.createElement('div');
    cap.className = 'meme-popup-caption';
    cap.textContent = caption || meme.caption || 'Ủa alo?!';

    card.appendChild(img);
    card.appendChild(cap);
    this.hudLayer.appendChild(card);
    this.el = card;

    this.timer = setTimeout(() => this.hide(), duration);
    return true;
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
