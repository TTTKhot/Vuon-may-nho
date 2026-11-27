import {
  GAME_WIDTH,
  GAME_HEIGHT,
  COLORS,
  SCENE_KEYS,
  BALANCE
} from '../../config/gameConfig.js';
import { drawWoodenProgressBar } from '../../ui/GameWidgets.js';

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

export class SneakyFarmerScene {
  constructor(app) {
    this.app = app;
    this.unsubs = [];
    this.timers = [];
    this.paused = false;
    this.won = false;
    this.transitioned = false;

    this.time = 0;
    this.startX = 48;
    this.goalX = 336;
    this.crabX = this.startX;
    this.crabY = 586;

    this.isSneaking = false;
    this.hasStarted = false;
    this.caughtStunTimer = 0;
    this.stepTickTimer = 0;

    // Farmer state: 'green' | 'warning' | 'red'
    this.farmerState = 'green';
    this.stateTimer = 2.4;
    this.redGraceTimer = 0;
    this.behaviorQueue = [];
    this.currentBehavior = null;
    this.caughtCount = 0;
  }

  enter() {
    this.paused = false;
    this.won = false;
    this.transitioned = false;
    this.time = 0;
    this.crabX = this.startX;
    this.isSneaking = false;
    this.hasStarted = false;
    this.caughtStunTimer = 0;
    this.stepTickTimer = 0;
    this.caughtCount = 0;
    this.behaviorQueue = [];

    this._enterGreenLight();
    this.app.audio?.playBgm?.('musicAct1');
    this.app.ui?.coach?.showGesture?.({
      mode: 'hold',
      label: this.app.content.act1.sneakyFarmer.instruction || 'Giữ để đi • Thả để núp',
      x: GAME_WIDTH / 2,
      y: 690
    });

    this.unsubs.push(
      this.app.input.onPointerDown((pos) => {
        if (this.won || this.paused) return;
        // Avoid interfering with top corner mute / easter-egg zones
        if (pos.y < 54 && (pos.x < 56 || pos.x > GAME_WIDTH - 56)) return;
        if (!this.hasStarted) {
          this.hasStarted = true;
          this.app.ui?.coach?.hideGesture?.();
        }
        if (this.caughtStunTimer <= 0) {
          this.isSneaking = true;
        }
      }),
      this.app.input.onPointerUp(() => {
        this.isSneaking = false;
      })
    );
  }

  pause() {
    this.paused = true;
    this.isSneaking = false;
  }

  resume() {
    this.paused = false;
  }

  _shake(intensity = 8, duration = 0.25) {
    if (typeof this.app.shake === 'function') {
      this.app.shake(intensity, duration);
    } else {
      this.app.engine?.shake?.(intensity, duration);
    }
  }

  _pickNextBehavior() {
    const behaviors = this.app.content.act1.sneakyFarmer.farmerBehaviors || [];
    if (behaviors.length === 0) return { id: 'tiktok', label: '...', quote: '...' };

    if (this.behaviorQueue.length === 0) {
      // Shuffle copy of all 5 behaviors so every one of the 5 cycles smoothly
      const copy = [...behaviors];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      if (this.currentBehavior && copy.length > 1 && copy[0].id === this.currentBehavior.id) {
        [copy[0], copy[copy.length - 1]] = [copy[copy.length - 1], copy[0]];
      }
      this.behaviorQueue = copy;
    }
    return this.behaviorQueue.shift();
  }

  _enterGreenLight() {
    this.farmerState = 'green';
    const min = BALANCE.sneakyFarmer.safeDurationMin;
    const max = BALANCE.sneakyFarmer.safeDurationMax;
    this.stateTimer = min + Math.random() * (max - min);
    this.currentBehavior = this._pickNextBehavior();
  }

  _enterWarning() {
    this.farmerState = 'warning';
    this.stateTimer = BALANCE.sneakyFarmer.warningDuration;
    this.app.audio?.play?.('soundFarmerAlert', { volume: 0.7 });
  }

  _enterRedLight() {
    this.farmerState = 'red';
    const min = BALANCE.sneakyFarmer.scanDurationMin;
    const max = BALANCE.sneakyFarmer.scanDurationMax;
    this.stateTimer = min + Math.random() * (max - min);
    this.redGraceTimer = 0.08;
  }

