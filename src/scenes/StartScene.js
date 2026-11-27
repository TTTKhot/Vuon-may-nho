import { GAME_WIDTH, GAME_HEIGHT, SCENE_KEYS } from '../config/gameConfig.js';

export class StartScene {
  constructor(app) {
    this.app = app;
    this.time = 0;
    this.mode = 'title'; // 'title' | 'intro'
    this.introTimer = 0;
    this.petals = [];
    this.crabX = 110;
    this.crabY = 638;
    this.crabDir = 1;
    this.goatX = 278;
    this.goatY = 626;
    this.timers = [];
  }

  enter() {
    this.time = 0;
    this.mode = 'title';
    this.introTimer = 0;
    this.crabX = 110;
    this.crabY = 638;
    this.crabDir = 1;

    this.petals = Array.from({ length: 18 }, (_, i) => ({
      x: Math.random() * GAME_WIDTH,
      y: Math.random() * GAME_HEIGHT,
      size: 4 + (i % 4) * 1.6,
      vy: 20 + Math.random() * 24,
      vx: -10 + Math.random() * 20,
      rot: Math.random() * Math.PI * 2,
      phase: Math.random() * Math.PI * 2,
      color: i % 3 === 0 ? 'rgba(255, 166, 201, 0.7)' : i % 3 === 1 ? 'rgba(255, 250, 251, 0.75)' : 'rgba(255, 209, 102, 0.5)'
    }));

    this._mountUI();
  }

  _mountUI() {
    const meta = this.app.content.meta;
    const screen = document.createElement('div');
    screen.className = 'start-screen-wrap';
    screen.innerHTML = `
      <div class="start-hero">
        <h1 class="start-title">${meta.title}</h1>
      </div>

      <div class="rainbow-start-wrap">
        <button type="button" class="rainbow-start-btn">${meta.startButton}</button>
      </div>
    `;

    const startBtn = screen.querySelector('.rainbow-start-btn');
    startBtn.addEventListener('click', () => this._playSilentIntro());

    this.app.uiLayer.appendChild(screen);
    this.screenEl = screen;
  }

  _playSilentIntro() {
    if (this.mode !== 'title') return;
    this.mode = 'intro';
    this.introTimer = 0;

    this.app.audio.unlock();
    this.app.audio.play('soundStart');
    this.app.audio.playBgm('musicLofi');
    this.app.particles.emitSparkles(GAME_WIDTH / 2, GAME_HEIGHT * 0.72, 16, '#ffd166');

    if (this.screenEl) {
      this.screenEl.style.transition = 'opacity 0.3s ease';
      this.screenEl.style.opacity = '0';
      this.screenEl.style.pointerEvents = 'none';
    }

    // 2.8s silent visual story: Goat hungry -> dreams of 3 veggies -> Crab hops & dashes off
    this.timers.push(setTimeout(() => {
      this.app.audio.play('soundGoatEat', { volume: 0.45 });
    }, 450));

    this.timers.push(setTimeout(() => {
      this.app.audio.play('soundHeartHit', { volume: 0.7 });
      this.app.particles.emitHearts(this.crabX, this.crabY - 35, 10);
    }, 1550));

    this.timers.push(setTimeout(() => {
      this.app.audio.playBgm('musicAct1');
      this.app.scenes.goTo(SCENE_KEYS.CATCH_VEGGIES);
    }, 2850));
  }

  update(dt) {
    this.time += dt;

    for (const p of this.petals) {
      p.y += p.vy * dt;
      p.x += (p.vx + Math.sin(this.time * 1.4 + p.phase) * 14) * dt;
      p.rot += dt * 1.2;
      if (p.y > GAME_HEIGHT + 20) {
        p.y = -15;
        p.x = Math.random() * GAME_WIDTH;
      }
      if (p.x < -20) p.x = GAME_WIDTH + 15;
      if (p.x > GAME_WIDTH + 20) p.x = -15;
    }

    if (this.mode === 'title') {
      this.crabX += this.crabDir * 44 * dt;
      if (this.crabX > 188) {
        this.crabX = 188;
        this.crabDir = -1;
      } else if (this.crabX < 74) {
        this.crabX = 74;
        this.crabDir = 1;
      }
    } else if (this.mode === 'intro') {
      this.introTimer += dt;
      if (this.introTimer > 1.75) {
        // Crab energetically dashes right off to gather veggies
        this.crabDir = 1;
        this.crabX += 245 * dt;
      } else if (this.introTimer > 1.35) {
        // Excited hop
        this.crabX += (145 - this.crabX) * Math.min(1, dt * 6);
      }
    }
  }

  render(ctx) {
    this.app.assets.drawBackground(ctx, 'bg_start', this.time, GAME_WIDTH, GAME_HEIGHT);

    // Floating pastel blossom petals
    for (const p of this.petals) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Soft ground contact shadows
    ctx.fillStyle = 'rgba(61, 30, 54, 0.14)';
    ctx.beginPath();
    ctx.ellipse(this.goatX, this.goatY + 42, 46, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(this.crabX, this.crabY + 34, 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Goat lying lazily
    const goatJitter = this.mode === 'intro' && this.introTimer < 0.9 ? Math.sin(this.time * 28) * 2.5 : 0;
    const goatBob = Math.sin(this.time * 2.1) * 2.5;
    const goatSprite = this.app.assets.getImage('goat_lazy');
    ctx.drawImage(goatSprite, this.goatX - 58 + goatJitter, this.goatY - 56 + goatBob, 116, 116);

    // Crab idle / happy
    const crabKey = this.mode === 'intro' && this.introTimer >= 1.35 ? 'crab_happy' : 'crab_idle';
    const crabSprite = this.app.assets.getImage(crabKey);
    const hopFreq = this.mode === 'intro' && this.introTimer >= 1.35 ? 14 : 6;
    const crabHop = Math.abs(Math.sin(this.time * hopFreq)) * (this.mode === 'intro' ? 14 : 4);
    ctx.save();
    ctx.translate(this.crabX, this.crabY - crabHop);
    if (this.crabDir < 0) ctx.scale(-1, 1);
    ctx.drawImage(crabSprite, -44, -44, 88, 88);
    ctx.restore();

    // Silent visual thought cloud during 2.8s intro (shows 3 glowing veggies)
    if (this.mode === 'intro' && this.introTimer >= 0.45) {
      const pop = Math.min(1, (this.introTimer - 0.45) / 0.3);
      ctx.save();
      ctx.translate(222, 470);
      ctx.scale(pop, pop);

      // Thought dots
      ctx.fillStyle = 'rgba(255, 250, 251, 0.94)';
      ctx.strokeStyle = 'rgba(61, 30, 54, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(38, 74, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(24, 52, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Main cloud bubble
      ctx.beginPath();
      ctx.roundRect(-102, -46, 204, 86, 36);
      ctx.fill();
      ctx.stroke();

      // 3 veggie icons inside thought bubble
      const icons = ['veggie_lettuce', 'veggie_carrot', 'veggie_broccoli'];
      icons.forEach((key, idx) => {
        const ix = -62 + idx * 62;
        const iy = -4 + Math.sin(this.time * 5 + idx) * 3;
        ctx.drawImage(this.app.assets.getImage(key), ix - 22, iy - 22, 44, 44);
      });
      ctx.restore();
    }
  }

  exit() {
    for (const t of this.timers) clearTimeout(t);
    this.timers = [];
    this.screenEl?.remove();
  }
}
