import { GAME_WIDTH, GAME_HEIGHT, COLORS, BALANCE, SCENE_KEYS } from '../../config/gameConfig.js';
import { ICONS } from '../../ui/Icons.js';

export class TrapMarioScene {
  constructor(app) {
    this.app = app;
    this.cfg = BALANCE.trapMario;

    this.rootEl = null;
    this.deathBadgeEl = null;
    this.btnEls = {};
    this.pointerSets = {
      left: new Set(),
      right: new Set(),
      jump: new Set()
    };
    this.keys = {
      left: false,
      right: false,
      jump: false
    };

    this._timers = new Set();
    this._cleanups = [];

    this.time = 0;
    this.camX = 0;
    this.jumpBuffer = 0;
    this.coyoteTimer = 0;
    this.respawnTimer = 0;
    this.dead = false;
    this.won = false;
    this.checkpointReached = false;
    this.checkpointBannerTimer = 0;
    this.goatBubbleTimer = 0;
    this.tauntIndex = 0;

    this.crab = null;
    this.platforms = [];
    this.fallingFloors = [];
    this.invisibleBlock = null;
    this.evilCloud = null;
    this.hiddenPit = null;
    this.goat = null;
    this.decorClouds = [];
  }

  enter() {
    this.time = 0;
    this.camX = 0;
    this.jumpBuffer = 0;
    this.coyoteTimer = 0;
    this.respawnTimer = 0;
    this.dead = false;
    this.won = false;
    this.checkpointReached = false;
    this.checkpointBannerTimer = 0;
    this.goatBubbleTimer = 0;

    this.app.audio?.playBgm?.('musicAct1');

    this._initLevel();
    this._resetCrabToCheckpoint();
    this._buildUI();
    this._bindKeyboard();
  }

  pause() {
    this.pointerSets.left.clear();
    this.pointerSets.right.clear();
    this.pointerSets.jump.clear();
    this.keys.left = false;
    this.keys.right = false;
    this.keys.jump = false;
  }

  resume() {}

  _initLevel() {
    const GROUND_Y = 580;

    this.platforms = [
      { x: 0, y: GROUND_Y, w: 250, h: 270 },
      { x: 340, y: GROUND_Y, w: 180, h: 270 },
      { x: 624, y: GROUND_Y, w: 216, h: 270 },
      { x: 920, y: GROUND_Y, w: 285, h: 270 },
      { x: 1285, y: GROUND_Y, w: this.cfg.worldWidth - 1285, h: 270 }
    ];

    this.fallingFloors = [
      {
        x: 520,
        y: GROUND_Y,
        w: 52,
        h: 34,
        baseY: GROUND_Y,
        state: 'idle',
        timer: 0,
        vy: 0
      },
      {
        x: 572,
        y: GROUND_Y,
        w: 52,
        h: 34,
        baseY: GROUND_Y,
        state: 'idle',
        timer: 0,
        vy: 0
      }
    ];

    this.invisibleBlock = {
      x: 238,
      y: 468,
      w: 38,
      h: 38,
      revealed: false,
      bounceTimer: 0
    };

    this.evilCloud = {
      x: 995,
      y: 285,
      homeX: 995,
      homeY: 285,
      w: 76,
      h: 46,
      state: 'cute', // 'cute' | 'diving' | 'splat' | 'cooldown'
      vy: 0,
      timer: 0
    };

    this.hiddenPit = {
      x: 1205,
      y: GROUND_Y,
      w: 80,
      h: 270,
      revealed: false
    };

    this.checkpoint = {
      x: 690,
      y: GROUND_Y,
      spawnX: 676,
      spawnY: GROUND_Y - 38
    };

    this.goat = {
      x: 1218,
      y: GROUND_Y - 54,
      w: 52,
      h: 54,
      targetX: 1365,
      moved: false,
      sliding: false,
      settled: false,
      bobPhase: 0
    };

    this.decorClouds = [
      { x: 110, y: 155, s: 1.0 },
      { x: 430, y: 125, s: 0.85 },
      { x: 760, y: 165, s: 1.1 },
      { x: 1260, y: 140, s: 0.95 }
    ];
  }

