<script setup lang="ts">
import { IonApp, IonRouterOutlet, useBackButton, useIonRouter } from '@ionic/vue';
import { onUnmounted } from 'vue';
import AppNavigation from './components/AppNavigation.vue';
import { native, runtime } from './platform';
import { isPageTransitioning } from './router/pageTransition';

const router = useIonRouter();
const isBrowserTab = !runtime.isNative
  && window.matchMedia('(display-mode: browser)').matches
  && !(navigator as Navigator & { standalone?: boolean }).standalone;

if (isBrowserTab) {
  // Let the browser keep the page inside the display's safe area. Native
  // shells and installed PWAs retain the viewport-fit=cover from index.html.
  document.querySelector('meta[name="viewport"]')?.setAttribute(
    'content', 'width=device-width, initial-scale=1, viewport-fit=auto',
  );
}

if (runtime.platform === 'android') {
  // Run before Ionic's priority-zero navigation handler, after overlays and menus.
  const transitionBack = useBackButton(1, next => {
    if (!isPageTransitioning.value) next();
  });
  const rootBack = useBackButton(-1, () => {
    if (!router.canGoBack()) return native.app.minimize();
  });
  onUnmounted(() => {
    transitionBack.unregister();
    rootBack.unregister();
  });
}
</script>

<template>
  <IonApp :class="{ 'app-browser': isBrowserTab }">
    <IonRouterOutlet class="app-stack" />
    <AppNavigation />
  </IonApp>
</template>

<style scoped>
/* Keep the bar outside animated pages: it takes real space, not an overlay. */
.app-stack {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}
</style>
