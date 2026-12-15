<script setup lang="ts">
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
} from '@ionic/vue';
import { ref } from 'vue';
import { type ThemeMode, useTheme } from '../theme';

const { mode, resolvedTheme, setMode } = useTheme();
const themeOptions: ReadonlyArray<{ value: ThemeMode; label: string }> = [
  { value: 'system', label: '跟随系统' },
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
];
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
    <IonHeader>
      <IonToolbar class="app-toolbar">
        <IonButtons slot="start">
          <IonBackButton default-href="/" text="返回" />
        </IonButtons>
        <IonTitle>设置</IonTitle>
      </IonToolbar>
    </IonHeader>

    <IonContent class="app-content">
      <main class="app-main">
        <h1>主题设置</h1>
        <fieldset class="app-panel theme-options">
          <legend>外观模式</legend>
          <label v-for="option in themeOptions" :key="option.value">
            <input
              type="radio"
              name="theme-mode"
              :value="option.value"
              :checked="mode === option.value"
              @change="changeTheme(option.value)"
            />
            <span>{{ option.label }}</span>
          </label>
        </fieldset>
        <p role="status">当前显示为{{ resolvedTheme === 'dark' ? '深色' : '浅色' }}主题。</p>
        <p class="app-feedback" role="status">{{ feedback }}</p>
      </main>
    </IonContent>
  </IonPage>
</template>

<style scoped>
.theme-options {
  min-inline-size: 0;
  margin-inline: 0;
}

.theme-options label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 44px;
  cursor: pointer;
}

.theme-options input {
  width: 1.125rem;
  height: 1.125rem;
  margin: 0;
  accent-color: var(--ion-color-primary);
}
</style>
