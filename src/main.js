import './styles/base.css';
import './styles/storybook.css';
import './styles/ending.css';
import './styles/chapter.css';

import { SCENE_KEYS } from './config/gameConfig.js';
import { STORY_CONTENT } from './config/storyContent.js';

import { Engine } from './core/Engine.js';
import { SceneManager } from './core/SceneManager.js';
import { InputManager } from './core/InputManager.js';
import { AssetManager } from './core/AssetManager.js';
import { AudioManager } from './core/AudioManager.js';
import { GameState } from './core/GameState.js';
import { AchievementManager } from './core/AchievementManager.js';
import { ParticleSystem } from './core/ParticleSystem.js';
import { DevTools } from './core/DevTools.js';

import { DialogBox } from './ui/DialogBox.js';
import { MemePopup } from './ui/MemePopup.js';
import { AchievementModal } from './ui/AchievementModal.js';
import { EasterEggModal } from './ui/EasterEggModal.js';
import { VisualCoach } from './ui/VisualCoach.js';
import { ChapterCard } from './ui/ChapterCard.js';

import { StartScene } from './scenes/StartScene.js';
import { CatchVeggiesScene } from './scenes/act1/CatchVeggiesScene.js';
import { Carrot200IQScene } from './scenes/act1/Carrot200IQScene.js';
import { SneakyFarmerScene } from './scenes/act1/SneakyFarmerScene.js';
import { TrapMarioScene } from './scenes/act1/TrapMarioScene.js';
import { FeedGoatStoryScene } from './scenes/act1/FeedGoatStoryScene.js';
import { BossFightScene } from './scenes/act2/BossFightScene.js';
import { HealStoryScene } from './scenes/act2/HealStoryScene.js';
import { DoctorHeartScene } from './scenes/act3/DoctorHeartScene.js';
import { EndingLetterScene } from './scenes/act3/EndingLetterScene.js';

async function bootstrap() {
  const stageEl = document.getElementById('game-stage');
  const canvas = document.getElementById('game-canvas');
  const uiLayer = document.getElementById('ui-layer');
  const hudLayer = document.getElementById('hud-layer');

  const app = {
    content: STORY_CONTENT,
    uiLayer,
    hudLayer,
    ui: {}
  };

  const state = new GameState();
  const assets = new AssetManager();
  const audio = new AudioManager({ hudLayer });
  const input = new InputManager({ stageEl, state, audio });
  const particles = new ParticleSystem();
  const achievements = new AchievementManager({ hudLayer, state, audio, content: STORY_CONTENT });
  const scenes = new SceneManager({ uiLayer, hudLayer, app });
  const engine = new Engine({ stageEl, canvas, app });

  app.state = state;
  app.assets = assets;
  app.audio = audio;
  app.input = input;
  app.particles = particles;
  app.achievements = achievements;
  app.scenes = scenes;
  app.engine = engine;
  app.shake = (intensity, duration) => engine.shake(intensity, duration);
  app.flash = (color, duration) => engine.flash(color, duration);

  const dialog = new DialogBox({ hudLayer, assets });
  const memePopup = new MemePopup({ hudLayer, assets, engine });
  const achievementsModal = new AchievementModal({ hudLayer, achievements });
  const easterEggModal = new EasterEggModal({ hudLayer, assets, audio, content: STORY_CONTENT });
  const coach = new VisualCoach({ hudLayer, assets });
  const chapterCard = new ChapterCard({ hudLayer, assets, journey: STORY_CONTENT.journey });

  app.ui = {
    dialog,
    memePopup,
    achievementsModal,
    easterEggModal,
    coach,
    chapterCard
  };

  const devTools = new DevTools({ hudLayer, scenes, audio });
  app.devTools = devTools;
  if (devTools.enabled) window.__app = app; // chỉ để kiểm thử khi chạy ?dev=1

  scenes.register(SCENE_KEYS.START, StartScene);
  scenes.register(SCENE_KEYS.CATCH_VEGGIES, CatchVeggiesScene);
  scenes.register(SCENE_KEYS.CARROT_200IQ, Carrot200IQScene);
  scenes.register(SCENE_KEYS.SNEAKY_FARMER, SneakyFarmerScene);
  scenes.register(SCENE_KEYS.TRAP_MARIO, TrapMarioScene);
  scenes.register(SCENE_KEYS.FEED_GOAT_STORY, FeedGoatStoryScene);
  scenes.register(SCENE_KEYS.BOSS_FIGHT, BossFightScene);
  scenes.register(SCENE_KEYS.HEAL_STORY, HealStoryScene);
  scenes.register(SCENE_KEYS.DOCTOR_HEART, DoctorHeartScene);
  scenes.register(SCENE_KEYS.ENDING_LETTER, EndingLetterScene);

  engine.init();
  await assets.preloadAll();

  const initialScene = new URLSearchParams(window.location.search).get('scene');
  const startKey = initialScene && scenes.registry.has(initialScene) ? initialScene : SCENE_KEYS.START;

  await scenes.goTo(startKey);
  engine.start();
}

bootstrap();
