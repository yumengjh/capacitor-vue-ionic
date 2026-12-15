<script setup lang="ts">
import { IonToast } from '@ionic/vue';
import { computed } from 'vue';
import { useI18n } from '../i18n';
import { usePwa } from '../platform/pwa';

const { t } = useI18n();
const { updateReady, applyUpdate, dismissUpdate } = usePwa();
const buttons = computed(() => [
  { text: t('pwa.later'), role: 'cancel' },
  { text: t('pwa.reload'), handler: () => void applyUpdate() },
]);
</script>

<template>
  <IonToast
    :is-open="updateReady"
    :message="t('pwa.updateReady')"
    :buttons="buttons"
    position="bottom"
    position-anchor="app-nav"
    @did-dismiss="dismissUpdate"
  />
</template>
