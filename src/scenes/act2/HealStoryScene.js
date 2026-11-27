/**
 * Màn 2.2: Overlay Storybook Hồi Phục (Oreo Xoay & Chấm / Sữa Chua Cắm Ống Hút)
 */
export class HealStoryScene {
  constructor(app) {
    this.app = app;
    this.content = null;
    this.mode = 'oreo'; // 'oreo' | 'yogurt'
    this.completed = false;
    this.popped = false;
    this.autoPopTimer = null;
    this._timers = new Set();
    this.rootEl = null;
  }

  _setTimeout(fn, ms) {
    const id = setTimeout(() => {
      this._timers.delete(id);
      fn();
    }, ms);
    this._timers.add(id);
    return id;
  }

  enter() {
    this.content = this.app.content.act2.healStory;
    this.mode = Math.random() < 0.5 ? 'oreo' : 'yogurt';
    this.completed = false;
    this.popped = false;

    const screen = document.createElement('div');
    screen.className = 'storybook-screen';
    screen.style.zIndex = '40';

    const snackData = this.content[this.mode];

    const header = document.createElement('div');
    header.className = 'storybook-header';
    header.style.display = 'none';
    header.innerHTML = `
      <h2 class="storybook-title">${this.content.title}</h2>
      <p class="storybook-subtitle">${snackData.title}</p>
    `;

    const hintEl = document.createElement('div');
    hintEl.style.cssText = 'display:none;';
    hintEl.textContent = snackData.step1Hint;

    const stage = document.createElement('div');
    stage.className = 'storybook-stage';
    stage.style.cssText += 'display:flex;flex-direction:column;align-items:center;justify-content:center;';

    const footer = document.createElement('div');
    footer.style.cssText = 'min-height:58px;display:flex;align-items:center;justify-content:center;padding:4px 0;';

    screen.appendChild(header);
    screen.appendChild(hintEl);
    screen.appendChild(stage);
    screen.appendChild(footer);
    this.app.uiLayer.appendChild(screen);
    this.rootEl = screen;

    if (this.mode === 'oreo') {
      this._setupOreo(stage, hintEl, footer, snackData);
    } else {
      this._setupYogurt(stage, hintEl, footer, snackData);
    }
  }

  _createCrabAvatar(stage) {
    const crabWrap = document.createElement('div');
    crabWrap.style.cssText = `
      position:absolute;right:18px;top:18px;width:112px;text-align:center;
      transition:transform 0.18s ease;pointer-events:auto;
    `;
    const crabImg = document.createElement('img');
    crabImg.src = this.app.assets.getImageSrc('crab_idle');
    crabImg.alt = 'Bé Cua';
    crabImg.style.cssText = 'width:94px;height:94px;object-fit:contain;display:block;margin:0 auto;pointer-events:none;';
    const badge = document.createElement('div');
    badge.textContent = '0/3 ❤️';
    badge.style.cssText = `
      display:inline-block;margin-top:2px;padding:2px 9px;border-radius:999px;
      background:#ffe6ef;border:1.5px solid #ff0844;color:#ff0844;
      font-size:11px;font-weight:900;pointer-events:none;
    `;
    crabWrap.appendChild(crabImg);
    crabWrap.appendChild(badge);
    stage.appendChild(crabWrap);
    return { crabWrap, crabImg, badge };
  }

