import {
  GAME_WIDTH,
  GAME_HEIGHT,
  MOBILE_Y_OFFSET,
  COLORS,
  SCENE_KEYS,
  BALANCE
} from '../../config/gameConfig.js';
import { drawWoodenProgressBar } from '../../ui/GameWidgets.js';

const TRAJECTORIES = ['zigzag', 'spiral', 'leaf', 'wave'];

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

export class CatchVeggiesScene {
  constructor(app) {
    this.app = app;
    this.unsubs = [];
    this.timers = [];
    this.paused = false;
    this.won = false;
    this.transitioned = false;

    this.score = 0;
    this.combo = 0;
    this.time = 0;
    this.spawnTimer = 0.45;
    this.shimmerPhase = 0;

    this.playerX = GAME_WIDTH / 2;
    this.playerY = BALANCE.catchVeggies.playerY;
    this.targetX = GAME_WIDTH / 2;
    this.targetY = BALANCE.catchVeggies.playerY;
    this.playerScale = 1;
    this.crabHurtTimer = 0;
    this.crabHappyTimer = 0;
    this.isDraggingLower = false;
    this.hasInteracted = false;

    this.items = [];
    this.floatingTexts = [];
    this.flyingOrbs = [];
    this.bannerText = '';
    this.bannerTimer = 0;
    this.bannerColor = COLORS.accentGold;
  }

  enter() {
    this.paused = false;
    this.won = false;
    this.transitioned = false;
    this.score = 0;
    this.combo = 0;
    this.time = 0;
    this.spawnTimer = 0.65;
    this.items = [];
    this.floatingTexts = [];
    this.flyingOrbs = [];
    this.bannerText = '';
    this.bannerTimer = 0;
    this.hasInteracted = false;

    this.app.audio?.playBgm?.('musicAct1');
    this.app.ui?.coach?.showGesture?.({
      mode: 'drag-x',
      label: this.app.content.act1.catchVeggies.instruction || 'Kéo để hứng',
      x: GAME_WIDTH / 2,
      y: 746
    });

    const updateTargetFromPointer = (pos) => {
      if (this.won || this.paused) return;
      if (pos.y >= GAME_HEIGHT * 0.45 || this.isDraggingLower) {
        if (!this.hasInteracted) {
          this.hasInteracted = true;
          this.app.ui?.coach?.hideGesture?.();
        }
        this.targetX = Math.max(38, Math.min(GAME_WIDTH - 38, pos.x));
        const offsetY = pos.y - MOBILE_Y_OFFSET;
        this.targetY = Math.min(BALANCE.catchVeggies.playerY, Math.max(430, offsetY));
      }
    };

    this.unsubs.push(
      this.app.input.onPointerDown((pos) => {
        if (this.won || this.paused) return;
        if (pos.y >= GAME_HEIGHT * 0.45) {
          this.isDraggingLower = true;
          updateTargetFromPointer(pos);
        }
      }),
      this.app.input.onPointerMove((pos) => {
        if (this.app.input.pointer.isDown && (this.isDraggingLower || pos.y >= GAME_HEIGHT * 0.45)) {
          this.isDraggingLower = true;
          updateTargetFromPointer(pos);
        }
      }),
      this.app.input.onPointerUp(() => {
        this.isDraggingLower = false;
        this.targetY = BALANCE.catchVeggies.playerY;
      })
    );
  }

