import {
  GAME_WIDTH,
  GAME_HEIGHT,
  MOBILE_Y_OFFSET,
  COLORS,
  SCENE_KEYS,
  BALANCE
} from '../../config/gameConfig.js';
import { ICONS } from '../../ui/Icons.js';

/**
 * Màn 2.1: Boss Fight — Trái Tim Hắc Hóa (4 Phase + Skill Bão Rau + Chơi Bẩn + QTE Kết Liễu)
 */
export class BossFightScene {
  constructor(app) {
    this.app = app;
    this.content = null;
    this.cfg = BALANCE.bossFight;

    this.paused = false;
    this.phase = 1;
    this.state = 'warning'; // 'warning' | 'combat' | 'qte' | 'shards' | 'done'
    this.warningTimer = 0;
    this.phase1Elapsed = 0;
    this.phase1Recorded = false;
    this.elapsed = 0;

    this.player = {
      x: 195,
      y: 680,
      targetX: 195,
      targetY: 680,
      hp: 3,
      maxHp: 3,
      iFrames: 0,
      hurtTimer: 0,
      fireTimer: 0,
      skillCharge: 0,
      skillActiveTimer: 0,
      reverseWarningTimer: 0,
      reverseActiveTimer: 0,
      pointerEngaged: false
    };

    this.boss = {
      x: 195,
      y: 205,
      homeY: 205,
      hp: 130,
      maxHp: 130,
      radius: 56,
      hitFlashTimer: 0,
      shakeTimer: 0,
      moveMode: 'figure8',
      moveTimer: 0,
      pauseTimer: 0,
      dashState: null,
      teleportTimer: 4.5,
      teleportFlash: 0,
      attackTimer: 1.1,
      laserTimer: 3.4,
      dirtyTrickTimer: 2.6,
      dirtyTrickIdx: 0,
      radialOffset: 0,
      pantTimer: 0,
      qteTaps: 0,
      qteTapFlash: 0
    };

    this.playerBullets = [];
    this.bossBullets = [];
    this.lasers = [];
    this.trollBullets = [];
    this.shards = [];
    this.stickers = [];

    this.tauntBubble = { text: '', timer: 0 };
    this.localShakeTimer = 0;
    this.localShakeIntensity = 0;
    this.localFlashTimer = 0;
    this.localFlashColor = '#ffffff';
    this.glitchSoundTimer = 0;
    this.shardsDelayTimer = 0;
    this.dialogTriggered = false;
    this.transitioned = false;
    this._lastHitSoundAt = 0;

    this.dom = {};
    this._timers = new Set();
    this._unsubTap = null;
    this._unsubDown = null;
  }

  enter(params = {}) {
    this.content = this.app.content.act2.bossFight;
    this.cfg = BALANCE.bossFight;
    const rawPhase = Number(params.startPhase) || 1;
    const startPhase = Math.max(1, Math.min(4, Math.floor(rawPhase)));

    this.paused = false;
    this.elapsed = 0;
    this.phase1Elapsed = 0;
    this.phase1Recorded = false;
    this.dialogTriggered = false;
    this.transitioned = false;

    this.player = {
      x: 195,
      y: 680,
      targetX: 195,
      targetY: 680,
      hp: this.cfg.playerMaxHp,
      maxHp: this.cfg.playerMaxHp,
      iFrames: 0,
      hurtTimer: 0,
      fireTimer: 0,
      skillCharge: 0,
      skillActiveTimer: 0,
      reverseWarningTimer: 0,
      reverseActiveTimer: 0,
      pointerEngaged: false
    };

    this.playerBullets = [];
    this.bossBullets = [];
    this.lasers = [];
    this.trollBullets = [];
    this.shards = [];
    this._clearStickers();

    this._buildHud();
    this._bindInputs();

    if (startPhase === 1) {
      this.phase = 1;
      this.state = 'warning';
      this.warningTimer = this.cfg.warningSeconds;
      this.boss.hp = this.cfg.phase1Hp;
      this.boss.maxHp = this.cfg.phase1Hp;
      this.boss.x = 195;
      this.boss.y = -90;
      this.app.audio.stopBgm();
      this.app.audio.play('soundBossWarning');
      this._setWarningVisible(true);
    } else {
      this._setWarningVisible(false);
      this.app.audio.playBgm('musicBoss');
      if (startPhase === 4) {
        this.boss.x = 195;
        this.boss.y = 290;
      }
      this._enterPhase(startPhase);
    }

    this._syncHud();
  }

  pause() {
    this.paused = true;
  }

  resume(result = {}) {
    this.paused = false;
    if (result?.healed) {
      this.player.hp = this.cfg.playerMaxHp;
      this.player.iFrames = 1.8;
      this.player.hurtTimer = 0;
      this.bossBullets = this.bossBullets.filter(
        (b) => Math.hypot(b.x - this.player.x, b.y - this.player.y) > 140
      );
      this.trollBullets = this.trollBullets.filter(
        (b) => Math.hypot(b.x - this.player.x, b.y - this.player.y) > 140
      );
      this._showToast(this.content.healedBanner, '#38b000', 2200);
      this._syncHud();
    }
  }

  exit() {
    for (const id of this._timers) clearTimeout(id);
    this._timers.clear();

    this._unsubTap?.();
    this._unsubTap = null;
    this._unsubDown?.();
    this._unsubDown = null;

    this._clearStickers();
    this.app.ui?.dialog?.hide?.();
    this.app.ui?.memePopup?.hide?.();

    if (this.dom.root) {
      this.dom.root.remove();
    }
    this.dom = {};
    this.playerBullets = [];
    this.bossBullets = [];
    this.lasers = [];
    this.trollBullets = [];
    this.shards = [];
  }

  _setTimeout(fn, ms) {
    const id = setTimeout(() => {
      this._timers.delete(id);
      fn();
    }, ms);
    this._timers.add(id);
    return id;
  }

