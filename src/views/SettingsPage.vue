<script setup lang="ts">
import {
  IonBackButton, IonButtons, IonContent, IonHeader, IonPage, IonRippleEffect, IonTitle, IonToolbar,
} from '@ionic/vue';
import { ref } from 'vue';
import MaterialIcon from '../components/MaterialIcon.vue';
import { type ThemeMode, useTheme } from '../theme';

const { mode, resolvedTheme, setMode } = useTheme();
const themeOptions = [
  { value: 'system', label: '跟随系统', icon: 'brightness_auto' },
  { value: 'light', label: '浅色', icon: 'light_mode' },
  { value: 'dark', label: '深色', icon: 'dark_mode' },
] as const;
const feedback = ref('');

async function changeTheme(value: ThemeMode) {
  feedback.value = '';
  try {
    await setMode(value);
  } catch {
    feedback.value = '无法保存主题设置。';
  }
}
</script>

<template>
  <IonPage>
    <IonHeader class="ion-no-border">
      <IonToolbar class="app-toolbar">
        <IonButtons slot="start">
          <IonBackButton default-href="/" aria-label="返回首页" />
        </IonButtons>
        <IonTitle>设置</IonTitle>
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
          <h1>主题设置</h1>
          <p role="status">当前显示为{{ resolvedTheme === 'dark' ? '深色' : '浅色' }}主题。</p>
        </div>
        <fieldset>
          <legend>外观模式</legend>
          <label
            v-for="option in themeOptions"
            :key="option.value"
            class="ion-activatable"
            :class="{ selected: mode === option.value }"
          >
            <MaterialIcon :name="option.icon" />
            <span>{{ option.label }}</span>
            <input
              type="radio"
              name="theme-mode"
              :value="option.value"
              :checked="mode === option.value"
              @change="changeTheme(option.value)"
            />
            <IonRippleEffect />
          </label>
          <p v-if="feedback" class="failure" role="alert">{{ feedback }}</p>
        </fieldset>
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
