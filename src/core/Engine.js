import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig.js';

export class Engine {
  constructor({ stageEl, canvas, app }) {
    this.stageEl = stageEl;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.app = app;

    this.dpr = 1;
    this.rafId = null;
    this.lastTime = 0;
    this.running = false;

    this.shakeTimer = 0;
    this.shakeDuration = 0;
    this.shakeIntensity = 0;

    this.flashTimer = 0;
    this.flashDuration = 0;
    this.flashColor = '#ffffff';

    this._onResize = () => this.resize();
  }

  init() {
    this.resize();
    window.addEventListener('resize', this._onResize);
    window.addEventListener('orientationchange', this._onResize);
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(GAME_WIDTH * this.dpr);
    this.canvas.height = Math.round(GAME_HEIGHT * this.dpr);
    this.canvas.style.width = `${GAME_WIDTH}px`;
    this.canvas.style.height = `${GAME_HEIGHT}px`;

    const vw = window.innerWidth || GAME_WIDTH;
    const vh = window.innerHeight || GAME_HEIGHT;
    const scale = Math.min(vw / GAME_WIDTH, vh / GAME_HEIGHT);
    document.documentElement.style.setProperty('--stage-scale', String(scale));
  }

  shake(intensity = 6, duration = 0.25) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeDuration = Math.max(duration, 0.05);
    this.shakeTimer = this.shakeDuration;
  }

  flash(color = '#ffffff', duration = 0.08) {
    this.flashColor = color;
    this.flashDuration = Math.max(duration, 0.02);
    this.flashTimer = this.flashDuration;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    const tick = (now) => {
      if (!this.running) return;
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  update(dt) {
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.shakeTimer === 0) this.shakeIntensity = 0;
    }
    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - dt);
    }

    this.app.scenes.update(dt);
    this.app.particles.update(dt);
    this.app.input.endFrame();
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    if (this.shakeTimer > 0) {
      const progress = this.shakeTimer / this.shakeDuration;
      const mag = this.shakeIntensity * progress;
      const dx = (Math.random() * 2 - 1) * mag;
      const dy = (Math.random() * 2 - 1) * mag;
      ctx.translate(dx, dy);
    }

    this.app.scenes.render(ctx);
    this.app.particles.render(ctx);

    if (this.flashTimer > 0) {
      const alpha = (this.flashTimer / this.flashDuration) * 0.65;
      ctx.fillStyle = this.flashColor;
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  destroy() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('orientationchange', this._onResize);
  }
}
