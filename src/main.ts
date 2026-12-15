import { IonicVue, iosTransitionAnimation } from '@ionic/vue';
import { createApp } from 'vue';
import App from './App.vue';
import { initializeI18n } from './i18n';
import { native } from './platform';
import router from './router';
import { initializeTheme } from './theme';

import '@ionic/vue/css/core.css';
import '@ionic/vue/css/normalize.css';
import '@ionic/vue/css/structure.css';
import '@ionic/vue/css/typography.css';
import '@ionic/vue/css/palettes/dark.class.css';
import './theme/variables.css';

async function start() {
  const app = createApp(App)
    .use(IonicVue, { mode: 'md', navAnimation: iosTransitionAnimation })
    .use(router);
  const backButton = native.app.connectBackButton().catch((error: unknown) => {
    console.warn('Could not connect the Android back button.', error);
  });
  await Promise.all([router.isReady(), initializeTheme(), initializeI18n(), backButton]);
  app.mount('#app');
}

void start();
