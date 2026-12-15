import { IonicVue, iosTransitionAnimation } from '@ionic/vue';
import { createApp, watch } from 'vue';
import App from './App.vue';
import { initializeI18n } from './i18n';
import { native, runtime } from './platform';
import { initializeKeyboard, ionicKeyboardConfig } from './platform/keyboard';
import { initializePwa } from './platform/pwa';
import { initializeViewport } from './platform/viewport';
import router from './router';
import { isPageTransitioning } from './router/pageTransition';
import { initializeTheme } from './theme';

import '@ionic/vue/css/core.css';
import '@ionic/vue/css/normalize.css';
import '@ionic/vue/css/structure.css';
import '@ionic/vue/css/typography.css';
import '@ionic/vue/css/palettes/dark.class.css';
import './theme/variables.css';
import './theme/viewport.css';
import './theme/fields.css';

function dismissLaunchScreen() {
  const screen = document.getElementById('launch-screen');
  if (runtime.platform === 'android') {
    screen?.remove();
    void native.app.finishLaunch();
    return;
  }
  if (!screen) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    screen.remove();
    return;
  }

  screen.firstElementChild?.animate(
    [{ transform: 'scale(1)' }, { transform: 'translateY(-5px) scale(1.045)' }],
    { duration: 360, easing: 'ease-out', fill: 'forwards' },
  );
  const fade = screen.animate(
    [{ opacity: 1 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }],
    { duration: 360, easing: 'ease-out', fill: 'forwards' },
  );
  fade.onfinish = () => screen.remove();
}

async function start() {
  initializeViewport();
  initializeKeyboard();
  const app = createApp(App)
    .use(IonicVue, { mode: 'md', navAnimation: iosTransitionAnimation, ...ionicKeyboardConfig() })
    .use(router);
  const backButton = native.app.connectBackButton().catch((error: unknown) => {
    console.warn('Could not connect the Android back button.', error);
  });
  await Promise.all([router.isReady(), initializeTheme(), initializeI18n(), backButton]);
  app.mount('#app');
  void initializePwa();

  // Keep the branded screen visible until Ionic has revealed the initial route.
  if (isPageTransitioning.value) {
    watch(isPageTransitioning, dismissLaunchScreen, { once: true });
  } else {
    dismissLaunchScreen();
  }
}

void start();
