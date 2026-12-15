import { onIonViewWillEnter } from '@ionic/vue';
import { computed, readonly, ref, watchEffect } from 'vue';
import { native } from '../platform';
import { languageNames, type Locale, type MessageKey, messages } from './messages';

export { languageNames };
export type { Locale, MessageKey };
export type LanguagePreference = 'system' | Locale;

const preferenceKey = 'language-mode';
const preference = ref<LanguagePreference>('system');
export type PageName = 'home' | 'components' | 'settings';

const currentPage = ref<PageName>('home');
let initialization: Promise<void> | undefined;
let pendingWrite = Promise.resolve();

function detectLocale(): Locale {
  for (const tag of navigator.languages?.length ? navigator.languages : [navigator.language]) {
    const language = tag.toLowerCase().split('-')[0];
    if (language === 'zh') return 'zh-CN';
    if (language === 'en') return 'en';
  }
  return 'zh-CN';
}

const systemLocale = ref(detectLocale());
const locale = computed(() => preference.value === 'system' ? systemLocale.value : preference.value);

function t(key: MessageKey): string {
  return messages[locale.value][key];
}

async function restoreLanguage() {
  const saved = await native.preferences.get(preferenceKey).catch(() => null);
  if (saved && Object.prototype.hasOwnProperty.call(languageNames, saved)) preference.value = saved as Locale;

  window.addEventListener('languagechange', () => { systemLocale.value = detectLocale(); });
  watchEffect(() => {
    document.documentElement.lang = locale.value;
    document.title = t(`${currentPage.value}.navLabel`) + ' · ' + t('app.name');
  });
}

export function initializeI18n() {
  return initialization ??= restoreLanguage();
}

function setLanguage(value: LanguagePreference): Promise<void> {
  preference.value = value;
  // Serialize device writes so quick switches persist in the same order as the UI.
  const write = pendingWrite.then(() => native.preferences.set(preferenceKey, value));
  pendingWrite = write.catch(() => undefined);
  return write;
}

export function useI18n(page?: PageName) {
  // Ionic retains views in its navigation stack; mounting alone misses a back navigation.
  if (page) onIonViewWillEnter(() => { currentPage.value = page; });
  return { t, locale, preference: readonly(preference), setLanguage };
}
