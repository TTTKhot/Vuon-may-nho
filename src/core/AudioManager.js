import { ICONS } from '../ui/Icons.js';
import {
  SOUND_SLOTS,
  SOUND_SLOT_DIR,
  SOUND_SLOT_MAX_VARIANTS,
  SOUND_SLOT_EXTENSIONS
} from '../config/soundSlots.js';

import { BGM_TRACKS, BGM_ALIASES, BGM_MIX } from '../config/bgmTracks.js';

export class AudioManager {
  constructor({ hudLayer }) {
    this.hudLayer = hudLayer;
    this.muted = false;
    this.unlocked = false;
    this.ctx = null;

    this.availableFormat = new Map(); // id -> 'mp3' | 'wav' | 'synth'
    this.currentBgmId = null;
    this.bgmAudioEl = new Audio();
    this.bgmAudioEl.preload = 'none';
    this.bgmAudioEl.loop = true;
    this.bgmAudioEl.setAttribute('playsinline', '');
    this._loadedBgmId = null;
    this._bgmToken = 0;
    this._playingToken = null;
    this._bgmFade = 0;
    this._bgmRate = 1;
    this._bgmGain = null;
    this._bgmSource = null;
    this._bgmLevels = new Map();
    this._ramps = new Map();
    this._failedBgm = new Set();
    this._bgmWarnings = new Set();
    this._sfx = new Set();
    this._media = new Set();
    this._resumeMedia = new Set();
    this._synthVoiceTimer = null;
    this.bgmAudioEl.addEventListener('error', () => {
      if (this.bgmAudioEl.error) this._failBgm(this._loadedBgmId);
    });
    // Capture cả HUD/DevTools/DOM video, trước các handler scene.
    for (const event of ['pointerdown', 'touchend', 'keydown', 'click']) {
      document.addEventListener(event, () => this.unlock(true), { capture: true, passive: true });
    }
    document.addEventListener('visibilitychange', () => this._onVisibility());
    this._lastTrollVariant = -1;
    this.bgmBaseVolume = 0.32;

    // Khe âm thanh meme (src/config/soundSlots.js)
    this.slotFiles = new Map(); // tên khe -> [url, ...]
    this.slotFallbacks = new Map(); // tên khe -> số lần phải dùng tiếng tổng hợp
    this._slotLastIdx = new Map();
    this.voiceEl = null;

    this.muteBtn = document.createElement('button');
    this.muteBtn.type = 'button';
    this.muteBtn.className = 'hud-mute-btn';
    this.muteBtn.title = 'Bật/Tắt âm thanh';
    this.muteBtn.innerHTML = ICONS.speakerOn;
    this.muteBtn.addEventListener('click', () => this.toggleMute());
    this.hudLayer?.appendChild(this.muteBtn);

    this._probeFormats();
    this.slotsReady = this._probeSlots();
  }

  async _probeSlots() {
    const names = Object.keys(SOUND_SLOTS);
    await Promise.all(names.map(async (name) => {
      const files = [];
      // Biến thể đánh số liên tiếp: name, name_2, name_3 ... dừng ở số đầu tiên bị thiếu.
      for (let v = 1; v <= SOUND_SLOT_MAX_VARIANTS; v++) {
        const base = v === 1 ? name : `${name}_${v}`;
        let found = null;
        for (const ext of SOUND_SLOT_EXTENSIONS) {
          const url = `${SOUND_SLOT_DIR}/${base}.${ext}`;
          if (await this._isAudioUrlValid(url)) {
            found = url;
            break;
          }
        }
        if (!found) break;
        files.push(found);
      }
      this.slotFiles.set(name, files);
    }));
    const missing = names.filter((n) => (this.slotFiles.get(n) || []).length === 0);
    if (missing.length > 0) {
      console.info(
        `[Audio] ${missing.length}/${names.length} khe âm thanh chưa có file, đang dùng tiếng tổng hợp: ${missing.join(', ')}`
      );
    }
  }

