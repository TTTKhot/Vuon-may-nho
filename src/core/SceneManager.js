export class SceneManager {
  constructor({ uiLayer, hudLayer, app }) {
    this.uiLayer = uiLayer;
    this.hudLayer = hudLayer;
    this.app = app;
    this.registry = new Map();

    this.currentKey = null;
    this.currentScene = null;
    this.currentUiRoot = null;

    this.overlayKey = null;
    this.overlayScene = null;
    this.overlayUiRoot = null;

    this._transitioning = false;
    this.curtainEl = document.createElement('div');
    this.curtainEl.className = 'scene-curtain';
    this.hudLayer.appendChild(this.curtainEl);
  }

  register(key, SceneClass) {
    this.registry.set(key, SceneClass);
  }

  _createSceneContext(uiRoot) {
    const ctxApp = Object.create(this.app);
    ctxApp.uiLayer = uiRoot;
    return ctxApp;
  }

  _clearActiveUi() {
    this.app.ui?.dialog?.hide?.();
    this.app.ui?.memePopup?.hide?.();
    this.app.ui?.coach?.hideGesture?.();
    this.app.ui?.coach?.hideBasket?.();
    this.app.ui?.chapterCard?.hide?.();
  }

  async goTo(sceneKey, params = {}) {
    if (!this.registry.has(sceneKey)) {
      console.warn(`[SceneManager] Unknown sceneKey: ${sceneKey}`);
      return;
    }
    if (this._transitioning) return;
    this._transitioning = true;

    try {
      this.curtainEl.classList.add('active');
      await new Promise((r) => setTimeout(r, 170));

      if (this.overlayScene) {
        try {
          this.overlayScene.exit?.();
        } catch (err) {
          console.error('[SceneManager] Overlay exit error:', err);
        }
        this.overlayUiRoot?.remove();
        this.overlayScene = null;
        this.overlayKey = null;
        this.overlayUiRoot = null;
      }

      if (this.currentScene) {
        try {
          this.currentScene.exit?.();
        } catch (err) {
          console.error('[SceneManager] Scene exit error:', err);
        }
        this.currentUiRoot?.remove();
        this.currentScene = null;
        this.currentUiRoot = null;
      }

      this._clearActiveUi();
      this.app.particles?.clear?.();

      const uiRoot = document.createElement('div');
      uiRoot.className = 'scene-ui-root';
      uiRoot.dataset.scene = sceneKey;
      this.uiLayer.appendChild(uiRoot);

      const SceneClass = this.registry.get(sceneKey);
      const sceneInstance = new SceneClass(this._createSceneContext(uiRoot));
      this.currentKey = sceneKey;
      this.currentScene = sceneInstance;
      this.currentUiRoot = uiRoot;

      sceneInstance.enter?.(params);
      this.app.ui?.achievementsModal?.syncScene?.(sceneKey);
      this.app.devTools?.syncActive?.(sceneKey, params);

      await new Promise((r) => setTimeout(r, 40));
      this.curtainEl.classList.remove('active');
    } finally {
      this._transitioning = false;
    }
  }

  pushOverlay(sceneKey, params = {}) {
    if (!this.registry.has(sceneKey)) {
      console.warn(`[SceneManager] Unknown overlay sceneKey: ${sceneKey}`);
      return;
    }
    if (this.overlayScene) {
      this.popOverlay({});
    }

    this.currentScene?.pause?.();
    if (this.currentUiRoot) {
      this.currentUiRoot.style.visibility = 'hidden';
      this.currentUiRoot.style.pointerEvents = 'none';
    }

    const uiRoot = document.createElement('div');
    uiRoot.className = 'scene-ui-root overlay-root';
    uiRoot.dataset.scene = sceneKey;
    this.uiLayer.appendChild(uiRoot);

    const SceneClass = this.registry.get(sceneKey);
    const overlayInstance = new SceneClass(this._createSceneContext(uiRoot));
    this.overlayKey = sceneKey;
    this.overlayScene = overlayInstance;
    this.overlayUiRoot = uiRoot;

    overlayInstance.enter?.(params);
  }

  popOverlay(result = {}) {
    if (!this.overlayScene) return;

    try {
      this.overlayScene.exit?.();
    } catch (err) {
      console.error('[SceneManager] Overlay exit error:', err);
    }
    this.overlayUiRoot?.remove();
    this.overlayScene = null;
    this.overlayKey = null;
    this.overlayUiRoot = null;

    if (this.currentUiRoot) {
      this.currentUiRoot.style.visibility = 'visible';
      this.currentUiRoot.style.pointerEvents = '';
    }
    this.currentScene?.resume?.(result);
  }

  update(dt) {
    if (this.overlayScene) {
      this.overlayScene.update?.(dt);
    } else if (this.currentScene) {
      this.currentScene.update?.(dt);
    }
  }

  render(ctx) {
    if (this.currentScene) {
      this.currentScene.render?.(ctx);
    }
    if (this.overlayScene) {
      this.overlayScene.render?.(ctx);
    }
  }
}
