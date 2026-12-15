<script setup lang="ts">
import { IonApp, IonRouterOutlet, useBackButton, useIonRouter } from '@ionic/vue';
import { onUnmounted } from 'vue';
import AppNavigation from './components/AppNavigation.vue';
import PwaUpdateToast from './components/PwaUpdateToast.vue';
import { native, runtime } from './platform';
import { isPageTransitioning } from './router/pageTransition';

const router = useIonRouter();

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
  <IonApp>
    <IonRouterOutlet class="app-stack" />
    <AppNavigation />
    <PwaUpdateToast />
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
