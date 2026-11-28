/**
 * Nguồn sự thật duy nhất cho toàn bộ lời thoại, chữ troll, tâm sự và nội dung thư.
 * Toàn bộ Scene phải đọc nội dung qua `app.content` — KHÔNG hardcode text trong Scene.
 */
export const STORY_CONTENT = {
  meta: {
    title: 'Vườn Mây Nhỏ'
  },

  // Bản đồ hành trình hiện ở thẻ mở/kết mỗi chặng. Chặng chưa tới hiện dấu "?".
  journey: [
    { id: 'catch', sprite: 'v2_lettuce' },
    { id: 'carrot', sprite: 'v2_carrot' },
    { id: 'trek', sprite: 'v2_broccoli_gold' },
    { id: 'goat', sprite: 'goat_lazy' },
    { id: 'boss', sprite: 'v2_heart_dark' } // điểm cuối: lộ ra ở thẻ thưởng chặng 4
  ],

  // Mở đầu (StartScene v2): không câu thoại — chỉ động từ + tượng thanh. Vì sao Cua đi kiếm rau:
  // Dê ngủ ườn, đánh thức không dậy, bụng réo → Dê mơ thấy rau trên vườn mây → Cua đội giỏ lên đường.
  startScreen: {
    stamps: {
      tap: 'CHẠM!', snore: 'KHÒ...', pop: 'BỤP!', rub: 'CÙ!', giggle: 'HÍ HÍ!', fart: 'BỦM!',
      ouch: 'Á!', growl: 'ỌT ỌT!', ting: 'TING!', thud: 'BỘP!', go: 'ĐI!'
    }
  },

  act1: {
    catchVeggies: {
      // v2 — ít chữ: động từ + tiếng meme (src/config/soundSlots.js)
      chapterLabel: 'CHẶNG 1',
      verb: 'HỨNG!',
      stamps: {
        wave2: 'LOẠN!',
        wave3: 'MƯA RAU!',
        combo: 'ĐỈNH!',
        bad: ['Á!', 'BỤP!', 'ỦA?'],
        bomb: 'BÙM!',
        bombRain: 'MƯA BOM!',
        rainClear: 'NÉ ĐẸP!',
        godMiss: 'ƠƠ...'
      },
      title: '',
      instruction: 'Kéo để hứng',
      rewardName: 'Xà Lách Thần',
      counterSuffix: '',
      goatBombTaunts: [
        'Pha xử lý đi vào lòng đất',
        'Quê chữ ê kéo dài =))))',
        'Tôi năm nay hơn 20 tuổi mà chưa gặp pha hứng bom nào mất dạy thế này'
      ],
      snackBonusLines: [
        'Oreo! +3 năng lượng nạp đường siêu tốc!',
        'Sữa chua mát lạnh! +3 ô luôn quá đã!'
      ],
      winLine: ''
    },

    carrot200iq: {
      // v2 — 5 khóa, không câu hướng dẫn; gợi ý bằng hình (phát sáng → bàn tay → tay mờ diễn mẫu)
      chapterLabel: 'CHẶNG 2',
      verb: 'NHỔ!',
      rewardName: 'Cà Rốt 200IQ',
      // Câu thoại duy nhất của màn, hiện một lần khi sâu kéo tụt lần đầu (≤ 10 từ).
      wormTaunt: 'Chơi sức trâu không lại 200IQ đâu!',
      stamps: {
        troll: 'HEHE!',
        stuck: 'CỨNG!',
        puff: 'PHÌ...',
        slurp: 'ỰC ỰC!',
        rain: 'ÀO!',
        sunLaugh: 'KHÔ NÈ!',
        dried: 'KHÔ RỒI!',
        cover: 'CHE!',
        chili: 'PHỪNG!',
        clock: 'KHÒ...',
        wake: 'DẬY!',
        reject: 'Ứ!',
        lured: 'MĂM!',
        back: 'ĂN XONG!',
        leaf: 'Ố!',
        start: 'NHỔ!',
        hit: ['BỤP!', 'ĐẸP!', 'CHUẨN!'],
        miss: 'TRƯỢT!',
        win: '200IQ!'
      }
    },

    sneakTrek: {
      // v2 — chặng 3: 3 cảnh sân khấu giấy + rượt Dê Trộm (KHÁC Dê của Cua: mặt nạ đen, khăn đỏ).
      chapterLabel: 'CHẶNG 3',
      verb: 'RÌNH!',
      rewardName: 'Bông Cải Hoàng Kim',
      // 3 câu thoại duy nhất của màn (≤ 10 từ)
      lines: {
        farmerCatch: 'Ủa, con cua nhà ai đi rón rén vậy?',
        thiefSnatch: 'Hí hí, bông cải này của Dê Trộm!',
        thiefCaught: 'Thôi thôi trả nè... chia đôi nha?'
      },
      stamps: {
        warn: '?!',
        sneeze: 'HẮT XÌ!',
        freeze: 'ĐỨNG IM!',
        hide: 'NÚP BÓNG!',
        phew: 'PHÙ!',
        caught: 'BẮT!',
        fall: ['Á!', 'ỦA?', 'TÕM!'],
        bonk: 'CỐC!',
        crack: 'RẮC!',
        betray: 'PHẢN BỘI!',
        pants: 'QUẦN BAY!',
        hihi: 'HÍ HÍ!',
        bale: 'BỊCH!',
        poop: 'BỦM!',
        hen: 'TÁC TÁC!',
        flip: 'LẬT!',
        cloud: 'BẸP!',
        slide: 'TRƯỢT!',
        dusk: 'TỐI DẦN...',
        night: 'ĐÊM!',
        snatch: 'CƯỚP!',
        chase: 'ĐUỔI!',
        goatFreeze: 'ĐỨNG HÌNH!',
        win: 'HOÀNG KIM!'
      }
    },

    feedGoatStory: {
      // v2 — chặng 4: truyện tranh tương tác (mỗi đợt một trang). Ná thun đút Dê theo hơi thở + giấc mơ của Dê. Chữ trên màn chỉ là động từ / tượng thanh.
      chapterLabel: 'CHẶNG 4',
      verb: 'ĐÚT!',
      rewardName: 'Siêu Súng Tình Yêu MK-1',
      stamps: {
        eat: 'ỰC!',
        blow: 'PHÙ!',
        bonk: 'CỐC!',
        rub: 'XOA!',
        tickle: 'HÍ HÍ!',
        kick: 'BỐP!',
        poop: 'BỦM!',
        fart: 'PỪ...!',
        hook: 'CÂU!',
        splat: 'BẸP!',
        assemble: 'LẮP!',
        beat: 'THÌNH!',
        win: 'MK-1!',
        spit: 'PHỤT!',
        burp: 'Ợ!',
        fire: 'PHỪNG!',
        pick: 'CHỌN!',
        pull: 'KÉO!',
        turn: 'LẬT!',
        place: 'ĐẶT!',
        screw: 'VẶN!',
        ram: 'ĐẨY!',
        charge: 'NẠP!',
        shoot: 'BẮN!',
        clack: 'CẠCH!',
        rip: 'XOẠC!'
      },
      // ≤ 3 câu/màn, ≤ 10 từ/câu (câu Dê lười + "Khoan từ từ" giữ từ bản cũ)
      lines: {
        goatDemand: 'Nằm thở thôi cũng mệt, ai đút gì ăn nấy...',
        goatStrain: 'Khoan từ từ, khoan từ từ...',
        thiefHook: 'Bông cải vàng... câu phát dính luôn!'
      }
    }
  },

  act2: {
    // Boss v2 (2026-11-28): Tim Hắc Hóa là một con tsundere — miệng đuổi, luật chơi níu kéo,
    // KHÔNG BAO GIỜ nói "thích/yêu". Mỗi câu ≤ 10 từ; mỗi câu có một khe âm thanh boss_* để thả giọng meme.
    bossFight: {
      title: 'TIM HẮC HÓA',
      subtitle: 'đồ phiền phức · cấm đi qua',
      lines: {
        block: 'Đứng lại! Đường này của tui, cấm qua!',
        dare: 'Muốn qua hả? Bước qua xác tui nè!',
        firstHit: 'Ê! Bắn gì hăng dữ? Đau á nha!',
        tantrum: 'Hứ! Đáng ghéc, nghỉ chơi!',
        steal: 'Súng này tui tịch thu nha!',
        hot: 'Nóng nóng nóng! Trả đây!',
        lend: 'Hứ, cho mượn thôi đó!',
        dirty: 'Hông chơi đẹp nữa! Chơi bẩn luôn!',
        fakeWin: 'Hehe, tưởng bở hả?',
        worry: 'Ê... có sao hông? Hứ, ai thèm lo!',
        tired: 'Đừng có nhìn! ...Đồ ngốc.',
        yield: 'Hứ... phiền quá nên nhường đó!',
        dropped: 'Cái rớt kia tui làm rớt... hông phải cho đâu!'
      },
      // Đạn chữ — chỉ phun ra từ miệng boss. Câu dài thì cụt lửng là đủ hài.
      texts: [
        'Seen', 'K', 'Ừm', 'Tùy', '?', 'Ờ', 'Thế à', 'Ngủ chưa?',
        'Chả thương em', 'Phiền r chứ gì?', 'Em làm con gián...', 'Giữa con bot và em...',
        'Ăn gì cũng được', 'Em hông sao', 'Đồ con Dê!', 'Dỗi rồi đó', 'Rep lẹ!',
        'Hông thèm', 'Đang bận...', 'Kệ tui', 'Hứ', 'Ai thèm'
      ],
      // Lời thì thầm lúc kết liễu: chữ nhiễu rõ dần theo số cú chạm đúng nhịp. Người dùng tự sửa câu này.
      whisper: '...thật ra... tui hông ghét... cái đồ phiền phức này đâu...',
      stamps: {
        rip: 'XOẠC!',
        armor: 'KENG!',
        shoot: 'BẮN!',
        dodge: 'NÉ!',
        mash: 'BẤM!!',
        rhythm: 'THEO NHỊP!',
        pick: 'NHẶT!',
        tap: 'CHẠM!',
        flick: 'GẠT!',
        crack: 'CRẮC!',
        beat: 'THÌNH!',
        tantrum: 'ĐÀNH ĐẠCH!',
        grab: 'GIẬT!',
        what: '?!',
        hot: 'NÓNG!',
        yank: 'GIẬT!',
        regain: 'LẤY LẠI!',
        flip: 'LỘN!',
        flat: 'TÍÍÍT...',
        mirror: 'GƯƠNG!',
        slap: 'BỘP!',
        superReady: 'SIÊU!',
        superFire: 'PẰNG!!',
        gold: 'HÔNG PHẢI CHO!',
        win: 'THẮNG!',
        miss: 'LỆCH!',
        flee: 'VÚT!',
        back: 'HỒI ĐẦY!',
        hit: ['Á!', 'BỤP!', 'ỐI!', 'ĐAU!']
      }
    },

    // Tab bơm máu v2: trồi lên như một trang truyện khi Cua hẹo. Chỉ động từ + tượng thanh.
    healStory: {
      tag: 'BƠM MÁU!',
      oreo: { split: 'TÁCH!', crack: 'RẮC!', dunk: 'CHẤM!', eat: 'MĂM!' },
      yogurt: { stab: 'CẮM!', pop: 'PHẬP!', sip: 'HÚT!', slurp: 'RỘT RỘT!' },
      done: 'NO RỒI!'
    }
  },

  act3: {
    // —— v2: Sổ vá tim (DoctorHeartScene) — gần như không chữ, chỉ động từ + tượng thanh ——
    scrapbook: {
      stamps: {
        scratch: 'CÀO!', ting: 'TING!', fit: 'GHÉP!', snap: 'KHỚP!', snatch: 'VÚT!', tap: 'CHẠM!',
        caught: 'BẮT!', hmph: 'HỨ!', tape: 'DÁN!', wrinkle: 'NHĂN!', stick: 'DÍNH!', hold: 'GIỮ!',
        beat: 'THÌNH!', fold: 'GẤP!', thud: 'THỊCH!'
      }
    },
    // —— v2: Thư (EndingLetterScene) — video kỷ niệm → lật thư → "Quay sang bên cạnh" → Đồng ý / Chê ——
    letter: {
      stamps: { open: 'MỞ!', flip: 'LẬT!', run: 'VÈO!' },
      turnText: 'QUAY SANG BÊN CẠNH',
      // phía người làm (Dê) ngồi so với người chơi: 'right' hoặc 'left' — mũi tên chỉ theo
      turnSide: 'right',
      acceptBtn: 'ĐỒNG Ý',
      rejectBtn: 'CHÊ',
      certificate: {
        title: 'GIẤY CHỨNG NHẬN KẾT HÔN',
        issuer: 'Vườn Mây Nhỏ cấp',
        rows: [
          ['Vợ', 'Cua · Cự Giải'],
          ['Chồng', 'Dê · Ma Kết'],
          ['Ngày', '{date}'],
          ['Hiệu lực', 'Trọn đời'],
          ['Quyền lợi', 'Oreo & sữa chua không giới hạn']
        ],
        seal: 'ĐÃ DUYỆT',
        badgesBtn: 'HUY HIỆU'
      }
    }

  },

  // Thành tựu v2: huy hiệu sticker (sprite), mở bằng `stat` ≥ `min` (xem AchievementManager.evaluate).
  achievements: {
    perfect: { id: 'perfect', sprite: 'v2_lettuce', name: 'Tay Hứng Thần', desc: '10 món liền không trượt', stat: 'maxCatchCombo', min: 'catchVeggies.comboAchievementTarget' },
    worm: { id: 'worm', sprite: 'v2_worm_happy', name: 'Bị Sâu Lừa', desc: 'Bị kéo tụt 3 lần vẫn cố', stat: 'wormPulls', min: 3 },
    caught: { id: 'caught', sprite: 'v2_farmer_alert', name: 'Khách Quen Của Bác', desc: 'Bị soi trúng 5 lần', stat: 'marioDeaths', min: 5 },
    spit: { id: 'spit', sprite: 'v2_goat_exhale', name: 'Ăn Nước Miếng Dê', desc: 'Bị Dê nhổ 3 lần', stat: 'goatSpits', min: 3 },
    heal: { id: 'heal', sprite: 'v2_yogurt_plain', name: 'Tín Đồ Sữa Chua', desc: 'Hẹo xong bơm máu', stat: 'healTriggeredCount', min: 1 },
    meme: { id: 'meme', sprite: 'boss_face_smug', name: 'Gạt Meme Như Gió', desc: 'Gạt 5 meme lúc đánh Boss', stat: 'memesFlicked', min: 5 },
    click: { id: 'click', sprite: 'crab_idle', name: 'Click God', desc: 'Chạm màn hình 600 lần', stat: 'totalTaps', min: 600 },
    stubborn: { id: 'stubborn', sprite: 'boss_face_tantrum', name: 'Cứng Đầu', desc: 'Cố bấm Chê 3 lần', stat: 'rejectTaps', min: 3 },
    wed: { id: 'wed', sprite: 'crab_happy', name: 'Về Chung Một Nhà', desc: 'Đồng ý rồi nha!', stat: 'gameCompleted', min: true }
  }

};
