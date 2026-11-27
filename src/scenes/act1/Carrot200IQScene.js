import {
  GAME_WIDTH,
  GAME_HEIGHT,
  COLORS,
  SCENE_KEYS,
  BALANCE
} from '../../config/gameConfig.js';
import { ICONS } from '../../ui/Icons.js';

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export class Carrot200IQScene {
  constructor(app) {
    this.app = app;
    this.unsubs = [];
    this.timers = [];
    this.paused = false;
    this.won = false;
    this.transitioned = false;

    this.time = 0;
    this.elapsed = 0;

    // Puzzle state
    this.soilWet = false;
    this.wormLured = false;
    this.pullMeter = 12;
    this.readyTaps = 0;
    this.wormFailCount = 0;
    this.carrotShake = 0;
    this.carrotLaunchY = 0;
    this.carrotLaunchVy = 0;

    // Cloud prop
    this.cloudHome = { x: 96, y: 215 };
    this.cloud = { x: 96, y: 215, tapCount: 0, dragging: false, wobble: 0 };
    this.rainTimer = 0;
    this.rainDrops = [];

    // Snack prop (Oreo / Yogurt)
    this.snackHome = { x: 312, y: 690 };
    this.snack = { x: 312, y: 690, dragging: false };

    // Carrot & Worm hole positions
    this.carrotPos = { x: 185, y: 505 };
    this.wormHolePos = { x: 288, y: 536 };
    this.wormPos = { x: 288, y: 536, visible: false, eating: false, popTimer: 0 };

    // Drag / Swipe tracking
    this.activeDrag = null; // 'cloud' | 'snack' | 'carrotSwipe'
    this.dragOffset = { x: 0, y: 0 };
    this.swipeStart = null;

    // Status toast & Anti-frustration hint
    this.statusLine = '';
    this.statusTimer = 0;
    this.hintBtnEl = null;
    this.hintShown = false;
    this.hintText = '';
    this.hintTextTimer = 0;
  }

  enter() {
    this.paused = false;
    this.won = false;
    this.transitioned = false;
    this.time = 0;
    this.elapsed = 0;

    this.soilWet = false;
    this.wormLured = false;
    this.pullMeter = 12;
    this.readyTaps = 0;
    this.wormFailCount = 0;
    this.carrotShake = 0;
    this.carrotLaunchY = 0;
    this.carrotLaunchVy = 0;

    this.cloud = { x: this.cloudHome.x, y: this.cloudHome.y, tapCount: 0, dragging: false, wobble: 0 };
    this.rainTimer = 0;
    this.rainDrops = [];

    this.snack = { x: this.snackHome.x, y: this.snackHome.y, dragging: false };
    this.wormPos = { x: this.wormHolePos.x, y: this.wormHolePos.y, visible: false, eating: false, popTimer: 0 };

    this.activeDrag = null;
    this.swipeStart = null;
    this.statusLine = '';
    this.statusTimer = 0;
    this.hintShown = false;
    this.hintText = '';
    this.hintTextTimer = 0;

    this.app.audio?.playBgm?.('musicAct1');

    this.unsubs.push(
      this.app.input.onPointerDown((pos) => this._onDown(pos)),
      this.app.input.onPointerMove((pos) => this._onMove(pos)),
      this.app.input.onPointerUp((pos) => this._onUp(pos)),
      this.app.input.onTap((pos) => this._onTap(pos))
    );
  }

  pause() {
    this.paused = true;
  }

  resume() {
    this.paused = false;
  }

  _shake(intensity = 7, duration = 0.25) {
    if (typeof this.app.shake === 'function') {
      this.app.shake(intensity, duration);
    } else {
      this.app.engine?.shake?.(intensity, duration);
    }
  }

  _pickRandom(arr) {
    if (!Array.isArray(arr) || arr.length === 0) return '';
    return arr[Math.floor(Math.random() * arr.length)];
  }

  _isNearCloud(pos) {
    return Math.hypot(pos.x - this.cloud.x, pos.y - this.cloud.y) <= 56;
  }

  _isNearSnack(pos) {
    return !this.wormLured && Math.hypot(pos.x - this.snack.x, pos.y - this.snack.y) <= 46;
  }

  _isNearCarrot(pos) {
    const dx = Math.abs(pos.x - this.carrotPos.x);
    const dy = Math.abs(pos.y - (this.carrotPos.y - 45));
    return dx <= 76 && dy <= 105;
  }

  _onDown(pos) {
    if (this.won || this.paused) return;

    if (!this.soilWet && this._isNearCloud(pos)) {
      this.activeDrag = 'cloud';
      this.cloud.dragging = true;
      this.dragOffset = { x: this.cloud.x - pos.x, y: this.cloud.y - pos.y };
      return;
    }

    if (!this.wormLured && this._isNearSnack(pos)) {
      this.activeDrag = 'snack';
      this.snack.dragging = true;
      this.dragOffset = { x: this.snack.x - pos.x, y: this.snack.y - pos.y };
      return;
    }

    if (this._isNearCarrot(pos) || (this.soilWet && this.wormLured && pos.y > 260)) {
      this.activeDrag = 'carrotSwipe';
      this.swipeStart = { x: pos.x, y: pos.y, t: performance.now() };
    }
  }

  _onMove(pos) {
    if (this.won || this.paused || !this.app.input.pointer.isDown) return;

    if (this.activeDrag === 'cloud') {
      this.cloud.x = Math.max(46, Math.min(GAME_WIDTH - 46, pos.x + this.dragOffset.x));
      this.cloud.y = Math.max(150, Math.min(540, pos.y + this.dragOffset.y));

      // Trigger rain when dragged over dry soil around carrot
      if (!this.soilWet && this.cloud.x >= 95 && this.cloud.x <= 285 && this.cloud.y >= 310 && this.cloud.y <= 530) {
        this._triggerRain();
        this.activeDrag = null;
        this.cloud.dragging = false;
      }
    } else if (this.activeDrag === 'snack') {
      this.snack.x = Math.max(36, Math.min(GAME_WIDTH - 36, pos.x + this.dragOffset.x));
      this.snack.y = Math.max(180, Math.min(GAME_HEIGHT - 45, pos.y + this.dragOffset.y));

      // Trigger worm lure when dragged near worm hole
      const distToHole = Math.hypot(this.snack.x - this.wormHolePos.x, this.snack.y - this.wormHolePos.y);
      if (!this.wormLured && distToHole <= 72) {
        this._triggerWormLure();
        this.activeDrag = null;
        this.snack.dragging = false;
      }
    }
  }

  _onUp(pos) {
    if (this.won || this.paused) {
      this.activeDrag = null;
      return;
    }

    if (this.activeDrag === 'cloud') {
      this.cloud.dragging = false;
    } else if (this.activeDrag === 'snack') {
      this.snack.dragging = false;
    } else if (this.activeDrag === 'carrotSwipe' && this.swipeStart) {
      const dy = pos.y - this.swipeStart.y;
      const elapsed = performance.now() - this.swipeStart.t;
      if (dy < -42 && elapsed < 650) {
        if (this.soilWet && this.wormLured) {
          this._triggerWin();
        } else {
          this._pullCarrotTrap(22);
        }
      }
    }

    this.activeDrag = null;
    this.swipeStart = null;
  }

  _onTap(pos) {
    if (this.won || this.paused) return;

    if (!this.soilWet && this._isNearCloud(pos)) {
      this.cloud.tapCount += 1;
      this.cloud.wobble = 0.35;
      this.app.audio?.play?.('soundHeartHit');
      this.app.particles?.emitBubbles?.(this.cloud.x, this.cloud.y + 12, 6);
      if (this.cloud.tapCount >= BALANCE.carrot200iq.cloudsTapsNeeded) {
        this._triggerRain();
      }
      return;
    }

    if (this._isNearCarrot(pos)) {
      if (this.soilWet && this.wormLured) {
        this.readyTaps += 1;
        this.carrotShake = 0.28;
        this.pullMeter = Math.min(99, 30 + this.readyTaps * 24);
        this.app.audio?.play?.('soundHeartHit');
        this.app.particles?.emitSparkles?.(this.carrotPos.x, this.carrotPos.y - 40, 8, COLORS.accentGold);
        if (this.readyTaps >= 3) {
          this._triggerWin();
        }
      } else {
        this._pullCarrotTrap(BALANCE.carrot200iq.normalTapGain);
      }
    }
  }

  _pullCarrotTrap(gain) {
    const content = this.app.content.act1.carrot200iq;
    this.carrotShake = 0.25;
    this.pullMeter = Math.min(BALANCE.carrot200iq.wormPullCap + 2, this.pullMeter + gain);
    this.app.audio?.play?.('soundHeartHit');
    this.app.particles?.emitBurst?.(this.carrotPos.x, this.carrotPos.y + 10, {
      count: 6,
      colors: ['#bc6c25', '#dda15e'],
      speedMin: 30,
      speedMax: 90
    });

    if (this.pullMeter >= BALANCE.carrot200iq.wormPullCap) {
      // Troll trap fires! Worm pops out laughing and yanks carrot down to 20%
      this.pullMeter = BALANCE.carrot200iq.wormResetTo;
      this.wormFailCount += 1;
      this.wormPos.visible = true;
      this.wormPos.popTimer = 1.35;
      this._shake(8, 0.25);
      this.app.audio?.play?.('soundTrollHit');
      const taunt = this._pickRandom(content.wormTaunts);
      this.app.ui?.memePopup?.show?.({ caption: taunt, duration: 1250, shake: false });
    }
  }

  _triggerRain() {
    if (this.soilWet) return;
    this.soilWet = true;
    this.cloud.x = this.carrotPos.x;
    this.cloud.y = 215;
    this.rainTimer = 2.0;

    this.app.audio?.play?.('soundHeal');
    this.app.particles?.emitBubbles?.(this.carrotPos.x, this.carrotPos.y + 10, 14);

    const content = this.app.content.act1.carrot200iq;
    this._showStatus(this.wormLured ? content.pullReadyLine : content.rainTriggeredLine, 3.2);
  }

  _triggerWormLure() {
    if (this.wormLured) return;
    this.wormLured = true;
    this.snack.x = this.wormHolePos.x + 34;
    this.snack.y = this.wormHolePos.y + 8;

    this.wormPos.visible = true;
    this.wormPos.eating = true;
    this.wormPos.x = this.wormHolePos.x + 12;
    this.wormPos.y = this.wormHolePos.y - 6;

    this.app.audio?.play?.('soundGoatEat');
    this.app.particles?.emitHearts?.(this.wormPos.x, this.wormPos.y - 12, 10);

    const content = this.app.content.act1.carrot200iq;
    this._showStatus(this.soilWet ? content.pullReadyLine : content.wormLuredLine, 3.2);
  }

  _showStatus(text, duration = 2.8) {
    this.statusLine = text;
    this.statusTimer = duration;
  }

  _spawnHintButton() {
    if (this.hintBtnEl || !this.app.uiLayer) return;
    const content = this.app.content.act1.carrot200iq;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.innerHTML = `${ICONS.bulb}<span>${content.hintButtonLabel || 'Gợi ý'}</span>`;
    Object.assign(btn.style, {
      position: 'absolute',
      left: '16px',
      bottom: '22px',
      padding: '8px 14px',
      borderRadius: '999px',
      border: '2px solid #ffd166',
      background: 'rgba(255, 250, 251, 0.94)',
      color: '#3d1e36',
      fontFamily: 'var(--font-display)',
      fontWeight: '700',
      fontSize: '13px',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      boxShadow: '0 6px 18px rgba(255, 107, 157, 0.22)',
      cursor: 'pointer',
      pointerEvents: 'auto',
      zIndex: '20'
    });

    const onHintClick = (e) => {
      e.stopPropagation();
      this._showContextualHint();
    };
    btn.addEventListener('pointerdown', (e) => e.stopPropagation());
    btn.addEventListener('click', onHintClick);

    this.app.uiLayer.appendChild(btn);
    this.hintBtnEl = btn;
    this.hintShown = true;
  }

  _showContextualHint() {
    const hints = this.app.content.act1.carrot200iq.hints || [];
    if (!this.soilWet) {
      this.hintText = hints[0] || '';
    } else if (!this.wormLured) {
      this.hintText = hints[1] || '';
    } else {
      this.hintText = hints[2] || '';
    }
    this.hintTextTimer = 4.8;
    this.app.audio?.play?.('soundHeartHit');
  }

  _triggerWin() {
    if (this.won) return;
    this.won = true;
    this.pullMeter = 100;
    this.carrotLaunchVy = -760;

    if (this.hintBtnEl) {
      this.hintBtnEl.remove();
      this.hintBtnEl = null;
    }

    this.app.audio?.play?.('soundEnergyFull');
    this._shake(10, 0.3);
    this.app.particles?.emitConfetti?.(this.carrotPos.x, this.carrotPos.y - 30, 40);
    this.app.particles?.emitSparkles?.(this.carrotPos.x, this.carrotPos.y - 60, 20, COLORS.accentGold);

    const timerId = setTimeout(() => {
      if (this.app.ui?.coach?.showBasketCollect) {
        this.app.ui.coach.showBasketCollect({
          collectedCount: 2,
          spriteKey: 'veggie_carrot',
          onComplete: () => this._goToNextScene()
        });
      } else {
        this._goToNextScene();
      }
    }, 1050);
    this.timers.push(timerId);
  }

  _goToNextScene() {
    if (this.transitioned) return;
    this.transitioned = true;
    this.app.scenes.goTo(SCENE_KEYS.SNEAKY_FARMER);
  }

  update(dt) {
    if (this.paused) return;
    this.time += dt;

    if (!this.won) {
      this.elapsed += dt;
      if (!this.hintShown && this.elapsed >= BALANCE.carrot200iq.hintDelaySeconds) {
        this._spawnHintButton();
      }
    }

    if (this.statusTimer > 0) this.statusTimer = Math.max(0, this.statusTimer - dt);
    if (this.hintTextTimer > 0) this.hintTextTimer = Math.max(0, this.hintTextTimer - dt);
    if (this.carrotShake > 0) this.carrotShake = Math.max(0, this.carrotShake - dt);
    if (this.cloud.wobble > 0) this.cloud.wobble = Math.max(0, this.cloud.wobble - dt);

    // Gently float cloud back toward anchor when not dragged
    if (!this.cloud.dragging) {
      const targetCloudX = this.soilWet ? this.carrotPos.x : this.cloudHome.x;
      const targetCloudY = (this.soilWet ? 205 : this.cloudHome.y) + Math.sin(this.time * 1.8) * 6;
      this.cloud.x += (targetCloudX - this.cloud.x) * Math.min(1, dt * 5);
      this.cloud.y += (targetCloudY - this.cloud.y) * Math.min(1, dt * 5);
    }

    // Gently return snack home if released too far from worm hole
    if (!this.snack.dragging && !this.wormLured) {
      this.snack.x += (this.snackHome.x - this.snack.x) * Math.min(1, dt * 6);
      this.snack.y += (this.snackHome.y - this.snack.y) * Math.min(1, dt * 6);
    }

    // Rain particles
    if (this.rainTimer > 0) {
      this.rainTimer = Math.max(0, this.rainTimer - dt);
      for (let k = 0; k < 3; k++) {
        this.rainDrops.push({
          x: this.cloud.x - 42 + Math.random() * 84,
          y: this.cloud.y + 24,
          vy: 360 + Math.random() * 140
        });
      }
    }
    for (let i = this.rainDrops.length - 1; i >= 0; i--) {
      const d = this.rainDrops[i];
      d.y += d.vy * dt;
      if (d.y >= 545) {
        this.rainDrops.splice(i, 1);
      }
    }

    // Worm pop animation
    if (this.wormPos.visible && !this.wormPos.eating && this.wormPos.popTimer > 0) {
      this.wormPos.popTimer -= dt;
      if (this.wormPos.popTimer <= 0) {
        this.wormPos.visible = false;
      }
    }

    // Launch carrot on win
    if (this.won && this.carrotLaunchY > -650) {
      this.carrotLaunchY += this.carrotLaunchVy * dt;
      this.carrotLaunchVy += 260 * dt;
    }
  }

  render(ctx) {
    this._renderBackdrop(ctx);
    this._renderCloud(ctx);
    this._renderRain(ctx);
    this._renderSoilAndHole(ctx);
    this._renderCarrotAndCrab(ctx);
    this._renderWorm(ctx);
    this._renderSnack(ctx);
    this._renderPullMeter(ctx);
    this._renderTopHud(ctx);
    this._renderStatusAndHint(ctx);
  }

  _renderBackdrop(ctx) {
    this.app.assets.drawBackground(ctx, 'bg_garden', this.time, GAME_WIDTH, GAME_HEIGHT);
  }

  _renderCloud(ctx) {
    ctx.save();
    const scale = 1 + Math.sin(this.cloud.wobble * 24) * 0.1;
    ctx.translate(this.cloud.x, this.cloud.y);
    ctx.scale(scale, scale);

    // Subtle inviting shimmer ring after player hits worm trap twice
    if (!this.soilWet && this.wormFailCount >= 1) {
      const pulse = 1 + Math.sin(this.time * 4) * 0.1;
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 48 * pulse, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Drop shadow
    ctx.fillStyle = 'rgba(61, 30, 54, 0.1)';
    this._drawCloudShape(ctx, 4, 8, this.soilWet ? '#8ecae6' : '#adb5bd');

    // Cloud body
    this._drawCloudShape(ctx, 0, 0, this.soilWet ? '#bde0fe' : '#ced4da');

    // Cute face on cloud
    ctx.fillStyle = COLORS.inkPlum;
    ctx.beginPath();
    ctx.arc(-14, -2, 3.2, 0, Math.PI * 2);
    ctx.arc(14, -2, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = COLORS.inkPlum;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (this.soilWet) {
      ctx.arc(0, 4, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    } else {
      ctx.moveTo(-6, 7);
      ctx.quadraticCurveTo(0, 3, 6, 7);
    }
    ctx.stroke();

    // Clean vector raindrop cue
    if (!this.soilWet) {
      ctx.fillStyle = '#4ea8de';
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.quadraticCurveTo(7, 32, 0, 36);
      ctx.quadraticCurveTo(-7, 32, 0, 22);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawCloudShape(ctx, ox, oy, fillColor) {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.fillStyle = fillColor;
    ctx.strokeStyle = COLORS.inkPlum;
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.arc(-26, 6, 20, Math.PI * 0.5, Math.PI * 1.65);
    ctx.arc(-4, -12, 24, Math.PI * 1.05, Math.PI * 1.95);
    ctx.arc(24, -4, 20, Math.PI * 1.25, Math.PI * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _renderRain(ctx) {
    if (this.rainDrops.length === 0) return;
    ctx.save();
    ctx.strokeStyle = '#4ea8de';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    for (const d of this.rainDrops) {
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 3, d.y + 13);
      ctx.stroke();
    }
    ctx.restore();
  }

  _renderSoilAndHole(ctx) {
    const cx = this.carrotPos.x;
    const cy = this.carrotPos.y + 32;

    // Soil patch around carrot
    ctx.save();
    ctx.fillStyle = this.soilWet ? '#5c3a21' : '#c69c6d';
    ctx.strokeStyle = COLORS.inkPlum;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 92, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (!this.soilWet) {
      // Dry hard cracks
      ctx.strokeStyle = '#7f5539';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 58, cy - 6);
      ctx.lineTo(cx - 38, cy + 4);
      ctx.lineTo(cx - 48, cy + 16);
      ctx.moveTo(cx + 38, cy - 8);
      ctx.lineTo(cx + 52, cy + 6);
      ctx.lineTo(cx + 42, cy + 18);
      ctx.stroke();
    } else {
      // Wet puddle shine
      ctx.fillStyle = 'rgba(78, 168, 222, 0.48)';
      ctx.beginPath();
      ctx.ellipse(cx - 32, cy + 10, 26, 9, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 36, cy + 8, 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Worm hole on the right
    ctx.fillStyle = '#3d1e36';
    ctx.beginPath();
    ctx.ellipse(this.wormHolePos.x, this.wormHolePos.y, 26, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7f5539';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  _renderCarrotAndCrab(ctx) {
    const shakeX = this.carrotShake > 0 ? Math.sin(this.time * 65) * 6 : 0;
    const cx = this.carrotPos.x + shakeX;
    const cy = this.carrotPos.y + this.carrotLaunchY;

    ctx.save();
    // Giant Carrot sprite + leafy crown
    const carrotImg = this.app.assets.getImage('veggie_carrot');
    const pullLift = this.won ? 0 : -(this.pullMeter * 0.16);

    // Clip bottom under soil mound unless launched
    if (!this.won) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, GAME_WIDTH, this.carrotPos.y + 34);
      ctx.clip();
    }

    // Extra lush carrot leaves sticking out top
    ctx.fillStyle = '#2d6a4f';
    ctx.strokeStyle = COLORS.inkPlum;
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.save();
      ctx.translate(cx, cy - 68 + pullLift);
      ctx.rotate(i * 0.35);
      ctx.beginPath();
      ctx.ellipse(0, -24, 13, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.drawImage(carrotImg, cx - 58, cy - 64 + pullLift, 116, 116);

    if (!this.won) {
      ctx.restore();
    }

    // Crab pulling the carrot leaves on the left
    const crabKey = this.won ? 'crab_happy' : 'crab_idle';
    const crabImg = this.app.assets.getImage(crabKey);
    const lean = this.won ? 0 : -0.18 - (this.pullMeter / 100) * 0.18;
    ctx.save();
    ctx.translate(this.carrotPos.x - 68, this.carrotPos.y - 2);
    ctx.rotate(lean);
    ctx.drawImage(crabImg, -36, -36, 72, 72);
    ctx.restore();

    ctx.restore();
  }

  _renderWorm(ctx) {
    if (!this.wormPos.visible) return;
    ctx.save();
    const bob = this.wormPos.eating ? Math.sin(this.time * 14) * 4 : Math.sin(this.time * 10) * 3;
    const wx = this.wormPos.x;
    const wy = this.wormPos.y - 22 + bob;
    const wormImg = this.app.assets.getImage('worm_troll');
    ctx.drawImage(wormImg, wx - 28, wy - 28, 56, 56);

    if (this.wormPos.eating) {
      // Vector floating heart instead of emoji
      ctx.fillStyle = '#ff0844';
      ctx.beginPath();
      ctx.arc(wx - 4, wy - 34, 4.5, 0, Math.PI * 2);
      ctx.arc(wx + 4, wy - 34, 4.5, 0, Math.PI * 2);
      ctx.moveTo(wx - 8.5, wy - 33);
      ctx.lineTo(wx, wy - 24);
      ctx.lineTo(wx + 8.5, wy - 33);
      ctx.fill();
    }
    ctx.restore();
  }

  _renderSnack(ctx) {
    ctx.save();
    const bob = this.snack.dragging ? 0 : Math.sin(this.time * 3.5) * 3;
    const sx = this.snack.x;
    const sy = this.snack.y + bob;

    // Soft glow ring (brightens when soil is already wet to cue player visually)
    if (!this.wormLured && this.soilWet) {
      const pulse = 1 + Math.sin(this.time * 4.5) * 0.12;
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.88)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sx, sy, 38 * pulse, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255, 250, 251, 0.65)';
    ctx.beginPath();
    ctx.arc(sx, sy, 32, 0, Math.PI * 2);
    ctx.fill();

    const oreoImg = this.app.assets.getImage('snack_oreo');
    ctx.drawImage(oreoImg, sx - 28, sy - 28, 56, 56);

    // Small yogurt cup sitting beside Oreo home spot as part of snack duo
    if (!this.wormLured && !this.snack.dragging) {
      const yogurtImg = this.app.assets.getImage('snack_yogurt');
      ctx.drawImage(yogurtImg, this.snackHome.x + 18, this.snackHome.y - 8, 38, 38);
    }
    ctx.restore();
  }

  _renderPullMeter(ctx) {
    const mx = 22;
    const my = 310;
    const mw = 24;
    const mh = 180;

    // Chunky vertical wooden meter (no % text clutter)
    ctx.save();
    ctx.fillStyle = '#9c6644';
    ctx.strokeStyle = '#4f2b0d';
    ctx.lineWidth = 3;
    roundRectPath(ctx, mx - 4, my - 4, mw + 8, mh + 8, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#5c3416';
    roundRectPath(ctx, mx, my, mw, mh, 12);
    ctx.fill();

    const fillRatio = Math.max(0, Math.min(1, this.pullMeter / 100));
    const fillH = Math.max(0, (mh - 6) * fillRatio);
    const fillGrad = ctx.createLinearGradient(mx, my + mh, mx, my);
    fillGrad.addColorStop(0, '#ff85a1');
    fillGrad.addColorStop(1, this.soilWet && this.wormLured ? '#70e000' : '#ffd166');

    if (fillH > 0) {
      ctx.fillStyle = fillGrad;
      roundRectPath(ctx, mx + 3, my + mh - 3 - fillH, mw - 6, fillH, 9);
      ctx.fill();
    }
    ctx.restore();
  }

  _renderTopHud() {
    // Visual-first: keep scene clean without GDD title card
  }

  _renderStatusAndHint(ctx) {
    const text = this.hintTextTimer > 0 ? this.hintText : this.statusTimer > 0 ? this.statusLine : '';
    if (!text) return;

    ctx.save();
    const isHint = this.hintTextTimer > 0;
    ctx.font = '600 13px "Mali", cursive, sans-serif';
    const lines = this._wrapLines(ctx, text, GAME_WIDTH - 68);
    const lineHeight = 18;
    const boxH = Math.max(42, lines.length * lineHeight + 18);

    ctx.fillStyle = isHint ? '#fff8d6' : '#fffdf7';
    ctx.strokeStyle = isHint ? '#e2b866' : '#7f4f24';
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, 20, 62, GAME_WIDTH - 40, boxH, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = COLORS.inkPlum;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const firstLineY = 62 + boxH / 2 - ((lines.length - 1) * lineHeight) / 2;
    lines.forEach((line, idx) => {
      ctx.fillText(line, GAME_WIDTH / 2, firstLineY + idx * lineHeight);
    });
    ctx.restore();
  }

  _wrapLines(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let current = '';
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  exit() {
    for (const unsub of this.unsubs) unsub?.();
    this.unsubs = [];
    for (const id of this.timers) clearTimeout(id);
    this.timers = [];
    if (this.hintBtnEl) {
      this.hintBtnEl.remove();
      this.hintBtnEl = null;
    }
    this.app.ui?.dialog?.hide?.();
    this.app.ui?.memePopup?.hide?.();
    if (this.app.uiLayer) this.app.uiLayer.innerHTML = '';
  }
}