  pause() {
    this.paused = true;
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

  _pickRandom(arr) {
    if (!Array.isArray(arr) || arr.length === 0) return '';
    return arr[Math.floor(Math.random() * arr.length)];
  }

  _spawnItem() {
    const roll = Math.random();
    let kind = 'lettuce';
    let spriteKey = 'veggie_lettuce';
    let value = BALANCE.catchVeggies.normalValue;
    let isGood = true;
    let isSnack = false;
    let isTrap = false;
    let trapVariant = 'bomb';

    if (roll < 0.24) {
      kind = 'trap';
      isGood = false;
      isTrap = true;
      const trapRoll = Math.random();
      if (trapRoll < 0.45) {
        trapVariant = 'bomb';
        spriteKey = 'trap_bomb';
      } else if (trapRoll < 0.75) {
        trapVariant = 'chili';
        spriteKey = null;
      } else {
        trapVariant = 'meme';
        spriteKey = null;
      }
    } else if (roll < 0.35) {
      isSnack = true;
      value = BALANCE.catchVeggies.snackBonus;
      if (Math.random() < 0.5) {
        kind = 'oreo';
        spriteKey = 'snack_oreo';
      } else {
        kind = 'yogurt';
        spriteKey = 'snack_yogurt';
      }
    } else if (roll < 0.6) {
      kind = 'lettuce';
      spriteKey = 'veggie_lettuce';
    } else if (roll < 0.82) {
      kind = 'carrot';
      spriteKey = 'veggie_carrot';
    } else {
      kind = 'heart';
      spriteKey = null;
    }

    const trajectory = TRAJECTORIES[Math.floor(Math.random() * TRAJECTORIES.length)];
    const margin = 46;
    const baseX = margin + Math.random() * (GAME_WIDTH - margin * 2);
    const difficultyBoost = Math.min(65, this.score * 2);

    this.items.push({
      kind,
      spriteKey,
      value,
      isGood,
      isSnack,
      isTrap,
      trapVariant,
      memeData: trapVariant === 'meme' ? this.app.assets.getRandomMeme() : null,
      trajectory,
      baseX,
      x: baseX,
      y: 145,
      anchorY: 145,
      age: 0,
      speedY: (isSnack ? 132 : isTrap ? 136 : 112) + Math.random() * 34 + Math.min(35, this.score * 1.2),
      amp: 24 + Math.random() * 24,
      freq: 2.8 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
      radius: isSnack ? 25 : 23,
      rotation: 0,
      trail: []
    });
  }

  _updateItemMotion(item, dt) {
    item.age += dt;
    item.anchorY += item.speedY * dt;

    let offsetX = 0;
    let offsetY = 0;

    if (item.trajectory === 'zigzag') {
      // Sharp triangular-like sine wave for clear zigzag motion
      const tri = (2 / Math.PI) * Math.asin(Math.sin(item.age * item.freq * 1.35 + item.phase));
      offsetX = tri * item.amp * 1.25;
      item.rotation = tri * 0.25;
    } else if (item.trajectory === 'spiral') {
      const angle = item.age * item.freq * 1.9 + item.phase;
      const r = item.amp * 0.85;
      offsetX = Math.cos(angle) * r;
      offsetY = Math.sin(angle) * (r * 0.42);
      item.rotation = angle * 0.4;
    } else if (item.trajectory === 'leaf') {
      const sway = Math.sin(item.age * 2.5 + item.phase);
      offsetX = sway * item.amp * 1.35;
      offsetY = Math.abs(sway) * 8;
      item.rotation = sway * 0.55;
    } else {
      // 'wave': smooth cosine wave
      offsetX = Math.cos(item.age * item.freq + item.phase) * item.amp * 1.15;
      item.rotation = Math.sin(item.age * item.freq + item.phase) * 0.22;
    }

    item.x = Math.max(28, Math.min(GAME_WIDTH - 28, item.baseX + offsetX));
    item.y = item.anchorY + offsetY;

    if (item.trail.length === 0 || Math.hypot(item.x - item.trail[item.trail.length - 1].x, item.y - item.trail[item.trail.length - 1].y) > 9) {
      item.trail.push({ x: item.x, y: item.y });
      if (item.trail.length > 7) item.trail.shift();
    }
  }

  _handleCatch(item) {
    const content = this.app.content.act1.catchVeggies;
    const targetScore = BALANCE.catchVeggies.targetScore;

    if (item.isTrap) {
      const penalty = item.trapVariant === 'chili' ? 1 : BALANCE.catchVeggies.trapPenalty;
      this.score = Math.max(0, this.score - penalty);
      this.combo = 0;
      this.crabHurtTimer = 0.65;
      this.playerScale = 0.86;

      this._shake(8, 0.25);
      this.app.audio?.play?.('soundTrollHit');
      this.app.particles?.emitBurst?.(item.x, item.y, {
        count: 14,
        colors: ['#ff0844', '#141118', '#ffd166'],
        shape: 'shard'
      });

      const taunt = this._pickRandom(content.goatBombTaunts);
      this.app.ui?.memePopup?.show?.({ caption: taunt, duration: 1200, shake: false });
      return;
    }

    // Good catch (veggie, heart, or bonus snack)
    this.combo += 1;
    this.crabHappyTimer = 0.35;
    this.playerScale = 1.18;

    if (this.combo >= BALANCE.catchVeggies.comboAchievementTarget) {
      this.app.state?.recordCombo?.(this.combo);
    }

    const prevScore = this.score;
    this.score = Math.min(targetScore, this.score + item.value);

    if (item.isSnack) {
      this.app.audio?.play?.('soundHeal');
      this.app.particles?.emitSparkles?.(item.x, item.y, 18, COLORS.accentGold);
      this.app.particles?.emitHearts?.(item.x, item.y, 8);
    } else {
      this.app.audio?.play?.('soundHeartHit');
      this.app.particles?.emitSparkles?.(item.x, item.y, 8, COLORS.accentGold);
      this.app.particles?.emitHearts?.(item.x, item.y, 7);
    }

    // Visual flying energy orb up to the wooden HUD bar
    const filledRatio = Math.min(1, this.score / targetScore);
    const barX = 70 + filledRatio * 255;
    this.flyingOrbs.push({
      x: item.x,
      y: item.y,
      startX: item.x,
      startY: item.y,
      endX: barX,
      endY: 76,
      t: 0,
      duration: 0.34,
      color: item.isSnack ? COLORS.accentGold : COLORS.accentPink
    });

    if (prevScore < targetScore && this.score >= targetScore) {
      this._triggerWin();
    }
  }

  _showBanner(text, color = COLORS.accentGold, duration = 1.6) {
    this.bannerText = text;
    this.bannerColor = color;
    this.bannerTimer = duration;
  }

  _addFloatingText(text, x, y, color) {
    this.floatingTexts.push({
      text,
      x,
      y,
      vy: -55,
      life: 0.85,
      maxLife: 0.85,
      color
    });
  }

  _triggerWin() {
    if (this.won) return;
    this.won = true;
    this.crabHurtTimer = 0;
    this.crabHappyTimer = 5;
    this.app.state?.recordCombo?.(this.combo);

    this.app.audio?.play?.('soundEnergyFull');
    this.app.particles?.emitConfetti?.(GAME_WIDTH / 2, 260, 42);
    this.app.particles?.emitHearts?.(this.playerX, this.playerY - 30, 18);

    // Burst remaining falling items into cute sparkles
    for (const item of this.items) {
      this.app.particles?.emitSparkles?.(item.x, item.y, 6, COLORS.accentPink);
    }
    this.items = [];

    this.app.ui?.coach?.hideGesture?.();
    const timerId = setTimeout(() => {
      if (this.app.ui?.coach?.showBasketCollect) {
        this.app.ui.coach.showBasketCollect({
          collectedCount: 1,
          spriteKey: 'veggie_lettuce',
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
    this.app.scenes.goTo(SCENE_KEYS.CARROT_200IQ);
  }

  update(dt) {
    if (this.paused) return;
    this.time += dt;
    this.shimmerPhase = (this.shimmerPhase + dt * 1.45) % 2;

    if (this.crabHurtTimer > 0) this.crabHurtTimer = Math.max(0, this.crabHurtTimer - dt);
    if (this.crabHappyTimer > 0) this.crabHappyTimer = Math.max(0, this.crabHappyTimer - dt);
    if (this.bannerTimer > 0) this.bannerTimer = Math.max(0, this.bannerTimer - dt);

    // Smoothly follow pointer target
    const lerp = Math.min(1, dt * 18);
    this.playerX += (this.targetX - this.playerX) * lerp;
    this.playerY += (this.targetY - this.playerY) * lerp;
    this.playerScale += (1 - this.playerScale) * Math.min(1, dt * 12);

    // Update flying energy orbs
    for (let i = this.flyingOrbs.length - 1; i >= 0; i--) {
      const orb = this.flyingOrbs[i];
      orb.t += dt / orb.duration;
      if (orb.t >= 1) {
        this.flyingOrbs.splice(i, 1);
      } else {
        const ease = 1 - Math.pow(1 - orb.t, 2);
        orb.x = orb.startX + (orb.endX - orb.startX) * ease;
        orb.y = orb.startY + (orb.endY - orb.startY) * ease - Math.sin(orb.t * Math.PI) * 32;
      }
    }

    // Update floating score texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      ft.y += ft.vy * dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    if (this.won || !this.hasInteracted) return;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this._spawnItem();
      const speedUp = Math.min(0.22, this.score * 0.008);
      this.spawnTimer = Math.max(0.62, BALANCE.catchVeggies.spawnInterval - speedUp);
    }

    const basketX = this.playerX;
    const basketY = this.playerY - 12;
    const catchRadiusX = 44;
    const catchRadiusY = 34;

    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      this._updateItemMotion(item, dt);

      const dx = Math.abs(item.x - basketX);
      const dy = Math.abs(item.y - basketY);
      if (dx < catchRadiusX + item.radius * 0.4 && dy < catchRadiusY + item.radius * 0.4) {
        this.items.splice(i, 1);
        this._handleCatch(item);
        continue;
      }

      if (item.y > GAME_HEIGHT + 40) {
        // Missing a normal good veggie/heart resets combo
        if (item.isGood && !item.isSnack) {
          this.combo = 0;
        }
        this.items.splice(i, 1);
      }
    }
  }

  render(ctx) {
    this._renderBackground(ctx);
    this._renderLowerDragHint(ctx);
    this._renderItems(ctx);
    this._renderPlayer(ctx);
    this._renderFlyingOrbs(ctx);
    this._renderFloatingTexts(ctx);
    this._renderTopHud(ctx);
    this._renderBanner(ctx);
    if (this.won) this._renderWinOverlay(ctx);
  }

  _renderBackground(ctx) {
    this.app.assets.drawBackground(ctx, 'bg_garden', this.time, GAME_WIDTH, GAME_HEIGHT);
  }

  _renderLowerDragHint(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 250, 251, 0.25)';
    roundRectPath(ctx, 18, GAME_HEIGHT - 110, GAME_WIDTH - 36, 84, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 6]);
    roundRectPath(ctx, 18, GAME_HEIGHT - 110, GAME_WIDTH - 36, 84, 24);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  _renderItems(ctx) {
    for (const item of this.items) {
      // Motion trail dots so trajectory is extra readable
      for (let t = 0; t < item.trail.length; t++) {
        const pt = item.trail[t];
        const alpha = ((t + 1) / (item.trail.length + 1)) * 0.35;
        ctx.fillStyle = item.isTrap
          ? `rgba(255, 8, 68, ${alpha})`
          : item.isSnack
            ? `rgba(255, 209, 102, ${alpha + 0.15})`
            : `rgba(255, 107, 157, ${alpha})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.5 + t * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.translate(item.x, item.y);
      ctx.rotate(item.rotation);

      if (item.isSnack) {
        // Golden glowing halo for rare Oreo / Yogurt
        const pulse = 1 + Math.sin(this.time * 8) * 0.12;
        const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 34 * pulse);
        glow.addColorStop(0, 'rgba(255, 209, 102, 0.85)');
        glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 34 * pulse, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.isTrap) {
        ctx.fillStyle = 'rgba(255, 8, 68, 0.18)';
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fill();
      }

      if (item.kind === 'heart') {
        this._drawGlowingHeart(ctx, 0, 0, 19);
      } else if (item.trapVariant === 'chili' && item.isTrap) {
        ctx.fillStyle = '#fff0f3';
        ctx.strokeStyle = COLORS.accentRed;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Vector spicy chili icon
        ctx.fillStyle = '#ff0844';
        ctx.beginPath();
        ctx.ellipse(-2, 3, 11, 5.5, -0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#2d6a4f';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(6, -3);
        ctx.quadraticCurveTo(10, -10, 14, -7);
        ctx.stroke();
      } else if (item.trapVariant === 'meme' && item.isTrap && item.memeData?.image) {
        ctx.beginPath();
        ctx.arc(0, 0, 23, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(item.memeData.image, -23, -23, 46, 46);
      } else if (item.spriteKey) {
        const img = this.app.assets.getImage(item.spriteKey);
        const size = item.isSnack ? 50 : 46;
        ctx.drawImage(img, -size / 2, -size / 2, size, size);
      }

      if (item.trapVariant === 'meme' && item.isTrap) {
        ctx.restore();
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.strokeStyle = COLORS.accentRed;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 23, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  _drawGlowingHeart(ctx, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, size * 1.6);
    glow.addColorStop(0, 'rgba(255, 8, 68, 0.45)');
    glow.addColorStop(1, 'rgba(255, 107, 157, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, size * 1.6, 0, Math.PI * 2);
    ctx.fill();

    const s = size * 0.72;
    ctx.fillStyle = COLORS.accentRed;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, s);
    ctx.bezierCurveTo(-s * 1.65, -s * 0.15, -s * 0.95, -s * 1.55, 0, -s * 0.48);
    ctx.bezierCurveTo(s * 0.95, -s * 1.55, s * 1.65, -s * 0.15, 0, s);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _renderPlayer(ctx) {
    ctx.save();
    ctx.translate(this.playerX, this.playerY);
    ctx.scale(this.playerScale, 2 - this.playerScale);

    // Shadow
    ctx.fillStyle = 'rgba(61, 30, 54, 0.15)';
    ctx.beginPath();
    ctx.ellipse(0, 34, 38, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute Crab sprite
    const crabKey = this.crabHurtTimer > 0
      ? 'crab_hurt'
      : this.crabHappyTimer > 0
        ? 'crab_happy'
        : 'crab_idle';
    const crabImg = this.app.assets.getImage(crabKey);
    ctx.drawImage(crabImg, -36, -24, 72, 72);

    // Cute pastel basket held above Crab's claws
    ctx.fillStyle = '#ffe5b4';
    ctx.strokeStyle = COLORS.inkPlum;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-40, -14);
    ctx.lineTo(40, -14);
    ctx.lineTo(31, 14);
    ctx.lineTo(-31, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Basket weave rim & vector heart emblem
    ctx.fillStyle = COLORS.accentPink;
    roundRectPath(ctx, -43, -20, 86, 10, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ff0844';
    ctx.beginPath();
    ctx.arc(-3.5, -1, 4, 0, Math.PI * 2);
    ctx.arc(3.5, -1, 4, 0, Math.PI * 2);
    ctx.moveTo(-7.5, 0);
    ctx.lineTo(0, 8);
    ctx.lineTo(7.5, 0);
    ctx.fill();

    ctx.restore();
  }

  _renderFlyingOrbs(ctx) {
    for (const orb of this.flyingOrbs) {
      ctx.save();
      ctx.fillStyle = orb.color;
      ctx.shadowColor = orb.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _renderFloatingTexts(ctx) {
    for (const ft of this.floatingTexts) {
      const alpha = Math.max(0, ft.life / ft.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '800 18px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  _renderTopHud(ctx) {
    const targetScore = BALANCE.catchVeggies.targetScore;
    drawWoodenProgressBar(ctx, {
      x: 34,
      y: 56,
      w: GAME_WIDTH - 68,
      h: 40,
      progress: this.score / targetScore,
      iconImg: this.app.assets.getImage('veggie_lettuce'),
      time: this.time
    });
  }

  _renderBanner(ctx) {
    if (this.bannerTimer <= 0 || !this.bannerText) return;
    const alpha = Math.min(1, this.bannerTimer * 2);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(255, 250, 251, 0.95)';
    ctx.strokeStyle = this.bannerColor;
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, 28, 184, GAME_WIDTH - 56, 38, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = COLORS.inkPlum;
    ctx.font = '700 13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.bannerText, GAME_WIDTH / 2, 203);
    ctx.restore();
  }

  _renderWinOverlay() {
    // Celebrated visually via particles and VisualCoach basket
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
