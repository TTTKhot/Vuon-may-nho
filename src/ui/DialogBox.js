export class DialogBox {
  constructor({ hudLayer, assets }) {
    this.hudLayer = hudLayer;
    this.assets = assets;
    this.el = null;
    this.typingTimer = null;
    this.autoHideTimer = null;
    this.fullText = '';
    this.isTyping = false;
    this._onComplete = null;
  }

  show({
    speaker = 'Chú Dê 🐐',
    avatarKey = 'goat_lazy',
    text = '',
    position = 'bottom',
    duration = 0,
    onClose = null
  } = {}) {
    this.hide();
    this.fullText = text;
    this._onComplete = onClose;

    const wrap = document.createElement('div');
    wrap.className = `rpg-dialog-wrap ${position === 'top' ? 'top' : ''}`;

    const img = document.createElement('img');
    img.className = 'rpg-dialog-avatar';
    img.alt = speaker;
    img.src = this.assets.getImageSrc(avatarKey);

    const body = document.createElement('div');
    body.className = 'rpg-dialog-body';
    body.innerHTML = `
      <div class="rpg-dialog-speaker">${speaker}</div>
      <div class="rpg-dialog-text"></div>
      <div class="rpg-dialog-hint">${duration > 0 ? '' : 'Chạm để tiếp tục ▾'}</div>
    `;

    wrap.appendChild(img);
    wrap.appendChild(body);
    this.hudLayer.appendChild(wrap);
    this.el = wrap;

    const textEl = body.querySelector('.rpg-dialog-text');
    let idx = 0;
    this.isTyping = true;
    this.typingTimer = setInterval(() => {
      idx += 2;
      if (idx >= this.fullText.length) {
        textEl.textContent = this.fullText;
        this._finishTyping();
      } else {
        textEl.textContent = this.fullText.slice(0, idx);
      }
    }, 20);

    wrap.addEventListener('click', () => {
      if (this.isTyping) {
        textEl.textContent = this.fullText;
        this._finishTyping();
      } else {
        const cb = this._onComplete;
        this.hide();
        cb?.();
      }
    });

    if (duration > 0) {
      this.autoHideTimer = setTimeout(() => {
        const cb = this._onComplete;
        this.hide();
        cb?.();
      }, duration);
    }
  }

  _finishTyping() {
    if (this.typingTimer) {
      clearInterval(this.typingTimer);
      this.typingTimer = null;
    }
    this.isTyping = false;
  }

  hide() {
    this._finishTyping();
    if (this.autoHideTimer) {
      clearTimeout(this.autoHideTimer);
      this.autoHideTimer = null;
    }
    this.el?.remove();
    this.el = null;
    this._onComplete = null;
  }
}
