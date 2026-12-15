<script setup lang="ts">
import { IonApp, IonRouterOutlet, useBackButton, useIonRouter } from '@ionic/vue';
import { onUnmounted } from 'vue';
import { native, runtime } from './platform';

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
  const { unregister } = useBackButton(-1, () => {
    if (!router.canGoBack()) return native.app.minimize();
  });
  onUnmounted(unregister);
}
</script>

<template>
  <IonApp :class="{ 'app-web': !runtime.isNative, 'app-browser': isBrowserTab }">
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

/* Avoid applying Ionic's vertical insets on top of browser-managed insets. */
ion-app.app-browser {
  --ion-safe-area-top: 0px;
  --ion-safe-area-bottom: 0px;
}

.app-web .app-content {
  --padding-top: clamp(1.25rem, 4vw, 2.5rem);
}

.app-web .app-main h1 {
  font-size: clamp(1.5rem, 4.5vw, 2rem);
  line-height: 1.25;
}

.app-web .app-panel {
  background: var(--ion-background-color-step-50, var(--ion-background-color));
  border-color: var(--ion-border-color, var(--ion-color-step-150, #d1d5db));
}

.app-web .app-panel h2 {
  font-size: 1.125rem;
  line-height: 1.35;
}

.app-web .app-main ion-button {
  margin-inline: 0;
}

@media (max-width: 480px) {
  .app-web .app-main ion-button {
    display: block;
    width: 100%;
  }
}
</style>