  /**
   * Phát một khe âm thanh meme. Có file thật thì phát file (xoay vòng biến thể),
   * chưa có hoặc trình duyệt chặn thì phát tiếng tổng hợp và đếm lại.
   */
  playSlot(name, { volume = 0.9 } = {}) {
    const slot = SOUND_SLOTS[name];
    if (!slot) {
      console.warn(`[Audio] Khe âm thanh không tồn tại: ${name}`);
      return;
    }
    if (this.muted || document.hidden) return;
    this.unlock();
    if (!this.unlocked) return;

    const files = this.slotFiles.get(name) || [];
    if (files.length === 0) {
      this._countSlotFallback(name, 'chưa có file');
      this._playSlotFallback(slot, volume);
      return;
    }

    let idx = Math.floor(Math.random() * files.length);
    if (files.length > 1 && idx === this._slotLastIdx.get(name)) {
      idx = (idx + 1) % files.length;
    }
    this._slotLastIdx.set(name, idx);

    const el = new Audio(files[idx]);
    const untrack = this._trackSfx(el);
    el.volume = Math.max(0, Math.min(1, volume));

    let release = () => {};
    if (slot.voice) {
      if (this.voiceEl) this.voiceEl.pause();
      this.voiceEl = el;
      this._duckBgm(true);
      release = () => {
        if (this.voiceEl === el) {
          this.voiceEl = null;
          this._duckBgm(false);
        }
      };
      el.addEventListener('ended', release);
      el.addEventListener('pause', release);
      el.addEventListener('error', release);
    }

    el.play().catch((err) => {
      untrack();
      release();
      this._countSlotFallback(name, err?.name || 'play() bị từ chối');
      this._playSlotFallback(slot, volume);
    });
  }

  _countSlotFallback(name, reason) {
    const prev = this.slotFallbacks.get(name) || 0;
    this.slotFallbacks.set(name, prev + 1);
    if (prev === 0 && reason !== 'chưa có file') {
      console.warn(`[Audio] khe ${name}: không phát được file (${reason}), dùng tiếng tổng hợp`);
    }
  }

  /** Báo cáo khe nào có file, khe nào đang phải dùng tiếng tạm (dùng trong DevTools / console). */
  getSlotReport() {
    return Object.keys(SOUND_SLOTS).map((name) => ({
      slot: name,
      files: (this.slotFiles.get(name) || []).length,
      synthFallbacks: this.slotFallbacks.get(name) || 0,
      idea: SOUND_SLOTS[name].idea
    }));
  }

  _duckBgm() {
    this._applyBgmGain();
  }

  _playSlotFallback(slot, volume) {
    if (slot.voice && this._canPlay()) {
      clearTimeout(this._synthVoiceTimer);
      this._synthVoiceTimer = setTimeout(() => {
        this._synthVoiceTimer = null;
        this._applyBgmGain();
      }, 1400);
      this._applyBgmGain();
    }
    this._playSynthPreset(slot.synth, volume);
  }

