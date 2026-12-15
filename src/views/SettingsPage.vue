<script setup lang="ts">
import {
  IonBackButton, IonButtons, IonContent, IonHeader, IonPage, IonRippleEffect, IonTitle, IonToolbar,
} from '@ionic/vue';
import { ref } from 'vue';
import MaterialIcon from '../components/MaterialIcon.vue';
import { languageNames, type LanguagePreference, useI18n } from '../i18n';
import { isPageTransitioning, usePageTransition } from '../router/pageTransition';
import { type ThemeMode, useTheme } from '../theme';

const { mode, resolvedTheme, setMode } = useTheme();
const { t, locale, preference, setLanguage } = useI18n('settings');
usePageTransition();
const languageOptions = ['system', 'zh-CN', 'en'] as const;
const themeOptions = [
  { value: 'system', icon: 'brightness_auto' },
  { value: 'light', icon: 'light_mode' },
  { value: 'dark', icon: 'dark_mode' },
] as const;
const themeFailed = ref(false);
const languageFailed = ref(false);

async function changeLanguage(value: LanguagePreference) {
  languageFailed.value = false;
  try {
    await setLanguage(value);
  } catch {
    if (preference.value === value) languageFailed.value = true;
  }
}

async function changeTheme(value: ThemeMode) {
  themeFailed.value = false;
  try {
    await setMode(value);
  } catch {
    if (mode.value === value) themeFailed.value = true;
  }
}
</script>

<template>
  <IonPage>
    <IonHeader class="ion-no-border">
      <IonToolbar class="app-toolbar">
        <IonButtons slot="start">
          <IonBackButton :key="locale" default-href="/" :aria-label="t('settings.back')" :disabled="isPageTransitioning" />
        </IonButtons>
        <IonTitle>{{ t('settings.navLabel') }}</IonTitle>
      </IonToolbar>
    </IonHeader>

    <IonContent class="app-content">
      <div class="app-main appearance">
        <div class="preview">
          <svg viewBox="0 0 288 152" aria-hidden="true" focusable="false">
            <rect width="288" height="152" rx="76" fill="var(--sky)" />
            <g v-if="resolvedTheme === 'light'">
              <circle cx="179" cy="58" r="33" fill="#ffdc58" />
              <path fill="white" d="M22 73q2-17 19-17c2-27 42-35 52-5q21 0 25 22Zm187-5q0-10 12-11c2-19 30-18 30 1q11 0 13 10Z" />
            </g>
            <g v-else fill="#fff1ad">
              <path d="M183 24a34 34 0 1 0 23 51 35 35 0 0 1-23-51Z" />
              <path d="M59 27q0 14 14 14-14 0-14 14 0-14-14-14 14 0 14-14Zm65 23q0 10 10 10-10 0-10 10 0-10-10-10 10 0 10-10Zm116-6q0 11 11 11-11 0-11 11 0-11-11-11 11 0 11-11Z" />
              <circle cx="96" cy="27" r="3"/><circle cx="26" cy="73" r="2"/><circle cx="216" cy="24" r="2"/>
            </g>
            <path d="M3 97Q76 55 156 107L204 152H76a76 76 0 0 1-73-55Z" fill="var(--hill)" />
            <path d="M84 152q39-50 102-43 44-44 102-33a76 76 0 0 1-76 76Z" fill="var(--grass)" />
          </svg>
          <h1>{{ t('settings.heading') }}</h1>
          <p role="status">{{ t(`settings.${resolvedTheme}`) }}</p>
        </div>
        <div class="preferences">
          <fieldset>
            <legend>{{ t('theme.label') }}</legend>
            <label
              v-for="option in themeOptions"
              :key="option.value"
              class="ion-activatable"
              :class="{ selected: mode === option.value }"
            >
              <MaterialIcon :name="option.icon" />
              <span>{{ t(`theme.${option.value}`) }}</span>
              <input
                type="radio"
                name="theme-mode"
                :value="option.value"
                :checked="mode === option.value"
                @change="changeTheme(option.value)"
              />
              <IonRippleEffect />
            </label>
            <p v-if="themeFailed" class="failure" role="alert">{{ t('theme.saveError') }}</p>
          </fieldset>

          <fieldset>
            <legend>{{ t('language.label') }}</legend>
            <div class="languages">
              <label
                v-for="option in languageOptions"
                :key="option"
                class="ion-activatable"
                :class="{ selected: preference === option }"
              >
                <input
                  type="radio"
                  name="language-mode"
                  :value="option"
                  :checked="preference === option"
                  @change="changeLanguage(option)"
                />
                <MaterialIcon v-if="preference === option" name="check" />
                <span v-if="option === 'system'">{{ t('language.system') }}</span>
                <span v-else :lang="option">{{ languageNames[option] }}</span>
                <IonRippleEffect />
              </label>
            </div>
            <p v-if="languageFailed" class="failure" role="alert">{{ t('language.saveError') }}</p>
          </fieldset>
        </div>
      </div>
    </IonContent>
  </IonPage>
