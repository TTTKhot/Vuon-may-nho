import { GAME_WIDTH, GAME_HEIGHT } from '../../config/gameConfig.js';
import { ICONS } from '../../ui/Icons.js';
import { drawFlorencePaper } from '../../ui/GameWidgets.js';

const RUNAWAY_SCALES = [0.9, 0.78, 0.65, 0.5, 0.44];

/**
 * Màn 3.3: Phong thư tỏ tình 2 chạm, nút "Chê" chạy trốn & Thẻ chứng nhận.
 */
export class EndingLetterScene {
  constructor(app) {
    this.app = app;
    this.content = null;
    this.stage = 'envelope'; // 'envelope' | 'letter' | 'accepted'
    this.envelopeTaps = 0;
    this.elapsed = 0;

    // Fireworks & ambient animation
    this.fireworksActive = false;
    this.fireworkTimer = 0;
    this.ambientTimer = 0;

    // Runaway reject button state
    this.runawayAttempts = 0;
    this.lastRunawayAt = 0;
    this.lastRunawayPos = null;
    this.rejectBtnEl = null;
    this.rejectDetached = false;

    this._timers = new Set();
    this.dom = {};
  }

  enter() {
    this.content = this.app.content.act3.endingLetter;
    this.app.audio.playBgm('musicLofi');

    this.stage = 'envelope';
    this.envelopeTaps = 0;
    this.elapsed = 0;
    this.fireworksActive = false;
    this.fireworkTimer = 0;
    this.ambientTimer = 0;
    this.runawayAttempts = 0;
    this.lastRunawayAt = 0;
    this.lastRunawayPos = null;
    this.rejectBtnEl = null;
    this.rejectDetached = false;

    this.app.state.markGameCompleted();
    this.app.ui?.achievementsModal?.setHighlighted?.(true);

    this._renderEnvelopeStage();
  }

  _injectScopedStyles() {
    if (this.app.uiLayer.querySelector('.ending-scoped-style')) return;
    const style = document.createElement('style');
    style.className = 'ending-scoped-style';
    style.textContent = `
      .ending-prompt-pill {
        margin-top: 26px;
        padding: 10px 18px;
        border-radius: 999px;
        background: rgba(255, 250, 251, 0.9);
        border: 1.5px solid rgba(255, 107, 157, 0.5);
        font-size: 13.5px;
        font-weight: 800;
        color: #3d1e36;
        text-align: center;
        box-shadow: 0 8px 20px rgba(61, 30, 54, 0.1);
        animation: endFloat 1.8s ease-in-out infinite;
      }
      @keyframes endFloat {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-4px); }
      }
      .ending-question-box {
        padding: 14px;
        border-radius: 18px;
        background: linear-gradient(135deg, #ffe6f0 0%, #fff3d6 100%);
        border: 2px solid #ff6b9d;
        text-align: center;
        font-size: 16.5px;
        font-weight: 900;
        color: #ff0844;
        line-height: 1.4;
      }
      .ending-btn-accept {
        width: 100%;
        border: none;
        border-radius: 999px;
        padding: 14px 18px;
        font-size: 15px;
        font-weight: 900;
        color: #fff;
        background: linear-gradient(135deg, #ff6b9d 0%, #ff0844 100%);
        box-shadow: 0 10px 24px rgba(255, 8, 68, 0.32);
        cursor: pointer;
        transition: transform 0.14s ease;
      }
      .ending-btn-accept:active {
        transform: scale(0.96);
      }
      .ending-btn-reject {
        border: 1.5px solid rgba(111, 72, 100, 0.35);
        border-radius: 999px;
        padding: 9px 18px;
        font-size: 13.5px;
        font-weight: 800;
        color: #6f4864;
        background: rgba(255, 255, 255, 0.94);
        box-shadow: 0 6px 14px rgba(61, 30, 54, 0.12);
        cursor: pointer;
        white-space: nowrap;
        touch-action: manipulation;
      }
      .ending-btn-reject.floating {
        position: absolute;
        z-index: 40;
      }
      .cert-title {
        margin: 0;
        font-size: 18px;
        font-weight: 900;
        color: #ff0844;
        letter-spacing: 0.4px;
      }
      .cert-subtitle {
        margin: 6px 0 10px;
        font-size: 15.5px;
        font-weight: 800;
        color: #3d1e36;
      }
      .cert-body {
        margin: 8px 0 14px;
        font-size: 13.5px;
        font-weight: 700;
        line-height: 1.5;
        color: #6f4864;
      }
      .cert-trophy-btn {
        border: 2px solid #ffd166;
        border-radius: 999px;
        padding: 10px 18px;
        font-size: 14px;
        font-weight: 900;
        color: #3d1e36;
        background: #fff9db;
        box-shadow: 0 6px 16px rgba(255, 209, 102, 0.35);
        cursor: pointer;
      }
    `;
    this.app.uiLayer.appendChild(style);
  }