  _catchCrab() {
    const content = this.app.content.act1.sneakyFarmer;
    this.isSneaking = false;
    this.caughtStunTimer = 0.75;
    this.caughtCount += 1;
    this.crabX = Math.max(this.startX, this.crabX - BALANCE.sneakyFarmer.pushBackDistance);

    this._shake(8, 0.25);
    this.app.audio?.play?.('soundTrollHit');
    this.app.particles?.emitBurst?.(this.crabX, this.crabY - 12, {
      count: 10,
      colors: [COLORS.accentRed, COLORS.accentGold, '#ffffff'],
      shape: 'shard'
    });

    const taunts = content.caughtTaunts || [];
    const taunt = taunts.length > 0 ? taunts[Math.floor(Math.random() * taunts.length)] : '';
    this.app.ui?.memePopup?.show?.({ caption: taunt, duration: 1250, shake: false });
  }

  _triggerWin() {
    if (this.won) return;
    this.won = true;
    this.isSneaking = false;
    this.farmerState = 'green';

    this.app.audio?.play?.('soundEnergyFull');
    this.app.particles?.emitConfetti?.(this.goalX, this.crabY - 30, 42);
    this.app.particles?.emitSparkles?.(this.goalX, this.crabY - 20, 20, COLORS.accentGold);

    this.app.ui?.coach?.hideGesture?.();
    const timerId = setTimeout(() => {
      if (this.app.ui?.coach?.showBasketCollect) {
        this.app.ui.coach.showBasketCollect({
          collectedCount: 3,
          spriteKey: 'veggie_broccoli',
          onComplete: () => this._goToNextScene()
        });
      } else {
        this._goToNextScene();
      }
    }, 950);
    this.timers.push(timerId);
  }

  _goToNextScene() {
    if (this.transitioned) return;
    this.transitioned = true;
    this.app.scenes.goTo(SCENE_KEYS.TRAP_MARIO);
  }

  update(dt) {
    if (this.paused) return;
    this.time += dt;

    if (this.caughtStunTimer > 0) {
      this.caughtStunTimer = Math.max(0, this.caughtStunTimer - dt);
    }

    if (this.won || !this.hasStarted) return;

    // Farmer state machine
    this.stateTimer -= dt;
    if (this.farmerState === 'green' && this.stateTimer <= 0) {
      this._enterWarning();
    } else if (this.farmerState === 'warning' && this.stateTimer <= 0) {
      this._enterRedLight();
    } else if (this.farmerState === 'red') {
      if (this.redGraceTimer > 0) {
        this.redGraceTimer = Math.max(0, this.redGraceTimer - dt);
      } else if (this.isSneaking && this.caughtStunTimer <= 0) {
        this._catchCrab();
      }
      if (this.stateTimer <= 0) {
        this._enterGreenLight();
      }
    }

    // Crab sneaking movement
    if (this.isSneaking && this.caughtStunTimer <= 0) {
      this.crabX = Math.min(this.goalX - 18, this.crabX + BALANCE.sneakyFarmer.walkSpeed * dt);
      this.stepTickTimer -= dt;
      if (this.stepTickTimer <= 0) {
        this.stepTickTimer = 0.22;
        this.app.audio?.play?.('soundHeartHit', { volume: 0.22, rate: 1.45 });
        this.app.particles?.emitBubbles?.(this.crabX - 14, this.crabY + 22, 2);
      }

      if (this.crabX >= this.goalX - 22) {
        this._triggerWin();
      }
    }
  }

  render(ctx) {
    this._renderFarmBackground(ctx);
    this._renderGoldenBroccoli(ctx);
    this._renderFarmer(ctx);
    this._renderFlashlightCone(ctx);
    this._renderCrab(ctx);
    this._renderBehaviorBubble(ctx);
    this._renderTopHud(ctx);
    this._renderHoldPrompt(ctx);
  }

  _renderFarmBackground(ctx) {
    this.app.assets.drawBackground(ctx, 'bg_farm', this.time, GAME_WIDTH, GAME_HEIGHT);

    if (this.farmerState === 'red') {
      ctx.fillStyle = 'rgba(255, 8, 68, 0.14)';
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }

    // Subtle dirt stealth path
    ctx.fillStyle = 'rgba(245, 226, 200, 0.55)';
    roundRectPath(ctx, 18, 566, GAME_WIDTH - 36, 54, 27);
    ctx.fill();
  }

