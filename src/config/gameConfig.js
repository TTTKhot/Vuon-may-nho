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
    targetScore: 22,
    comboAchievementTarget: 10,
    spawnInterval: 0.98,
    trapPenalty: 2,
    snackBonus: 3,
    normalValue: 1,
    playerY: 710,
    dragZoneMinY: 500
  },
  carrot200iq: {
    hintDelaySeconds: 14,
    normalTapGain: 14,
    wormPullCap: 88,
    wormResetTo: 20,
    cloudsTapsNeeded: 3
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
