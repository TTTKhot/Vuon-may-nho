/**
 * KHE ÂM THANH — thay chữ trên màn hình bằng tiếng meme/TikTok.
 *
 * Cách thay tiếng thật (không cần sửa code):
 *   Thả file vào  public/assets/sounds/meme/<tên-khe>.mp3
 *   Muốn game xoay vòng nhiều câu: thêm <tên-khe>_2.mp3, <tên-khe>_3.mp3, <tên-khe>_4.mp3
 *   (.m4a và .wav cũng được nhận.)
 *
 * Chưa có file → phát tiếng tổng hợp `synth` và báo trong console: [Audio] khe ... chưa có file.
 *
 * voice: true  = clip giọng nói/meme → không chồng 2 clip lên nhau, nhạc nền tự nhỏ lại khi phát.
 * idea         = gợi ý loại tiếng hợp chỗ đó (chỉ để bạn đi tìm, game không đọc).
 */
export const SOUND_SLOTS = {
  // —— Chặng 1: Hứng rau ——
  ch1_intro:    { synth: 'fanfare', voice: true,  idea: 'Mở màn: "Let\'s go!", "Bắt đầu thôi!", kèn hiệu' },
  catch_veggie: { synth: 'pop',     voice: false, idea: 'Hứng trúng rau: tiếng "póc", "bụp" ngắn < 0,3s' },
  catch_snack:  { synth: 'sparkle', voice: true,  idea: 'Hứng Oreo/sữa chua: "Ngon!", tiếng nhai rộp rộp, "măm măm"' },
  catch_bad:    { synth: 'fart',    voice: true,  idea: 'Dính ớt/deadline (-2, -3): "Á đù", "Ủa alo?", "Cứu tôi"' },
  catch_bomb:   { synth: 'boom',    voice: true,  idea: 'Dính bom (-5): tiếng nổ meme, "Bùm!", "Toang rồi"' },
  basket_level: { synth: 'sparkle', voice: false, idea: 'Rổ đầy thêm một tầng: tiếng "ting", "chíu" vui tai' },
  bomb_rain:    { synth: 'alarm',   voice: true,  idea: 'Báo mưa bom: còi báo động meme, "Chạy ngay đi!"' },
  rain_clear:   { synth: 'fanfare', voice: true,  idea: 'Né sạch mưa bom: "Né như Neo", "Quá đỉnh"' },
  combo:        { synth: 'rise',    voice: true,  idea: 'Chuỗi 10 không trượt: "Đỉnh nóc kịch trần", "Quá dữ", "Sheesh"' },
  wave_2:       { synth: 'alarm',   voice: true,  idea: 'Bắt đầu loạn quỹ đạo: nhạc "căng đét", "Ơ kìa?"' },
  wave_3:       { synth: 'rise',    voice: true,  idea: 'Bắt đầu mưa rau: nhạc hype, "Lên luôn!"' },
  god_appear:   { synth: 'choir',   voice: true,  idea: 'Xà Lách Thần hiện ra: "Hallelujah", tiếng thánh ca' },
  god_miss:     { synth: 'boing',   voice: true,  idea: 'Trượt Xà Lách Thần: "Ơ...", "Toang", tiếng boing' },
  ch1_win:      { synth: 'fanfare', voice: true,  idea: 'Thắng chặng: "Quá đỉnh", nhạc chiến thắng' }
};

export const SOUND_SLOT_DIR = 'assets/sounds/meme';
export const SOUND_SLOT_MAX_VARIANTS = 4;
export const SOUND_SLOT_EXTENSIONS = ['mp3', 'm4a', 'wav'];
