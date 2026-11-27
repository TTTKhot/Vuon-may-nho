import { ICONS } from '../ui/Icons.js';
import {
  SOUND_SLOTS,
  SOUND_SLOT_DIR,
  SOUND_SLOT_MAX_VARIANTS,
  SOUND_SLOT_EXTENSIONS
} from '../config/soundSlots.js';

const BGM_DUCK_RATIO = 0.3;

const BGM_IDS = new Set(['musicLofi', 'musicAct1', 'musicBoss']);

export class AudioManager {
  constructor({ hudLayer }) {
    this.hudLayer = hudLayer;
    this.muted = false;
    this.unlocked = false;
    this.ctx = null;

    this.availableFormat = new Map(); // id -> 'mp3' | 'wav' | 'synth'
    this.wavBuffers = new Map();
    this.currentBgmId = null;
    this.bgmAudioEl = null;
    this.bgmSynthTimer = null;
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
    if (this.muted) return;
    this.unlock();

    const files = this.slotFiles.get(name) || [];
    if (files.length === 0) {
      this._countSlotFallback(name, 'chưa có file');
      this._playSynthPreset(slot.synth, volume);
      return;
    }

    let idx = Math.floor(Math.random() * files.length);
    if (files.length > 1 && idx === this._slotLastIdx.get(name)) {
      idx = (idx + 1) % files.length;
    }
    this._slotLastIdx.set(name, idx);

    const el = new Audio(files[idx]);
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
      release();
      this._countSlotFallback(name, err?.name || 'play() bị từ chối');
      this._playSynthPreset(slot.synth, volume);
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

  _duckBgm(on) {
    if (!this.bgmAudioEl) return;
    try {
      this.bgmAudioEl.volume = on ? this.bgmBaseVolume * BGM_DUCK_RATIO : this.bgmBaseVolume;
    } catch (err) {
      console.warn('[Audio] không chỉnh được âm lượng nhạc nền:', err);
    }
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

  unlock() {
    this.unlocked = true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!this.ctx && AudioCtx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    this.muteBtn.innerHTML = this.muted ? ICONS.speakerOff : ICONS.speakerOn;
    if (this.muted) {
      this._pauseBgmOutput();
    } else if (this.currentBgmId) {
      const id = this.currentBgmId;
      this.currentBgmId = null;
      this.playBgm(id);
    }
    return this.muted;
  }

  play(soundId, { volume = 0.8, rate = 1 } = {}) {
    if (this.muted) return;
    this.unlock();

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
        clone.play().catch(() => this._playSynth(targetId, volume));
        return;
      } catch {
        // Fallback below
      }
    }

    this._playSynth(targetId, volume);
  }

  playBgm(bgmId) {
    if (!BGM_IDS.has(bgmId)) return;
    if (this.currentBgmId === bgmId && !this.muted) return;

    this.stopBgm();
    this.currentBgmId = bgmId;
    if (this.muted) return;
    this.unlock();

    const mode = this.availableFormat.get(bgmId);
    const el = document.getElementById(bgmId);
    if (el && (mode === 'mp3' || mode === 'wav')) {
      try {
        el.currentTime = 0;
        this.bgmBaseVolume = bgmId === 'musicBoss' ? 0.36 : 0.32;
        el.volume = this.voiceEl ? this.bgmBaseVolume * BGM_DUCK_RATIO : this.bgmBaseVolume;
        this.bgmAudioEl = el;
        el.play().catch(() => this._startSynthBgm(bgmId));
        return;
      } catch {
        // Fallback to soft synth loop
      }
    }
    this._startSynthBgm(bgmId);
  }

  _pauseBgmOutput() {
    if (this.bgmAudioEl) {
      try {
        this.bgmAudioEl.pause();
      } catch {}
    }
    if (this.bgmSynthTimer) {
      clearInterval(this.bgmSynthTimer);
      this.bgmSynthTimer = null;
    }
  }

  stopBgm() {
    this._pauseBgmOutput();
    if (this.bgmAudioEl) {
      try {
        this.bgmAudioEl.currentTime = 0;
      } catch {}
      this.bgmAudioEl = null;
    }
    this.currentBgmId = null;
  }

  _startSynthBgm(bgmId) {
    if (this.bgmSynthTimer) clearInterval(this.bgmSynthTimer);
    const sequences = {
      musicLofi: [523.25, 659.25, 783.99, 659.25, 493.88, 587.33, 698.46, 587.33],
      musicAct1: [523.25, 587.33, 659.25, 783.99, 659.25, 783.99, 880, 783.99],
      musicBoss: [220, 261.63, 329.63, 311.13, 220, 293.66, 349.23, 329.63]
    };
    const notes = sequences[bgmId] || sequences.musicLofi;
    const stepMs = bgmId === 'musicBoss' ? 240 : bgmId === 'musicAct1' ? 320 : 540;
    let idx = 0;

    this.bgmSynthTimer = setInterval(() => {
      if (this.muted || !this.ctx) return;
      const freq = notes[idx % notes.length];
      idx += 1;
      this._tone(freq, bgmId === 'musicBoss' ? 'triangle' : 'sine', stepMs / 1200, 0.045);
    }, stepMs);
  }

  _tone(freq, type = 'sine', duration = 0.14, gainVal = 0.14, endFreq = null) {
    if (!this.ctx || this.muted) return;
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
