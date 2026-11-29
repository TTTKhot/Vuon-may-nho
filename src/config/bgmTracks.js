// Chỉ khai báo URL: AudioManager stream bài đang dùng, không fetch/decode cả bảng.
// volume: gain 0..1 trước ducking/fade. Chỉnh từng bài ở đây rồi reload game.
const track = (file, volume) => ({ src: `assets/sounds/bgm/${file}.mp3`, volume });

export const BGM_TRACKS = {
  bgm_00_intro:     track('intro', 0.30),
  bgm_01_veggie:    track('veggie', 0.32),
  bgm_02_puzzle:    track('puzzle', 0.28),
  bgm_03_sneak:     track('stealth', 0.30),
  bgm_04_feed:      track('soft_and_lovely', 0.28),
  bgm_05_boss_p1:   track('phase_1', 0.34),
  bgm_06_boss_p2:   track('phase_2', 0.32),
  bgm_07_boss_p3:   track('phase_3', 0.34),
  bgm_08_boss_last: track('last_phase', 0.27),
  bgm_09_scrapbook: track('scrapbook', 0.26),
  bgm_10_confess:   track('confession', 0.14) // Chừa chỗ cho lời nói ngoài đời.
};

// Tương thích với lời gọi cũ từ console / công cụ ngoài game.
export const BGM_ALIASES = {
  musicLofi: 'bgm_00_intro', musicAct1: 'bgm_01_veggie', musicBoss: 'bgm_05_boss_p1'
};

export const BGM_MIX = {
  fadeOut: 0.5, fadeIn: 0.65, voiceDuck: 0.3,
  healDuck: 0.28, bossCutDuck: 0.4, chaseRate: 1.13, holdFloor: 0.08
};
