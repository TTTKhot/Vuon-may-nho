import { SCENE_KEYS } from '../config/gameConfig.js';
import { ICONS } from '../ui/Icons.js';

const DEV_ITEMS = [
  { label: '0 Start', key: SCENE_KEYS.START },
  { label: '1.1 Hứng Rau', key: SCENE_KEYS.CATCH_VEGGIES },
  { label: '1.2 Cà Rốt', key: SCENE_KEYS.CARROT_200IQ },
  { label: '1.3 Nông Dân', key: SCENE_KEYS.SNEAKY_FARMER },
  { label: '1.4 Cat Mario', key: SCENE_KEYS.TRAP_MARIO },
  { label: '1.5 Đút Dê', key: SCENE_KEYS.FEED_GOAT_STORY },
  { label: 'Boss P1', key: SCENE_KEYS.BOSS_FIGHT, params: { startPhase: 1 } },
  { label: 'Boss P2', key: SCENE_KEYS.BOSS_FIGHT, params: { startPhase: 2 } },
  { label: 'Boss P3', key: SCENE_KEYS.BOSS_FIGHT, params: { startPhase: 3 } },
  { label: 'Boss P4', key: SCENE_KEYS.BOSS_FIGHT, params: { startPhase: 4 } },
  { label: 'Heal Oreo', key: 'healOverlay' },
  { label: '3.1-3.2 Bác Sĩ', key: SCENE_KEYS.DOCTOR_HEART },
  { label: '3.3 Thư Ending', key: SCENE_KEYS.ENDING_LETTER }
];

export class DevTools {
  constructor({ hudLayer, scenes, audio }) {
    this.hudLayer = hudLayer;
    this.scenes = scenes;
    this.audio = audio;

    const search = new URLSearchParams(window.location.search);
    this.enabled = search.get('dev') === '1';
    this.menuOpen = false;
    this.buttons = [];
    this.rootEl = null;

    if (this.enabled) {
      this._mount();
    } else {
      this._bindSecretLongPress();
    }
  }

  _bindSecretLongPress() {
    const muteBtn = this.audio?.muteBtn;
    if (!muteBtn) return;
    let timer = null;
    const startHold = () => {
      timer = setTimeout(() => {
        if (!this.enabled) {
          this.enabled = true;
          this._mount();
        }
      }, 2000);
    };
    const cancelHold = () => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    };
    muteBtn.addEventListener('pointerdown', startHold);
    muteBtn.addEventListener('pointerup', cancelHold);
    muteBtn.addEventListener('pointercancel', cancelHold);
    muteBtn.addEventListener('pointerleave', cancelHold);
  }

  _mount() {
    if (this.rootEl) return;
    this.rootEl = document.createElement('div');
    this.rootEl.className = 'devtools-bar';

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'devtools-toggle';
    toggleBtn.style.cssText = 'display:inline-flex;align-items:center;gap:5px;';
    toggleBtn.innerHTML = `${ICONS.sliders}<span>DEV SCENES</span>`;
    toggleBtn.addEventListener('click', () => {
      this.menuOpen = !this.menuOpen;
      menu.style.display = this.menuOpen ? 'grid' : 'none';
    });

    const menu = document.createElement('div');
    menu.className = 'devtools-menu';
    menu.style.display = 'none';

    for (const item of DEV_ITEMS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = item.label;
      btn.addEventListener('click', () => {
        if (item.key === 'healOverlay') {
          this.scenes.pushOverlay(SCENE_KEYS.HEAL_STORY, { fromDev: true });
        } else {
          this.scenes.goTo(item.key, item.params || {});
        }
        this.menuOpen = false;
        menu.style.display = 'none';
      });
      this.buttons.push({ btn, item });
      menu.appendChild(btn);
    }

    this.rootEl.appendChild(toggleBtn);
    this.rootEl.appendChild(menu);
    this.hudLayer.appendChild(this.rootEl);
  }

  syncActive(sceneKey, params = {}) {
    if (!this.enabled) return;
    for (const { btn, item } of this.buttons) {
      const sameKey = item.key === sceneKey;
      const samePhase = !item.params?.startPhase || item.params.startPhase === (params.startPhase || 1);
      btn.classList.toggle('active', sameKey && samePhase);
    }
  }
}
