<script setup lang="ts">
import { IonButton, IonButtons, IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue';
import { onUnmounted, ref } from 'vue';
import DeviceArt from '../components/DeviceArt.vue';
import MaterialIcon from '../components/MaterialIcon.vue';
import { native, runtime } from '../platform';
import { useTheme } from '../theme';

const { mode, resolvedTheme } = useTheme();
const platformLabels = { web: 'Web 浏览器', android: 'Android 原生应用', ios: 'iOS 原生应用' };
const sampleText = '你好，Ionic Vue！';
const copyState = ref<'idle' | 'copying' | 'copied' | 'error'>('idle');
let resetTimer: ReturnType<typeof setTimeout> | undefined;

async function copySample() {
  if (copyState.value === 'copying') return;
  clearTimeout(resetTimer);
  copyState.value = 'copying';
  try {
    await native.clipboard.write(sampleText);
    copyState.value = 'copied';
    resetTimer = setTimeout(() => { copyState.value = 'idle'; }, 2400);
  } catch {
    copyState.value = 'error';
  }
}

onUnmounted(() => clearTimeout(resetTimer));
</script>

<template>
  <IonPage>
    <IonHeader class="ion-no-border">
      <IonToolbar class="app-toolbar">
        <IonTitle>
          <span class="brand">
            <svg viewBox="0 0 32 32" width="32" height="32" fill="none" aria-hidden="true">
              <path d="M17.5 3a13 13 0 1 0 11.4 11.4" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
              <circle cx="16" cy="16" r="7" fill="currentColor" />
              <circle cx="25.5" cy="6.5" r="4" fill="#3ddc84" />
            </svg>
            Ionic Starter
          </span>
        </IonTitle>
        <IonButtons slot="end">
          <IonButton
            href="https://github.com/yumengjh/capacitor-vue-ionic"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="在 GitHub 查看模板源码"
            title="在 GitHub 查看模板源码"
          >
            <MaterialIcon slot="icon-only" name="code" />
          </IonButton>
        </IonButtons>
      </IonToolbar>
    </IonHeader>

    <IonContent class="app-content">
      <div class="app-main home">
        <section class="intro" aria-labelledby="intro-title">
          <div>
            <h1 id="intro-title">跨平台示例</h1>
            <p>
              <MaterialIcon :name="runtime.isNative ? 'smartphone' : 'web'" />
              当前运行在 {{ platformLabels[runtime.platform] }}
            </p>
          </div>
          <DeviceArt class="devices" />
        </section>

        <section class="example" aria-labelledby="clipboard-title">
          <div class="example-heading">
            <span class="emblem"><MaterialIcon name="content_paste" /></span>
            <h2 id="clipboard-title">剪贴板</h2>
          </div>
          <p class="sample">{{ sampleText }}</p>
          <IonButton aria-label="复制示例文本" :disabled="copyState === 'copying'" @click="copySample">
            <MaterialIcon slot="start" :name="copyState === 'copied' ? 'check' : 'content_copy'" />
            <span>{{ copyState === 'copied' ? '已复制' : '复制示例文本' }}</span>
          </IonButton>
          <span class="announcement" role="status">{{ copyState === 'copied' ? '示例文本已复制。' : '' }}</span>
          <p v-if="copyState === 'error'" class="failure" role="alert">
            复制失败，请检查剪贴板权限，或手动选择文本复制。
          </p>
        </section>

        <section class="example" aria-labelledby="theme-title">
          <div class="example-heading">
            <span class="emblem paint"><MaterialIcon name="palette" /></span>
            <h2 id="theme-title">外观</h2>
          </div>
          <p>{{ mode === 'system' ? '跟随系统 · ' : '' }}{{ resolvedTheme === 'dark' ? '深色' : '浅色' }}主题</p>
          <IonButton fill="outline" router-link="/settings" router-direction="forward">
            打开主题设置
            <MaterialIcon slot="end" name="arrow_forward" />
          </IonButton>
        </section>
      </div>
    </IonContent>
  </IonPage>
</template>

<style scoped>
.brand,
.example-heading,
.intro p {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.brand {
  letter-spacing: -0.035em;
}

.brand svg {
  color: var(--ion-color-primary);
}

.home {
  display: grid;
  gap: 0.875rem;
}

.intro {
  display: flex;
  flex-direction: column-reverse;
  gap: 1rem;
  padding: 1rem 1.5rem 1.75rem;
  border-radius: 2rem;
  background: var(--app-hero);
  color: var(--app-on-hero);
}

.intro p {
  margin-top: 0.75rem;
  gap: 0.5rem;
  color: inherit;
  font-size: 0.9375rem;
}

.devices {
  align-self: center;
  width: min(100%, 16rem);
}

.example {
  padding: 1.25rem 1.5rem 1.5rem;
  background: var(--app-surface);
  border-radius: 1.75rem;
}

.emblem {
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  background: var(--app-accent);
  color: var(--app-on-accent);
  border-radius: 1rem;
}

.paint {
  background: var(--app-blue);
  color: var(--app-on-blue);
  border-radius: 50%;
}

.example p:not(.failure) {
  margin-block: 0.875rem 1.25rem;
}

.announcement {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

.sample {
  -webkit-user-select: text;
  user-select: text;
}

.example ion-button {
  --border-width: 1px;
  --border-color: var(--app-outline);
  min-width: min(10rem, 100%);
  max-width: 100%;
}

.example svg:not(.devices),
.intro p svg {
  flex: none;
}

ion-button svg[slot="start"],
ion-button svg[slot="end"],
.intro p svg {
  width: 1.25rem;
  height: 1.25rem;
}

ion-button svg[slot="start"] {
  margin-inline-end: 0.5rem;
}

ion-button svg[slot="end"] {
  margin-inline-start: 0.5rem;
}

@media (max-width: 39.99rem) and (max-height: 49rem) {
  .intro {
    gap: 0.5rem;
    padding: 0.5rem 1.25rem 1.25rem;
  }

  .devices {
    width: min(100%, 29vh);
  }

  .example {
    padding: 1rem 1.25rem;
  }

  .example p:not(.failure) {
    margin-block: 0.5rem 0.75rem;
  }
}

@media (min-width: 40rem) {
  .home {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.25rem;
  }

  .intro {
    grid-column: 1 / -1;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 2rem clamp(1.75rem, 5vw, 3.5rem);
    border-radius: 2.5rem;
  }

  .devices {
    width: 48%;
    max-width: 23rem;
  }

  .example {
    padding: 2rem;
  }
}
</style>