  _renderEnvelopeStage() {
    this.app.uiLayer.innerHTML = '';
    this._injectScopedStyles();

    const screen = document.createElement('div');
    screen.className = 'ending-screen';

    const envStage = document.createElement('div');
    envStage.className = 'envelope-stage';
    envStage.innerHTML = `
      <div class="envelope-flap"></div>
      <div class="envelope-letter-peek">
        <div style="font-family:var(--font-body);font-size: 14px; font-weight: 700; color: #c92a3e;">Gửi Hồng Anh</div>
        <div style="margin-top: 8px; height: 4px; border-radius: 2px; background: #eedcc5;"></div>
        <div style="margin-top: 8px; height: 4px; width: 72%; margin-inline: auto; border-radius: 2px; background: #f4e6d4;"></div>
      </div>
      <div class="envelope-body">
        <div class="envelope-seal" style="color:#fff5f7;">${ICONS.heart}</div>
      </div>
    `;

    const prompt = document.createElement('div');
    prompt.className = 'ending-prompt-pill';
    prompt.textContent = 'Chạm để mở thư';

    envStage.addEventListener('click', () => {
      if (this.stage !== 'envelope') return;
      this.envelopeTaps += 1;

      if (this.envelopeTaps === 1) {
        envStage.classList.add('peek');
        prompt.textContent = 'Chạm thêm lần nữa';
        this.app.audio.play('soundHeartHit');
        this.app.particles.emitSparkles(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 40, 14);
      } else {
        this.app.audio.play('soundHeal');
        this.app.particles.emitHearts(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 30, 14);
        this._renderLetterStage();
      }
    });

    screen.appendChild(envStage);
    screen.appendChild(prompt);
    this.app.uiLayer.appendChild(screen);
    this.dom.screen = screen;
  }