  _renderGoldenBroccoli(ctx) {
    const bx = this.goalX;
    const by = this.crabY - 12;
    const pulse = 1 + Math.sin(this.time * 5) * 0.1;

    ctx.save();
    const glow = ctx.createRadialGradient(bx, by, 8, bx, by, 54 * pulse);
    glow.addColorStop(0, 'rgba(255, 209, 102, 0.92)');
    glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(bx, by, 54 * pulse, 0, Math.PI * 2);
    ctx.fill();

    const brocImg = this.app.assets.getImage('veggie_broccoli');
    ctx.drawImage(brocImg, bx - 30, by - 30, 60, 60);
    ctx.restore();
  }

  _renderFarmer(ctx) {
    const fx = 312;
    let fy = 486;
    let rot = 0;
    const id = this.currentBehavior?.id;

    if (this.farmerState === 'green') {
      if (id === 'dance') {
        rot = Math.round(Math.sin(this.time * 18)) * 0.2;
        fy += Math.abs(Math.sin(this.time * 18)) * -10;
      } else if (id === 'nap') {
        rot = 0.22 + Math.sin(this.time * 2.5) * 0.05;
        fy += 10;
      } else if (id === 'think') {
        rot = 0;
      } else if (id === 'tiktok' || id === 'slime' || id === 'threads') {
        fy += Math.abs(Math.sin(this.time * 9)) * -4;
      }
    } else if (this.farmerState === 'warning') {
      rot = Math.sin(this.time * 40) * 0.08;
    }

    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(rot);

    // Shadow
    ctx.fillStyle = 'rgba(61, 30, 54, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 42, 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    const key = this.farmerState === 'red' ? 'farmer_alert' : 'farmer_idle';
    const farmerImg = this.app.assets.getImage(key);
    ctx.drawImage(farmerImg, -42, -42, 84, 84);

    // Clean vector props per farmerBehavior during green light (zero emojis)
    if (this.farmerState === 'green') {
      if (id === 'tiktok' || id === 'slime' || id === 'threads') {
        ctx.fillStyle = '#141118';
        roundRectPath(ctx, -46, -12, 18, 28, 4);
        ctx.fill();
        ctx.fillStyle = id === 'threads' ? '#fffafb' : '#6ef3d6';
        ctx.fillRect(-43, -8, 12, 20);
        // Play triangle / screen glow
        ctx.fillStyle = id === 'slime' ? '#ff6b9d' : '#9b5de5';
        ctx.beginPath();
        ctx.moveTo(-39, -2);
        ctx.lineTo(-33, 2);
        ctx.lineTo(-39, 6);
        ctx.closePath();
        ctx.fill();
      } else if (id === 'think') {
        const floatY = Math.sin(this.time * 3) * 4;
        ctx.fillStyle = 'rgba(255, 250, 251, 0.94)';
        ctx.strokeStyle = COLORS.inkPlum;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(16, -48 + floatY, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = COLORS.accentRed;
        ctx.font = '800 13px "Baloo 2", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('?', 16, -44 + floatY);
      } else if (id === 'dance') {
        ctx.strokeStyle = '#ff6b9d';
        ctx.lineWidth = 2.5;
        for (let k = 0; k < 2; k++) {
          const arcR = 12 + k * 7 + Math.sin(this.time * 12) * 2;
          ctx.beginPath();
          ctx.arc(-36, -18, arcR, Math.PI * 0.85, Math.PI * 1.45);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(36, -18, arcR, -Math.PI * 0.45, Math.PI * 0.15);
          ctx.stroke();
        }
      } else if (id === 'nap') {
        const zShift = (this.time * 18) % 24;
        ctx.fillStyle = COLORS.inkPlum;
        ctx.font = 'bold 14px "Baloo 2", sans-serif';
        ctx.fillText('Zzz', 14, -42 - zShift);
      }
    }

    // Bold ?! warning badge above Farmer
    if (this.farmerState === 'warning') {
      const symbol = this.app.content.act1.sneakyFarmer.alertSymbol || '?!';
      const pulse = 1 + Math.sin(this.time * 24) * 0.16;
      ctx.save();
      ctx.translate(0, -64);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = COLORS.accentGold;
      ctx.strokeStyle = COLORS.accentRed;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = COLORS.accentRed;
      ctx.font = '900 20px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(symbol, 0, 1);
      ctx.restore();
    }

    ctx.restore();
  }

  _renderFlashlightCone(ctx) {
    if (this.farmerState !== 'red') return;
    ctx.save();
    const ox = 292;
    const oy = 486;
    const sweep = Math.sin(this.time * 5.5) * 22;
    const grad = ctx.createLinearGradient(ox, oy, 10, oy + 130);
    grad.addColorStop(0, 'rgba(255, 8, 68, 0.55)');
    grad.addColorStop(1, 'rgba(255, 8, 68, 0.08)');
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(12, 470 + sweep);
    ctx.lineTo(12, 650 + sweep);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  _renderCrab(ctx) {
    ctx.save();
    const isMoving = this.isSneaking && this.caughtStunTimer <= 0 && !this.won;
    const hopY = isMoving ? Math.abs(Math.sin(this.time * 15)) * -7 : 0;
    const tilt = isMoving ? Math.sin(this.time * 15) * 0.1 : 0;

    ctx.translate(this.crabX, this.crabY + hopY);
    ctx.rotate(tilt);

    // Ground shadow
    ctx.fillStyle = 'rgba(61, 30, 54, 0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 28 - hopY, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    let key = 'crab_hide';
    if (this.won) key = 'crab_happy';
    else if (this.caughtStunTimer > 0) key = 'crab_hurt';
    else if (isMoving) key = 'crab_idle';

    const img = this.app.assets.getImage(key);
    ctx.drawImage(img, -32, -32, 64, 64);

    // Extra bush leaves overlay when hidden
    if (key === 'crab_hide') {
      ctx.fillStyle = '#2b9348';
      ctx.strokeStyle = COLORS.inkPlum;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-16, 14, 12, 0, Math.PI * 2);
      ctx.arc(16, 14, 12, 0, Math.PI * 2);
      ctx.arc(0, 18, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  _renderBehaviorBubble(ctx) {
    if (this.farmerState !== 'green' || !this.currentBehavior) return;
    ctx.save();
    const bx = 24;
    const bw = 276;
    const by = 290;
    const bh = 74;

    ctx.fillStyle = 'rgba(255, 253, 247, 0.96)';
    ctx.strokeStyle = '#5c3416';
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, bx, by, bw, bh, 18);
    ctx.fill();
    ctx.stroke();

    // Comic bubble tail pointing to Farmer
    ctx.fillStyle = 'rgba(255, 253, 247, 0.96)';
    ctx.beginPath();
    ctx.moveTo(255, by + bh - 2);
    ctx.lineTo(286, by + bh + 22);
    ctx.lineTo(282, by + bh - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Only the funny quote in cute handwritten Mali font (no redundant label line!)
    ctx.fillStyle = COLORS.inkPlum;
    ctx.font = '600 14px "Mali", cursive, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const words = this.currentBehavior.quote.split(' ');
    const lines = [];
    let cur = '';
    for (const w of words) {
      const t = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(t).width > bw - 28 && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = t;
      }
    }
    if (cur) lines.push(cur);
    const startY = by + bh / 2 - ((lines.length - 1) * 18) / 2;
    lines.forEach((l, i) => ctx.fillText(l, bx + bw / 2, startY + i * 18));
    ctx.restore();
  }

  _renderTopHud(ctx) {
    const progress = Math.max(0, Math.min(1, (this.crabX - this.startX) / (this.goalX - 22 - this.startX)));
    const orbColor = this.farmerState === 'red'
      ? COLORS.accentRed
      : this.farmerState === 'warning'
        ? COLORS.accentGold
        : COLORS.veggieGreen;

    drawWoodenProgressBar(ctx, {
      x: 34,
      y: 56,
      w: GAME_WIDTH - 68,
      h: 40,
      progress,
      iconImg: this.app.assets.getImage('veggie_broccoli'),
      rightOrbColor: orbColor,
      time: this.time
    });
  }

  _renderHoldPrompt() {
    // VisualCoach handles initial hold prompt; hide text once player starts sneaking
  }

  exit() {
    this.app.ui?.coach?.hideGesture?.();
    this.app.ui?.coach?.hideBasket?.();
    for (const unsub of this.unsubs) unsub?.();
    this.unsubs = [];
    for (const id of this.timers) clearTimeout(id);
    this.timers = [];
    this.app.ui?.dialog?.hide?.();
    this.app.ui?.memePopup?.hide?.();
    if (this.app.uiLayer) this.app.uiLayer.innerHTML = '';
  }
}