  _playSynthPreset(preset, volume = 0.8) {
    const v = 0.14 * Math.min(1, volume);
    switch (preset) {
      case 'pop':
        this._tone(620, 'sine', 0.07, v, 1040);
        break;
      case 'sparkle':
        [988, 1319, 1760].forEach((f, i) => setTimeout(() => this._tone(f, 'sine', 0.12, v * 0.8), i * 55));
        break;
      case 'fart':
        this._tone(140, 'sawtooth', 0.22, v * 1.1, 70);
        setTimeout(() => this._tone(110, 'sawtooth', 0.18, v, 55), 150);
        break;
      case 'fanfare':
        [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this._tone(f, 'triangle', 0.2, v), i * 85));
        break;
      case 'alarm':
        [0, 1, 2].forEach((i) => setTimeout(() => this._tone(880, 'square', 0.09, v * 0.6, 660), i * 140));
        break;
      case 'rise':
        this._tone(300, 'triangle', 0.45, v, 1200);
        break;
      case 'choir':
        [523, 659, 784, 1046].forEach((f) => this._tone(f, 'sine', 1.1, v * 0.45));
        break;
      case 'boom':
        this._tone(160, 'sawtooth', 0.35, v * 1.2, 40);
        this._tone(90, 'square', 0.4, v * 0.8, 30);
        break;
      case 'boing':
        this._tone(420, 'sine', 0.18, v, 140);
        setTimeout(() => this._tone(160, 'sine', 0.22, v, 320), 170);
        break;
      default:
        this._tone(520, 'sine', 0.1, v);
    }
  }

  async _probeFormats() {
    const els = Array.from(document.querySelectorAll('audio[id]'));
    await Promise.all(els.map(async (el) => {
      const id = el.id;
      const mp3Src = el.getAttribute('src');
      if (await this._isAudioUrlValid(mp3Src)) {
        this.availableFormat.set(id, 'mp3');
        return;
      }
      const wavSrc = mp3Src ? mp3Src.replace(/\.mp3$/i, '.wav') : '';
      if (wavSrc && await this._isAudioUrlValid(wavSrc)) {
        el.src = wavSrc;
        this.availableFormat.set(id, 'wav');
        return;
      }
      this.availableFormat.set(id, 'synth');
    }));
  }

  async _isAudioUrlValid(url) {
    if (!url) return false;
    try {
      const res = await fetch(url, { method: 'HEAD', cache: 'no-cache' });
      if (!res.ok) return false;
      const type = (res.headers.get('content-type') || '').toLowerCase();
      return type.startsWith('audio/') || type.includes('octet-stream');
    } catch {
      return false;
    }
  }

  unlock(fromGesture = false) {
    if (!this.unlocked && !fromGesture && !navigator.userActivation?.isActive) return;
    if (document.hidden) return;
    this.unlocked = true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!this.ctx && AudioCtx) {
      try { this.ctx = new AudioCtx(); } catch { this.ctx = null; }
    }
    // GainNode chỉnh volume trên iOS, nơi media.volume có thể bị bỏ qua.
    // Chỉ stream qua createMediaElementSource, không decodeAudioData / AudioBuffer.
    if (this.ctx && !this._bgmSource) {
      try {
        this._bgmGain = this.ctx.createGain();
        this._bgmSource = this.ctx.createMediaElementSource(this.bgmAudioEl);
        this._bgmSource.connect(this._bgmGain);
        this._bgmGain.connect(this.ctx.destination);
        this.bgmAudioEl.volume = 1;
      } catch { this._bgmGain = null; }
    }
    this._applyBgmGain();
    if (this.muted) return;
    // WebKit có thể chuyển sang 'interrupted' sau khi chuyển app/cuộc gọi.
    if (this.ctx && !['running', 'closed'].includes(this.ctx.state)) this.ctx.resume().catch(() => {});
    this._resumeBgm();
  }

  toggleMute() {
    this.muted = !this.muted;
    this.muteBtn.innerHTML = this.muted ? ICONS.speakerOff : ICONS.speakerOn;
    this.muteBtn.setAttribute('aria-pressed', String(this.muted));
    for (const el of this._media) el.muted = this.muted;
    if (this.muted) {
      this._pauseBgmOutput();
      this._silenceSfx();
      this.ctx?.suspend().catch(() => {});
    } else this.unlock(true);
    return this.muted;
  }

  play(soundId, { volume = 0.8, rate = 1 } = {}) {
    if (this.muted || document.hidden) return;
    this.unlock();
    if (!this.unlocked) return;

    let targetId = soundId;
    if (soundId === 'soundTrollHit') {
      const variants = ['soundMemeFart', 'soundMemeDuck', 'soundMemeTaunt', 'soundTrollHit'];
      let idx = Math.floor(Math.random() * variants.length);
      if (idx === this._lastTrollVariant) {
        idx = (idx + 1) % variants.length;
      }
      this._lastTrollVariant = idx;
      targetId = variants[idx];
    }

    const mode = this.availableFormat.get(targetId);
    const el = document.getElementById(targetId);
    if (el && (mode === 'mp3' || mode === 'wav')) {
      try {
        const clone = el.cloneNode(true);
        clone.volume = Math.max(0, Math.min(1, volume));
        clone.playbackRate = rate;
        const untrack = this._trackSfx(clone);
        clone.play().catch(() => { untrack(); this._playSynth(targetId, volume); });
        return;
      } catch {
        // Fallback below
      }
    }

    this._playSynth(targetId, volume);
  }

  /** Chọn bài ngay cả khi chưa chạm / đang mute; chỉ tải khi được phép phát. */
  playBgm(id) {
    const bgmId = BGM_ALIASES[id] || id;
    if (!BGM_TRACKS[bgmId]) {
      this._warnBgm(id, 'không có trong config');
      return;
    }
    if (this.currentBgmId === bgmId) {
      this._resumeBgm();
      return;
    }
    this.currentBgmId = bgmId;
    this._bgmRate = 1;
    const token = ++this._bgmToken;
    this._cancelRamp('track');
    const change = () => {
      if (token !== this._bgmToken) return;
      this._releaseBgmSource();
      this._resumeBgm();
    };
    if (this._loadedBgmId && this._canPlay()) {
      this._ramp('track', this._bgmFade, 0, BGM_MIX.fadeOut, (v) => {
        this._bgmFade = v;
        this._applyBgmGain();
      }, change);
    } else change();
  }

  _canPlay() {
    return this.unlocked && !this.muted && !document.hidden;
  }

  _resumeBgm() {
    const id = this.currentBgmId;
    if (!id || !this._canPlay() || this._failedBgm.has(id)) return;
    // Đang fade bài cũ thì không phát nhầm nguồn mới/cũ khi có thêm cú chạm.
    if (this._loadedBgmId && this._loadedBgmId !== id) return;
    const el = this.bgmAudioEl;
    if (!this._loadedBgmId) {
      this._loadedBgmId = id;
      this.bgmBaseVolume = BGM_TRACKS[id].volume;
      this._bgmFade = 0;
      el.src = BGM_TRACKS[id].src;
      el.playbackRate = this._bgmRate;
    }
    if (!el.paused || this._playingToken === this._bgmToken) return;
    const token = this._bgmToken;
    this._playingToken = token;
    this._applyBgmGain();
    const failed = (err) => {
      if (token !== this._bgmToken) return;
      // Autoplay/interruption: đợi cú chạm kế tiếp, không coi là mất file.
      if (err?.name !== 'NotAllowedError' && err?.name !== 'AbortError') this._failBgm(id);
    };
    try {
      Promise.resolve(el.play()).then(() => {
        if (token !== this._bgmToken || !this._canPlay()) return;
        this._ramp('track', this._bgmFade, 1, BGM_MIX.fadeIn, (v) => {
          this._bgmFade = v;
          this._applyBgmGain();
        });
      }, failed).finally(() => {
        if (this._playingToken === token) this._playingToken = null;
      });
    } catch (err) {
      this._playingToken = null;
      failed(err);
    }
  }

  _warnBgm(id, reason) {
    if (this._bgmWarnings.has(id)) return;
    this._bgmWarnings.add(id);
    console.warn(`[Audio] BGM ${id}: ${reason}; tiếp tục không nhạc nền.`);
  }

  _failBgm(id) {
    if (!id || id !== this._loadedBgmId) return;
    this._warnBgm(id, 'thiếu file / không phát được');
    this._failedBgm.add(id);
    this._cancelRamp('track');
    this._releaseBgmSource();
  }

  _releaseBgmSource() {
    this._loadedBgmId = null;
    this._playingToken = null;
    const el = this.bgmAudioEl;
    el.pause();
    el.removeAttribute('src');
    el.load(); // Hủy request/buffer cũ, giữ element đã được mở khóa trên mobile.
    el.playbackRate = 1;
    this._bgmFade = 0;
    this._applyBgmGain();
  }

  stopBgm({ fade = BGM_MIX.fadeOut } = {}) {
    this.currentBgmId = null;
    const token = ++this._bgmToken;
    this._cancelRamp('track');
    this._ramp('track', this._bgmFade, 0, this._canPlay() ? fade : 0, (v) => {
      this._bgmFade = v;
      this._applyBgmGain();
    }, () => {
      if (token === this._bgmToken) this._releaseBgmSource();
    });
  }

  setBgmRate(rate = 1) {
    this._bgmRate = Math.max(0.5, Math.min(2, rate));
    this.bgmAudioEl.playbackRate = this._bgmRate;
  }

  // Các lý do độc lập: thoát tab heal không được xóa ducking của giọng nói.
  setBgmLevel(reason, level = 1, seconds = 0.3) {
    const from = this._bgmLevels.get(reason) ?? 1;
    this._ramp(`level:${reason}`, from, Math.max(0, Math.min(1, level)), seconds, (v) => {
      if (v === 1) this._bgmLevels.delete(reason);
      else this._bgmLevels.set(reason, v);
      this._applyBgmGain();
    });
  }

  _applyBgmGain() {
    const levels = [...this._bgmLevels.values()].reduce((v, n) => v * n, 1);
    const duck = this.voiceEl || this._synthVoiceTimer ? BGM_MIX.voiceDuck : 1;
    const volume = Math.max(0, Math.min(1, this.bgmBaseVolume * this._bgmFade * levels * duck));
    this.bgmAudioEl.muted = !this._canPlay();
    if (this._bgmGain) {
      this._bgmGain.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.015);
    } else this.bgmAudioEl.volume = volume;
  }

  _cancelRamp(key) {
    const timer = this._ramps.get(key);
    if (timer !== undefined) clearTimeout(timer);
    this._ramps.delete(key);
  }

  _ramp(key, from, to, seconds, apply, done = () => {}) {
    this._cancelRamp(key);
    if (seconds <= 0 || from === to) { apply(to); done(); return; }
    const start = performance.now();
    const tick = () => {
      const p = Math.min(1, (performance.now() - start) / (seconds * 1000));
      apply(from + (to - from) * p);
      if (p < 1) this._ramps.set(key, setTimeout(tick, 20));
      else { this._ramps.delete(key); done(); }
    };
    tick();
  }

  _pauseBgmOutput() {
    this._cancelRamp('track');
    ++this._bgmToken; // Promise play() cũ không được khởi động lại fade.
    this._playingToken = null;
    this.bgmAudioEl.pause();
    if (this._loadedBgmId !== this.currentBgmId) this._releaseBgmSource();
    this._applyBgmGain();
  }

  _trackSfx(el) {
    this._sfx.add(el);
    const release = () => {
      this._sfx.delete(el);
      for (const event of ['ended', 'error', 'pause']) el.removeEventListener(event, release);
    };
    for (const event of ['ended', 'error', 'pause']) el.addEventListener(event, release);
    return release;
  }

  _silenceSfx() {
    for (const el of this._sfx) { el.pause(); el.removeAttribute('src'); el.load(); }
    this._sfx.clear();
    this.voiceEl = null;
    clearTimeout(this._synthVoiceTimer);
    this._synthVoiceTimer = null;
    this._applyBgmGain();
  }

  // Video thư dùng cùng trạng thái mute và vòng đời ẩn/hiện của HUD.
  registerMedia(el) {
    if (!el) return () => {};
    this._media.add(el);
    el.muted = this.muted;
    return () => {
      this.pauseMedia(el);
      this._media.delete(el);
      el.removeAttribute('src');
      el.load();
    };
  }

  playMedia(el) {
    if (!el || !this._media.has(el)) return Promise.resolve();
    el.muted = this.muted;
    if (document.hidden) { this._resumeMedia.add(el); return Promise.resolve(); }
    return el.play();
  }

  pauseMedia(el) {
    this._resumeMedia.delete(el);
    el?.pause();
  }

  _onVisibility() {
    if (document.hidden) {
      this._pauseBgmOutput();
      this._silenceSfx();
      for (const el of this._media) {
        if (!el.paused && !el.ended) { this._resumeMedia.add(el); el.pause(); }
      }
      this.ctx?.suspend().catch(() => {});
    } else {
      this.unlock();
      for (const el of this._resumeMedia) this.playMedia(el).catch(() => {});
      this._resumeMedia.clear();
    }
  }

  getBgmReport() {
    return {
      requested: this.currentBgmId, loaded: this._loadedBgmId,
      src: this.bgmAudioEl.getAttribute('src'), paused: this.bgmAudioEl.paused,
      muted: this.muted, unlocked: this.unlocked, hidden: document.hidden,
      volume: this.bgmBaseVolume, rate: this._bgmRate,
      fade: this._bgmFade, levels: Object.fromEntries(this._bgmLevels),
      ducking: !!(this.voiceEl || this._synthVoiceTimer), failed: [...this._failedBgm]
    };
  }

  _tone(freq, type = 'sine', duration = 0.14, gainVal = 0.14, endFreq = null) {
    if (!this.ctx || !this._canPlay()) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Safe no-op
    }
  }

  _playSynth(soundId, volume = 0.8) {
    const v = 0.14 * Math.min(1, volume);
    switch (soundId) {
      case 'soundStart':
        this._tone(523, 'triangle', 0.12, v, 784);
        setTimeout(() => this._tone(784, 'sine', 0.18, v, 1046), 70);
        break;
      case 'soundCountdown':
        this._tone(660, 'sine', 0.14, v, 880);
        break;
      case 'soundHeartHit':
        this._tone(587, 'sine', 0.11, v, 880);
        break;
      case 'soundEnergyFull':
      case 'soundVictory':
      case 'soundAchievement':
        [523, 659, 784, 1046].forEach((f, i) => {
          setTimeout(() => this._tone(f, 'triangle', 0.18, v), i * 75);
        });
        break;
      case 'soundBossWarning':
      case 'soundFarmerAlert':
        this._tone(740, 'sawtooth', 0.16, v * 0.85, 520);
        setTimeout(() => this._tone(740, 'sawtooth', 0.18, v * 0.85, 440), 170);
        break;
      case 'soundBossHit':
        this._tone(210, 'square', 0.07, v * 0.7, 90);
        break;
      case 'soundBossTeleport':
      case 'soundRunawayBtn':
        this._tone(720, 'sine', 0.16, v, 240);
        break;
      case 'soundTrollHit':
      case 'soundMemeFart':
        this._tone(135, 'sawtooth', 0.28, v * 1.1, 62);
        break;
      case 'soundMemeDuck':
        this._tone(440, 'sawtooth', 0.1, v * 0.9, 320);
        setTimeout(() => this._tone(480, 'sawtooth', 0.12, v * 0.9, 290), 150);
        break;
      case 'soundMemeTaunt':
        [392, 330, 440, 392, 330].forEach((f, i) => {
          setTimeout(() => this._tone(f, 'square', 0.1, v * 0.65), i * 110);
        });
        break;
      case 'soundKhoanTuTu':
        [280, 350, 420].forEach((f, i) => {
          setTimeout(() => this._tone(f, 'triangle', 0.11, v), i * 110);
        });
        break;
      case 'soundGoatEat':
        this._tone(340, 'triangle', 0.08, v, 460);
        break;
      case 'soundGoatPoop':
        this._tone(180, 'sine', 0.16, v * 1.1, 420);
        break;
      case 'soundJump':
        this._tone(310, 'sine', 0.14, v, 640);
        break;
      case 'soundBossSkill':
        this._tone(440, 'triangle', 0.35, v, 1180);
        break;
      case 'soundGlitch':
        this._tone(140, 'sawtooth', 0.12, v * 0.65, 310);
        break;
      case 'soundHeal':
        this._tone(587, 'sine', 0.18, v, 987);
        break;
      case 'soundHeartbeat':
        this._tone(95, 'sine', 0.1, v * 1.2, 55);
        setTimeout(() => this._tone(110, 'sine', 0.12, v * 1.1, 55), 140);
        break;
      default:
        this._tone(520, 'sine', 0.1, v);
    }
  }
}
