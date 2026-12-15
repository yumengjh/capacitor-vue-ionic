<script setup lang="ts">
import { IonRippleEffect, useIonRouter } from '@ionic/vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from '../i18n';
import { isPageTransitioning } from '../router/pageTransition';
import MaterialIcon from './MaterialIcon.vue';

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const stack = useIonRouter();
const destinations = [
  { name: 'home', label: 'home.navLabel', icon: 'home' },
  { name: 'components', label: 'components.navLabel', icon: 'widgets' },
  { name: 'settings', label: 'settings.navLabel', icon: 'settings' },
] as const;

function openPage(event: MouseEvent, name: (typeof destinations)[number]['name']) {
  // Preserve regular link behavior for modified clicks in a desktop browser.
  if (
    event.defaultPrevented || event.button !== 0 ||
    event.altKey || event.ctrlKey || event.metaKey || event.shiftKey
  ) return;
  event.preventDefault();
  if (isPageTransitioning.value) return;

  if (route.name === name) {
    const content = document.querySelector<HTMLIonContentElement>(
      '.app-stack > .ion-page:not(.ion-page-hidden) ion-content',
    );
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    void content?.scrollToTop(reduced ? 0 : 220);
  } else if (name === 'home') {
    // Reuse the home view and scroll position, or open it after a deep link.
    if (stack.canGoBack()) stack.back();
    else stack.replace({ name });
  } else if (route.name === 'home') {
    stack.push({ name });
  } else {
    // Switch between secondary destinations in place, so back always returns to home.
    stack.navigate({ name }, 'forward', 'replace');
  }
}
</script>

<template>
  <nav id="app-nav" class="app-nav" :aria-label="t('nav.label')">
    <div class="destinations">
      <a
        v-for="item in destinations"
        :key="item.name"
        class="ion-activatable"
        :href="router.resolve({ name: item.name }).href"
        :aria-current="route.name === item.name ? 'page' : undefined"
        :aria-disabled="isPageTransitioning || undefined"
        @click="openPage($event, item.name)"
      >
        <span class="indicator">
          <MaterialIcon :name="item.icon" />
          <IonRippleEffect />
        </span>
        {{ t(item.label) }}
      </a>
    </div>
  </nav>
</template>

<style scoped>
.app-nav {
  flex: none;
  padding: 0 var(--ion-safe-area-right, 0px) var(--ion-safe-area-bottom, 0px) var(--ion-safe-area-left, 0px);
  background: var(--app-surface);
  box-shadow: inset 0 1px color-mix(in srgb, var(--app-outline) 20%, transparent);
}

.destinations {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  max-width: 36rem;
  margin-inline: auto;
}

a {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 4.5rem;
  padding: 0.5rem;
  gap: 0.25rem;
  color: var(--app-subtle);
  font-size: 0.8125rem;
  line-height: 1.25;
  font-weight: 500;
  text-decoration: none;
}

.indicator {
  display: grid;
  place-items: center;
  position: relative;
  overflow: hidden;
  width: 4rem;
  height: 2rem;
  border-radius: 999px;
}

.indicator::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--app-accent);
  border-radius: inherit;
  opacity: 0;
  transform: scaleX(0.55);
  transition: transform 180ms ease-out, opacity 140ms ease;
}

.indicator svg {
  position: relative;
}

a[aria-current] {
  color: var(--ion-text-color);
  font-weight: 600;
}

a[aria-current] .indicator {
  color: var(--app-on-accent);
}

a[aria-current] .indicator::before {
  opacity: 1;
  transform: scaleX(1);
}

a:focus-visible {
  outline: none;
}

a:focus-visible .indicator {
  outline: 2px solid var(--ion-color-primary);
  outline-offset: 2px;
}

@media (hover: hover) {
  a:hover .indicator {
    background: color-mix(in srgb, currentColor 8%, transparent);
  }
}

@media (max-height: 30rem) {
  a {
    flex-direction: row;
    min-height: 3.5rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .indicator::before {
    transition: none;
  }
}

@media (forced-colors: active) {
  a[aria-current] .indicator {
    border: 2px solid Highlight;
  }
}
</style>