  _resetCrabToCheckpoint() {
    const spawnX = this.checkpointReached ? this.checkpoint.spawnX : 48;
    const spawnY = this.checkpointReached ? this.checkpoint.spawnY : 580 - 38;

    this.crab = {
      x: spawnX,
      y: spawnY,
      w: 36,
      h: 38,
      vx: 0,
      vy: 0,
      facing: 1,
      grounded: false,
      walkCycle: 0
    };

    this.camX = this._computeTargetCamX();

    // Reset dynamic traps so player never hits a softlock on respawn
    for (const f of this.fallingFloors) {
      f.y = f.baseY;
      f.state = 'idle';
      f.timer = 0;
      f.vy = 0;
    }

    this.evilCloud.x = this.evilCloud.homeX;
    this.evilCloud.y = this.evilCloud.homeY;
    this.evilCloud.state = 'cute';
    this.evilCloud.vy = 0;
    this.evilCloud.timer = 0;

    this.dead = false;
    this.respawnTimer = 0;
  }

  _buildUI() {
    const content = this.app.content.act1.trapMario;
    const deaths = this.app.state?.stats?.marioDeaths ?? 0;

    const root = document.createElement('div');
    root.className = 'trap-mario-ui';
    root.innerHTML = `
      <style>
        .trap-mario-ui {
          position: absolute;
          inset: 0;
          pointer-events: none;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 54px 14px 20px;
          user-select: none;
          -webkit-user-select: none;
        }
        .tm-hud-top {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 6px;
          padding-right: 54px;
        }
        .tm-title-pill {
          background: rgba(255, 250, 251, 0.86);
          backdrop-filter: blur(8px);
          border: 1.5px solid rgba(255, 107, 157, 0.55);
          border-radius: 999px;
          padding: 6px 12px;
          font-size: 13px;
          font-weight: 800;
          color: #3d1e36;
          box-shadow: 0 4px 12px rgba(61, 30, 54, 0.12);
        }
        .tm-death-badge {
          background: rgba(255, 8, 68, 0.12);
          backdrop-filter: blur(8px);
          border: 1.5px solid rgba(255, 8, 68, 0.45);
          border-radius: 999px;
          padding: 5px 12px;
          font-size: 13px;
          font-weight: 900;
          color: #ff0844;
          box-shadow: 0 4px 10px rgba(255, 8, 68, 0.12);
        }
        .tm-controls-bar {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          width: 100%;
          padding-bottom: 6px;
        }
        .tm-dpad {
          display: flex;
          gap: 12px;
        }
        .tm-btn {
          pointer-events: auto;
          touch-action: none;
          user-select: none;
          -webkit-user-select: none;
          -webkit-touch-callout: none;
          border: 3px solid #fffdf7;
          background: linear-gradient(180deg, #fffdf7 0%, #f4e6d4 100%);
          color: #5c3416;
          font-weight: 900;
          box-shadow: 0 5px 0 #9c6644, 0 10px 18px rgba(79, 43, 13, 0.22);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.06s ease, box-shadow 0.06s ease;
          cursor: pointer;
        }
        .tm-btn-dir {
          width: 72px;
          height: 68px;
          border-radius: 22px;
        }
        .tm-btn-jump {
          width: 118px;
          height: 70px;
          border-radius: 24px;
          background: linear-gradient(180deg, #ff7a9e 0%, #f43f6e 100%);
          border-color: #fffdf7;
          color: #fffdf7;
          box-shadow: 0 5px 0 #b8254c, 0 10px 18px rgba(184, 37, 76, 0.28);
        }
        .tm-btn.pressed {
          transform: translateY(3px);
          box-shadow: 0 2px 0 #7f4f24;
        }
      </style>
      <div class="tm-hud-top">
        <div class="tm-death-badge" style="display:${deaths > 0 ? 'inline-flex' : 'none'}">${content.deathCounterPrefix}: ${deaths}</div>
      </div>
      <div class="tm-controls-bar">
        <div class="tm-dpad">
          <button type="button" class="tm-btn tm-btn-dir" data-ctrl="left" aria-label="Left">${ICONS.chevronLeft}</button>
          <button type="button" class="tm-btn tm-btn-dir" data-ctrl="right" aria-label="Right">${ICONS.chevronRight}</button>
        </div>
        <button type="button" class="tm-btn tm-btn-jump" data-ctrl="jump" aria-label="Jump">${ICONS.arrowUp}</button>
      </div>
    `;

    this.app.uiLayer.appendChild(root);
    this.rootEl = root;
    this.deathBadgeEl = root.querySelector('.tm-death-badge');

    const buttons = root.querySelectorAll('.tm-btn');
    buttons.forEach((btn) => {
      const action = btn.dataset.ctrl;
      this.btnEls[action] = btn;
      this._bindTouchButton(btn, action);
    });
  }

