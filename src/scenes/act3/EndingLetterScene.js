import { GAME_WIDTH as W, GAME_HEIGHT as H, BALANCE } from '../../config/gameConfig.js';

/**
 * Hồi 3 — THƯ (key `endingLetter`). Người làm tỏ tình NGOÀI ĐỜI, game chỉ dọn đường:
 *   phong bì kraft (MỞ!) → thư bay ra phát video kỷ niệm (`media-manifest.json` → letterVideo)
 *   → LẬT! → mặt sau: "QUAY SANG BÊN CẠNH" + mũi tên (phía `storyContent.act3.letter.turnSide`)
 *   → 2 nút: ĐỒNG Ý / CHÊ (bấm Chê lần 1: lõi hồng gạch chữ; bấm tiếp: nút chạy trốn, nhỏ dần rồi biến mất)
 *   → ĐỒNG Ý: pháo giấy + Giấy chứng nhận kết hôn (đóng dấu) + nút HUY HIỆU.
 * Phong bì vẽ canvas (cùng bàn gỗ với Sổ vá tim); thư, video, nút, giấy chứng nhận là DOM.
 */

const INK = '#3d2326';
const TAU = Math.PI * 2;
const L = () => BALANCE.letter;
const HAND = new Path2D('M13 6.5a2.5 2.5 0 0 1 5 0V14h1.5a2.3 2.3 0 0 1 2.3 2.3V17h1.2a2.2 2.2 0 0 1 2.2 2.2v3.6c0 4.2-3.4 7.2-7.8 7.2h-2.1c-3.1 0-5.4-1.6-7.2-4.6l-2.3-3.7a2.1 2.1 0 0 1 3.4-2.5L13 21V6.5Z');
const HEART = new Path2D('M64 112 C 30 88 14 68 14 46 C 14 30 26 20 40 20 C 52 20 60 28 64 36 C 68 28 76 20 88 20 C 102 20 114 30 114 46 C 114 68 98 88 64 112 Z');
const ENV = { x: 195, y: 470, w: 310, h: 206 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutBack = (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);

export class EndingLetterScene {
  constructor(app) {
    this.app = app;
    this._unsubs = [];
    this._timers = new Set();
    this.dom = {};
  }

  enter() {
    this.c = this.app.content.act3.letter;
    this.time = 0;
    this.stage = 'envelope'; // envelope → opening → video → back → buttons → accepted
    this.flap = 0;
    this.rise = 0;
    this.drop = 0;
    this.rejectTaps = 0;
    this.stamps = [];
    this.app.audio.playBgm('bgm_10_confess');
    this.app.uiLayer.innerHTML = '';
    this._injectStyles();
    this._buildCard();
    this._unsubs.push(this.app.input.onPointerDown((pt) => this._onDown(pt)));
    this._after(0.3, () => {
      this.drop = 0.001;
    });
    this._after(1.1, () => this._stamp(this.c.stamps.open, W / 2, 230));
  }

  exit() {
    for (const u of this._unsubs) u();
    this._unsubs = [];
    for (const t of this._timers) clearTimeout(t);
    this._timers.clear();
    this.app.audio.pauseMedia(this.dom.video);
    this.app.uiLayer.innerHTML = '';
    this.dom = {};
  }

  _after(sec, fn) {
    const id = setTimeout(() => {
      this._timers.delete(id);
      fn();
    }, sec * 1000);
    this._timers.add(id);
  }

  _slot(name, opts) {
    this.app.audio?.playSlot?.(name, opts);
  }

  _stamp(text, x, y, size = 58, color = '#ffd166') {
    this.stamps.push({ text, x, y, size, color, age: 0, life: 1.6, rot: (Math.random() - 0.5) * 0.2 });
  }

  // ───────────────────────── DOM: lá thư ─────────────────────────

  _injectStyles() {
    const st = document.createElement('style');
    st.textContent = `
      .lt-root { position: absolute; inset: 0; pointer-events: none; font-family: Coiny, sans-serif; color: ${INK}; }
      .lt-card { position: absolute; left: 50%; top: 50%; width: 344px; height: 600px; margin: -318px 0 0 -172px;
        perspective: 1400px; pointer-events: none; transform: translateY(40px) scale(0.42); opacity: 0;
        transition: transform 0.7s cubic-bezier(.2,1.3,.4,1), opacity 0.3s ease; }
      .lt-card.show { transform: none; opacity: 1; pointer-events: auto; }
      .lt-flip { position: absolute; inset: 0; transform-style: preserve-3d; transition: transform 0.9s cubic-bezier(.5,0,.3,1); }
      .lt-card.flipped .lt-flip { transform: rotateY(180deg); }
      .lt-face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden;
        border-radius: 10px; border: 4px solid ${INK}; box-shadow: 0 10px 0 rgba(61,35,38,0.28); overflow: hidden; }
      .lt-front { background: #fffdf7; padding: 16px; display: flex; flex-direction: column; }
      .lt-back { transform: rotateY(180deg); background: #ecd3ad;
        background-image: radial-gradient(rgba(122,86,80,0.13) 1px, transparent 1.4px); background-size: 9px 9px;
        display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
      .lt-tape { position: absolute; top: -6px; left: 50%; width: 130px; height: 30px; margin-left: -65px; transform: rotate(-3deg);
        background: rgba(255,143,171,0.85); background-image: radial-gradient(#fff 2.3px, transparent 2.8px); background-size: 14px 15px; z-index: 2; }
      .lt-video-wrap { position: relative; flex: 1; border-radius: 6px; overflow: hidden; background: #2a1830; border: 2.5px solid ${INK}; }
      .lt-video-wrap video { width: 100%; height: 100%; object-fit: contain; display: block; background: #2a1830; }
      .lt-ph { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 4px;
        background: linear-gradient(#fffaf3, #ffd6e0); }
      .lt-ph img { width: 120px; height: 120px; object-fit: contain; }
      .lt-front-foot { height: 70px; display: flex; align-items: center; justify-content: space-between; padding: 0 4px; }
      .lt-front-foot img { width: 58px; height: 58px; object-fit: contain; }
      .lt-flip-btn { border: 4px solid ${INK}; border-radius: 999px; background: #ffd166; color: #fffaf3; font-family: Coiny, sans-serif;
        font-size: 30px; padding: 4px 22px 0; -webkit-text-stroke: 5px ${INK}; paint-order: stroke fill; box-shadow: 0 5px 0 ${INK};
        opacity: 0; transform: scale(0.4); transition: transform 0.4s cubic-bezier(.2,1.6,.4,1), opacity 0.2s; pointer-events: none; }
      .lt-flip-btn.show { opacity: 1; transform: scale(1); pointer-events: auto; animation: ltWiggle 1.2s ease-in-out 0.5s infinite; }
      @keyframes ltWiggle { 0%,100% { transform: rotate(-4deg) scale(1); } 50% { transform: rotate(4deg) scale(1.08); } }
      .lt-turn { font-size: 48px; line-height: 1.05; color: #fffaf3; -webkit-text-stroke: 9px ${INK}; paint-order: stroke fill; padding: 0 18px; }
      .lt-arrow { margin-top: 22px; line-height: 0;
        animation: ltPoint 0.9s ease-in-out infinite; }
      .lt-arrow.left { animation-name: ltPointL; }
      @keyframes ltPoint { 0%,100% { transform: translateX(-10px); } 50% { transform: translateX(22px); } }
      @keyframes ltPointL { 0%,100% { transform: translateX(10px); } 50% { transform: translateX(-22px); } }
      .lt-goat { position: absolute; bottom: 92px; width: 120px; height: 120px; object-fit: contain; }
      .lt-goat.right { right: -12px; transform: rotate(-8deg); }
      .lt-goat.left { left: -12px; transform: rotate(8deg) scaleX(-1); }
      .lt-btns { position: absolute; left: 0; right: 0; bottom: 22px; display: flex; justify-content: center; align-items: center; gap: 16px;
        opacity: 0; transform: translateY(40px); transition: transform 0.5s cubic-bezier(.2,1.4,.4,1), opacity 0.3s; pointer-events: none; }
      .lt-btns.show { opacity: 1; transform: none; pointer-events: auto; }
      .lt-yes, .lt-no { border: 4px solid ${INK}; border-radius: 999px; font-family: Coiny, sans-serif; cursor: pointer; box-shadow: 0 6px 0 ${INK};
        -webkit-text-stroke: 5px ${INK}; paint-order: stroke fill; color: #fffaf3; }
      .lt-yes { background: #ff6b9d; font-size: 32px; padding: 8px 26px 2px; animation: ltBeat 1s ease-in-out infinite; }
      @keyframes ltBeat { 0%,100% { transform: scale(1); } 15% { transform: scale(1.1); } 30% { transform: scale(1); } 45% { transform: scale(1.06); } }
      .lt-yes:active, .lt-no:active { box-shadow: 0 2px 0 ${INK}; translate: 0 4px; }
      .lt-no { position: relative; background: #a98f86; font-size: 22px; padding: 6px 16px 0; transition: left 0.25s, top 0.25s, transform 0.25s; }
      .lt-no svg { position: absolute; left: -8px; top: 8px; width: calc(100% + 16px); height: 70%; pointer-events: none; overflow: visible; }
      .lt-no svg path { fill: none; stroke: #ff0844; stroke-width: 6; stroke-linecap: round; stroke-dasharray: 420; stroke-dashoffset: 420; transition: stroke-dashoffset 0.5s ease; }
      .lt-no.crossed svg path { stroke-dashoffset: 0; }
      .lt-no.floating { position: absolute; z-index: 40; pointer-events: auto; }
      .lt-core { position: absolute; width: 76px; height: 76px; pointer-events: none; opacity: 0; transition: opacity 0.2s; }
      .lt-core img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
      .lt-core img.lt-core-face { inset: auto; left: 17%; top: 26%; width: 66%; height: auto; }
      .lt-core.show { opacity: 1; animation: ltPop 0.4s cubic-bezier(.2,1.6,.4,1); }
      @keyframes ltPop { from { transform: scale(0.2) rotate(-20deg); } to { transform: none; } }
      .lt-cert { position: absolute; left: 50%; top: 50%; width: 350px; margin-left: -175px; transform: translateY(-50%) scale(0.3) rotate(-8deg);
        opacity: 0; transition: transform 0.7s cubic-bezier(.2,1.3,.4,1), opacity 0.3s; pointer-events: auto;
        background: #fffdf7; border: 4px solid ${INK}; border-radius: 8px; padding: 10px; box-shadow: 0 10px 0 rgba(61,35,38,0.3); }
      .lt-cert.show { opacity: 1; transform: translateY(-50%) rotate(-1.2deg); }
      .lt-cert-in { border: 3px double #c9456e; border-radius: 4px; padding: 16px 14px 14px; position: relative;
        background: radial-gradient(circle at 50% 40%, #fff6f8, #fffdf7 70%); }
      .lt-cert-title { text-align: center; font-size: 26px; line-height: 1.1; color: #ff6b9d; -webkit-text-stroke: 6px ${INK}; paint-order: stroke fill; }
      .lt-cert-issuer { text-align: center; font-family: Mali, sans-serif; font-weight: 700; font-size: 13px; color: #7a5650; margin-top: 2px; }
      .lt-cert-pics { display: flex; justify-content: center; align-items: flex-end; gap: 6px; margin: 12px 0 8px; }
      .lt-cert-pics img { width: 92px; height: 92px; object-fit: contain; }
      .lt-cert-photo { width: 112px; height: 112px; object-fit: cover; border: 5px solid #fff; outline: 2.5px solid ${INK}; transform: rotate(3deg); }
      .lt-row { display: flex; gap: 8px; font-family: Mali, sans-serif; font-size: 15px; padding: 5px 2px; border-bottom: 1.5px dashed #e0c3a8; }
      .lt-row b { font-family: Coiny, sans-serif; font-weight: 400; width: 82px; flex-shrink: 0; color: #c9456e; }
      .lt-row span { font-weight: 700; }
      .lt-seal { position: absolute; right: 8px; bottom: 38px; width: 104px; height: 104px; border-radius: 50%; border: 5px solid #ff0844;
        color: #ff0844; display: flex; align-items: center; justify-content: center; font-size: 19px; text-align: center; line-height: 1;
        transform: rotate(-16deg) scale(3); opacity: 0; transition: transform 0.35s cubic-bezier(.5,0,.6,1.6), opacity 0.15s; background: rgba(255,240,244,0.6); }
      .lt-seal::before { content: ''; position: absolute; inset: 5px; border-radius: 50%; border: 2px solid #ff0844; }
      .lt-seal.show { opacity: 0.88; transform: rotate(-16deg) scale(1); }
      .lt-badges { display: block; margin: 14px auto 2px; border: 4px solid ${INK}; border-radius: 999px; background: #ffd166; color: #fffaf3;
        font-family: Coiny, sans-serif; font-size: 22px; padding: 6px 22px 0; -webkit-text-stroke: 5px ${INK}; paint-order: stroke fill; box-shadow: 0 5px 0 ${INK}; cursor: pointer; }
    `;
    this.app.uiLayer.appendChild(st);
  }

  _buildCard() {
    const A = this.app.assets;
    const vid = A.getLetterVideo?.() || { available: false };
    const root = document.createElement('div');
    root.className = 'lt-root';
    const side = this.c.turnSide === 'left' ? 'left' : 'right';
    root.innerHTML = `
      <div class="lt-card">
        <div class="lt-flip">
          <div class="lt-face lt-front">
            <div class="lt-video-wrap">
              ${vid.available
                ? `<video playsinline webkit-playsinline preload="none" ${vid.poster ? `poster="${vid.poster}"` : ''} src="${vid.src}"></video>`
                : `<div class="lt-ph"><img src="${A.getImageSrc('crab_happy')}" alt=""><img src="${A.getImageSrc('goat_lazy')}" alt=""></div>`}
            </div>
            <div class="lt-front-foot">
              <img src="${A.getImageSrc('crab_idle')}" alt="">
              <button type="button" class="lt-flip-btn">${this.c.stamps.flip}</button>
            </div>
          </div>
          <div class="lt-face lt-back">
            <div class="lt-turn">${this.c.turnText}</div>
            <div class="lt-arrow ${side}"><svg viewBox="0 0 140 80" width="150" height="86" style="${side === 'left' ? 'transform:scaleX(-1)' : ''}"><path d="M8 28 H78 V8 L132 40 L78 72 V52 H8 Z" fill="#ff6b9d" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M16 34 H70" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/></svg></div>
            <img class="lt-goat ${side}" src="${A.getImageSrc('goat_lazy')}" alt="">
            <div class="lt-btns">
              <button type="button" class="lt-yes">${this.c.acceptBtn}</button>
              <button type="button" class="lt-no">${this.c.rejectBtn}<svg viewBox="0 0 100 30" preserveAspectRatio="none"><path d="M2 18 C 20 6, 30 26, 50 14 S 80 4, 98 16"/></svg></button>
            </div>
            <div class="lt-core">${A.hasImage('boss_body_pink')
              ? `<img src="${A.getImageSrc('boss_body_pink')}" alt=""><img class="lt-core-face" src="${A.getImageSrc('boss_face_tantrum')}" alt="">`
              : `<img src="${A.getImageSrc('crab_happy')}" alt="">`}</div>
          </div>
          <div class="lt-tape"></div>
        </div>
      </div>
    `;
    this.app.uiLayer.appendChild(root);
    const q = (s) => root.querySelector(s);
    this.dom = { root, card: q('.lt-card'), video: q('video'), flipBtn: q('.lt-flip-btn'), btns: q('.lt-btns'), yes: q('.lt-yes'), no: q('.lt-no'), core: q('.lt-core') };
    this._unsubs.push(this.app.audio.registerMedia(this.dom.video));
    if (!vid.available) console.warn('[Letter] chưa có video thư — hiện ảnh giữ chỗ');
    const stop = (e) => e.stopPropagation();
    root.addEventListener('pointerdown', stop);
    this.dom.flipBtn.addEventListener('click', () => this._flip());
    this.dom.video?.addEventListener('ended', () => this._showFlip());
    this.dom.video?.addEventListener('click', () => {
      const v = this.dom.video;
      if (v.paused) this.app.audio.playMedia(v).catch(() => {});
      else this.app.audio.pauseMedia(v);
    });
    this.dom.yes.addEventListener('click', () => this._accept());
    this.dom.no.addEventListener('click', () => this._reject());
  }

  // ───────────────────────── luồng ─────────────────────────

  _onDown({ x, y }) {
    if (this.stage !== 'envelope' || this.drop < 1) return;
    if (Math.abs(x - ENV.x) > ENV.w / 2 + 20 || Math.abs(y - ENV.y) > ENV.h / 2 + 60) return;
    this.stage = 'opening';
    this._slot('letter_open');
    this.app.shake?.(4, 0.12);
    this.app.particles?.emitHearts?.(ENV.x, ENV.y - 60, 12);
    // gọi play() ngay trong cú chạm (trình duyệt điện thoại chỉ cho phát có tiếng khi người dùng chạm)
    const v = this.dom.video;
    // Dừng đồng bộ trước play(): không đè tiếng video, không mất user gesture.
    this.app.audio.stopBgm({ fade: 0 });
    if (v) {
      v.muted = this.app.audio.muted;
      v.currentTime = 0;
      this.app.audio.playMedia(v).then(() => {
        if (this.stage === 'opening') this.app.audio.pauseMedia(v);
      }).catch((e) => console.warn('[Letter] chưa phát được video:', e?.message));
    }
    this._after(0.95, () => {
      this.stage = 'video';
      this.dom.card.classList.add('show');
      if (v) {
        this.app.audio.playMedia(v).catch((e) => {
          console.warn('[Letter] video bị chặn tự phát — chạm vào video để phát', e?.message);
        });
        this._after(L().flipAfter, () => this._showFlip());
      } else {
        this._after(1.5, () => this._showFlip());
      }
    });
  }

  _showFlip() {
    if (this.stage !== 'video') return;
    this.dom.flipBtn.classList.add('show');
  }

  _flip() {
    if (this.stage !== 'video') return;
    this.stage = 'back';
    this.app.audio.pauseMedia(this.dom.video);
    this._slot('card_flip');
    this.dom.card.classList.add('flipped');
    this.app.audio.playBgm('bgm_10_confess');
    this._after(0.7, () => this._slot('turn_side'));
    this._after(L().buttonsAfter, () => {
      this.stage = 'buttons';
      this.dom.btns.classList.add('show');
    });
  }

  _reject() {
    if (this.stage !== 'buttons') return;
    this.rejectTaps++;
    this.app.state?.bump?.('rejectTaps');
    const no = this.dom.no;
    if (this.rejectTaps === 1) {
      // lõi hồng tsundere nhảy ra gạch chữ
      no.classList.add('crossed');
      const core = this.dom.core;
      const r = no.getBoundingClientRect();
      const host = this.dom.card.getBoundingClientRect();
      const sx = host.width / 344;
      core.style.left = `${(r.right - host.left) / sx - 26}px`;
      core.style.top = `${(r.top - host.top) / sx - 58}px`;
      core.classList.add('show');
      this._slot('reject_cross');
      this.app.shake?.(5, 0.15);
      this._after(1.4, () => core.classList.remove('show'));
      return;
    }
    if (this.rejectTaps - 1 >= L().rejectRuns) {
      this.app.particles?.emitSparkles?.(W / 2, H / 2, 12, '#a98f86');
      no.remove();
      return;
    }
    // chạy trốn: ra khỏi khung thư sang chỗ khác (tọa độ logic 390×844), nhỏ dần
    this._slot('reject_run');
    const root = this.dom.root;
    const rr = root.getBoundingClientRect();
    const sc = rr.width / W || 1;
    if (!no.classList.contains('floating')) {
      no.classList.add('floating');
      root.appendChild(no);
    }
    const k = 1 - (this.rejectTaps - 1) * 0.14;
    const bw = no.offsetWidth || 90;
    const bh = no.offsetHeight || 44;
    const yes = this.dom.yes.getBoundingClientRect();
    const yx = (yes.left + yes.width / 2 - rr.left) / sc;
    const yy = (yes.top - rr.top) / sc;
    let x = 20;
    let y = 100;
    for (let tries = 0; tries < 10; tries++) {
      x = 20 + Math.random() * (W - bw - 40);
      y = 150 + Math.random() * (H - bh - 330);
      if (Math.abs(x + bw / 2 - yx) > 110 || Math.abs(y - yy) > 90) break;
    }
    no.style.left = `${x}px`;
    no.style.top = `${y}px`;
    no.style.transform = `scale(${k}) rotate(${(Math.random() - 0.5) * 30}deg)`;
  }

  _accept() {
    if (this.stage !== 'buttons') return;
    this.stage = 'accepted';
    this.dom.no?.remove();
    this.app.state.markGameCompleted();
    this._slot('accept');
    this.app.engine?.flash?.('#fff0f6', 0.4);
    this.app.shake?.(8, 0.3);
    const burst = (n) => {
      this.app.particles?.emitConfetti?.(Math.random() * W, 120 + Math.random() * 300, 34);
      this.app.particles?.emitHearts?.(Math.random() * W, 300 + Math.random() * 300, 14);
      if (n > 0) this._after(0.35, () => burst(n - 1));
    };
    burst(7);
    this.dom.card.style.transition = 'transform 0.6s ease, opacity 0.5s ease';
    this.dom.card.style.transform = 'translateY(-120px) scale(0.6) rotate(-10deg)';
    this.dom.card.style.opacity = '0';
    this._after(0.7, () => this._showCertificate());
  }

  _showCertificate() {
    const A = this.app.assets;
    const C = this.c.certificate;
    const now = new Date();
    const date = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
    const mem = (A.getMemories?.() || []).find((m) => m.available && m.type !== 'video');
    const cert = document.createElement('div');
    cert.className = 'lt-cert';
    cert.innerHTML = `
      <div class="lt-cert-in">
        <div class="lt-cert-title">${C.title}</div>
        <div class="lt-cert-issuer">${C.issuer}</div>
        <div class="lt-cert-pics">
          <img src="${A.getImageSrc('crab_happy')}" alt="">
          ${mem ? `<img class="lt-cert-photo" src="${mem.src}" alt="">` : ''}
          <img src="${A.getImageSrc('goat_lazy')}" alt="">
        </div>
        ${C.rows.map(([k, v]) => `<div class="lt-row"><b>${k}</b><span>${String(v).replace('{date}', date)}</span></div>`).join('')}
        <div class="lt-seal">${C.seal}</div>
        <button type="button" class="lt-badges">${C.badgesBtn}</button>
      </div>
    `;
    this.dom.root.appendChild(cert);
    cert.addEventListener('pointerdown', (e) => e.stopPropagation());
    cert.querySelector('.lt-badges').addEventListener('click', () => this.app.ui?.achievementsModal?.open?.());
    requestAnimationFrame(() => cert.classList.add('show'));
    this._after(0.9, () => {
      cert.querySelector('.lt-seal').classList.add('show');
      this._after(0.3, () => {
        this._slot('seal_stamp');
        this.app.shake?.(7, 0.2);
      });
    });
    this.app.ui?.achievementsModal?.setHighlighted?.(true);
    this.dom.cert = cert;
  }

  // ───────────────────────── canvas: bàn + phong bì ─────────────────────────

  update(dt) {
    this.time += dt;
    if (this.drop > 0 && this.drop < 1) this.drop = Math.min(1, this.drop + dt / 0.6);
    if (this.stage !== 'envelope') {
      this.flap = Math.min(1, this.flap + dt / 0.35);
      if (this.flap >= 1) this.rise = Math.min(1, this.rise + dt / 0.6);
    }
    for (const s of this.stamps) s.age += dt;
    this.stamps = this.stamps.filter((s) => s.age < s.life);
  }

  render(ctx) {
    const desk = ctx.createLinearGradient(0, 0, 0, H);
    desk.addColorStop(0, '#f2d6bd');
    desk.addColorStop(1, '#e6c09f');
    ctx.fillStyle = desk;
    ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W / 2, 440, 30, W / 2, 440, 330);
    glow.addColorStop(0, 'rgba(255, 250, 238, 0.8)');
    glow.addColorStop(1, 'rgba(255, 250, 238, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    if (this.stage === 'accepted') return;
    const d = this.drop <= 0 ? 0 : easeOutBack(this.drop);
    if (d <= 0) return;
    const y = lerp(-260, ENV.y, d);
    const hidden = this.stage === 'video' || this.stage === 'back' || this.stage === 'buttons';
    ctx.save();
    ctx.globalAlpha = hidden ? 0.35 : 1;
    this._drawEnvelope(ctx, ENV.x, y + Math.sin(this.time * 2) * 3);
    ctx.restore();
    if (this.stage === 'envelope' && this.drop >= 1) {
      const press = (Math.sin(this.time * 10) + 1) / 2;
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.translate(ENV.x + 60 - 20, ENV.y + 40 - 10 + press * 8);
      ctx.scale(1.8, 1.8);
      ctx.fillStyle = '#fff';
      ctx.fill(HAND);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.stroke(HAND);
      ctx.restore();
    }
    const A = this.app.assets;
    if (!hidden) {
      ctx.drawImage(A.getImage('crab_happy'), 30, 640, 120, 120);
      ctx.drawImage(A.getImage('goat_lazy'), 232, 630, 130, 130);
    }
    this._renderStamps(ctx);
  }

  _drawEnvelope(ctx, x, y) {
    const { w, h } = ENV;
    ctx.save();
    ctx.translate(x, y);
    // thư nhô lên
    if (this.rise > 0) {
      const ly = -this.rise * 120;
      ctx.fillStyle = '#fffdf7';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.fillRect(-w / 2 + 22, -h / 2 + 14 + ly, w - 44, h - 30);
      ctx.strokeRect(-w / 2 + 22, -h / 2 + 14 + ly, w - 44, h - 30);
    }
    ctx.fillStyle = 'rgba(61, 35, 38, 0.2)';
    ctx.fillRect(-w / 2 + 6, -h / 2 + 10, w, h);
    ctx.fillStyle = '#d9a877';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    // nếp gấp 2 bên + dưới
    ctx.fillStyle = '#e6bd8f';
    ctx.beginPath();
    ctx.moveTo(-w / 2, h / 2);
    ctx.lineTo(0, 6);
    ctx.lineTo(w / 2, h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.stroke();
    // nắp: lật lên theo flap
    const fk = Math.cos(this.flap * Math.PI);
    ctx.fillStyle = fk > 0 ? '#c98f5c' : '#e8c79f';
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2);
    ctx.lineTo(0, -h / 2 + (h * 0.62) * fk);
    ctx.lineTo(w / 2, -h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // con dấu trái tim (sáp hồng)
    if (fk > 0.2) {
      const sy = -h / 2 + h * 0.62 * fk - 4;
      ctx.save();
      ctx.translate(0, sy);
      ctx.scale(0.52, 0.52);
      ctx.translate(-64, -66);
      ctx.fillStyle = '#ff6b9d';
      ctx.fill(HEART);
      ctx.lineWidth = 8;
      ctx.strokeStyle = INK;
      ctx.stroke(HEART);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath();
      ctx.ellipse(40, 42, 10, 6, -0.6, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  _renderStamps(ctx) {
    for (const s of this.stamps) {
      const k = s.age < 0.2 ? lerp(2.2, 1, easeOutBack(Math.min(1, s.age / 0.2))) : 1;
      ctx.save();
      ctx.globalAlpha = clamp((s.life - s.age) / 0.3, 0, 1);
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.scale(k, k);
      ctx.font = `${s.size}px Coiny, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(6, s.size * 0.2);
      ctx.strokeStyle = INK;
      ctx.strokeText(s.text, 0, 0);
      ctx.fillStyle = s.color;
      ctx.fillText(s.text, 0, 0);
      ctx.restore();
    }
  }
}