  _renderLetterStage() {
    this.stage = 'letter';
    this.app.uiLayer.innerHTML = '';
    this._injectScopedStyles();

    const screen = document.createElement('div');
    screen.className = 'ending-screen';

    const sheet = document.createElement('div');
    sheet.className = 'letter-sheet';

    const greeting = document.createElement('h2');
    greeting.className = 'letter-greeting';
    greeting.textContent = this.content.greeting;
    sheet.appendChild(greeting);

    for (const para of this.content.paragraphs || []) {
      const p = document.createElement('p');
      p.className = 'letter-paragraph';
      p.textContent = para;
      sheet.appendChild(p);
    }

    const questionBox = document.createElement('div');
    questionBox.className = 'ending-question-box';
    questionBox.textContent = this.content.question;
    sheet.appendChild(questionBox);

    const actions = document.createElement('div');
    actions.className = 'letter-actions';

    const acceptBtn = document.createElement('button');
    acceptBtn.type = 'button';
    acceptBtn.className = 'ending-btn-accept';
    acceptBtn.textContent = this.content.acceptBtn;
    acceptBtn.addEventListener('click', () => this._handleAccept());

    const rejectBtn = document.createElement('button');
    rejectBtn.type = 'button';
    rejectBtn.className = 'ending-btn-reject reject-runaway-btn';
    rejectBtn.textContent = this.content.rejectBtn;

    rejectBtn.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
        this._triggerRejectRunaway();
      }
    });
    rejectBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this._triggerRejectRunaway();
    });

    actions.appendChild(acceptBtn);
    actions.appendChild(rejectBtn);
    sheet.appendChild(actions);

    screen.appendChild(sheet);
    this.app.uiLayer.appendChild(screen);

    this.dom.screen = screen;
    this.rejectBtnEl = rejectBtn;
  }

  _triggerRejectRunaway() {
    if (this.stage !== 'letter' || !this.rejectBtnEl) return;

    const now = performance.now();
    if (now - this.lastRunawayAt < 140) return;
    this.lastRunawayAt = now;

    this.app.audio.play('soundRunawayBtn');

    const taunts = this.content.rejectBtnTaunts || [];
    this.runawayAttempts += 1;

    // Disappear completely after the last taunt has been shown
    if (this.runawayAttempts > taunts.length) {
      const rect = this.lastRunawayPos || { x: GAME_WIDTH / 2, y: GAME_HEIGHT / 2 };
      this.app.particles.emitSparkles(rect.x + 50, rect.y + 18, 12);
      this.rejectBtnEl.remove();
      this.rejectBtnEl = null;
      return;
    }

    const btn = this.rejectBtnEl;
    if (!this.rejectDetached && this.dom.screen) {
      this.rejectDetached = true;
      btn.classList.add('floating');
      this.dom.screen.appendChild(btn);
    }

    const tauntIdx = this.runawayAttempts - 1;
    btn.textContent = taunts[tauntIdx];

    const scale = RUNAWAY_SCALES[Math.min(tauntIdx, RUNAWAY_SCALES.length - 1)];
    const w = btn.offsetWidth || 160;
    const h = btn.offsetHeight || 42;

    const minX = 16;
    const maxX = Math.max(minX, GAME_WIDTH - w - 16);
    const minY = 74;
    const maxY = Math.max(minY, GAME_HEIGHT - h - 92);

    let nextX = minX;
    let nextY = minY;
    for (let attempt = 0; attempt < 8; attempt++) {
      nextX = minX + Math.random() * (maxX - minX);
      nextY = minY + Math.random() * (maxY - minY);
      if (!this.lastRunawayPos || Math.hypot(nextX - this.lastRunawayPos.x, nextY - this.lastRunawayPos.y) > 85) {
        break;
      }
    }
    this.lastRunawayPos = { x: nextX, y: nextY };

    btn.style.left = `${Math.round(nextX)}px`;
    btn.style.top = `${Math.round(nextY)}px`;
    btn.style.transform = `scale(${scale})`;
  }

  _handleAccept() {
    if (this.stage === 'accepted') return;
    this.stage = 'accepted';

    if (this.rejectBtnEl) {
      this.rejectBtnEl.remove();
      this.rejectBtnEl = null;
    }

    this.app.audio.play('soundVictory');
    this.app.engine?.flash?.('#fff0f6', 0.35);
    this.fireworksActive = true;
    this.fireworkTimer = 0;

    this._burstFireworks();
    this._renderCertificateStage();
  }

  _burstFireworks() {
    const fx = 65 + Math.random() * (GAME_WIDTH - 130);
    const fy = 120 + Math.random() * 280;
    this.app.particles.emitHearts(fx, fy, 14);
    this.app.particles.emitConfetti(fx, fy, 20);
    this.app.particles.emitSparkles(fx, fy, 10);
  }

  _renderCertificateStage() {
    this.app.uiLayer.innerHTML = '';
    this._injectScopedStyles();

    const screen = document.createElement('div');
    screen.className = 'ending-screen';

    const card = document.createElement('div');
    card.className = 'certificate-card';

    const title = document.createElement('h2');
    title.className = 'cert-title';
    title.textContent = this.content.certificateTitle;

    const subtitle = document.createElement('div');
    subtitle.className = 'cert-subtitle';
    subtitle.textContent = this.content.certificateSubtitle;

    const photo = document.createElement('img');
    photo.className = 'certificate-photo';
    photo.src = this.app.assets.getEndingPhoto();
    photo.alt = 'Ảnh kỷ niệm Hồng Anh & Chú Dê';

    const body = document.createElement('p');
    body.className = 'cert-body';
    body.textContent = this.content.certificateBody;

    const trophyBtn = document.createElement('button');
    trophyBtn.type = 'button';
    trophyBtn.className = 'cert-trophy-btn';
    trophyBtn.style.cssText = 'display:inline-flex;align-items:center;gap:6px;';
    trophyBtn.innerHTML = `${ICONS.trophy}<span>Xem Bảng Thành Tựu</span>`;
    trophyBtn.addEventListener('click', () => {
      this.app.ui?.achievementsModal?.open?.();
    });

    card.appendChild(title);
    card.appendChild(subtitle);
    card.appendChild(photo);
    card.appendChild(body);
    card.appendChild(trophyBtn);

    screen.appendChild(card);
    this.app.uiLayer.appendChild(screen);
    this.dom.screen = screen;
  }

  update(dt) {
    this.elapsed += dt;

    this.ambientTimer += dt;
    if (this.ambientTimer >= 0.75) {
      this.ambientTimer = 0;
      const rx = 40 + Math.random() * (GAME_WIDTH - 80);
      this.app.particles.emitHearts(rx, GAME_HEIGHT - 40, 1);
    }

    if (this.fireworksActive) {
      this.fireworkTimer += dt;
      if (this.fireworkTimer >= 0.48) {
        this.fireworkTimer = 0;
        this._burstFireworks();
      }
    }
  }

  render(ctx) {
    drawFlorencePaper(ctx, GAME_WIDTH, GAME_HEIGHT, this.elapsed);
  }

  exit() {
    this.fireworksActive = false;
    this.app.ui?.achievementsModal?.setHighlighted?.(false);
    for (const t of this._timers) clearTimeout(t);
    this._timers.clear();
    if (this.rejectBtnEl) {
      this.rejectBtnEl.remove();
      this.rejectBtnEl = null;
    }
    this.app.uiLayer.innerHTML = '';
    this.dom = {};
  }
}