  _setupOreo(stage, hintEl, footer, copy) {
    const { crabWrap, crabImg, badge } = this._createCrabAvatar(stage);
    let step = 1; // 1 = tap split, 2 = drag to milk, 3 = dunked -> feed crab
    let dunked = false;

    // Milk glass
    const milkGlass = document.createElement('div');
    milkGlass.style.cssText = `
      position:absolute;left:28px;bottom:34px;width:118px;height:142px;
      border-radius:12px 12px 24px 24px;border:3px solid #6f4864;border-top:none;
      background:linear-gradient(180deg,rgba(255,255,255,0.4) 0%,rgba(255,255,255,0.95) 28%,#fffafb 100%);
      box-shadow:0 10px 22px rgba(61,30,54,0.12);overflow:hidden;
      display:flex;align-items:flex-end;justify-content:center;
    `;
    const milkWave = document.createElement('div');
    milkWave.style.cssText = `
      width:100%;height:74%;background:linear-gradient(180deg,#ffffff 0%,#e9f5ff 100%);
      border-top:4px solid #cde7ff;display:flex;align-items:center;justify-content:center;
      font-size:12px;font-weight:900;color:#4ea8de;
    `;
    milkWave.textContent = '🥛 Sữa Tươi';
    milkGlass.appendChild(milkWave);
    stage.appendChild(milkGlass);

    // Oreo cookie
    const oreoWrap = document.createElement('div');
    oreoWrap.style.cssText = `
      position:absolute;left:195px;top:240px;width:110px;height:110px;
      transform:translate(-50%,-50%);touch-action:none;cursor:pointer;
      display:flex;align-items:center;justify-content:center;z-index:5;
    `;
    const oreoImg = document.createElement('img');
    oreoImg.src = this.app.assets.getImageSrc('snack_oreo');
    oreoImg.alt = 'Oreo';
    oreoImg.style.cssText = 'width:94px;height:94px;object-fit:contain;pointer-events:none;transition:transform 0.25s ease;';

    const creamHalf = document.createElement('div');
    creamHalf.style.cssText = `
      position:absolute;right:-10px;bottom:-6px;width:48px;height:48px;border-radius:50%;
      background:#3d1e36;border:4px solid #fffafb;box-shadow:0 4px 10px rgba(0,0,0,0.2);
      display:none;pointer-events:none;
    `;
    oreoWrap.appendChild(oreoImg);
    oreoWrap.appendChild(creamHalf);
    stage.appendChild(oreoWrap);

    let dragging = false;
    let activeId = null;

    const feedCrab = () => {
      if (this.completed || !dunked) return;
      oreoWrap.style.transition = 'transform 0.25s ease, opacity 0.25s ease';
      oreoWrap.style.transform = 'translate(-50%,-50%) scale(0.2)';
      oreoWrap.style.opacity = '0';
      crabImg.src = this.app.assets.getImageSrc('crab_happy');
      crabWrap.style.transform = 'scale(1.14)';
      badge.textContent = '3/3 ❤️';
      badge.style.background = '#d8f3dc';
      badge.style.borderColor = '#38b000';
      badge.style.color = '#2d6a4f';
      this._completeHeal(stage, hintEl, footer, copy.doneLine);
    };

    crabWrap.addEventListener('pointerdown', () => {
      if (dunked && !this.completed) feedCrab();
    });

    oreoWrap.addEventListener('pointerdown', (e) => {
      if (this.completed) return;
      e.stopPropagation();
      if (step === 1) {
        step = 2;
        this.app.audio.play('soundHeartHit');
        oreoImg.style.transform = 'rotate(180deg) scale(1.06)';
        creamHalf.style.display = 'block';
        hintEl.textContent = copy.step2Hint;
        this._spawnStageHearts(stage, 195, 230, 5);
        return;
      }
      dragging = true;
      activeId = e.pointerId;
      try {
        oreoWrap.setPointerCapture(e.pointerId);
      } catch {}
    });

    oreoWrap.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== activeId || this.completed) return;
      const rect = stage.getBoundingClientRect();
      const x = Math.max(40, Math.min(rect.width - 40, e.clientX - rect.left));
      const y = Math.max(40, Math.min(rect.height - 40, e.clientY - rect.top));
      oreoWrap.style.left = `${x}px`;
      oreoWrap.style.top = `${y}px`;

      const mRect = milkGlass.getBoundingClientRect();
      if (!dunked && e.clientX >= mRect.left && e.clientX <= mRect.right && e.clientY >= mRect.top && e.clientY <= mRect.bottom) {
        dunked = true;
        this.app.audio.play('soundHeal');
        milkWave.textContent = '✨ Đã chấm sữa!';
        milkGlass.style.borderColor = '#4ea8de';
        oreoWrap.style.filter = 'drop-shadow(0 0 12px #ffffff)';
        this._spawnStageHearts(stage, x, y, 6);
      }