  _bindTouchButton(btn, action) {
    const pointerSet = this.pointerSets[action];

    const syncClass = () => {
      const active = pointerSet.size > 0 || this.keys[action];
      btn.classList.toggle('pressed', active);
    };

    const onDown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.app.audio?.unlock?.();
      try {
        btn.setPointerCapture?.(e.pointerId);
      } catch {
        // Ignore if capture not supported
      }
      const wasDown = pointerSet.size > 0;
      pointerSet.add(e.pointerId);
      if (action === 'jump' && !wasDown) {
        this.jumpBuffer = 0.14;
      }
      syncClass();
    };

    const onUp = (e) => {
      if (pointerSet.has(e.pointerId)) {
        pointerSet.delete(e.pointerId);
        syncClass();
      }
    };

    btn.addEventListener('pointerdown', onDown);
    btn.addEventListener('pointerup', onUp);
    btn.addEventListener('pointercancel', onUp);
    btn.addEventListener('pointerleave', onUp);
    btn.addEventListener('lostpointercapture', onUp);

    this._cleanups.push(() => {
      btn.removeEventListener('pointerdown', onDown);
      btn.removeEventListener('pointerup', onUp);
      btn.removeEventListener('pointercancel', onUp);
      btn.removeEventListener('pointerleave', onUp);
      btn.removeEventListener('lostpointercapture', onUp);
    });
  }

  _bindKeyboard() {
    const syncButtons = () => {
      for (const action of ['left', 'right', 'jump']) {
        const btn = this.btnEls[action];
        if (!btn) continue;
        btn.classList.toggle('pressed', this.pointerSets[action].size > 0 || this.keys[action]);
      }
    };

    const clearAllInputs = () => {
      this.pointerSets.left.clear();
      this.pointerSets.right.clear();
      this.pointerSets.jump.clear();
      this.keys.left = false;
      this.keys.right = false;
      this.keys.jump = false;
      syncButtons();
    };

    const onKeyDown = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = true;
      if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
        if (!this.keys.jump) this.jumpBuffer = 0.14;
        this.keys.jump = true;
      }
      syncButtons();
    };

    const onKeyUp = (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = false;
      if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') this.keys.jump = false;
      syncButtons();
    };

    const onVisibility = () => {
      if (document.hidden) clearAllInputs();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearAllInputs);
    document.addEventListener('visibilitychange', onVisibility);

    this._cleanups.push(() => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearAllInputs);
      document.removeEventListener('visibilitychange', onVisibility);
    });
  }

  _isActionDown(action) {
    return this.pointerSets[action].size > 0 || this.keys[action];
  }

  _computeTargetCamX() {
    const target = this.crab.x + this.crab.w * 0.5 - GAME_WIDTH * 0.36;
    return Math.max(0, Math.min(this.cfg.worldWidth - GAME_WIDTH, target));
  }

  _setTimer(fn, ms) {
    const id = setTimeout(() => {
      this._timers.delete(id);
      fn();
    }, ms);
    this._timers.add(id);
    return id;
  }

  _triggerTrapHit(message) {
    if (this.dead || this.won) return;
    this.dead = true;
    this.respawnTimer = this.cfg.respawnDelay;

    const screenX = this.crab.x + this.crab.w * 0.5 - this.camX;
    const screenY = Math.min(GAME_HEIGHT - 120, this.crab.y + this.crab.h * 0.5);
    this.app.particles?.emitBurst?.(screenX, screenY, {
      count: 20,
      colors: ['#ff0844', '#ffd166', '#ff6b9d', '#3d1e36'],
      speedMin: 60,
      speedMax: 240,
      sizeMin: 4,
      sizeMax: 9,
      gravity: 300,
      shape: 'star'
    });

    this.app.audio?.play?.('soundTrollHit');

    const deaths = this.app.state?.recordMarioDeath?.() ?? 0;
    const prefix = this.app.content.act1.trapMario.deathCounterPrefix;
    if (this.deathBadgeEl) {
      this.deathBadgeEl.style.display = deaths > 0 ? 'inline-flex' : 'none';
      this.deathBadgeEl.textContent = `${prefix}: ${deaths}`;
    }

    const trapMsgs = this.app.content.act1.trapMario.trapMessages;
    let caption = message;
    if (!caption) {
      const taunts = trapMsgs.randomTaunts || [];
      caption = taunts[this.tauntIndex % Math.max(1, taunts.length)] || '';
      this.tauntIndex += 1;
    }

    this.app.ui?.memePopup?.show?.({
      caption,
      duration: 950,
      shake: true
    });
  }

  _triggerWin() {
    if (this.won || this.dead) return;
    this.won = true;
    this.crab.vx = 0;
    this.crab.vy = 0;

    this.app.audio?.play?.('soundEnergyFull');
    const sx = this.goat.x + this.goat.w * 0.5 - this.camX;
    const sy = this.goat.y + this.goat.h * 0.4;
    this.app.particles?.emitHearts?.(sx, sy, 18);
    this.app.particles?.emitSparkles?.(sx, sy - 10, 16, '#ffd166');

    const goNext = () => {
      if (transitioned) return;
      transitioned = true;
      this.app.scenes.goTo(SCENE_KEYS.FEED_GOAT_STORY);
    };

    this._setTimer(goNext, 950);
  }

  _getSolidPlatforms() {
    const solids = [...this.platforms];
    for (const f of this.fallingFloors) {
      if (f.state !== 'falling') {
        solids.push(f);
      }
    }
    if (this.invisibleBlock.revealed) {
      solids.push(this.invisibleBlock);
    }
    if (!this.hiddenPit.revealed) {
      solids.push(this.hiddenPit);
    }
    return solids;
  }

  _aabbOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  update(dt) {
    this.time += dt;
    if (this.checkpointBannerTimer > 0) {
      this.checkpointBannerTimer = Math.max(0, this.checkpointBannerTimer - dt);
    }
    if (this.goatBubbleTimer > 0) {
      this.goatBubbleTimer = Math.max(0, this.goatBubbleTimer - dt);
    }
    if (this.invisibleBlock.bounceTimer > 0) {
      this.invisibleBlock.bounceTimer = Math.max(0, this.invisibleBlock.bounceTimer - dt);
    }

    // Animate runaway goat slide
    if (this.goat.sliding) {
      this.goat.x += 260 * dt;
      if (this.goat.x >= this.goat.targetX) {
        this.goat.x = this.goat.targetX;
        this.goat.sliding = false;
        this.goat.settled = true;
      }
    } else {
      this.goat.bobPhase += dt * 4;
    }

    // Update falling floors
    for (const f of this.fallingFloors) {
      if (f.state === 'triggered') {
        f.timer -= dt;
        if (f.timer <= 0) {
          f.state = 'falling';
          f.vy = 140;
        }
      } else if (f.state === 'falling') {
        f.vy += 1250 * dt;
        f.y += f.vy * dt;
      }
    }

    // Update Evil Cloud
    const ec = this.evilCloud;
    if (ec.state === 'diving') {
      ec.vy = Math.min(820, ec.vy + 1850 * dt);
      ec.y += ec.vy * dt;
      if (ec.y + ec.h >= 580) {
        ec.y = 580 - ec.h;
        ec.state = 'splat';
        ec.timer = 0.65;
        this.app.particles?.emitBurst?.(ec.x + ec.w * 0.5 - this.camX, 575, {
          count: 10,
          colors: ['#9b5de5', '#fffafb', '#ff0844'],
          speedMin: 40,
          speedMax: 130,
          gravity: 240
        });
      }
    } else if (ec.state === 'splat') {
      ec.timer -= dt;
      if (ec.timer <= 0) {
        ec.state = 'cooldown';
        ec.timer = 2.0;
      }
    } else if (ec.state === 'cooldown') {
      ec.timer -= dt;
      if (ec.timer <= 0) {
        ec.y += (ec.homeY - ec.y) * Math.min(1, dt * 4);
        if (Math.abs(ec.y - ec.homeY) < 4) {
          ec.y = ec.homeY;
          ec.state = 'cute';
        }
      }
    }

    if (this.won) return;

    if (this.dead) {
      this.respawnTimer -= dt;
      if (this.respawnTimer <= 0) {
        this._resetCrabToCheckpoint();
      }
      return;
    }

    // Horizontal movement
    const moveDir = (this._isActionDown('right') ? 1 : 0) - (this._isActionDown('left') ? 1 : 0);
    this.crab.vx = moveDir * this.cfg.moveSpeed;
    if (moveDir !== 0) {
      this.crab.facing = moveDir;
      this.crab.walkCycle += dt * 11;
    }

    if (this.jumpBuffer > 0) this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
    if (this.crab.grounded) {
      this.coyoteTimer = 0.08;
    } else if (this.coyoteTimer > 0) {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBuffer > 0 && this.coyoteTimer > 0) {
      this.crab.vy = this.cfg.jumpVelocity;
      this.crab.grounded = false;
      this.jumpBuffer = 0;
      this.coyoteTimer = 0;
      this.app.audio?.play?.('soundJump');
      this.app.particles?.emitBubbles?.(
        this.crab.x + this.crab.w * 0.5 - this.camX,
        this.crab.y + this.crab.h,
        5
      );
    }

    // Gravity
    this.crab.vy = Math.min(920, this.crab.vy + this.cfg.gravity * dt);

    const solids = this._getSolidPlatforms();
    const trapMsgs = this.app.content.act1.trapMario.trapMessages;

    // Move X + collide
    this.crab.x += this.crab.vx * dt;
    this.crab.x = Math.max(0, Math.min(this.cfg.worldWidth - this.crab.w, this.crab.x));
    for (const s of solids) {
      if (this._aabbOverlap(this.crab, s)) {
        if (this.crab.vx > 0) {
          this.crab.x = s.x - this.crab.w;
        } else if (this.crab.vx < 0) {
          this.crab.x = s.x + s.w;
        }
      }
    }

    // Move Y + collide
    const prevY = this.crab.y;
    this.crab.y += this.crab.vy * dt;
    this.crab.grounded = false;

    // Check hidden Invisible Troll Block collision BEFORE solid check when unrevealed
    if (!this.invisibleBlock.revealed && this.crab.vy < 0) {
      const ib = this.invisibleBlock;
      const prevTop = prevY;
      const newTop = this.crab.y;
      const overlapX = this.crab.x + this.crab.w > ib.x + 2 && this.crab.x < ib.x + ib.w - 2;
      if (overlapX && prevTop >= ib.y + ib.h - 10 && newTop <= ib.y + ib.h) {
        ib.revealed = true;
        ib.bounceTimer = 0.25;
        this.crab.y = ib.y + ib.h;
        this.crab.vy = 220; // Knock straight down toward the pit!
        this.app.particles?.emitSparkles?.(
          ib.x + ib.w * 0.5 - this.camX,
          ib.y + ib.h * 0.5,
          12,
          '#ff0844'
        );
        this._triggerTrapHit(trapMsgs.invisibleBlock);
        return;
      }
    }

    for (const s of solids) {
      if (!this._aabbOverlap(this.crab, s)) continue;
      if (this.crab.vy >= 0 && prevY + this.crab.h <= s.y + 16) {
        this.crab.y = s.y - this.crab.h;
        this.crab.vy = 0;
        this.crab.grounded = true;

        // Trigger collapsing floor if stepped on
        if (s.state === 'idle') {
          s.state = 'triggered';
          s.timer = 0.2;
        }
      } else if (this.crab.vy < 0 && prevY >= s.y + s.h - 12) {
        this.crab.y = s.y + s.h;
        this.crab.vy = 60;
        if (s === this.invisibleBlock) {
          this.invisibleBlock.bounceTimer = 0.2;
        }
      }
    }

    // Trap 3: Evil Cloud trigger & collision
    if (ec.state === 'cute') {
      const crabCenterX = this.crab.x + this.crab.w * 0.5;
      if (crabCenterX >= 925 && crabCenterX <= 1045) {
        ec.state = 'diving';
        ec.vy = 240;
      }
    } else if (ec.state === 'diving') {
      const cloudHitbox = {
        x: ec.x + 8,
        y: ec.y + 8,
        w: ec.w - 16,
        h: ec.h - 10
      };
      if (this._aabbOverlap(this.crab, cloudHitbox)) {
        this._triggerTrapHit(trapMsgs.evilCloud);
        return;
      }
    }

    // Midway checkpoint
    if (!this.checkpointReached && this.crab.x + this.crab.w * 0.5 >= this.checkpoint.x) {
      this.checkpointReached = true;
      this.checkpointBannerTimer = 1.6;
      this.app.audio?.play?.('soundHeartHit');
      this.app.particles?.emitHearts?.(
        this.checkpoint.x - this.camX,
        this.checkpoint.y - 42,
        12
      );
    }

    // Trap 4: Runaway Goat Goal
    if (!this.goat.moved && this.crab.x + this.crab.w >= 1150) {
      this.goat.moved = true;
      this.goat.sliding = true;
      this.hiddenPit.revealed = true;
      this.goatBubbleTimer = 2.4;
      this.app.audio?.play?.('soundRunawayBtn');
      this.app.particles?.emitBurst?.(this.goat.x + 20 - this.camX, this.goat.y + 42, {
        count: 10,
        colors: ['#fffafb', '#ffd166', '#ff6b9d'],
        speedMin: 40,
        speedMax: 120,
        gravity: 120
      });
    }

    // Pit death check (distinguish falling floor vs hidden pit vs generic pit)
    if (this.crab.y > 685) {
      let msg = null;
      const cx = this.crab.x + this.crab.w * 0.5;
      if (cx >= 505 && cx <= 635) {
        msg = trapMsgs.fallingFloor;
      } else if (cx >= 1190 && cx <= 1295 && this.hiddenPit.revealed) {
        msg = trapMsgs.runawayGoat;
      }
      this._triggerTrapHit(msg);
      return;
    }

    // Goal reach check (only after Goat has settled!)
    if (this.goat.settled && this._aabbOverlap(this.crab, this.goat)) {
      this._triggerWin();
      return;
    }

    // Smooth camera follow
    const targetCam = this._computeTargetCamX();
    this.camX += (targetCam - this.camX) * Math.min(1, dt * 10);
  }

  render(ctx) {
    // 1. Farm AI background
    this.app.assets.drawBackground(ctx, 'bg_farm', this.time, GAME_WIDTH, GAME_HEIGHT);

    // Decorative pastel clouds (parallax)
    for (const c of this.decorClouds) {
      const cx = c.x - this.camX * 0.45;
      const cy = c.y + Math.sin(this.time * 1.4 + c.x) * 4;
      this._drawSoftCloud(ctx, cx, cy, 56 * c.s, 28 * c.s, 'rgba(255, 255, 255, 0.72)');
    }

    ctx.save();
    ctx.translate(-this.camX, 0);

    // 2. Normal platforms
    for (const p of this.platforms) {
      this._drawGroundBlock(ctx, p.x, p.y, p.w, p.h);
    }

    // 3. Disguised hidden pit (looks like normal ground until revealed!)
    if (!this.hiddenPit.revealed) {
      this._drawGroundBlock(ctx, this.hiddenPit.x, this.hiddenPit.y, this.hiddenPit.w, this.hiddenPit.h);
    } else {
      // Subtle warning shadow edges for revealed pit
      ctx.fillStyle = 'rgba(61, 30, 54, 0.14)';
      ctx.fillRect(this.hiddenPit.x, this.hiddenPit.y, this.hiddenPit.w, 10);
    }

    // 4. Collapsing floor tiles (identical look, shakes when triggered!)
    for (const f of this.fallingFloors) {
      if (f.y > GAME_HEIGHT + 40) continue;
      const shakeX = f.state === 'triggered' ? Math.sin(this.time * 75) * 3 : 0;
      this._drawGroundBlock(ctx, f.x + shakeX, f.y, f.w, f.h);
    }

    // 5. Midway Checkpoint Flag
    this._drawCheckpointFlag(ctx, this.checkpoint.x, this.checkpoint.y);

    // 6. Invisible Troll Block (only visible once hit!)
    if (this.invisibleBlock.revealed) {
      const ib = this.invisibleBlock;
      const bounceY = ib.bounceTimer > 0 ? -Math.sin((ib.bounceTimer / 0.25) * Math.PI) * 8 : 0;
      this._drawTrollBlock(ctx, ib.x, ib.y + bounceY, ib.w, ib.h);
    }

    // 7. Evil Cloud
    this._drawEvilCloud(ctx, this.evilCloud);

    // 8. Runaway Goat Goal
    this._drawGoatGoal(ctx, this.goat);

    // 9. Crab Player
    if (!this.dead) {
      this._drawCrab(ctx, this.crab);
    }

    ctx.restore();
  }

  _drawSoftCloud(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, h * 0.65, 0, Math.PI * 2);
    ctx.arc(x + w * 0.3, y - h * 0.2, h * 0.8, 0, Math.PI * 2);
    ctx.arc(x + w * 0.65, y, h * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawGroundBlock(ctx, x, y, w, h) {
    // Soil
    ctx.fillStyle = '#e7c6a5';
    ctx.fillRect(x, y + 10, w, h - 10);

    // Grass top
    ctx.fillStyle = '#52b788';
    ctx.fillRect(x, y, w, 14);
    ctx.fillStyle = '#38b000';
    ctx.fillRect(x, y, w, 5);

    // Plum outline
    ctx.strokeStyle = COLORS.inkPlum;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
  }

  _drawCheckpointFlag(ctx, x, y) {
    ctx.strokeStyle = COLORS.inkPlum;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 64);
    ctx.stroke();

    const active = this.checkpointReached;
    ctx.fillStyle = active ? '#ff0844' : '#ffb3c6';
    ctx.beginPath();
    ctx.moveTo(x + 2, y - 62);
    ctx.lineTo(x + 34, y - 50);
    ctx.lineTo(x + 2, y - 38);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.stroke();

    if (this.checkpointBannerTimer > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, this.checkpointBannerTimer);
      ctx.fillStyle = '#ff0844';
      ctx.font = 'bold 15px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🚩', x + 10, y - 74 - (1.6 - this.checkpointBannerTimer) * 14);
      ctx.restore();
    }
  }

  _drawTrollBlock(ctx, x, y, w, h) {
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = COLORS.inkPlum;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);

    // Smug troll eyes + grin
    ctx.fillStyle = COLORS.inkPlum;
    ctx.beginPath();
    ctx.arc(x + 12, y + 15, 3, 0, Math.PI * 2);
    ctx.arc(x + 26, y + 15, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + 22, 8, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  _drawEvilCloud(ctx, ec) {
    if (ec.state === 'cooldown' && ec.timer > 1.2) return;
    const isEvil = ec.state === 'diving' || ec.state === 'splat';
    const x = ec.x;
    const y = ec.y + (ec.state === 'cute' ? Math.sin(this.time * 2.5) * 4 : 0);

    ctx.save();
    ctx.fillStyle = isEvil ? '#2b193d' : '#fffafb';
    ctx.strokeStyle = isEvil ? '#ff0844' : '#ff9ebb';
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.arc(x + 20, y + 26, 17, 0, Math.PI * 2);
    ctx.arc(x + 38, y + 18, 21, 0, Math.PI * 2);
    ctx.arc(x + 56, y + 26, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Face
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (isEvil) {
      ctx.fillStyle = '#ff0844';
      ctx.font = 'bold 18px "Segoe UI Emoji", sans-serif';
      ctx.fillText('😈', x + ec.w * 0.5, y + 25);
    } else {
      ctx.fillStyle = '#3d1e36';
      ctx.font = 'bold 13px "Segoe UI", sans-serif';
      ctx.fillText('^ ◡ ^', x + ec.w * 0.5, y + 25);
    }
    ctx.restore();
  }

  _drawGoatGoal(ctx, goat) {
    const img = this.app.assets.getImage('goat_lazy');
    const bob = goat.sliding ? -Math.abs(Math.sin(this.time * 24)) * 10 : Math.sin(goat.bobPhase) * 2.5;

    // Soft halo once settled
    if (goat.settled) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 209, 102, 0.35)';
      ctx.beginPath();
      ctx.arc(goat.x + goat.w * 0.5, goat.y + goat.h * 0.5, 34 + Math.sin(this.time * 5) * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.drawImage(img, goat.x - 4, goat.y - 4 + bob, goat.w + 8, goat.h + 8);

    if (this.goatBubbleTimer > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 250, 251, 0.92)';
      ctx.strokeStyle = '#ff6b9d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(goat.x - 36, goat.y - 34, 118, 26, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3d1e36';
      ctx.font = 'bold 12px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💨 🐐💨', goat.x + 23, goat.y - 21);
      ctx.restore();
    }
  }

  _drawCrab(ctx, crab) {
    const key = this.won ? 'crab_happy' : 'crab_idle';
    const img = this.app.assets.getImage(key);
    const tilt = Math.abs(crab.vx) > 5 && crab.grounded ? Math.sin(crab.walkCycle) * 0.08 : 0;

    ctx.save();
    ctx.translate(crab.x + crab.w * 0.5, crab.y + crab.h * 0.5);
    ctx.scale(crab.facing, 1);
    ctx.rotate(tilt);
    ctx.drawImage(img, -23, -24, 46, 46);
    ctx.restore();
  }

  exit() {
    for (const id of this._timers) {
      clearTimeout(id);
    }
    this._timers.clear();

    for (const fn of this._cleanups) {
      fn();
    }
    this._cleanups.length = 0;

    this.pointerSets.left.clear();
    this.pointerSets.right.clear();
    this.pointerSets.jump.clear();

    this.rootEl?.remove();
    this.rootEl = null;
    this.deathBadgeEl = null;
    this.btnEls = {};
  }
}
