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
  ch1_win:      { synth: 'fanfare', voice: true,  idea: 'Thắng chặng: "Quá đỉnh", nhạc chiến thắng' },

  // —— Chặng 2: Cà rốt 200IQ ——
  ch2_intro:     { synth: 'fanfare', voice: true,  idea: 'Mở màn chặng 2: "Thử thách IQ", nhạc gameshow' },
  carrot_pull:   { synth: 'pop',     voice: false, idea: 'Mỗi lần nhổ bằng sức: tiếng "hự", "ụm" ngắn < 0,3s' },
  carrot_stuck:  { synth: 'boing',   voice: true,  idea: 'Đất khô, nhổ không lên: "Cứng quá", tiếng cạch cạch' },
  worm_troll:    { synth: 'boing',   voice: true,  idea: 'Sâu kéo tụt cà rốt: tiếng cười "hehe", "ngu chưa", "bị lừa rồi"' },
  cloud_slurp:   { synth: 'rise',    voice: false, idea: 'Mây hút đầy nước ở ao: "ực ực", tiếng uống nước' },
  cloud_empty:   { synth: 'fart',    voice: true,  idea: 'Mây rỗng chỉ phì hơi: tiếng xì hơi, "hết nước rồi"' },
  cloud_rain:    { synth: 'sparkle', voice: true,  idea: 'Mưa xuống đất: "Ào ào", tiếng mưa rào' },
  sun_laugh:     { synth: 'alarm',   voice: true,  idea: 'Mặt trời làm khô đất: cười đểu, "Nóng quá trời"' },
  sun_cover:     { synth: 'fanfare', voice: true,  idea: 'Lấy mây che mặt trời: "Hết nắng nha", "Tắt điện"' },
  soil_dry:      { synth: 'fart',    voice: false, idea: 'Đất khô lại: tiếng nứt "rắc rắc"' },
  bait_chili:    { synth: 'boom',    voice: true,  idea: 'Sâu ăn ớt bốc hỏa: "Cay quá", tiếng lửa phừng' },
  bait_clock:    { synth: 'boing',   voice: true,  idea: 'Sâu ăn đồng hồ ngủ gật: "khò khò", tiếng ngáy' },
  worm_wake:     { synth: 'alarm',   voice: true,  idea: 'Sâu tỉnh dậy: chuông báo thức, "Ơ kìa?"' },
  bait_reject:   { synth: 'boing',   voice: false, idea: 'Sâu đang ăn, chê món mới: "ứ ừ", lắc đầu' },
  worm_lured:    { synth: 'sparkle', voice: true,  idea: 'Sâu ăn Oreo/sữa chua: "măm măm", "ngon quá"' },
  worm_return:   { synth: 'alarm',   voice: true,  idea: 'Sâu ăn xong quay lại: "Tôi đã trở lại", nhạc boss' },
  leaf_reveal:   { synth: 'sparkle', voice: false, idea: 'Lật lá thấy sữa chua: "ố ồ", tiếng ting' },
  climax_start:  { synth: 'rise',    voice: true,  idea: 'Bắt đầu nhổ thật: "Lên nào!", trống dồn' },
  rhythm_hit:    { synth: 'pop',     voice: false, idea: 'Chạm đúng nhịp: tiếng trống "bụp", "tùng"' },
  rhythm_miss:   { synth: 'boing',   voice: false, idea: 'Chạm trượt nhịp: tiếng "bịch", "oẳng"' },
  carrot_launch: { synth: 'rise',    voice: true,  idea: 'Cà rốt bay vút lên: "Yeet", "Bay nè", tiếng tên lửa' },
  ch2_win:       { synth: 'choir',   voice: true,  idea: 'Cà Rốt 200IQ đáp xuống: "Thiên tài", "IQ vô cực", thánh ca' },

  // —— Chặng 3: Rình đêm ——
  ch3_intro:        { synth: 'fanfare', voice: true,  idea: 'Mở màn chặng 3: nhạc rình rập kiểu điệp viên, "suỵt"' },
  sneak_step:       { synth: 'pop',     voice: false, idea: 'Bước rón rén: tiếng "tắc" rất nhỏ < 0,2s' },
  farmer_warn:      { synth: 'alarm',   voice: true,  idea: 'Bác giật mình quay lại: "Ai đó?", nhạc giật mình' },
  farmer_light:     { synth: 'pop',     voice: false, idea: 'Bật đèn pin: tiếng "tách"' },
  farmer_sneeze:    { synth: 'boing',   voice: true,  idea: 'Bác quay giả rồi hắt xì: "Hắt xì!"' },
  caught:           { synth: 'alarm',   voice: true,  idea: 'Bị soi trúng: còi cảnh sát meme, "Bắt được rồi nha!"' },
  trap_floor:       { synth: 'fart',    voice: true,  idea: 'Đất sụp: "Ơ ơ ơ...", tiếng rơi tõm' },
  trap_bonk:        { synth: 'boing',   voice: true,  idea: 'Cụng đầu khối tàng hình: tiếng "cốc", "Ủa alo?"' },
  scarecrow_betray: { synth: 'boing',   voice: true,  idea: 'Bù nhìn xoay ngang bỏ rơi: "Phản bội!", "Et tu, Brute?"' },
  cloud_evil:       { synth: 'boom',    voice: true,  idea: 'Mây hóa ác bổ nhào: cười ác, tiếng "bẹp"' },
  checkpoint:       { synth: 'sparkle', voice: false, idea: 'Tới bụi cỏ an toàn: tiếng "ting" nhỏ' },
  wave_dusk:        { synth: 'rise',    voice: true,  idea: 'Trời chạng vạng: nhạc căng dần, tiếng dế' },
  wave_night:       { synth: 'alarm',   voice: true,  idea: 'Trời tối hẳn: tiếng cú kêu, "Đêm rồi..."' },
  goat_snatch:      { synth: 'boing',   voice: true,  idea: 'Dê Trộm cướp bông cải: "Của tui!", tiếng dê "beee" gian xảo' },
  goat_freeze:      { synth: 'sparkle', voice: true,  idea: 'Dê Trộm bị soi đứng hình: "Đơ...", tiếng dừng hình' },
  goat_caught:      { synth: 'choir',   voice: true,  idea: 'Tóm được Dê Trộm: "Bắt được rồi!"' },
  sus_beat:         { synth: 'pop',     voice: false, idea: 'Đang bị đèn nhìn thấy: tiếng tim đập "thình thịch" ngắn' },
  phew:             { synth: 'sparkle', voice: false, idea: 'Dừng kịp, thoát: "phù", thở phào' },
  thief_laugh:      { synth: 'boing',   voice: true,  idea: 'Dê Trộm cười: "hí hí", "hehe" gian' },
  bale_kick:        { synth: 'boing',   voice: false, idea: 'Kiện rơm lăn xuống: "bịch", tiếng lăn lộc cộc' },
  cloud_flip:       { synth: 'fart',    voice: true,  idea: 'Mây lật úp hất Cua: "ối", tiếng lật' },
  pants_fly:        { synth: 'sparkle', voice: true,  idea: 'Quần bay mất: tiếng gió "vù", "ủa cái quần"' },
  peel_slide:       { synth: 'boing',   voice: true,  idea: 'Dẫm vỏ chuối: tiếng trượt "xoẹt" kiểu hoạt hình' },
  curtain:          { synth: 'rise',    voice: false, idea: 'Rèm sân khấu kéo: tiếng "soạt" + trống nhỏ' },
  thief_poop:       { synth: 'fart',    voice: false, idea: 'Dê Trộm ị: tiếng rặn "éc" + "bủm" nhỏ' },
  poop_hit:         { synth: 'fart',    voice: true,  idea: 'Bị ị trúng mặt: "BỦM!", "ọe", tiếng meme ghê ghê' },
  hen_cluck:        { synth: 'boing',   voice: true,  idea: 'Gà mái giật mình: "TÁC TÁC TÁC", tiếng gà hoảng loạn' },
  ch3_win:          { synth: 'choir',   voice: true,  idea: 'Bông Cải Hoàng Kim bừng sáng: thánh ca, "Hallelujah"' },

  // —— Chặng 4: Đút Dê (ná thun + hơi thở Dê). Dê Trộm dùng lại thief_laugh / poop_hit của chặng 3 ——
  ch4_intro:     { synth: 'fanfare', voice: true,  idea: 'Mở màn chặng 4: tiếng ngáy to "khò khò", "Dậy ăn nè!"' },
  goat_snore:    { synth: 'rise',    voice: false, idea: 'Dê thở ra khi ngủ: tiếng ngáy "khòooo" ngắn ≤ 1s (phát mỗi nhịp, để nhỏ)' },
  sling_shoot:   { synth: 'pop',     voice: false, idea: 'Bắn ná: tiếng dây thun "tưng", "vút"' },
  goat_gulp:     { synth: 'pop',     voice: true,  idea: 'Dê đớp trúng: "Ực!", tiếng nuốt ừng ực, "măm"' },
  food_blowback: { synth: 'boing',   voice: true,  idea: 'Dê thở ra thổi món ngược vào mặt Cua: "Phù!", "Ối dồi ôi"' },
  food_bonk:     { synth: 'boing',   voice: false, idea: 'Món đập vào mặt Dê lúc mồm khép: tiếng "cốc"' },
  goat_strain:   { synth: 'alarm',   voice: true,  idea: 'Dê rặn: "Khoan từ từ, khoan từ từ..." (có sẵn khoan_tu_tu.wav ở thư mục sounds)' },
  rub_tick:      { synth: 'pop',     voice: false, idea: 'Xoa bụng mỗi nửa vòng: tiếng "sột" nhỏ' },
  goat_tickle:   { synth: 'boing',   voice: true,  idea: 'Xoa nhanh quá Dê nhột: "Hí hí hí", cười nắc nẻ' },
  goat_kick:     { synth: 'boom',    voice: true,  idea: 'Dê nhột đạp Cua văng: "Bốp!", "Á!"' },
  goat_poop:     { synth: 'fart',    voice: true,  idea: 'Dê ị ra linh kiện: "BỦM!", tiếng meme đánh rắm có vang' },
  part_get:      { synth: 'sparkle', voice: false, idea: 'Linh kiện bay vào ô súng: "ting", "chíu"' },
  carrot_flip:   { synth: 'boing',   voice: true,  idea: 'Cà Rốt 200IQ bay ngược ý mình: "Hehe", "Ủa alo?", tiếng "vèo"' },
  goat_fart:     { synth: 'fart',    voice: true,  idea: 'Rắm thần (sự kiện bất ngờ): tiếng rắm siêu dài, "Ọe", còi báo khí độc' },
  goat_roll:     { synth: 'boing',   voice: false, idea: 'Dê trở mình sang chỗ khác: tiếng "bịch", rơm sột soạt' },
  thief_hook:    { synth: 'boing',   voice: true,  idea: 'Dê Trộm câu trúng món: "Dính rồi!", tiếng quay cần câu rè rè' },
  boss_omen:     { synth: 'alarm',   voice: false, idea: 'Trái tim đen ló ở cửa sổ: tiếng tim đập trầm "thình... thịch"' },
  gun_snap:      { synth: 'boom',    voice: false, idea: 'Lắp một linh kiện: tiếng "cạch" kim loại, nạp đạn' },
  gun_complete:  { synth: 'choir',   voice: true,  idea: 'Súng lắp xong: "Ultimate weapon!", tiếng kiếm rút khỏi vỏ' },
  boss_dark:     { synth: 'alarm',   voice: true,  idea: 'Trời tối sầm, Boss tới: nhạc kinh dị, "Ủa... sao tối thui vậy?"' },
  ch4_win:       { synth: 'fanfare', voice: true,  idea: 'Xong chặng 4: kèn chiến thắng ngắn trước khi vào Boss' },
  tray_pick:     { synth: 'pop',     voice: false, idea: 'Chọn món trên khay bay vào ná: "vút", "pặc"' },
  dream_switch:  { synth: 'sparkle', voice: false, idea: 'Dê đổi giấc mơ (món muốn ăn): tiếng "bling" mơ màng, harp' },
  goat_spit:     { synth: 'boing',   voice: true,  idea: 'Đút sai món, Dê nhổ ra: "Phụt!", "Ứ thèm", tiếng nhổ' },
  goat_burp:     { synth: 'fart',    voice: true,  idea: 'Dê ợ mất món đã ăn: "Ợ ợ...", tiếng ợ to' },
  goat_fire:     { synth: 'boom',    voice: true,  idea: 'Đút ớt, Dê phun lửa: "Cay cay cay!", tiếng lửa phừng' },
  page_turn:     { synth: 'rise',    voice: false, idea: 'Lật trang truyện: tiếng giấy "soạt"' },
  ink_in:        { synth: 'pop',     voice: false, idea: 'Khung truyện hiện ra: tiếng bút mực "xẹt" rất nhỏ' },
  screw_turn:    { synth: 'pop',     voice: false, idea: 'Vặn ốc: tiếng "cạch cạch" tua vít' },
  barrel_ram:    { synth: 'boom',    voice: true,  idea: 'Đẩy nòng khớp: "Cạch!" kim loại, tiếng lên đạn' },
  core_charge:   { synth: 'rise',    voice: false, idea: 'Nạp lõi tim: tiếng sạc "vùuuu" tăng dần' },
  gun_fire:      { synth: 'boom',    voice: true,  idea: 'Bắn thử súng: "Pew pew", tiếng laser tim' },
  page_rip:      { synth: 'fart',    voice: true,  idea: 'Trang truyện bị xé: tiếng xé giấy "xoạc" rõ to' }
};

export const SOUND_SLOT_DIR = 'assets/sounds/meme';
export const SOUND_SLOT_MAX_VARIANTS = 4;
export const SOUND_SLOT_EXTENSIONS = ['mp3', 'm4a', 'wav'];
