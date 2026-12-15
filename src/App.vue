<script setup lang="ts">
import { IonApp, IonRouterOutlet, useBackButton, useIonRouter } from '@ionic/vue';
import { onUnmounted } from 'vue';
import { native, runtime } from './platform';

const router = useIonRouter();

if (runtime.platform === 'android') {
  const { unregister } = useBackButton(-1, () => {
    if (!router.canGoBack()) return native.app.minimize();
  });
  onUnmounted(unregister);
}
</script>

<template>
  <IonApp>
    <IonRouterOutlet />
  </IonApp>
</template>

<style>
.app-toolbar {
  --background: var(--app-status-bar-background, var(--ion-background-color));
}

.app-content {
  --padding-start: max(1rem, var(--ion-safe-area-left, 0px));
  --padding-end: max(1rem, var(--ion-safe-area-right, 0px));
  --padding-top: 2rem;
  --padding-bottom: max(2rem, var(--ion-safe-area-bottom, 0px));
}

.app-main {
  width: 100%;
  max-width: 38rem;
  margin-inline: auto;
}

.app-main h1 {
  margin-top: 0;
}

.app-panel {
  margin-block: 1.5rem;
  padding: 1rem;
  border: 1px solid var(--ion-color-step-250, #737373);
  border-radius: 0.75rem;
}

.app-panel h2 {
  margin-top: 0;
}

.app-feedback {
  margin-block: 0.75rem 0;
}

.app-feedback:empty {
  margin-block: 0;
}
</style>
