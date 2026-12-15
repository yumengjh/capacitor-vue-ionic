<script setup lang="ts">
import { IonButton, IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue';
import { ref } from 'vue';
import { native, runtime } from '../platform';

const platformLabels = { web: 'Web', android: 'Android', ios: 'iOS' };
const webButtonMode = runtime.isNative ? undefined : 'md';
const sampleText = '你好，Ionic Vue！';
const feedback = ref('');
const copying = ref(false);

async function copySample() {
  feedback.value = '';
  copying.value = true;
  try {
    await native.clipboard.write(sampleText);
    feedback.value = '示例文本已复制。';
  } catch {
    feedback.value = '复制失败，请检查剪贴板权限，或手动选择文本复制。';
  } finally {
    copying.value = false;
  }
}
</script>

<template>
  <IonPage>
    <IonHeader>
      <IonToolbar class="app-toolbar">
        <IonTitle>首页</IonTitle>
      </IonToolbar>
    </IonHeader>

    <IonContent class="app-content">
      <main class="app-main">
        <h1>跨平台示例</h1>
        <p>当前运行在 <strong>{{ platformLabels[runtime.platform] }}</strong>（{{ runtime.isNative ? '原生应用' : '浏览器' }}）。</p>

        <section class="app-panel" aria-labelledby="clipboard-title">
          <h2 id="clipboard-title">剪贴板</h2>
          <p class="sample-text">{{ sampleText }}</p>
          <IonButton :mode="webButtonMode" :disabled="copying" @click="copySample">复制示例文本</IonButton>
          <p class="app-feedback" role="status">{{ feedback }}</p>
        </section>

        <IonButton :mode="webButtonMode" fill="outline" router-link="/settings" router-direction="forward">打开主题设置</IonButton>
      </main>
    </IonContent>
  </IonPage>
</template>

<style scoped>
.sample-text {
  user-select: text;
}
</style>