</template>

<style scoped>
.appearance {
  display: grid;
  gap: 2rem;
  align-items: center;
}

.preferences {
  display: grid;
  gap: 1.5rem;
}

.preview {
  --sky: #bae6ff;
  --hill: #00a66c;
  --grass: #54df91;
  text-align: center;
}

.ion-palette-dark .preview {
  --sky: #283e74;
  --hill: #09746b;
  --grass: #139462;
}

.preview svg {
  width: min(80%, 17rem);
  display: block;
  margin: 1rem auto 1.5rem;
}

.preview h1 {
  font-size: clamp(2rem, 4vw, 2.5rem);
  margin-bottom: 0.5rem;
}

fieldset {
  min-inline-size: 0;
  padding: 0;
  margin: 0;
  border: 0;
}

legend {
  padding: 0 1.25rem 0.75rem;
  font-size: 0.875rem;
  color: var(--ion-color-primary);
  font-weight: 500;
}

label {
  position: relative;
  display: flex;
  align-items: center;
  gap: 1rem;
  min-height: 4.5rem;
  padding: 0.75rem 1.25rem;
  overflow: hidden;
  cursor: pointer;
  color: var(--ion-text-color);
  background: var(--app-surface);
  border-radius: 0.375rem;
}

label + label {
  margin-block-start: 0.25rem;
}

label:first-of-type {
  border-start-start-radius: 1.75rem;
  border-start-end-radius: 1.75rem;
}

label:last-of-type {
  border-end-start-radius: 1.75rem;
  border-end-end-radius: 1.75rem;
}

label.selected {
  color: var(--app-on-accent);
  background: var(--app-accent);
}

input:focus-visible {
  outline: 2px solid var(--ion-color-primary);
  outline-offset: 4px;
}

input {
  flex: none;
  width: 1.25rem;
  height: 1.25rem;
  margin: 0 0 0 auto;
  cursor: pointer;
  appearance: none;
  display: grid;
  place-content: center;
  border-radius: 50%;
  border: 2px solid var(--app-subtle);
}

input:checked {
  border-color: var(--ion-color-primary);
}

input:checked::after {
  content: '';
  width: 0.625rem;
  height: 0.625rem;
  border-radius: 50%;
  background: var(--ion-color-primary);
}

@media (forced-colors: active) {
  input {
    appearance: auto;
  }

  input:checked::after {
    content: none;
  }
}

.languages {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.25rem;
}

.languages label {
  gap: 0.25rem;
  min-height: 3.5rem;
  justify-content: center;
  margin: 0;
  padding: 0.5rem 0.25rem;
  font-size: 0.9375rem;
  overflow-wrap: anywhere;
}

.languages label:first-of-type {
  border-radius: 2rem 0.375rem 0.375rem 2rem;
}

.languages label:last-of-type {
  border-radius: 0.375rem 2rem 2rem 0.375rem;
}

.languages svg {
  flex: none;
  width: 1.125rem;
  height: 1.125rem;
}

.languages input {
  position: absolute;
  inset: 0;
  margin: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
}

.languages label:has(:focus-visible) {
  outline: 2px solid var(--ion-color-primary);
  outline-offset: 1px;
}

@media (max-width: 39.99rem) {
  .appearance {
    gap: 1.25rem;
  }

  .preview svg {
    width: min(65%, 14rem);
    margin: 0.5rem auto 1rem;
  }

  label {
    min-height: 3.75rem;
  }
}

@media (hover: hover) {
  label:hover::before {
    content: '';
    position: absolute;
    inset: 0;
    background: currentColor;
    opacity: 0.08;
    pointer-events: none;
  }
}

@media (min-width: 40rem) {
  .appearance {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    margin-block-start: 3.5rem;
  }
}
</style>
