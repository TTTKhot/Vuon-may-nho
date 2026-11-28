export const GAME_WIDTH = 390;
export const GAME_HEIGHT = 844;
export const MOBILE_Y_OFFSET = 70;

export const COLORS = {
  bgPastel: '#ffe6e6',
  bgCream: '#fffafb',
  accentPink: '#ff6b9d',
  accentRed: '#ff0844',
  accentGold: '#ffd166',
  bossNight: '#1a1025',
  bossArmor: '#141118',
  bossAura: '#9b5de5',
  inkPlum: '#3d1e36',
  inkSoft: '#6f4864',
  veggieGreen: '#38b000'
};

export const SCENE_KEYS = {
  START: 'start',
  CATCH_VEGGIES: 'catchVeggies',
  CARROT_200IQ: 'carrot200iq',
  SNEAK_TREK: 'sneakTrek', // chặng 3: gộp Rình trộm + Cat Mario
  FEED_GOAT_STORY: 'feedGoatStory',
  BOSS_FIGHT: 'bossFight',
  HEAL_STORY: 'healStory',
  DOCTOR_HEART: 'doctorHeart',
  ENDING_LETTER: 'endingLetter'
};

export const BALANCE = {
  // Mở đầu (StartScene v2): "Bụng Dê réo" + đánh thức Dê. Mỗi nhịp chờ người chơi chạm.
  startIntro: {
    tapLockSeconds: 0.9,     // diễn xong một nhịp, chờ bấy nhiêu giây mới nhận chạm (khỏi chạm lố)
    hintDelaySeconds: 1.2,   // đứng yên bấy lâu thì tay mờ chỉ chỗ chạm/cù
    rubDistance: 900,        // tổng quãng vuốt (px) trên người Dê để cù xong
    rubTapCredit: 230,       // chạm thay vì vuốt cũng được tính chừng này px (khỏi kẹt)
    dreamItemEvery: 0.8      // mỗi món trong giấc mơ hiện cách nhau bấy nhiêu giây
  },

  catchVeggies: {
    // 30 ô năng lượng = 30 ngày. Đầy 30 ô thì Xà Lách Thần rơi xuống.
    cells: 36,
    comboAchievementTarget: 10,
    // Điểm từng món (âm = trừ ô). Nhãn +3/-5 hiện ngay trên vật để người chơi biết trước.
    values: {
      lettuce: 1, carrot: 1, heart: 1,
      oreo: 3, yogurt: 2,
      chili: -2, clock: -3, meme: -2, bomb: -5
    },
    // Tỉ lệ xuất hiện các món xấu (bom -5 hiếm hơn)
    badWeights: { chili: 5, clock: 4, bomb: 3 },
    playerY: 712, // Cua chỉ chạy trái-phải trên đường này
    itemSize: 64,
    snackSize: 68,
    sizeJitter: [0.85, 1.2], // mỗi món to/nhỏ ngẫu nhiên trong khoảng này
    speedJitter: [0.85, 1.2], // và nhanh/chậm ngẫu nhiên
    fastDropChance: 0.12, // từ đợt 2: món "rơi vèo" nhanh x1.6, có vệt gió
    basketMilestone: 5, // cứ 5 ô thì rổ chất thêm một tầng rau
    wavePauseSeconds: 2.2,
    // Ba đợt, chuyển đợt khi số ô đạt `until`. Trong mỗi đợt tốc độ tăng dần tới
    // speedRamp (x1.3) và nhịp rơi dày dần tới spawnRamp (x0.75) khi gần hết đợt.
    speedRamp: 1.5,
    spawnRamp: 0.75,
    waves: [
      { until: 8, spawnInterval: 1.5, speed: [82, 100], trapChance: 0.1, snackChance: 0.08, trajectories: ['leaf'] },
      { until: 19, spawnInterval: 1.3, speed: [96, 118], trapChance: 0.28, snackChance: 0.1, trajectories: ['zigzag', 'spiral', 'leaf', 'wave'] },
      { until: 36, spawnInterval: 0.92, speed: [112, 136], trapChance: 0.35, snackChance: 0.12, trajectories: ['zigzag', 'spiral', 'leaf', 'wave'] }
    ],
    // Mưa bom: bom rơi thành hàng, chừa một khe an toàn để né. Né sạch được thưởng.
    bombRains: [
      { atScore: 14, rows: 7, rowInterval: 1.05, speed: 165 },
      { atScore: 24, rows: 9, rowInterval: 0.9, speed: 185 }
    ],
    bombRainLanes: 7,
    bombRainGapLanes: 2, // khe an toàn rộng 3 làn
    bombRainValue: -3, // bom mưa nhỏ, chỉ trừ 2 (bom thường -5)
    bombRainSize: 52,
    hurtIFrames: 0.5, // sau khi dính bẫy: 0,7s miễn thương để không bị trừ dồn
    bombRainWarn: 1.2,
    bombRainBonus: 3,
    godFallSpeed: 62,
    godSize: 104
  },
  carrot200iq: {
    hintDelaySeconds: 14,
    normalTapGain: 14,
    wormPullCap: 88,
    wormResetTo: 20,
    cloudsTapsNeeded: 3, // v2 không dùng nữa: mây phải nạp nước ở ao mới mưa được
    // —— v2: 5 khóa ——
    // Gợi ý bằng hình: sau hintDelaySeconds không tiến triển → vật cần dùng phát sáng,
    // thêm hintSteps[1] giây → bàn tay chỉ, thêm hintSteps[2] giây → tay mờ diễn mẫu đường kéo.
    hintSteps: [0, 10, 20],
    hintFails: [3, 5], // hoặc sau chừng này lần làm sai liên tiếp → phát sáng / bàn tay
    pullCells: 10, // số ô trên thanh lực nhổ
    stuckCap: 60, // đất khô mà sâu không canh: nhổ tới đây là kẹt
    pullDecay: 6, // lực nhổ tụt dần mỗi giây khi không chạm (về 0)
    cloudFillSeconds: 1.1, // mây đứng trên ao bao lâu thì đầy nước
    rainSeconds: 1.8,
    sunDrySeconds: 7, // đất ướt bị nắng làm khô lại sau chừng này giây nếu không che mặt trời
    chiliAngrySeconds: 2.2,
    clockSleepSeconds: 4, // sâu ngủ gật: không đủ để nhổ xong (cần climaxSteps nhịp)
    climaxSteps: 6, // số nhịp đúng để nhổ bật cà rốt
    climaxReturnAt: 3, // tới nhịp này thì sâu ăn xong món ngon đầu tiên và quay lại (một lần)
    ringPeriod: [1.35, 0.95], // giây cho một vòng sáng thu nhỏ: nhịp đầu → nhịp cuối
    ringTolerance: 0.15 // chạm lệch tối đa ± giây so với lúc vòng khớp vạch
  },
  sneakTrek: {
    // —— Chặng 3: Rình đêm (3 cảnh sân khấu giấy + rượt Dê Trộm). Vật lý lấy như trapMario. ——
    moveSpeed: 162,
    jumpVelocity: -495,
    gravity: 1180,
    respawnDelay: 0.9,
    respawnSafeSeconds: 1.0, // vừa hồi sinh: chừng này giây không bị soi bắt
    // Theo chặng: 0 cảnh 1 chiều tà, 1 cảnh 2 chạng vạng, 2 cảnh 3 đêm (đèn lồng), 3 rượt Dê Trộm
    phoneSeconds: [[3.4, 4.6], [2.2, 3.4], [2.2, 3.2], [1.8, 2.6]], // Bác lơ là (cảnh 3: đi tuần giữa hai lần giơ đèn)
    warnSeconds: [1.2, 1.0, 0.9, 0.85], // ?! (+ đèn pin nháy) trước khi soi
    scanSeconds: [[2.0, 2.5], [2.2, 2.8], [2.2, 2.8], [2.4, 3.0]], // đèn pin quét một lượt đi về
    fakeChance: [0, 0.35, 0, 0.2], // quay giả rồi hắt xì
    // Cảnh 2: mỗi lượt soi chọn một kiểu (trọng số) — quét thường / quét xong quay lại liền / dò từng tầng
    scanPatterns: [null, { sweep: 2, double: 3, step: 3 }, null, null],
    stepHold: 0.6, // "dò từng tầng": soi mỗi tầng chừng này giây
    snapChance: [0, 0.22, 0, 0], // chớp đèn: chỉ giật tay báo rất ngắn rồi rọi thẳng chỗ Cua
    snapWarnSeconds: 0.4,
    snapSeconds: 0.9,
    henAwakeSeconds: 3, // gà mái giật mình kêu chừng này giây rồi ngủ lại
    spotSpread: 12, // nửa góc vệt đèn pin (độ)
    spotRange: 520,
    lanternRadius: 185, // cảnh 3: đèn lồng luôn sáng quanh Bác
    lanternRaiseRadius: 320, // giơ đèn lên cao: sáng rộng hơn, lộ cả Cua đứng trên mây thấp
    lanternRaiseSeconds: 2.4,
    farmerWalkSpeed: 38,
    hearRadius: 230, // cảnh 3: Cua lội nước trong tầm này thì Bác nghe thấy
    hearSeconds: 0.5, // nghe đủ lâu chừng này thì giơ đèn ngay
    hurryFactor: 2.4, // nghe tiếng nước thì rảo bước về phía đó
    thiefThrowEvery: 3.0, // cảnh 3: Dê Trộm ném phân từ đỉnh chòi khi Cua lên mây/bậc chòi
    susSeconds: 0.3, // cử động trong đèn quá chừng này giây thì bị bắt ("!" + tim đập trước đó)
    scanGrace: 0.12,
    assistAfterCaught: 2, // bị bắt chừng này lần trong một cảnh → báo trước lâu hơn
    assistWarnBonus: 0.5,
    waterSlow: 0.55, // lội ruộng nước: tốc độ Cua nhân hệ số này (đứng yên vẫn gợn sóng → vẫn lộ)
    crumbleDelay: 0.06, // ván giả / đất sụp gần như ngay khi đặt chân
    flipCloudSeconds: 0.9, // đứng trên mây lật quá chừng này thì bị hất
    flipBackSeconds: 1.6,
    cloudSpeed: 45, // mây giấy di động
    cloudWindup: 0.9, // mây ác lượn tới rồi khựng 0,5s cuối trước khi bổ nhào
    stunSeconds: 0.9, // bị bẫy hất văng (cụng đầu, kiện rơm, mây lật, bị ị trúng) + Bác soi ngay về phía tiếng động
    hitImmuneSeconds: 0.6, // sau khi hết choáng, thêm chừng này giây không dính kiện rơm/phân (khỏi bị khóa choáng)
    poopEvery: 2.8, // cảnh 2: Dê Trộm ị nhắm vào Cua khi Cua ở tầng 1–2 (tầng 3–4 thì đá kiện rơm), không giở trò lúc Bác soi
    baleEvery: 3.2, // Dê Trộm đá kiện rơm
    baleSpeed: 150,
    goatSpeed: 190, // Dê Trộm chạy nhanh hơn Cua (162): phải nhờ đèn pha làm nó đứng hình
    goatLead: 240,
    goatDazeSeconds: 0.6, // đèn quét qua rồi Dê Trộm còn lóa chừng này giây (không còn khóa đèn vào Dê)
    goatImmuneSeconds: 2.5, // tỉnh lại thì quen đèn chừng này giây: phải áp sát sẵn lúc đèn quét qua
    peelCooldown: 3.5, // Dê Trộm ném vỏ chuối
    slideSeconds: 0.55,
    hintFails: [2, 3, 4], // dính cùng một bẫy: lộ bẫy → vòng chỗ nhảy → bóng Cua diễn mẫu
    cells: 16
  },
  feedGoat: {
    // —— Chặng 4: Đút Dê — truyện tranh tương tác (mỗi đợt = 1 trang; khung truyện là không gian chơi) ——
    gravity: 820,
    power: 6.2, // vận tốc bắn = độ kéo (px) × power
    maxPull: 130,
    minPull: 22, // kéo ngắn hơn chừng này thì coi như hủy
    // Nhịp thở theo trang: [hít vào, nín, thở ra, nghỉ] (giây). Mồm há khi hít + nín.
    breath: [[1.4, 0.3, 1.3, 0.6], [1.1, 0.22, 1.1, 0.45], [0.95, 0.18, 1.0, 0.4]],
    breathJitter: [0, 0.12, 0.25], // trang 3 Dê ngủ mơ: nhịp lệch ngẫu nhiên ±%
    mouthR: 26, // món vào trong bán kính này lúc mồm há → ăn
    headR: 52, // va đầu lúc mồm khép → CỐC! rơi xuống
    windR: 112, // tầm hút/thổi của hơi thở
    suck: 1300,
    blow: 1700,
    feeds: [3, 2, 2], // số món ĐÚNG GIẤC MƠ cần đút mỗi trang
    dreamPeriod: [0, 4.2, 3.0], // Dê đổi giấc mơ (món muốn ăn) sau chừng này giây; 0 = không đổi
    dreamWarn: 0.7, // bong bóng mơ rung báo trước khi đổi
    blowbackSpeed: 680, // thở ra / nhổ ra: món bay ngược vào mặt Cua
    stunSeconds: 1.0,
    hitImmuneSeconds: 0.5,
    returnDelay: 0.6,
    // Xoa bụng = đẩy cục linh kiện theo đường ruột tới cửa ra (cận cảnh bụng Dê)
    gutTolerance: [44, 40, 36], // ngón tay lệch khỏi ống ruột quá chừng này (px) là trượt
    gutMaxSpeed: [330, 290, 260], // đẩy nhanh quá (px/s) → Dê nhột
    tickleSeconds: 0.35, // nhột/lệch liên tục chừng này → Dê đạp, cục linh kiện tụt lại
    kickPenalty: 0.35, // phần đường ruột bị tụt khi bị đạp
    gutAssistStep: 1.12, // mỗi lần bị đạp: ngưỡng tốc độ nới thêm 12%…
    gutAssistMax: 1.4, // …tối đa +40% so với gutMaxSpeed
    // Sự kiện bất ngờ đầu trang 3: rắm thần (khói tràn khỏi khung, che mặt Dê)
    fartSeconds: 7,
    // Trang 3: Dê Trộm câu trộm từ khung bên cạnh
    hookLen: 205,
    hookAmp: 32, // độ
    hookPeriod: 2.3,
    hookR: 22,
    snatchSeconds: 2.0,
    // Lắp súng (trang cuối)
    screwTurns: 2, // VẶN: số vòng quanh con ốc
    ramSpeed: 650, // ĐẨY: vuốt nhanh hơn chừng này (px/s) nòng mới khớp
    chargeSeconds: 1.4, // NẠP: giữ chừng này giây
    hitStop: 0.09, // khựng hình khi trúng (giây)
    hintFails: [2, 4, 6], // trượt trong một trang: vòng mồm + sáng món đúng → đường bay đủ → tay mờ diễn mẫu
    previewDots: 4
  },
  sneakyFarmer: {
    walkSpeed: 94,
    pushBackDistance: 52,
    warningDuration: 1.2,
    safeDurationMin: 3.8,
    safeDurationMax: 5.0,
    scanDurationMin: 1.6,
    scanDurationMax: 2.3
  },
  trapMario: {
    worldWidth: 1460,
    gravity: 1180,
    moveSpeed: 162,
    jumpVelocity: -495,
    respawnDelay: 1.05,
    deathAchievementTarget: 5
  },
  bossFight: {
    warningSeconds: 2.0,
    playerMaxHp: 3,
    playerIFrames: 1.6,
    playerFireInterval: 0.16,
    skillChargeMax: 100,
    skillDuration: 1.5,
    phase1Hp: 130,
    phase2Hp: 180,
    phase3Hp: 210,
    phase4QteTaps: 16,
    speedrunThresholdSec: 15,
    reverseControlDuration: 3.0,
    reverseWarningDuration: 0.95,
    bulletSpeedScale: 0.78,
    laserWarningDuration: 1.05,
    // ── Boss v2 (2026-11-28): mở màn xé truyện → Giáp Gai → Nhịp Tim (mất súng) → giành súng → Chơi Bẩn → kết liễu theo nhịp.
    // Các khóa phía trên là của bản cũ, bản v2 chỉ đọc khối này.
    v2: {
      // Cua + súng MK-1
      crabHp: 3,
      iFrames: 1.4, // giây miễn thương sau khi dính đòn
      fireInterval: 0.1, // tự bắn
      shotSpeed: 760,
      superPerHit: 0.011, // mỗi phát trúng nạp siêu đạn
      superPerGold: 0.34, // hứng tim vàng "lỡ tay"
      superSeconds: 1.2,
      superDps: 30,
      // Phase 1 — Giáp Gai + đạn chữ
      p1Hp: 150,
      p1AttackEvery: [2.5, 1.6], // khoảng cách đòn lúc đầy máu → lúc gần hết
      p1GoldEvery: 11,
      textFall: [105, 150], // tốc độ rơi đạn chữ
      textSize: [30, 38],
      spikeWarn: 0.9, // gai sàn: báo trước
      spikeUp: 0.6,
      thornFlight: 1.15, // gai ném: thời gian bay (giây)
      // Phase 2 — Nhịp Tim: bị cướp súng, đi khắp màn hình để né
      p2Beats: 60,
      p2Bpm: [96, 136],
      ringSpeed: [250, 330],
      ringGap: 136, // bề rộng khe (px) — hằng số theo px nên xa hay gần đều lách được
      ringGapDrift: [70, 140], // khe vòng sau trôi tối đa bao nhiêu px so với khe vòng trước (đầu → cuối phase)
      ringEveryBeatFrom: 20, // trước nhịp này: 2 nhịp một vòng
      ringThick: 18,
      beamEvery: 4, // cứ mấy nhịp boss bắn MK-1 một lần
      beamAim: 0.85, // vạch ngắm bám theo Cua
      beamLock: 0.3, // vạch khóa lại trước khi bắn
      beamFire: 0.28,
      flatAtBeat: 24, // tim giả chết
      flatSeconds: 2.2,
      flipAtBeat: 30, // lộn ngược sàn đấu
      flipEndBeat: 38,
      swayMax: 0.24, // lắc sàn đấu (radian)
      // Giành lại súng (bấm liên tục)
      tugTap: 0.012, // ~90 cú bấm nếu bấm 7 cú/giây
      tugPull: 0.06, // boss kéo về mỗi giây (yếu dần theo thời gian, tối thiểu 40%)
      tugStart: 0.3,
      tugYankAt: 0.04,
      tugAfterYank: 0.36,
      // Phase 3 — Chơi Bẩn
      p3Hp: 170,
      p3AttackEvery: [2.2, 1.5],
      fakeWinAt: 0.5, // còn 50% máu thì giả thua
      fakeWinRegain: 0.12,
      stickerLife: 7,
      maxStickers: 3,
      mirrorWarn: 0.9,
      mirrorSeconds: 3.5,
      // Kết liễu theo nhịp
      finishBpm: 84,
      finishHits: 10,
      finishWindow: 0.17, // ± giây quanh nhịp
      finishMissPenalty: 0.5,
      // Tab bơm máu (HealStory)
      heal: { dunkHold: 0.35, sipHold: 0.9 }
    }
  },
  doctorHeart: {
    heartbeatHoldSeconds: 3.0
  },
  // v2: Sổ vá tim (DoctorHeartScene) + Thư (EndingLetterScene). Khối doctorHeart ở trên là bản cũ, không còn đọc.
  scrapbook: {
    scratchRadius: 20,       // bán kính nét cào (px)
    scratchDone: 0.8,        // cào sạch bao nhiêu phần thì lộ ảnh
    photoMinView: 1.5,       // ảnh phóng to phải đứng ít nhất bấy nhiêu giây mới chạm đóng được
    snapDist: 42,            // kéo mảnh cách chỗ khớp bao nhiêu px thì hít vào
    peekSeconds: 1.35,       // lõi hồng ló mặt bao lâu (giữ mảnh thứ 3)
    peekGap: [0.7, 1.5],     // nghỉ giữa 2 lần ló
    catchesNeeded: 3,        // chạm trúng mấy lần thì trả mảnh
    tapeTolerance: 20,       // lệch khỏi vết nứt bao nhiêu px thì băng nhăn
    tapeWobbleSeconds: 0.2,  // lệch liên tục bấy nhiêu giây mới tính
    holdSeconds: 4,        // giữ tim bao lâu
    holdDecay: 0.8,          // thả tay thì tụt bao nhiêu phần mỗi giây
    hintIdle: 5              // đứng yên bấy nhiêu giây thì tay mờ diễn lại
  },
  letter: {
    flipAfter: 3,            // video chạy ít nhất bấy nhiêu giây mới hiện LẬT! (hết video thì hiện luôn)
    buttonsAfter: 3.5,       // mặt sau hiện bao lâu thì 2 nút mới trồi lên
    rejectRuns: 5            // nút Chê chạy mấy lần thì biến mất
  }
};
