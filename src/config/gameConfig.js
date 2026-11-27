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
  SNEAKY_FARMER: 'sneakyFarmer',
  TRAP_MARIO: 'trapMario',
  FEED_GOAT_STORY: 'feedGoatStory',
  BOSS_FIGHT: 'bossFight',
  HEAL_STORY: 'healStory',
  DOCTOR_HEART: 'doctorHeart',
  ENDING_LETTER: 'endingLetter'
};

export const BALANCE = {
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
    laserWarningDuration: 1.05
  },
  doctorHeart: {
    heartbeatHoldSeconds: 3.0
  }
};
