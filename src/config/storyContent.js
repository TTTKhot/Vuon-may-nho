/**
 * Nguồn sự thật duy nhất cho toàn bộ lời thoại, chữ troll, tâm sự và nội dung thư.
 * Toàn bộ Scene phải đọc nội dung qua `app.content` — KHÔNG hardcode text trong Scene.
 */
export const STORY_CONTENT = {
  meta: {
    title: 'Vườn Mây Nhỏ',
    badge: '',
    subtitle: '',
    startButton: 'CHƠI NGAY',
    petNames: ['Hồng Anh', 'Bò', 'Anh yêu', 'cục cưng', 'em bé']
  },

  // Bản đồ hành trình hiện ở thẻ mở/kết mỗi chặng. Chặng chưa tới hiện dấu "?".
  journey: [
    { id: 'catch', sprite: 'v2_lettuce' },
    { id: 'carrot', sprite: 'v2_carrot' },
    { id: 'trek', sprite: 'v2_broccoli_gold' },
    { id: 'goat', sprite: 'goat_lazy' },
    { id: 'boss', sprite: 'v2_heart_dark' } // điểm cuối: lộ ra ở thẻ thưởng chặng 4
  ],

  startScreen: {
    crabTease: 'Dê lười dậy đi! Em đi kiếm cỏ cho ăn nè 🥬',
    goatReply: 'Khò... nhớ kiếm thêm Oreo với sữa chua nha cục cưng 🐐'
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

    // Hai màn cũ đã gộp vào sneakTrek (file scene đã xóa). Giữ nội dung để còn lấy lại câu đùa.
    sneakyFarmer: {
      title: '',
      instruction: 'Giữ để đi • Thả để núp',
      rewardName: 'Bông Cải Hoàng Kim',
      alertSymbol: '?!',
      farmerBehaviors: [
        { id: 'slime', label: 'Cày review phim...', quote: 'Má phim slime hay dữ trời, coi nốt phần này thôi...' },
        { id: 'threads', label: 'Đang lướt Threads...', quote: 'Góc hỏi thật: Tuổi này còn đứng canh bông cải có phải là thất bại?' },
        { id: 'think', label: 'Đứng đơ suy tư...', quote: 'Ủa nãy ra đồng khóa cửa tắt bếp chưa ta...' },
        { id: 'dance', label: 'Nhảy nhạc công viên lãm làng...', quote: 'Xập xình xập xình!! Nhạc công viên nước hội làng lênnn!' }
      ],
      caughtTaunts: [
        'Red flag to đùng nha!! Bắt tại trận!',
        'Quê chữ ê kéo dài =)))) Bị tóm sống nha!',
        'Pha xử lý đi vào lòng đất!'
      ],
      winLine: ''
    },

    trapMario: {
      title: '',
      controls: {
        left: '◀',
        right: '▶',
        jump: 'NHẢY'
      },
      deathCounterPrefix: 'Bị lừa',
      trapMessages: {
        invisibleBlock: 'Tôi năm nay hơn 20 tuổi mà chưa gặp cái bẫy nào mất dạy thế này',
        fallingFloor: 'Pha xử lý đi vào lòng đất',
        evilCloud: 'Quê chữ ê kéo dài =))))',
        runawayGoat: 'Tôi năm nay hơn 20 tuổi mà chưa gặp con Dê nào mất dạy thế này',
        randomTaunts: [
          'Pha xử lý đi vào lòng đất',
          'Quê chữ ê kéo dài =))))',
          'Tôi năm nay hơn 20 tuổi mà chưa gặp cái bẫy nào mất dạy thế này'
        ]
      },
      winLine: ''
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
      },
      // Bản cũ (storybook kéo-thả) — giữ để còn lấy lại câu đùa, scene v2 không đọc.
      legacy: {
        step1Title: '',
        step1Subtitle: '',
        goatDemandLine: 'Nằm thở thôi cũng mệt, ai đút gì ăn nấy...',
        goatStrainLine: 'Khoan từ từ, khoan từ từ...',
        poopBadgeText: 'BỦM!!',
        veggies: [
          {
            id: 'lettuce',
            spriteKey: 'veggie_lettuce',
            name: 'Xà Lách Thần',
            eatLine: 'Há sẵn mồm rồi nè, phục vụ tới bến đi sếp',
            strainLine: 'Khoan từ từ, khoan từ từ... 😳',
            poopLine: 'Ê đau bụng ngang nha... BỦM!! Nhặt [Thân Súng] lẹ đi còn nóng hổi!',
            partId: 'body'
          },
          {
            id: 'carrot',
            spriteKey: 'veggie_carrot',
            name: 'Cà Rốt 200IQ',
            eatLine: 'Nằm thở thôi cũng mệt, ai đút gì ăn nấy...',
            strainLine: 'Ê khoan từ từ, khoan từ từ!! 😳',
            poopLine: 'Ê đau bụng ngang nha... BỦM!! Nhặt [Nòng Súng] lẹ đi còn nóng hổi!',
            partId: 'barrel'
          },
          {
            id: 'broccoli',
            spriteKey: 'veggie_broccoli',
            name: 'Bông Cải Hoàng Kim',
            eatLine: 'Há sẵn mồm rồi nè, phục vụ tới bến đi sếp!',
            strainLine: 'Khoan từ từ, khoan từ từ... căng quá!! 😳',
            poopLine: 'Ê đau bụng ngang nha... BỦM!! Nhặt [Lõi Năng Lượng Tim] lẹ đi còn nóng hổi!',
            partId: 'core'
          }
        ],
        step2Title: 'Bản Vẽ Kỹ Thuật: Lắp Ráp Vũ Khí',
        step2Subtitle: 'Kéo 3 linh kiện Dê vừa "ị" ra vào đúng vị trí trên bản vẽ!',
        gunParts: [
          { id: 'body', spriteKey: 'gun_body', name: 'Thân Súng' },
          { id: 'barrel', spriteKey: 'gun_barrel', name: 'Nòng Súng' },
          { id: 'core', spriteKey: 'gun_core', name: 'Lõi Năng Lượng Tim' }
        ],
        weaponName: 'SIÊU SÚNG TÌNH YÊU MK-1',
        completeLine: 'Hoàn thành SIÊU SÚNG TÌNH YÊU MK-1! Ủa... sao tự nhiên trời tối sầm vậy?!'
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
      },
      legacy: {
        warningText: '⚠️ QUÁI VẬT TRÁI TIM ĐANG ĐẾN! ⚠️',
        skillBtnLabel: '⚡ BÃO RAU',
        healedBanner: 'Nạp đường xong, quay lại vả nó tiếp!',
        playerHitTaunts: ['Né bằng niềm tin đi!', 'Á đù đau nha, nhưng chưa gục đâu!', 'Pha né đạn đi vào lòng đất!'],
        phase1: { intro: 'Ra đường anh là cá mập, vô game anh chấp hết!' },
        phase2: { intro: 'Đừng lại gần! Đi ra đi... có gì hay ho bên trong đâu!' },
        phase3: { intro: 'Chơi đàng hoàng không lại thì bổn vương chơi bẩn luôn!', trollBullets: ['Seen không rep', 'Em không sao đâu', 'Ăn gì cũng được', 'Đồ con Dê!'] },
        phase4: { glitchWhisper: '...anh... đừng đập... thật ra... anh chỉ muốn...', calmThought: 'Ủa... nhìn kỹ lại thấy thương quá vậy ta... Hay mình nhặt lên ghép lại coi bên trong có gì?' }
      }
    },

    // Tab bơm máu v2: trồi lên như một trang truyện khi Cua hẹo. Chỉ động từ + tượng thanh.
    healStory: {
      tag: 'BƠM MÁU!',
      oreo: { split: 'TÁCH!', crack: 'RẮC!', dunk: 'CHẤM!', eat: 'MĂM!' },
      yogurt: { stab: 'CẮM!', pop: 'PHẬP!', sip: 'HÚT!', slurp: 'RỘT RỘT!' },
      done: 'NO RỒI!',
      legacy: {
        title: 'Giờ Giải Lao Nạp Đường 🍪🥛',
        oreo: { title: 'Nghi Thức Xoay & Chấm Oreo', doneLine: 'Ngon nhức nách! Hồi đầy 3/3 HP rồi!' },
        yogurt: { title: 'Cấp Cứu Sữa Chua Mát Lạnh', doneLine: 'Rột rột mát lạnh! Hồi đầy 3/3 HP rồi!' }
      }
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
          ['Vợ', 'Cua · Hồng Anh'],
          ['Chồng', 'Dê'],
          ['Ngày', '{date}'],
          ['Hiệu lực', 'Trọn đời'],
          ['Quyền lợi', 'Oreo & sữa chua không giới hạn']
        ],
        seal: 'ĐÃ DUYỆT',
        badgesBtn: 'HUY HIỆU'
      }
    },

    doctorHeart: {
      part1Title: '3.1 • 3 Mảnh Vỡ Kỷ Niệm',
      part1Hint: 'Chạm vào từng mảnh tim phát sáng để mở ký ức bên trong',
      part1DoneBtn: 'Mang Vào Phòng Chữa Lành 🩺',
      part2Title: '3.2 • Bác Sĩ Chữa Lành Trái Tim',
      steps: [
        {
          id: 'tweezers',
          toolKey: 'tool_tweezers',
          toolLabel: 'Nhíp Y Tế',
          instruction: 'Chọn Nhíp rồi chạm vào từng chiếc gai đen để nhổ ra',
          confession: 'Gai đâm thì nhói chút xíu, chứ người đẹp nhìn một cái là tê tái cả tim!'
        },
        {
          id: 'swab',
          toolKey: 'tool_swab',
          toolLabel: 'Kem Sữa Chua',
          instruction: 'Chà ngón tay qua lại trên mặt tim để lau sạch vết muội đen',
          confession: 'Lau sạch bụi trần luôn rồi nha, giờ chỉ còn chỗ chứa người dễ thương thôi!'
        },
        {
          id: 'puzzle',
          toolKey: 'puzzle',
          toolLabel: 'Ghép Mảnh',
          instruction: 'Kéo 3 mảnh tim đã sạch thả vào khung bóng mờ ở giữa',
          confession: 'Tim vỡ thì còn ghép lại được, chứ lỡ đổ người ta rồi thì lấy gì đỡ đây trời?'
        },
        {
          id: 'bandaid',
          toolKey: 'tool_bandaid',
          toolLabel: 'Băng Keo Hồng',
          instruction: 'Chạm hoặc kéo 3 miếng băng keo hồng dán lên các vết nứt',
          confession: 'Bác sĩ bảo ca này bảo hiểm từ chối đền bù, bắt đền người đang cầm điện thoại á!'
        },
        {
          id: 'heartbeat',
          toolKey: 'heartbeat',
          toolLabel: 'Truyền Nhịp Tim',
          instruction: 'Đặt và GIỮ ngón tay lên giữa trái tim trong 3 giây để hồi sinh',
          confession: 'Cảnh báo: Chạm giữ lâu quá coi chừng tim đập loạn nhịp thiệt đó nha!'
        }
      ],
      completeLine: 'Trái tim đã sáng rực trở lại! Hình như bên trong có một lá thư...'
    },

    endingLetter: {
      envelopePrompt1: 'Chạm vào phong bì để mở nắp',
      envelopePrompt2: 'Chạm thêm lần nữa để rút lá thư ra nè...',
      greeting: 'Gửi Hồng Anh,',
      paragraphs: [
        'Xin lỗi trước vì đã lừa em chơi một con game tưởng vô tri mang tên "Vườn Mây Nhỏ", bắt em đi nhổ cà rốt, rình trộm bông cải rồi gánh còng lưng con Dê lười suốt cả chặng đường.',
        'Nhưng mà thật ra từ đầu tới cuối, mọi cái bẫy tào lao và cả con Boss ồn ào vừa rồi đều chỉ là cái cớ để dẫn tới đúng khoảnh khắc này thôi. Ở cạnh em lúc nào anh cũng thấy vui vẻ, thoải mái và muốn bày đủ trò ngốc nghếch chỉ để thấy em bật cười.',
        'Game thì phá đảo tới màn cuối rồi, giờ tới lượt ngoài đời thật nha:'
      ],
      question: 'Hồng Anh ơi, đồng ý làm người yêu anh nha?',
      acceptBtn: 'Đồng ý làm người yêu anh nha ❤️',
      rejectBtn: 'Chê',
      rejectBtnTaunts: [
        'Không có cửa đâu nha!',
        'Bấm nút bên trên kìa Bò ơi!',
        'Không có cửa đâu nha!',
        'Bấm nút bên trên kìa Bò ơi!'
      ],
      certificateTitle: 'CHỨNG NHẬN CHÍNH THỨC',
      certificateSubtitle: 'Chính thức nhận nuôi con Dê Ma Kết! 🐐❤️🦀',
      certificateBody: 'Cấp cho: Bé Bò Hồng Anh • Hiệu lực: Trọn đời (bao gồm quyền đòi ăn Oreo & Sữa chua miễn phí).'
    }
  },

  // Thành tựu v2: huy hiệu sticker (sprite), mở bằng `stat` ≥ `min` (xem AchievementManager.evaluate).
  // Bản cũ (emoji, trỏ màn đã xóa) giữ ở achievementsLegacy, không còn đọc.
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
  },

  achievementsLegacy: {
    sniper: {
      id: 'sniper',
      icon: '🎯',
      name: 'Sniper',
      desc: 'Bấm giữa màn hình làm gì vậy trời, tính bắn tỉa ai?'
    },
    perfect: {
      id: 'perfect',
      icon: '💯',
      name: 'Perfect',
      desc: 'Tay nhanh hơn não, xứng danh bé Bò ăn cỏ!'
    },
    speedrun: {
      id: 'speedrun',
      icon: '⚡',
      name: 'Speedrun',
      desc: 'Bắn gì mà gắt dữ vậy em bé, Boss chưa kịp đọc thoại!'
    },
    cat_mario: {
      id: 'cat_mario',
      icon: '💀',
      name: 'Nạn Nhân Cat Mario',
      desc: 'Cú lừa kinh điển, có cay không cục cưng?'
    },
    snack_lover: {
      id: 'snack_lover',
      icon: '🥛',
      name: 'Tín Đồ Oreo & Sữa Chua',
      desc: 'Đánh nhau cũng không quên nạp đường!'
    },
    click_god: {
      id: 'click_god',
      icon: '🖱️',
      name: 'Click God',
      desc: 'Màn hình điện thoại sắp thủng tới nơi rồi đó!'
    },
    patient: {
      id: 'patient',
      icon: '🧘',
      name: 'Kiên Nhẫn',
      desc: 'Kiên nhẫn với trò chơi sida này ✨'
    }
  },

  easterEgg: {
    defaultTitle: 'Kho Tàng Bí Mật Của Dê & Cua 🤫',
    defaultDesc: 'Chỗ này dành riêng cho Hồng Anh coi lại mấy pha dìm hàng!',
    emptyHint: 'Chạm đủ 3 lần góc trên bên trái đúng bài ghê! Thả ảnh/video vào public/assets/personal/ là hiện hết ở đây nè.'
  }
};