  _buildHud() {
    const root = document.createElement('div');
    root.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;';

    const warningOverlay = document.createElement('div');
    warningOverlay.style.cssText = `
      position:absolute;inset:0;display:none;align-items:center;justify-content:center;
      border:6px solid #ff0844;box-shadow:inset 0 0 38px rgba(255,8,68,0.65);
      background:rgba(26,16,37,0.35);pointer-events:none;z-index:20;
    `;
    const warningBanner = document.createElement('div');
    warningBanner.textContent = this.content.warningText;
    warningBanner.style.cssText = `
      width:100%;padding:14px 10px;text-align:center;
      background:linear-gradient(90deg,rgba(255,8,68,0.95),rgba(155,93,229,0.95),rgba(255,8,68,0.95));
      color:#fffafb;font-weight:900;font-size:16px;letter-spacing:0.6px;
      border-top:2px solid #ffd166;border-bottom:2px solid #ffd166;
      box-shadow:0 8px 26px rgba(255,8,68,0.55);
    `;
    warningOverlay.appendChild(warningBanner);

    const reverseBanner = document.createElement('div');
    reverseBanner.textContent = this.content.phase3.reverseBanner;
    reverseBanner.style.cssText = `
      position:absolute;left:16px;right:16px;top:128px;display:none;
      padding:10px 12px;border-radius:14px;text-align:center;
      background:rgba(255,209,102,0.95);color:#1a1025;font-weight:900;font-size:15px;
      border:2.5px solid #ff0844;box-shadow:0 8px 22px rgba(255,209,102,0.5);z-index:18;
    `;

    const toastEl = document.createElement('div');
    toastEl.style.cssText = `
      position:absolute;left:22px;right:22px;top:132px;display:none;
      padding:10px 14px;border-radius:16px;text-align:center;
      background:rgba(255,250,251,0.95);color:#3d1e36;font-weight:900;font-size:13px;
      border:2px solid #38b000;box-shadow:0 10px 24px rgba(26,16,37,0.35);z-index:22;
    `;

    const stickerHint = document.createElement('div');
    stickerHint.textContent = this.content.phase3.stickerSwipeHint;
    stickerHint.style.cssText = `
      position:absolute;left:18px;right:18px;bottom:104px;display:none;
      padding:7px 12px;border-radius:999px;text-align:center;
      background:rgba(26,16,37,0.82);color:#ffd166;font-weight:800;font-size:12px;
      border:1.5px solid #ffd166;z-index:19;
    `;

    const skillBtn = document.createElement('button');
    skillBtn.type = 'button';
    skillBtn.style.cssText = `
      position:absolute;right:24px;bottom:20px;min-width:128px;padding:8px 14px;
      border-radius:4px;border:2.5px solid #ff9f1c;
      background:#000000;
      color:#ff9f1c;font-family:var(--font-retro);font-weight:700;font-size:13px;letter-spacing:0.6px;
      pointer-events:auto;display:flex;flex-direction:column;align-items:center;gap:5px;
      transition:transform 0.12s ease, border-color 0.2s ease, background 0.2s ease;
      z-index:16;touch-action:manipulation;
    `;
    const skillLabel = document.createElement('span');
    skillLabel.style.cssText = 'display:inline-flex;align-items:center;gap:5px;';
    skillLabel.innerHTML = `${ICONS.bolt}<span>BÃO RAU</span>`;
    const skillTrack = document.createElement('div');
    skillTrack.style.cssText = 'width:98px;height:6px;background:rgba(255,255,255,0.18);overflow:hidden;';
    const skillFill = document.createElement('div');
    skillFill.style.cssText = 'width:0%;height:100%;background:#ff9f1c;transition:width 0.1s linear;';
    skillTrack.appendChild(skillFill);
    skillBtn.appendChild(skillLabel);
    skillBtn.appendChild(skillTrack);

    skillBtn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      this._activateSkill();
    });

    root.appendChild(warningOverlay);
    root.appendChild(reverseBanner);
    root.appendChild(toastEl);
    root.appendChild(stickerHint);
    root.appendChild(skillBtn);
    this.app.uiLayer.appendChild(root);

    this.dom = {
      root,
      warningOverlay,
      warningBanner,
      reverseBanner,
      toastEl,
      stickerHint,
      skillBtn,
      skillFill
    };
  }

  _bindInputs() {
    this._unsubDown = this.app.input.onPointerDown(() => {
      if (this.paused) return;
      if (this.state === 'combat') {
        this.player.pointerEngaged = true;
      }
      if (this.state === 'qte') {
        this._handleQteTap();
      }
    });
  }

  _setWarningVisible(visible) {
    if (!this.dom.warningOverlay) return;
    this.dom.warningOverlay.style.display = visible ? 'flex' : 'none';
  }

  _showToast(text, borderColor = '#38b000', duration = 2000) {
    if (!this.dom.toastEl) return;
    this.dom.toastEl.textContent = text;
    this.dom.toastEl.style.borderColor = borderColor;
    this.dom.toastEl.style.display = 'block';
    this._setTimeout(() => {
      if (this.dom.toastEl) this.dom.toastEl.style.display = 'none';
    }, duration);
  }

  _syncHud() {
    if (!this.dom.skillBtn) return;
    const pct = Math.max(0, Math.min(100, (this.player.skillCharge / this.cfg.skillChargeMax) * 100));
    this.dom.skillFill.style.width = `${pct.toFixed(1)}%`;

    const ready = pct >= 100 && this.state === 'combat';
    this.dom.skillBtn.style.display = this.state === 'combat' ? 'flex' : 'none';
    this.dom.skillBtn.disabled = !ready;
    this.dom.skillBtn.style.opacity = ready ? '1' : '0.68';
    this.dom.skillBtn.style.background = ready ? '#ff9f1c' : '#000000';
    this.dom.skillBtn.style.color = ready ? '#000000' : '#ff9f1c';
    this.dom.skillBtn.style.borderColor = ready ? '#ffd166' : '#ff9f1c';
    this.dom.skillBtn.style.boxShadow = ready ? '0 0 18px rgba(255,209,102,0.75)' : 'none';
    this.dom.skillBtn.style.transform = ready ? 'scale(1.05)' : 'scale(1)';

    if (this.dom.stickerHint) {
      this.dom.stickerHint.style.display = this.stickers.length > 0 && this.state === 'combat' ? 'block' : 'none';
    }
  }

  _showTaunt(text, duration = 2.8) {
    if (!text) return;
    this.tauntBubble.text = text;
    this.tauntBubble.timer = duration;
  }

  _enterPhase(phaseNum) {
    this.phase = phaseNum;
    this.bossBullets = [];
    this.lasers = [];
    this.trollBullets = [];
    this.player.reverseWarningTimer = 0;
    this.player.reverseActiveTimer = 0;
    if (this.dom.reverseBanner) this.dom.reverseBanner.style.display = 'none';

    if (phaseNum === 1) {
      this.state = 'combat';
      this.boss.hp = this.cfg.phase1Hp;
      this.boss.maxHp = this.cfg.phase1Hp;
      this.boss.x = 195;
      this.boss.y = 195;
      this.boss.homeY = 195;
      this.boss.moveMode = 'figure8';
      this.boss.moveTimer = 0;
      this.boss.pauseTimer = 0.2;
      this.boss.teleportTimer = 4.2;
      this.boss.attackTimer = 1.0;
      this.phase1Elapsed = 0;
      this._showTaunt(this.content.phase1.intro, 3.0);
    } else if (phaseNum === 2) {
      this.state = 'combat';
      this.boss.hp = this.cfg.phase2Hp;
      this.boss.maxHp = this.cfg.phase2Hp;
      this.boss.x = 195;
      this.boss.y = 200;
      this.boss.homeY = 200;
      this.boss.dashState = null;
      this.boss.attackTimer = 0.9;
      this.boss.laserTimer = 3.2;
      this.boss.moveTimer = 0;
      this._showTaunt(this.content.phase2.intro, 3.2);
    } else if (phaseNum === 3) {
      this.state = 'combat';
      this.boss.hp = this.cfg.phase3Hp;
      this.boss.maxHp = this.cfg.phase3Hp;
      this.boss.x = 195;
      this.boss.y = 200;
      this.boss.homeY = 200;
      this.boss.attackTimer = 1.0;
      this.boss.dirtyTrickTimer = 2.2;
      this.boss.dirtyTrickIdx = 0;
      this.boss.moveTimer = 0;
      this._showTaunt(this.content.phase3.intro, 3.2);
    } else if (phaseNum === 4) {
      this.state = 'qte';
      this.boss.hp = 0;
      this.boss.maxHp = 1;
      this.boss.qteTaps = 0;
      this.boss.qteTapFlash = 0;
      this.glitchSoundTimer = 0.2;
      this._clearStickers();
      this.tauntBubble.timer = 0;
    }

    this._syncHud();
  }

  _activateSkill() {
    if (this.paused || this.state !== 'combat') return;
    if (this.player.skillCharge < this.cfg.skillChargeMax) return;

    this.player.skillCharge = 0;
    this.player.skillActiveTimer = this.cfg.skillDuration;
    this.app.audio.play('soundBossSkill');
    this._triggerShake(6, 0.35);
    this._triggerFlash('#d8f3dc', 0.14);

    for (const b of this.bossBullets) {
      this.app.particles.emitSparkles(b.x, b.y, 4, '#38b000');
    }
    for (const tb of this.trollBullets) {
      this.app.particles.emitSparkles(tb.x, tb.y, 6, '#ffd166');
    }
    this.bossBullets = [];
    this.lasers = [];
    this.trollBullets = [];
    this._clearStickers();
    this._syncHud();
  }

  _handleQteTap() {
    if (this.state !== 'qte' || this.paused) return;
    this.boss.qteTaps += 1;
    this.boss.qteTapFlash = 0.1;
    this.boss.hitFlashTimer = 0.05;
    this.boss.shakeTimer = 0.12;

    this.app.audio.play('soundBossHit');
    this._triggerShake(4, 0.1);
    this.app.particles.emitSparkles(this.boss.x, this.boss.y, 10, '#ff6b9d');

    if (this.boss.qteTaps >= this.cfg.phase4QteTaps) {
      this._shatterToShards();
    }
  }

  _shatterToShards() {
    this.state = 'shards';
    this.shardsDelayTimer = 0;
    this.app.audio.stopBgm();
    this.app.audio.play('soundVictory');
    this._triggerFlash('#ffffff', 0.36);
    this._triggerShake(9, 0.4);
    this.app.particles.emitHearts(this.boss.x, this.boss.y, 26);
    this.app.particles.emitSparkles(this.boss.x, this.boss.y, 22, '#ffd166');

    const offsets = [
      { vx: -68, vy: -110, rot: -0.4, landX: 118, landY: 540 },
      { vx: 0, vy: -140, rot: 0.15, landX: 195, landY: 560 },
      { vx: 68, vy: -105, rot: 0.45, landX: 272, landY: 538 }
    ];
    this.shards = offsets.map((o, idx) => ({
      id: idx,
      x: this.boss.x + (idx - 1) * 14,
      y: this.boss.y,
      vx: o.vx,
      vy: o.vy,
      landY: o.landY,
      rot: o.rot,
      settled: false,
      phaseOffset: idx * 2.1
    }));
  }

  _finishBossFight() {
    if (this.transitioned) return;
    this.transitioned = true;
    this.state = 'done';
    this.app.scenes.goTo(SCENE_KEYS.DOCTOR_HEART);
  }

  update(dt) {
    if (this.paused) return;
    this.elapsed += dt;

    if (this.localShakeTimer > 0) {
      this.localShakeTimer = Math.max(0, this.localShakeTimer - dt);
    }
    if (this.localFlashTimer > 0) {
      this.localFlashTimer = Math.max(0, this.localFlashTimer - dt);
    }
    if (this.tauntBubble.timer > 0) {
      this.tauntBubble.timer = Math.max(0, this.tauntBubble.timer - dt);
    }
    if (this.boss.hitFlashTimer > 0) {
      this.boss.hitFlashTimer = Math.max(0, this.boss.hitFlashTimer - dt);
    }
    if (this.boss.shakeTimer > 0) {
      this.boss.shakeTimer = Math.max(0, this.boss.shakeTimer - dt);
    }

    if (this.state === 'warning') {
      this.warningTimer -= dt;
      const pulse = 0.55 + 0.45 * Math.sin(this.elapsed * 18);
      if (this.dom.warningOverlay) {
        this.dom.warningOverlay.style.borderColor = `rgba(255, 8, 68, ${pulse.toFixed(2)})`;
      }
      const enterProgress = 1 - Math.max(0, this.warningTimer / this.cfg.warningSeconds);
      this.boss.y = -90 + enterProgress * 285;
      if (this.warningTimer <= 0) {
        this._setWarningVisible(false);
        this.app.audio.playBgm('musicBoss');
        this._enterPhase(1);
      }
      return;
    }

    if (this.state === 'combat') {
      this._updatePlayer(dt);
      this._updateBossCombat(dt);
      this._updateProjectiles(dt);
      this._syncHud();
    } else if (this.state === 'qte') {
      this._updateQte(dt);
    } else if (this.state === 'shards') {
      this._updateShards(dt);
    }
  }

  _updatePlayer(dt) {
    if (this.player.iFrames > 0) this.player.iFrames = Math.max(0, this.player.iFrames - dt);
    if (this.player.hurtTimer > 0) this.player.hurtTimer = Math.max(0, this.player.hurtTimer - dt);
    if (this.player.skillActiveTimer > 0) {
      this.player.skillActiveTimer = Math.max(0, this.player.skillActiveTimer - dt);
      // Giant Capricorn/Veggie Beam damage
      const beamHalfW = 42;
      if (Math.abs(this.player.x - this.boss.x) <= beamHalfW + this.boss.radius * 0.85) {
        this._damageBoss(36 * dt, false);
      }
      if (Math.random() < 0.7) {
        this.app.particles.emitSparkles(
          this.player.x + (Math.random() - 0.5) * 44,
          Math.max(this.boss.y, this.player.y - Math.random() * 480),
          2,
          '#38b000'
        );
      }
    }

    if (this.player.reverseWarningTimer > 0) {
      this.player.reverseWarningTimer = Math.max(0, this.player.reverseWarningTimer - dt);
      if (this.dom.reverseBanner) {
        const blink = Math.floor(this.elapsed * 14) % 2 === 0;
        this.dom.reverseBanner.style.opacity = blink ? '1' : '0.45';
      }
      if (this.player.reverseWarningTimer === 0) {
        this.player.reverseActiveTimer = this.cfg.reverseControlDuration;
        if (this.dom.reverseBanner) this.dom.reverseBanner.style.opacity = '1';
      }
    } else if (this.player.reverseActiveTimer > 0) {
      this.player.reverseActiveTimer = Math.max(0, this.player.reverseActiveTimer - dt);
      if (this.player.reverseActiveTimer === 0 && this.dom.reverseBanner) {
        this.dom.reverseBanner.style.display = 'none';
      }
    }

    const ptr = this.app.input.pointer;
    if (ptr.isDown && this.player.pointerEngaged) {
      const rawX = this.player.reverseActiveTimer > 0 ? GAME_WIDTH - ptr.x : ptr.x;
      // Undertale white battle box bounds: x: 30..360, y: 382..726
      this.player.targetX = Math.max(58, Math.min(332, rawX));
      this.player.targetY = Math.max(414, Math.min(698, ptr.y - MOBILE_Y_OFFSET));
    }

    const lerp = 1 - Math.exp(-18 * dt);
    this.player.x += (this.player.targetX - this.player.x) * lerp;
    this.player.y += (this.player.targetY - this.player.y) * lerp;

    // Auto-fire heart bullets
    this.player.fireTimer += dt;
    while (this.player.fireTimer >= this.cfg.playerFireInterval) {
      this.player.fireTimer -= this.cfg.playerFireInterval;
      this.playerBullets.push({
        x: this.player.x,
        y: this.player.y - 34,
        vy: -560,
        damage: 4,
        r: 7
      });
    }
  }

  _updateBossCombat(dt) {
    if (this.phase === 1) {
      this.phase1Elapsed += dt;
      this._updatePhase1Boss(dt);
    } else if (this.phase === 2) {
      this._updatePhase2Boss(dt);
    } else if (this.phase === 3) {
      this._updatePhase3Boss(dt);
    }
  }

  _updatePhase1Boss(dt) {
    if (this.boss.teleportFlash > 0) {
      this.boss.teleportFlash = Math.max(0, this.boss.teleportFlash - dt);
    }

    // Erratic movement with 0.5s pauses
    if (this.boss.pauseTimer > 0) {
      this.boss.pauseTimer -= dt;
    } else {
      this.boss.moveTimer += dt;
      const cycle = this.boss.moveTimer % 5.5;
      if (cycle < 2.2) {
        // Figure-8 sweep
        const t = this.boss.moveTimer * 2.4;
        this.boss.x = 195 + Math.sin(t) * 115;
        this.boss.y = 195 + Math.sin(t * 2) * 42;
      } else if (cycle < 3.6) {
        // Horizontal dash
        const t = this.boss.moveTimer * 3.8;
        this.boss.x = 195 + Math.sin(t) * 125;
        this.boss.y = 175 + Math.cos(t * 1.5) * 28;
      } else {
        // Diagonal swoop
        const t = this.boss.moveTimer * 2.9;
        this.boss.x = 195 + Math.cos(t) * 112;
        this.boss.y = 205 + Math.sin(t) * 48;
      }
      if (Math.floor((this.boss.moveTimer - dt) / 2.2) !== Math.floor(this.boss.moveTimer / 2.2)) {
        this.boss.pauseTimer = 0.5;
      }
    }

    // Periodic Teleport
    this.boss.teleportTimer -= dt;
    if (this.boss.teleportTimer <= 0) {
      this.boss.teleportTimer = 4.2 + Math.random() * 1.5;
      this.app.particles.emitArmorShards(this.boss.x, this.boss.y, 12);
      this.boss.x = 76 + Math.random() * (GAME_WIDTH - 152);
      this.boss.y = 145 + Math.random() * 110;
      this.boss.teleportFlash = 0.3;
      this.boss.pauseTimer = 0.45;
      this.app.audio.play('soundBossTeleport');
      this.app.particles.emitSparkles(this.boss.x, this.boss.y, 10, '#9b5de5');
      this._showTaunt(this.content.phase1.taunts[2], 2.2);
    }

    // Basic spread shots
    this.boss.attackTimer -= dt;
    if (this.boss.attackTimer <= 0 && this.boss.teleportFlash <= 0.05) {
      this.boss.attackTimer = 1.05;
      this._fireSpread(3, 0.28, 225, '#9b5de5');
    }
  }

  _updatePhase2Boss(dt) {
    // Dash attack state machine
    if (this.boss.dashState) {
      const ds = this.boss.dashState;
      ds.timer += dt;
      if (ds.step === 'telegraph') {
        this.boss.x += (ds.targetX - this.boss.x) * Math.min(1, dt * 8);
        if (ds.timer >= 0.45) {
          ds.step = 'down';
          ds.timer = 0;
        }
      } else if (ds.step === 'down') {
        this.boss.y += 590 * dt;
        if (this.boss.y >= 510 || ds.timer >= 0.55) {
          ds.step = 'up';
          ds.timer = 0;
          this.app.particles.emitSparkles(this.boss.x, this.boss.y, 8, '#ff0844');
        }
      } else if (ds.step === 'up') {
        this.boss.y += (this.boss.homeY - this.boss.y) * Math.min(1, dt * 11);
        if (Math.abs(this.boss.y - this.boss.homeY) < 6 || ds.timer >= 0.5) {
          this.boss.y = this.boss.homeY;
          this.boss.dashState = null;
        }
      }
      return;
    }

    this.boss.moveTimer += dt;
    this.boss.x = 195 + Math.sin(this.boss.moveTimer * 1.9) * 110;
    this.boss.y = this.boss.homeY + Math.cos(this.boss.moveTimer * 2.6) * 24;

    // Radial Burst with fair gap
    this.boss.attackTimer -= dt;
    if (this.boss.attackTimer <= 0) {
      this.boss.attackTimer = 1.35;
      this.boss.radialOffset += 0.35;
      const count = 11;
      const gapIndex = Math.floor(Math.random() * count);
      const gapIndex2 = (gapIndex + 1) % count;
      for (let i = 0; i < count; i++) {
        if (i === gapIndex || i === gapIndex2) continue;
        const angle = (i / count) * Math.PI * 2 + this.boss.radialOffset;
        this._spawnBossBullet(
          this.boss.x,
          this.boss.y + 12,
          Math.cos(angle) * 185,
          Math.sin(angle) * 185,
          '#ff0844',
          7
        );
      }
    }

    // Warning Laser + Occasional Dash
    this.boss.laserTimer -= dt;
    if (this.boss.laserTimer <= 0) {
      this.boss.laserTimer = 3.6;
      if (Math.random() < 0.38) {
        this.boss.dashState = { step: 'telegraph', timer: 0, targetX: this.player.x };
        this._showTaunt(this.content.phase2.taunts[1], 2.2);
      } else {
        const lx = Math.max(40, Math.min(GAME_WIDTH - 40, this.player.x));
        this.lasers.push({
          x: lx,
          width: 34,
          warnTimer: this.cfg.laserWarningDuration || 1.05,
          activeTimer: 0.55
        });
        this._showTaunt(this.content.phase2.laserWarning, 1.3);
      }
    }
  }

  _updatePhase3Boss(dt) {
    this.boss.moveTimer += dt;
    this.boss.x = 195 + Math.sin(this.boss.moveTimer * 2.2) * 118;
    this.boss.y = 195 + Math.sin(this.boss.moveTimer * 3.4) * 30;

    // Alternating bullet patterns
    this.boss.attackTimer -= dt;
    if (this.boss.attackTimer <= 0) {
      this.boss.attackTimer = 1.2;
      if (Math.random() < 0.5) {
        this._fireSpread(4, 0.25, 205, '#ff6b9d');
      } else {
        this.boss.radialOffset += 0.45;
        const count = 10;
        const gap = Math.floor(Math.random() * count);
        for (let i = 0; i < count; i++) {
          if (i === gap || i === (gap + 1) % count) continue;
          const angle = (i / count) * Math.PI * 2 + this.boss.radialOffset;
          this._spawnBossBullet(
            this.boss.x,
            this.boss.y + 10,
            Math.cos(angle) * 175,
            Math.sin(angle) * 175,
            '#9b5de5',
            7
          );
        }
      }
    }

    // Dirty Tricks Rotation: Stickers -> Troll Word Bullets -> Reverse Controls
    this.boss.dirtyTrickTimer -= dt;
    if (this.boss.dirtyTrickTimer <= 0) {
      const trick = this.boss.dirtyTrickIdx % 3;
      this.boss.dirtyTrickIdx += 1;
      if (trick === 0) {
        this._spawnScreenStickers();
        this.boss.dirtyTrickTimer = 4.4;
        this._showTaunt(this.content.phase3.taunts[0], 2.5);
      } else if (trick === 1) {
        this._spawnTrollWordBullets();
        this.boss.dirtyTrickTimer = 3.8;
        this._showTaunt(this.content.phase3.taunts[1], 2.5);
      } else {
        this._triggerReverseControls();
        this.boss.dirtyTrickTimer = 5.0;
        this._showTaunt(this.content.phase3.taunts[2], 2.5);
      }
    }
  }

  _fireSpread(count, stepAngle, speed, color) {
    const baseAngle = Math.atan2(this.player.y - this.boss.y, this.player.x - this.boss.x);
    const half = (count - 1) / 2;
    for (let i = 0; i < count; i++) {
      const a = baseAngle + (i - half) * stepAngle;
      this._spawnBossBullet(
        this.boss.x,
        this.boss.y + 20,
        Math.cos(a) * speed,
        Math.sin(a) * speed,
        color,
        7
      );
    }
  }

  _spawnBossBullet(x, y, vx, vy, color, r = 7) {
    if (this.player.skillActiveTimer > 0) return;
    const s = this.cfg.bulletSpeedScale || 0.78;
    this.bossBullets.push({ x, y, vx: vx * s, vy: vy * s, color, r });
  }

  _spawnScreenStickers() {
    if (this.stickers.length >= 3) return;
    const count = 2 + (Math.random() < 0.45 ? 1 : 0);
    for (let i = 0; i < count; i++) {
      const meme = this.app.assets.getRandomMeme();
      const stickerEl = document.createElement('div');
      const x = 32 + Math.random() * 208;
      const y = 210 + Math.random() * 270;
      const rot = ((Math.random() - 0.5) * 18).toFixed(1);

      stickerEl.style.cssText = `
        position:absolute;left:${x}px;top:${y}px;width:128px;padding:6px;
        border-radius:16px;background:#fffafb;border:3px solid #ff0844;
        box-shadow:0 12px 28px rgba(26,16,37,0.55);pointer-events:auto;
        transform:rotate(${rot}deg) scale(1);cursor:pointer;touch-action:none;
        z-index:17;transition:transform 0.2s ease, opacity 0.2s ease;
      `;

      const img = document.createElement('img');
      img.src = meme.src;
      img.alt = meme.caption || 'Sticker';
      img.style.cssText = 'width:100%;height:88px;object-fit:cover;border-radius:10px;display:block;pointer-events:none;';

      const cap = document.createElement('div');
      cap.textContent = meme.caption || 'Ủa alo?!';
      cap.style.cssText = 'font-size:11px;font-weight:900;color:#3d1e36;text-align:center;margin-top:4px;pointer-events:none;';

      stickerEl.appendChild(img);
      stickerEl.appendChild(cap);

      const entry = { el: stickerEl, removed: false, dragging: false, startX: 0, startY: 0 };
      const dismiss = (dx = 160, dy = -120) => {
        if (entry.removed) return;
        entry.removed = true;
        entry.dragging = false;
        this.app.audio.play('soundHeartHit', { volume: 0.7 });
        stickerEl.style.pointerEvents = 'none';
        stickerEl.style.transform = `translate(${dx}px, ${dy}px) rotate(${Number(rot) + 45}deg) scale(0.4)`;
        stickerEl.style.opacity = '0';
        this._setTimeout(() => {
          stickerEl.remove();
          this.stickers = this.stickers.filter((s) => s !== entry);
          this._syncHud();
        }, 210);
      };

      stickerEl.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        entry.dragging = true;
        entry.startX = e.clientX;
        entry.startY = e.clientY;
        try {
          stickerEl.setPointerCapture(e.pointerId);
        } catch {}
      });
      stickerEl.addEventListener('pointermove', (e) => {
        if (entry.removed || !entry.dragging) return;
        const dx = e.clientX - entry.startX;
        const dy = e.clientY - entry.startY;
        if (Math.hypot(dx, dy) > 26) {
          dismiss(dx * 2.2, dy * 2.2);
        }
      });
      stickerEl.addEventListener('pointerup', (e) => {
        e.stopPropagation();
        entry.dragging = false;
        if (!entry.removed) {
          dismiss((Math.random() - 0.5) * 260, -160);
        }
      });
      stickerEl.addEventListener('pointercancel', () => {
        entry.dragging = false;
      });

      this.dom.root.appendChild(stickerEl);
      this.stickers.push(entry);
    }
    this._syncHud();
  }

  _clearStickers() {
    for (const s of this.stickers) {
      s.removed = true;
      s.el.remove();
    }
    this.stickers = [];
    if (this.dom.stickerHint) this.dom.stickerHint.style.display = 'none';
  }

  _spawnTrollWordBullets() {
    const words = this.content.phase3.trollBullets || [];
    if (words.length === 0) return;
    const count = 2;
    for (let i = 0; i < count; i++) {
      const text = words[Math.floor(Math.random() * words.length)];
      const width = Math.min(200, Math.max(122, text.length * 9 + 26));
      const x = width / 2 + 18 + Math.random() * (GAME_WIDTH - width - 36);
      this.trollBullets.push({
        text,
        x,
        y: this.boss.y + 30 - i * 85,
        vy: 155,
        w: width,
        h: 30,
        swaySeed: Math.random() * Math.PI * 2
      });
    }
  }

  _triggerReverseControls() {
    this.player.reverseWarningTimer = this.cfg.reverseWarningDuration;
    this.player.reverseActiveTimer = 0;
    if (this.dom.reverseBanner) {
      this.dom.reverseBanner.style.display = 'block';
    }
  }

  _updateProjectiles(dt) {
    const bulletSpeedFactor = this.player.reverseActiveTimer > 0 ? 0.72 : 1;

    // Player bullets vs Boss
    for (let i = this.playerBullets.length - 1; i >= 0; i--) {
      const b = this.playerBullets[i];
      b.y += b.vy * dt;
      if (b.y < -20) {
        this.playerBullets.splice(i, 1);
        continue;
      }
      const dist = Math.hypot(b.x - this.boss.x, b.y - this.boss.y);
      if (dist <= this.boss.radius + b.r && this.boss.teleportFlash <= 0.1) {
        this.playerBullets.splice(i, 1);
        this._damageBoss(b.damage, true);
        if (this.state !== 'combat') return;
      }
    }

    // Boss bullets vs Player
    for (let i = this.bossBullets.length - 1; i >= 0; i--) {
      const b = this.bossBullets[i];
      b.x += b.vx * dt * bulletSpeedFactor;
      b.y += b.vy * dt * bulletSpeedFactor;
      if (b.x < -30 || b.x > GAME_WIDTH + 30 || b.y < -30 || b.y > GAME_HEIGHT + 30) {
        this.bossBullets.splice(i, 1);
        continue;
      }
      if (this._checkPlayerHit(b.x, b.y, b.r)) {
        this.bossBullets.splice(i, 1);
        this._damagePlayer();
        if (this.paused) return;
      }
    }

    // Troll word bullets vs Player
    for (let i = this.trollBullets.length - 1; i >= 0; i--) {
      const tb = this.trollBullets[i];
      tb.y += tb.vy * dt * bulletSpeedFactor;
      tb.x += Math.sin(this.elapsed * 3 + tb.swaySeed) * 28 * dt;
      tb.x = Math.max(tb.w / 2 + 8, Math.min(GAME_WIDTH - tb.w / 2 - 8, tb.x));
      if (tb.y > GAME_HEIGHT + 40) {
        this.trollBullets.splice(i, 1);
        continue;
      }
      if (
        this.player.iFrames <= 0 &&
        this.player.skillActiveTimer <= 0 &&
        Math.abs(this.player.x - tb.x) < tb.w * 0.45 + 12 &&
        Math.abs(this.player.y - tb.y) < tb.h * 0.45 + 12
      ) {
        this.trollBullets.splice(i, 1);
        this._damagePlayer();
        if (this.paused) return;
      }
    }

    // Lasers
    for (let i = this.lasers.length - 1; i >= 0; i--) {
      const l = this.lasers[i];
      if (l.warnTimer > 0) {
        l.warnTimer -= dt;
      } else {
        l.activeTimer -= dt;
        if (
          this.player.iFrames <= 0 &&
          this.player.skillActiveTimer <= 0 &&
          this.player.y >= this.boss.y &&
          Math.abs(this.player.x - l.x) < l.width * 0.42 + 12
        ) {
          this._damagePlayer();
          if (this.paused) return;
        }
        if (l.activeTimer <= 0) {
          this.lasers.splice(i, 1);
        }
      }
    }

    // Phase 2 Boss Dash Body Contact
    if (this.phase === 2 && this.boss.dashState && this.boss.dashState.step === 'down') {
      if (this._checkPlayerHit(this.boss.x, this.boss.y, this.boss.radius * 0.72)) {
        this._damagePlayer();
      }
    }
  }

  _checkPlayerHit(x, y, radius) {
    if (this.player.iFrames > 0 || this.player.skillActiveTimer > 0) return false;
    return Math.hypot(x - this.player.x, y - this.player.y) <= radius + 14;
  }

  _damageBoss(amount, chargeSkill) {
    if (this.state !== 'combat') return;
    this.boss.hp = Math.max(0, this.boss.hp - amount);
    this.boss.hitFlashTimer = 0.05;
    this.boss.shakeTimer = 0.08;

    const now = performance.now();
    if (now - this._lastHitSoundAt > 75) {
      this._lastHitSoundAt = now;
      this.app.audio.play('soundBossHit', { volume: 0.48 });
    }

    if (chargeSkill) {
      this.player.skillCharge = Math.min(this.cfg.skillChargeMax, this.player.skillCharge + 4.5);
    }

    if (this.phase === 1 && Math.random() < 0.55) {
      this.app.particles.emitArmorShards(this.boss.x, this.boss.y, 4);
    } else if (Math.random() < 0.35) {
      this.app.particles.emitSparkles(this.boss.x, this.boss.y, 3, '#ff6b9d');
    }

    if (this.boss.hp <= 0) {
      if (this.phase === 1) {
        if (!this.phase1Recorded) {
          this.phase1Recorded = true;
          this.app.state.recordBossPhase1Time(this.phase1Elapsed);
        }
        this.app.particles.emitArmorShards(this.boss.x, this.boss.y, 28);
        this._triggerShake(7, 0.3);
        this._triggerFlash('#9b5de5', 0.14);
        this._enterPhase(2);
      } else if (this.phase === 2) {
        this.app.particles.emitSparkles(this.boss.x, this.boss.y, 24, '#ff0844');
        this._triggerShake(7, 0.3);
        this._triggerFlash('#ff6b9d', 0.14);
        this._enterPhase(3);
      } else if (this.phase === 3) {
        this.app.particles.emitSparkles(this.boss.x, this.boss.y, 26, '#ffd166');
        this._triggerShake(8, 0.3);
        this._enterPhase(4);
      }
    }
  }

  _damagePlayer() {
    this.player.hp = Math.max(0, this.player.hp - 1);
    this.player.hurtTimer = 0.65;
    this.app.audio.play('soundTrollHit');
    this._triggerShake(8, 0.28);

    const taunts = this.content.playerHitTaunts || [];
    const caption = taunts[Math.floor(Math.random() * taunts.length)] || 'Né đạn đi cục cưng ơi!';
    this.app.ui.memePopup.show({ caption, duration: 1200, shake: true });

    if (this.player.hp <= 0) {
      this.paused = true;
      this.app.scenes.pushOverlay(SCENE_KEYS.HEAL_STORY);
    } else {
      this.player.iFrames = this.cfg.playerIFrames;
    }
    this._syncHud();
  }

  _updateQte(dt) {
    this.boss.pantTimer += dt;
    if (this.boss.qteTapFlash > 0) {
      this.boss.qteTapFlash = Math.max(0, this.boss.qteTapFlash - dt);
    }
    this.boss.x += (195 - this.boss.x) * Math.min(1, dt * 5);
    this.boss.y += (290 - this.boss.y) * Math.min(1, dt * 5);

    this.glitchSoundTimer -= dt;
    if (this.glitchSoundTimer <= 0) {
      this.glitchSoundTimer = 1.05;
      this.app.audio.play('soundGlitch', { volume: 0.45 });
    }
  }

  _updateShards(dt) {
    this.shardsDelayTimer += dt;
    let allSettled = true;
    for (const s of this.shards) {
      if (!s.settled) {
        s.vy += 320 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.y >= s.landY) {
          s.y = s.landY;
          s.vy = 0;
          s.vx = 0;
          s.settled = true;
        } else {
          allSettled = false;
        }
      }
    }

    if (allSettled && this.shardsDelayTimer >= 0.95 && !this.dialogTriggered) {
      this.dialogTriggered = true;
      this.app.ui.dialog.show({
        speaker: 'Bé Cua 🦀',
        avatarKey: 'crab_idle',
        text: this.content.phase4.calmThought,
        position: 'bottom',
        duration: 2600,
        onClose: () => this._finishBossFight()
      });
    }
  }

  _triggerShake(intensity, duration) {
    this.localShakeIntensity = Math.max(this.localShakeIntensity, intensity);
    this.localShakeTimer = Math.max(this.localShakeTimer, duration);
    this.app.engine?.shake?.(intensity, duration);
  }

  _triggerFlash(color, duration) {
    this.localFlashColor = color;
    this.localFlashTimer = Math.max(this.localFlashTimer, duration);
    this.app.engine?.flash?.(color, duration);
  }

  render(ctx) {
    ctx.save();
    if (this.localShakeTimer > 0 && !this.app.engine) {
      const mag = this.localShakeIntensity * (this.localShakeTimer / 0.3);
      ctx.translate((Math.random() - 0.5) * 2 * mag, (Math.random() - 0.5) * 2 * mag);
    }

    this._renderBackground(ctx);
    this._renderLasers(ctx);
    this._renderSkillBeam(ctx);
    this._renderPlayerBullets(ctx);
    this._renderBossBullets(ctx);
    this._renderTrollBullets(ctx);

    if (this.state === 'shards' || this.state === 'done') {
      this._renderShards(ctx);
    } else {
      this._renderBossHeart(ctx);
    }

    this._renderPlayer(ctx);
    this._renderTauntBubble(ctx);
    this._renderCanvasHud(ctx);
    if (this.state === 'qte') {
      this._renderPhase4Overlay(ctx);
    }

    if (this.localFlashTimer > 0 && !this.app.engine) {
      ctx.fillStyle = this.localFlashColor;
      ctx.globalAlpha = Math.min(0.65, this.localFlashTimer * 2);
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  _renderBackground(ctx) {
    // Classic Undertale pure black void + crisp white battle box
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    if (this.state === 'combat' || this.state === 'warning') {
      ctx.save();
      ctx.fillStyle = '#000000';
      ctx.strokeStyle = this.player.reverseActiveTimer > 0 ? '#ffd166' : '#ffffff';
      ctx.lineWidth = 4;
      ctx.fillRect(30, 382, 330, 344);
      ctx.strokeRect(30, 382, 330, 344);
      ctx.restore();
    }
  }

  _renderLasers(ctx) {
    for (const l of this.lasers) {
      const topY = this.boss.y + 20;
      if (l.warnTimer > 0) {
        const blink = 0.35 + 0.55 * Math.abs(Math.sin(this.elapsed * 22));
        ctx.save();
        ctx.strokeStyle = `rgba(255, 8, 68, ${blink})`;
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.moveTo(l.x, topY);
        ctx.lineTo(l.x, GAME_HEIGHT);
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.save();
        const grad = ctx.createLinearGradient(l.x - l.width / 2, 0, l.x + l.width / 2, 0);
        grad.addColorStop(0, 'rgba(255, 8, 68, 0)');
        grad.addColorStop(0.25, 'rgba(255, 8, 68, 0.85)');
        grad.addColorStop(0.5, '#fffafb');
        grad.addColorStop(0.75, 'rgba(255, 8, 68, 0.85)');
        grad.addColorStop(1, 'rgba(255, 8, 68, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(l.x - l.width / 2, topY, l.width, GAME_HEIGHT - topY);
        ctx.restore();
      }
    }
  }

  _renderSkillBeam(ctx) {
    if (this.player.skillActiveTimer <= 0) return;
    ctx.save();
    const w = 68 + Math.sin(this.elapsed * 32) * 8;
    const grad = ctx.createLinearGradient(this.player.x - w / 2, 0, this.player.x + w / 2, 0);
    grad.addColorStop(0, 'rgba(56, 176, 0, 0)');
    grad.addColorStop(0.2, 'rgba(56, 176, 0, 0.8)');
    grad.addColorStop(0.5, '#ffd166');
    grad.addColorStop(0.8, 'rgba(56, 176, 0, 0.8)');
    grad.addColorStop(1, 'rgba(56, 176, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(this.player.x - w / 2, 0, w, this.player.y - 26);

    ctx.fillStyle = '#fffafb';
    ctx.globalAlpha = 0.7;
    ctx.fillRect(this.player.x - 10, 0, 20, this.player.y - 26);
    ctx.restore();
  }

  _renderPlayerBullets(ctx) {
    for (const b of this.playerBullets) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.fillStyle = COLORS.accentPink;
      ctx.shadowColor = COLORS.accentRed;
      ctx.shadowBlur = 8;
      this._traceHeartPath(ctx, 7.5);
      ctx.fill();
      ctx.fillStyle = '#fffafb';
      ctx.beginPath();
      ctx.arc(-2, -2, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _renderBossBullets(ctx) {
    for (const b of this.bossBullets) {
      ctx.save();
      ctx.fillStyle = b.color;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fffafb';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _renderTrollBullets(ctx) {
    ctx.save();
    ctx.font = 'bold 13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const tb of this.trollBullets) {
      const rx = tb.x - tb.w / 2;
      const ry = tb.y - tb.h / 2;
      ctx.fillStyle = '#fffafb';
      ctx.strokeStyle = '#ff0844';
      ctx.lineWidth = 2.5;
      this._roundRect(ctx, rx, ry, tb.w, tb.h, 15);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3d1e36';
      ctx.fillText(tb.text, tb.x, tb.y + 1);
    }
    ctx.restore();
  }

  _renderBossHeart(ctx) {
    ctx.save();
    const shakeX = this.boss.shakeTimer > 0 ? (Math.random() - 0.5) * 8 : 0;
    const shakeY = this.boss.shakeTimer > 0 ? (Math.random() - 0.5) * 6 : 0;
    const qteShake = this.state === 'qte' ? (Math.random() - 0.5) * 5 : 0;
    const breath = this.state === 'qte'
      ? 1 + Math.sin(this.boss.pantTimer * 11) * 0.055 + this.boss.qteTapFlash * 0.6
      : 1 + Math.sin(this.elapsed * 4) * 0.03;

    ctx.translate(this.boss.x + shakeX + qteShake, this.boss.y + shakeY);
    ctx.scale(breath, breath);

    if (this.boss.teleportFlash > 0) {
      ctx.globalAlpha = 0.45;
    }

    const r = this.boss.radius;

    // Aura glow
    const auraColor = this.phase === 1
      ? 'rgba(155, 93, 229, 0.45)'
      : this.phase === 3
        ? 'rgba(255, 8, 68, 0.5)'
        : 'rgba(255, 107, 157, 0.35)';
    const aura = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.65);
    aura.addColorStop(0, auraColor);
    aura.addColorStop(1, 'rgba(26, 16, 37, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
    ctx.fill();

    // Base crimson core
    const coreGrad = ctx.createLinearGradient(0, -r, 0, r);
    coreGrad.addColorStop(0, '#ff4d6d');
    coreGrad.addColorStop(0.6, '#ff0844');
    coreGrad.addColorStop(1, '#800f2f');
    ctx.fillStyle = coreGrad;
    this._traceHeartPath(ctx, r);
    ctx.fill();

    if (this.phase === 1) {
      this._renderPhase1ArmorLayer(ctx, r);
    } else {
      this._renderCracksAndBandaids(ctx, r);
    }

    // White hit flash 50ms
    if (this.boss.hitFlashTimer > 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      this._traceHeartPath(ctx, r);
      ctx.fill();
    }

    ctx.restore();
  }

  _renderPhase1ArmorLayer(ctx, r) {
    const ratio = Math.max(0, this.boss.hp / Math.max(1, this.boss.maxHp));

    // Undertale monochrome-white spikes around Void Armor
    ctx.fillStyle = '#000000';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.sin(this.elapsed * 2) * 0.05;
      const sx = Math.cos(a) * (r * 0.94);
      const sy = Math.sin(a) * (r * 0.88);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(a + Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(-7, 6);
      ctx.lineTo(0, -14);
      ctx.lineTo(7, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Crisp monochrome armor shell revealing red core cracks
    ctx.save();
    this._traceHeartPath(ctx, r);
    ctx.clip();
    ctx.fillStyle = '#0a0a0a';
    ctx.globalAlpha = 0.55 + ratio * 0.45;
    ctx.fillRect(-r * 1.4, -r * 1.4, r * 2.8, r * 2.8);
    ctx.globalAlpha = 1;

    const damageRatio = 1 - ratio;
    if (damageRatio > 0.1) {
      ctx.strokeStyle = '#ff0844';
      ctx.lineWidth = 2.5 + damageRatio * 4;
      ctx.beginPath();
      ctx.moveTo(-18, -14);
      ctx.lineTo(-4, 2);
      ctx.lineTo(14, -10);
      if (damageRatio > 0.4) {
        ctx.moveTo(-4, 2);
        ctx.lineTo(6, 26);
        ctx.lineTo(-14, 34);
      }
      if (damageRatio > 0.7) {
        ctx.moveTo(14, -10);
        ctx.lineTo(30, 8);
      }
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    this._traceHeartPath(ctx, r);
    ctx.stroke();

    // Sharp white anime monster eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-24, -10);
    ctx.lineTo(-8, -4);
    ctx.lineTo(-20, 2);
    ctx.closePath();
    ctx.moveTo(24, -10);
    ctx.lineTo(8, -4);
    ctx.lineTo(20, 2);
    ctx.closePath();
    ctx.fill();
  }

  _renderCracksAndBandaids(ctx, r) {
    const qteRatio = this.state === 'qte' ? this.boss.qteTaps / this.cfg.phase4QteTaps : 0;
    const crackGlow = this.phase >= 3 || this.state === 'qte';

    ctx.strokeStyle = crackGlow ? '#ffd166' : '#3d1e36';
    ctx.lineWidth = 2.5 + qteRatio * 4.5;
    ctx.beginPath();
    ctx.moveTo(-22, -26);
    ctx.lineTo(-6, -4);
    ctx.lineTo(-16, 18);
    ctx.lineTo(0, 38);
    ctx.moveTo(-6, -4);
    ctx.lineTo(18, 6);
    ctx.lineTo(28, -14);
    if (this.phase >= 3 || qteRatio > 0.25) {
      ctx.moveTo(18, 6);
      ctx.lineTo(10, 30);
      ctx.moveTo(-28, 4);
      ctx.lineTo(-6, -4);
    }
    if (qteRatio > 0.55) {
      ctx.moveTo(0, -18);
      ctx.lineTo(0, 44);
      ctx.moveTo(-36, -12);
      ctx.lineTo(34, 18);
    }
    ctx.stroke();

    // Tattered band-aids in Phase 2/3
    if (this.phase === 2 || this.phase === 3) {
      this._drawBandaid(ctx, -20, -14, -0.45);
      this._drawBandaid(ctx, 20, 12, 0.38);
    }

    // Outline
    ctx.strokeStyle = this.phase === 3 ? '#9b5de5' : '#3d1e36';
    ctx.lineWidth = 3;
    this._traceHeartPath(ctx, r);
    ctx.stroke();

    // Eyes expression per phase
    ctx.strokeStyle = '#fffafb';
    ctx.fillStyle = '#3d1e36';
    ctx.lineWidth = 3;
    if (this.state === 'qte') {
      // Panting / vulnerable eyes
      ctx.beginPath();
      ctx.arc(-16, -6, 6, 0, Math.PI * 2);
      ctx.arc(16, -6, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#fffafb';
      ctx.fill();
      ctx.fillStyle = '#3d1e36';
      ctx.beginPath();
      ctx.arc(-16, -5, 3, 0, Math.PI * 2);
      ctx.arc(16, -5, 3, 0, Math.PI * 2);
      ctx.fill();
      // Panting mouth
      ctx.beginPath();
      ctx.ellipse(0, 15, 7, 5 + Math.sin(this.boss.pantTimer * 12) * 2, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.phase === 2) {
      // >_< flustered eyes
      ctx.beginPath();
      ctx.moveTo(-22, -10);
      ctx.lineTo(-10, -4);
      ctx.lineTo(-22, 2);
      ctx.moveTo(22, -10);
      ctx.lineTo(10, -4);
      ctx.lineTo(22, 2);
      ctx.stroke();
    } else {
      // Furious anime eyes
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.moveTo(-26, -14);
      ctx.lineTo(-8, -4);
      ctx.lineTo(-22, 2);
      ctx.closePath();
      ctx.moveTo(26, -14);
      ctx.lineTo(8, -4);
      ctx.lineTo(22, 2);
      ctx.closePath();
      ctx.fill();
    }
  }

  _drawBandaid(ctx, x, y, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = '#ffe5ec';
    ctx.strokeStyle = '#ff6b9d';
    ctx.lineWidth = 1.5;
    this._roundRect(ctx, -16, -6, 32, 12, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffb3c6';
    ctx.fillRect(-6, -5, 12, 10);
    ctx.restore();
  }

  _renderShards(ctx) {
    for (const s of this.shards) {
      const pulse = 0.75 + 0.25 * Math.sin(this.elapsed * 5 + s.phaseOffset);
      const jitter = s.settled ? Math.sin(this.elapsed * 24 + s.phaseOffset) * 1.4 : 0;
      ctx.save();
      ctx.translate(s.x + jitter, s.y);
      ctx.rotate(s.rot);

      ctx.shadowColor = '#ffd166';
      ctx.shadowBlur = 16 * pulse;
      ctx.fillStyle = '#ff6b9d';
      ctx.strokeStyle = '#fffafb';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(15, -4);
      ctx.lineTo(8, 16);
      ctx.lineTo(-12, 12);
      ctx.lineTo(-14, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  _renderPlayer(ctx) {
    if (this.player.iFrames > 0 && Math.floor(this.elapsed * 20) % 2 === 0) {
      return;
    }

    ctx.save();
    ctx.translate(this.player.x, this.player.y);

    // Subtle hitbox indicator
    ctx.fillStyle = 'rgba(255, 250, 251, 0.32)';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();

    const crabKey = this.player.hurtTimer > 0 ? 'crab_hurt' : 'crab_idle';
    const crabImg = this.app.assets.getImage(crabKey);
    const gunImg = this.app.assets.getImage('gun_full');

    ctx.drawImage(crabImg, -27, -25, 54, 54);
    // gun_full là SVG v2 khổ ngang 3:2 (chặng 4) → giữ tỉ lệ, không bóp vuông
    const gunW = 38;
    const gunH = gunW * ((gunImg.height || 2) / (gunImg.width || 3));
    ctx.drawImage(gunImg, -gunW / 2, -26 - gunH / 2, gunW, gunH);
    ctx.restore();
  }

  _renderTauntBubble(ctx) {
    if (this.tauntBubble.timer <= 0 || !this.tauntBubble.text) return;
    ctx.save();
    const text = this.tauntBubble.text;
    ctx.font = '600 13px "Mali", cursive, sans-serif';
    const maxW = 280;
    const lines = this._wrapText(ctx, text, maxW - 26);
    const boxW = Math.min(maxW, Math.max(150, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 28));
    const boxH = lines.length * 18 + 16;
    const bx = Math.max(16, Math.min(GAME_WIDTH - boxW - 16, this.boss.x - boxW / 2));
    const by = Math.min(314, this.boss.y + this.boss.radius + 14);

    // Undertale crisp white speech box
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    this._roundRect(ctx, bx, by, boxW, boxH, 8);
    ctx.fill();

    ctx.fillStyle = '#000000';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((line, idx) => {
      ctx.fillText(line, bx + boxW / 2, by + 17 + idx * 18);
    });
    ctx.restore();
  }

  _renderCanvasHud(ctx) {
    ctx.save();
    // Undertale-style Boss HP bar (minimal crisp white border, red/black fill)
    if (this.state === 'combat') {
      const barX = 48;
      const barY = 74;
      const barW = GAME_WIDTH - 96;
      const barH = 14;
      const ratio = Math.max(0, Math.min(1, this.boss.hp / Math.max(1, this.boss.maxHp)));

      ctx.fillStyle = '#222222';
      ctx.fillRect(barX, barY, barW, barH);

      if (ratio > 0) {
        ctx.fillStyle = this.phase === 1 ? '#ffffff' : '#ff0844';
        ctx.fillRect(barX, barY, Math.max(4, barW * ratio), barH);
      }

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(barX, barY, barW, barH);
    }

    // Undertale bottom-left HP bar & hearts
    ctx.font = '700 15px "Chakra Petch", sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('HP', 30, 766);

    for (let i = 0; i < this.player.maxHp; i++) {
      const hx = 68 + i * 28;
      const hy = 765;
      ctx.save();
      ctx.translate(hx, hy);
      ctx.fillStyle = i < this.player.hp ? '#ff0844' : '#333333';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      this._traceHeartPath(ctx, 10);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  _renderPhase4Overlay(ctx) {
    ctx.save();
    // Glitch Whisper Undertale white bubble
    const halfQte = Math.ceil(this.cfg.phase4QteTaps * 0.5);
    const whisper = this.boss.qteTaps < halfQte
      ? (this.content.phase4.glitchWhisperEarly || this.content.phase4.glitchWhisper)
      : this.content.phase4.glitchWhisper;
    const gx = 195 + (Math.random() - 0.5) * 4;
    const gy = 134;

    ctx.font = '600 14px "Mali", cursive, sans-serif';
    const lines = this._wrapText(ctx, whisper, GAME_WIDTH - 80);
    const boxH = Math.max(66, lines.length * 20 + 22);

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    this._roundRect(ctx, 26, gy, GAME_WIDTH - 52, boxH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const startY = gy + boxH / 2 - ((lines.length - 1) * 20) / 2;
    lines.forEach((line, idx) => {
      const ly = startY + idx * 20 + (Math.random() - 0.5) * 2;
      ctx.fillStyle = 'rgba(255, 8, 68, 0.55)';
      ctx.fillText(line, gx - 1.5, ly);
      ctx.fillStyle = '#000000';
      ctx.fillText(line, gx + 1, ly);
    });

    // Minimal flashing prompt
    const flash = Math.floor(this.elapsed * 10) % 2 === 0;
    ctx.save();
    ctx.translate(195, 428);
    ctx.font = '700 22px "Coiny", cursive, sans-serif';
    ctx.fillStyle = flash ? '#ffd166' : '#ff0844';
    ctx.fillText(this.content.phase4.finishHimPrompt, 0, 0);
    ctx.restore();

    // Tap progress bar (no numeric fraction!)
    const progress = Math.min(1, this.boss.qteTaps / this.cfg.phase4QteTaps);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(75, 464, 240, 14);
    if (progress > 0) {
      ctx.fillStyle = '#ff0844';
      ctx.fillRect(77, 466, Math.max(4, 236 * progress), 10);
    }
    ctx.restore();
  }

  _traceHeartPath(ctx, r) {
    ctx.beginPath();
    ctx.moveTo(0, r * 0.85);
    ctx.bezierCurveTo(-r * 1.35, r * 0.05, -r * 1.15, -r * 0.98, 0, -r * 0.38);
    ctx.bezierCurveTo(r * 1.15, -r * 0.98, r * 1.35, r * 0.05, 0, r * 0.85);
    ctx.closePath();
  }

  _roundRect(ctx, x, y, w, h, r) {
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

  _wrapText(ctx, text, maxWidth) {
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
}
