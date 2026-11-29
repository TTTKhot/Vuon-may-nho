import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { AudioManager } from '../src/core/AudioManager.js';
import { BGM_TRACKS, BGM_MIX } from '../src/config/bgmTracks.js';
import { access } from 'node:fs/promises';

class Media extends EventTarget {
  constructor(src) {
    super();
    this.attrs = new Map();
    this.loads = [];
    if (src) this.src = src;
    this.paused = true;
    this.currentTime = 0;
    this.playbackRate = 1;
    this.volume = 1;
    this.playCount = 0;
  }
  set src(v) { this.attrs.set('src', v); this.loads.push?.(v); }
  get src() { return this.attrs.get('src') || ''; }
  setAttribute(k, v) { this.attrs.set(k, v); }
  getAttribute(k) { return this.attrs.get(k) ?? null; }
  removeAttribute(k) { this.attrs.delete(k); }
  load() { this.currentTime = 0; this.error = null; }
  play() {
    this.playCount++;
    if (this.nextPlay) return this.nextPlay();
    this.paused = false;
    return Promise.resolve();
  }
  pause() { this.paused = true; this.dispatchEvent(new Event('pause')); }
}

let audio;
const settle = () => delay(65);
beforeEach(async (t) => {
  t.mock.method(console, 'info', () => {});
  const doc = new EventTarget();
  Object.assign(doc, {
    hidden: false,
    createElement: () => new Media(),
    querySelectorAll: () => [],
    getElementById: () => null
  });
  globalThis.document = doc;
  globalThis.window = {};
  globalThis.Audio = Media;
  // SFX probing is independent of BGM. No real network in these lifecycle tests.
  globalThis.fetch = async () => ({ ok: false });
  BGM_MIX.fadeIn = BGM_MIX.fadeOut = 0.025;
  audio = new AudioManager({});
  await audio.slotsReady;
});
afterEach(() => {
  audio.stopBgm({ fade: 0 });
  audio._silenceSfx();
  for (const key of audio._ramps.keys()) audio._cancelRamp(key);
});

function hide(value) {
  document.hidden = value;
  document.dispatchEvent(new Event('visibilitychange'));
}

test('all configured files exist; confession leaves headroom for speech', async () => {
  await Promise.all(Object.values(BGM_TRACKS).map(({ src }) => access(new URL(`../public/${src}`, import.meta.url))));
  assert.ok(BGM_TRACKS.bgm_10_confess.volume < BGM_TRACKS.bgm_09_scrapbook.volume);
});

test('cold start: no BGM URL is loaded until the first gesture', async () => {
  for (const id of Object.keys(BGM_TRACKS)) audio.playBgm(id);
  await settle();
  assert.deepEqual(audio.bgmAudioEl.loads, []);
  assert.equal(audio.bgmAudioEl.playCount, 0);
  document.dispatchEvent(new Event('pointerdown'));
  await settle();
  assert.deepEqual(audio.bgmAudioEl.loads, [BGM_TRACKS.bgm_10_confess.src]);
  assert.equal(audio.bgmAudioEl.paused, false);
});

test('switch releases old source and reuses just one media element', async () => {
  audio.playBgm('bgm_01_veggie'); audio.unlock(true); await settle();
  const el = audio.bgmAudioEl;
  el.currentTime = 18;
  audio.playBgm('bgm_02_puzzle'); await delay(140);
  assert.equal(audio.bgmAudioEl, el);
  assert.equal(el.src, BGM_TRACKS.bgm_02_puzzle.src);
  assert.equal(el.currentTime, 0);
  assert.equal(audio.getBgmReport().fade, 1);
});

test('rapid switches never load the superseded middle track', async () => {
  audio.playBgm('bgm_01_veggie'); audio.unlock(true); await settle();
  audio.playBgm('bgm_02_puzzle');
  audio.playBgm('bgm_03_sneak');
  await delay(140);
  assert.deepEqual(audio.bgmAudioEl.loads, [BGM_TRACKS.bgm_01_veggie.src, BGM_TRACKS.bgm_03_sneak.src]);
});

test('mute/unmute preserves position and rate; a new track resets rate', async () => {
  audio.playBgm('bgm_03_sneak'); audio.unlock(true); await settle();
  audio.setBgmRate(1.13); audio.bgmAudioEl.currentTime = 18;
  audio.toggleMute(); assert.equal(audio.bgmAudioEl.paused, true);
  audio.toggleMute(); await settle();
  assert.equal(audio.bgmAudioEl.currentTime, 18);
  assert.equal(audio.bgmAudioEl.playbackRate, 1.13);
  audio.playBgm('bgm_04_feed'); await delay(140);
  assert.equal(audio.bgmAudioEl.playbackRate, 1);
});

