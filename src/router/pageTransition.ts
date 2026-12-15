import { onIonViewDidEnter } from '@ionic/vue';
import { computed, shallowRef } from 'vue';
import type { Router } from 'vue-router';

const pendingTransition = shallowRef<Promise<void>>();
let finishTransition: (() => void) | undefined;

export const isPageTransitioning = computed(() => pendingTransition.value !== undefined);

export function guardPageTransitions(router: Router) {
  // Browser history can request navigation even while the app controls are disabled.
  router.beforeEach(() => pendingTransition.value);
  router.afterEach((to, from, failure) => {
    if (failure || !to.matched.length || to.matched[0] === from.matched[0]) return;

    pendingTransition.value = new Promise(resolve => {
      finishTransition = resolve;
    });
  });
}

export function usePageTransition() {
  // Vue Router has already committed the location by the time Ionic starts animating.
  onIonViewDidEnter(() => {
    const finish = finishTransition;
    finishTransition = undefined;
    pendingTransition.value = undefined;
    finish?.();
  });
}
