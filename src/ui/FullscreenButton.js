import { ICONS } from './Icons.js';

export class FullscreenButton {
  constructor({ hudLayer, onResize }) {
    this.target = document.documentElement;
    this.pending = false;
    this.btn = document.createElement('button');
    this.btn.type = 'button';
    this.btn.className = 'hud-fullscreen-btn';
    this.notice = document.createElement('div');
    this.notice.className = 'hud-fullscreen-notice hidden-clean';
    this.notice.setAttribute('role', 'status');
    // Bấm HUD không được đánh thức Dê / bắn súng / chạm vào scene phía dưới.
    for (const event of ['pointerdown', 'pointerup', 'click']) {
      this.btn.addEventListener(event, (e) => e.stopPropagation());
    }
    this.btn.addEventListener('click', () => this.toggle());
    this.onChange = () => {
      this.sync();
      requestAnimationFrame(() => onResize?.());
    };
    document.addEventListener('fullscreenchange', this.onChange);
    document.addEventListener('webkitfullscreenchange', this.onChange);
    hudLayer.append(this.btn, this.notice);
    this.sync();
  }

  get active() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  sync() {
    const active = this.active;
    this.btn.innerHTML = active ? ICONS.fullscreenExit : ICONS.fullscreenEnter;
    this.btn.title = active ? 'Thoát toàn màn hình' : 'Toàn màn hình';
    this.btn.setAttribute('aria-label', this.btn.title);
    this.btn.setAttribute('aria-pressed', String(active));
  }

  async toggle() {
    if (this.pending) return;
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    const enter = this.target.requestFullscreen || this.target.webkitRequestFullscreen;
    const method = this.active ? exit : enter;
    if (!method) {
      this.showNotice('Trình duyệt này chưa hỗ trợ toàn màn hình.');
      return;
    }
    this.pending = true;
    try {
      // Gọi ngay trong cú chạm để Chrome cho phép fullscreen.
      await method.call(this.active ? document : this.target, { navigationUI: 'hide' });
      this.notice.classList.add('hidden-clean');
    } catch {
      this.showNotice('Chưa mở được toàn màn hình. Thử chạm lại nhé!');
    } finally {
      this.pending = false;
      this.sync();
    }
  }

  showNotice(message) {
    clearTimeout(this.noticeTimer);
    this.notice.textContent = message;
    this.notice.classList.remove('hidden-clean');
    this.noticeTimer = setTimeout(() => this.notice.classList.add('hidden-clean'), 3500);
  }
}