test('mute during fade and hidden scene changes resume only the latest track', async () => {
  audio.playBgm('bgm_01_veggie'); audio.unlock(true); await settle();
  audio.playBgm('bgm_02_puzzle'); audio.toggleMute();
  assert.equal(audio.bgmAudioEl.src, '');
  hide(true); audio.playBgm('bgm_07_boss_p3');
  audio.toggleMute(); await settle();
  assert.equal(audio.bgmAudioEl.src, '');
  hide(false); await settle();
  assert.equal(audio.bgmAudioEl.src, BGM_TRACKS.bgm_07_boss_p3.src);
});

test('visibility pauses current track and never unmutes user-muted audio', async () => {
  audio.playBgm('musicBoss'); audio.unlock(true); await settle();
  audio.bgmAudioEl.currentTime = 24;
  hide(true); assert.equal(audio.bgmAudioEl.paused, true);
  hide(false); await settle(); assert.equal(audio.bgmAudioEl.currentTime, 24);
  audio.toggleMute(); hide(true); hide(false);
  assert.equal(audio.bgmAudioEl.paused, true);
  assert.equal(audio.muted, true);
});

test('autoplay refusal retries on a later gesture, without missing-file fallback', async () => {
  audio.bgmAudioEl.nextPlay = () => Promise.reject({ name: 'NotAllowedError' });
  audio.playBgm('bgm_05_boss_p1'); audio.unlock(true); await settle();
  assert.deepEqual(audio.getBgmReport().failed, []);
  audio.bgmAudioEl.nextPlay = null;
  document.dispatchEvent(new Event('pointerdown')); await settle();
  assert.equal(audio.bgmAudioEl.paused, false);
});

test('late play resolution cannot revive stopped BGM over a video', async () => {
  let resolve;
  audio.bgmAudioEl.nextPlay = () => new Promise((r) => { resolve = r; });
  audio.playBgm('bgm_10_confess'); audio.unlock(true);
  audio.stopBgm({ fade: 0 }); resolve(); await settle();
  assert.equal(audio.bgmAudioEl.src, '');
  assert.equal(audio.bgmAudioEl.paused, true);
  assert.equal(audio.getBgmReport().fade, 0);
});

test('missing track warns once, releases source, and next good track works', async (t) => {
  const warn = t.mock.method(console, 'warn', () => {});
  audio.bgmAudioEl.nextPlay = () => Promise.reject({ name: 'NotSupportedError' });
  audio.playBgm('bgm_06_boss_p2'); audio.unlock(true); await settle();
  audio.playBgm('bgm_06_boss_p2'); audio.unlock(true); await settle();
  assert.equal(warn.mock.callCount(), 1);
  assert.equal(audio.bgmAudioEl.src, '');
  audio.bgmAudioEl.nextPlay = null;
  audio.playBgm('bgm_07_boss_p3'); await settle();
  assert.equal(audio.bgmAudioEl.paused, false);
});

test('voice duck and heal level compose; releasing heal does not unduck voice', async () => {
  audio.playBgm('bgm_05_boss_p1'); audio.unlock(true); await settle();
  audio.slotFiles.set('boss_line_block', ['voice.mp3']);
  audio.playSlot('boss_line_block');
  audio.setBgmLevel('healOverlay', 0.28, 0);
  assert.ok(Math.abs(audio.bgmAudioEl.volume - 0.34 * 0.3 * 0.28) < 1e-8);
  audio.setBgmLevel('healOverlay', 1, 0);
  assert.ok(Math.abs(audio.bgmAudioEl.volume - 0.34 * 0.3) < 1e-8);
  audio.voiceEl.dispatchEvent(new Event('ended'));
  assert.equal(audio.bgmAudioEl.volume, 0.34);
});

test('HUD mute stops active meme/SFX and mutes registered video', async () => {
  audio.unlock(true);
  audio.slotFiles.set('boss_line_block', ['voice.mp3']);
  audio.playSlot('boss_line_block');
  const voice = audio.voiceEl;
  const video = new Media('letter.mp4');
  audio.registerMedia(video); await audio.playMedia(video);
  audio.toggleMute();
  assert.equal(voice.paused, true);
  assert.equal(video.muted, true);
  assert.equal(video.paused, false);
  audio.toggleMute(); assert.equal(video.muted, false);
});

test('video resumes after visibility change, but a flipped/removed video never resumes', async () => {
  audio.unlock(true);
  const video = new Media('letter.mp4');
  const unregister = audio.registerMedia(video);
  await audio.playMedia(video);
  hide(true); assert.equal(video.paused, true);
  hide(false); await settle(); assert.equal(video.paused, false);
  hide(true); audio.pauseMedia(video); hide(false);
  assert.equal(video.paused, true);
  await audio.playMedia(video); hide(true); unregister(); hide(false);
  assert.equal(video.paused, true);
  assert.equal(video.src, '');
});