      if (dunked) {
        const cRect = crabWrap.getBoundingClientRect();
        if (e.clientX >= cRect.left && e.clientX <= cRect.right && e.clientY >= cRect.top && e.clientY <= cRect.bottom) {
          dragging = false;
          feedCrab();
        }
      }
    });

    const endDrag = (e) => {
      if (e.pointerId === activeId) {
        dragging = false;
        activeId = null;
      }
    };
    oreoWrap.addEventListener('pointerup', endDrag);
    oreoWrap.addEventListener('pointercancel', endDrag);
  }

  _setupYogurt(stage, hintEl, footer, copy) {
    const { crabWrap, crabImg, badge } = this._createCrabAvatar(stage);
    let step = 1; // 1 = poke straw, 2 = tap 3 times to slurp
    let slurpCount = 0;

    const cartonWrap = document.createElement('div');
    cartonWrap.style.cssText = `
      position:relative;width:168px;height:210px;margin-top:62px;
      display:flex;flex-direction:column;align-items:center;justify-content:flex-end;
      cursor:pointer;touch-action:none;
    `;

    // Straw
    const straw = document.createElement('div');
    straw.style.cssText = `
      position:absolute;top:-22px;left:54%;width:14px;height:94px;
      background:repeating-linear-gradient(135deg,#ff6b9d 0px,#ff6b9d 8px,#fffafb 8px,#fffafb 16px);
      border:2px solid #3d1e36;border-radius:8px;transform:translateX(-50%) rotate(8deg);
      transition:top 0.25s cubic-bezier(0.22,1,0.36,1);z-index:2;
    `;

    // Yogurt box
    const box = document.createElement('div');
    box.style.cssText = `
      position:relative;width:138px;height:158px;border-radius:20px;
      background:linear-gradient(180deg,#e0fbfc 0%,#ffe6f0 100%);
      border:3px solid #3d1e36;box-shadow:0 12px 24px rgba(61,30,54,0.16);
      overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;
      z-index:3;
    `;
    const levelEl = document.createElement('div');
    levelEl.style.cssText = `
      position:absolute;left:0;right:0;bottom:0;height:82%;
      background:linear-gradient(180deg,rgba(255,250,251,0.85),rgba(189,224,254,0.85));
      transition:height 0.22s ease;pointer-events:none;
    `;
    const boxImg = document.createElement('img');
    boxImg.src = this.app.assets.getImageSrc('snack_yogurt');
    boxImg.alt = 'Sữa chua';
    boxImg.style.cssText = 'position:relative;z-index:2;width:78px;height:78px;object-fit:contain;pointer-events:none;';

    const slurpLabel = document.createElement('div');
    slurpLabel.textContent = '⬇️ Cắm ống hút!';
    slurpLabel.style.cssText = 'position:relative;z-index:2;font-size:12px;font-weight:900;color:#3d1e36;margin-top:4px;pointer-events:none;';

    box.appendChild(levelEl);
    box.appendChild(boxImg);
    box.appendChild(slurpLabel);
    cartonWrap.appendChild(straw);
    cartonWrap.appendChild(box);
    stage.appendChild(cartonWrap);

    let startY = null;
    const pokeStraw = () => {
      if (step !== 1 || this.completed) return;
      step = 2;
      this.app.audio.play('soundHeartHit');
      straw.style.top = '18px';
      hintEl.textContent = copy.step2Hint;
      slurpLabel.textContent = 'Tap hút (0/3)';
      this._spawnStageHearts(stage, 180, 210, 4);
    };

    const doSlurp = () => {
      if (step !== 2 || this.completed) return;
      slurpCount += 1;
      levelEl.style.height = `${Math.max(12, 82 - slurpCount * 24)}%`;
      cartonWrap.style.transform = 'scale(0.94)';
      this._setTimeout(() => {
        if (!this.completed) cartonWrap.style.transform = 'scale(1)';
      }, 110);

      if (slurpCount < 3) {
        this.app.audio.play('soundHeartHit', { rate: 1 + slurpCount * 0.12 });
        slurpLabel.textContent = `Rột rột! (${slurpCount}/3)`;
        crabWrap.style.transform = 'scale(1.08)';
        badge.textContent = `${slurpCount}/3 ❤️`;
        this._spawnStageHearts(stage, 230, 110, 4);
      } else {
        this.app.audio.play('soundHeal');
        slurpLabel.textContent = 'Hết sạch! ✨';
        crabImg.src = this.app.assets.getImageSrc('crab_happy');
        crabWrap.style.transform = 'scale(1.14)';
        badge.textContent = '3/3 ❤️';
        badge.style.background = '#d8f3dc';
        badge.style.borderColor = '#38b000';
        badge.style.color = '#2d6a4f';
        this._completeHeal(stage, hintEl, footer, copy.doneLine);
      }
    };

    cartonWrap.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      startY = e.clientY;
      if (step === 2) {
        doSlurp();
      }
    });
    cartonWrap.addEventListener('pointermove', (e) => {
      if (step === 1 && startY !== null && e.clientY - startY > 18) {
        startY = null;
        pokeStraw();
      }
    });
    cartonWrap.addEventListener('pointerup', (e) => {
      e.stopPropagation();
      if (step === 1) {
        startY = null;
        pokeStraw();
      }
    });
  }

  _completeHeal(stage, hintEl, footer, doneLine) {
    if (this.completed) return;
    this.completed = true;

    this.app.audio.play('soundHeal');
    this.app.particles.emitHearts(195, 420, 22);
    this.app.particles.emitSparkles(195, 360, 16, '#ffd166');
    this._spawnStageHearts(stage, 180, 180, 12);

    hintEl.textContent = doneLine;
    hintEl.style.background = '#d8f3dc';
    hintEl.style.borderColor = '#38b000';

    this.app.state.recordHealTriggered();

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = this.content.backToFightBtn;
    btn.style.cssText = `
      padding:12px 22px;border-radius:999px;border:2px solid #fffafb;
      background:linear-gradient(135deg,#ff6b9d,#ff0844);color:#fffafb;
      font-size:15px;font-weight:900;box-shadow:0 8px 20px rgba(255,8,68,0.35);
      cursor:pointer;touch-action:manipulation;
    `;
    btn.addEventListener('click', () => this._finishAndPop());
    footer.appendChild(btn);

    this.autoPopTimer = setTimeout(() => this._finishAndPop(), 1900);
  }

  _finishAndPop() {
    if (this.popped) return;
    this.popped = true;
    if (this.autoPopTimer) {
      clearTimeout(this.autoPopTimer);
      this.autoPopTimer = null;
    }
    this.app.scenes.popOverlay({ healed: true, hp: 3 });
  }

  _spawnStageHearts(stage, cx, cy, count) {
    for (let i = 0; i < count; i++) {
      const h = document.createElement('div');
      h.textContent = i % 3 === 0 ? '✨' : '💖';
      const dx = (Math.random() - 0.5) * 110;
      const dy = -45 - Math.random() * 80;
      h.style.cssText = `
        position:absolute;left:${cx}px;top:${cy}px;font-size:${16 + Math.random() * 10}px;
        pointer-events:none;z-index:20;transition:transform 0.65s ease-out, opacity 0.65s ease-out;
      `;
      stage.appendChild(h);
      requestAnimationFrame(() => {
        h.style.transform = `translate(${dx}px, ${dy}px) scale(1.25)`;
        h.style.opacity = '0';
      });
      this._setTimeout(() => h.remove(), 680);
    }
  }

  update() {}

  render() {}

  exit() {
    for (const id of this._timers) clearTimeout(id);
    this._timers.clear();
    if (this.autoPopTimer) {
      clearTimeout(this.autoPopTimer);
      this.autoPopTimer = null;
    }
    if (this.rootEl) {
      this.rootEl.remove();
      this.rootEl = null;
    }
  }
}
