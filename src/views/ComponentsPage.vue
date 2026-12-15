<script setup lang="ts">
import {
  IonAccordion, IonAccordionGroup, IonBackButton, IonButtons, IonCheckbox, IonContent, IonDatetime,
  IonHeader, IonInput, IonItem, IonLabel, IonList, IonPage, IonRange, IonSegment, IonSegmentButton,
  IonSelect, IonSelectOption, IonTextarea, IonTitle, IonToggle, IonToolbar,
} from '@ionic/vue';
import { computed, ref } from 'vue';
import MaterialIcon from '../components/MaterialIcon.vue';
import { type MessageKey, useI18n } from '../i18n';
import { isPageTransitioning, usePageTransition } from '../router/pageTransition';

const { t, locale } = useI18n('components');
usePageTransition();

// Text input
const nickname = ref('');
const email = ref('');
const emailTouched = ref(false);
const note = ref('');
const emailInvalid = computed(() =>
  emailTouched.value && email.value !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value));

// Checkboxes and switch
const topics = [
  { value: 'design', label: 'components.topicDesign' },
  { value: 'code', label: 'components.topicCode' },
  { value: 'travel', label: 'components.topicTravel' },
] as const satisfies readonly { value: string; label: MessageKey }[];
const checkedTopics = ref<Record<(typeof topics)[number]['value'], boolean>>({
  design: true, code: false, travel: false,
});
const notifications = ref(true);
const topicSummary = computed(() => {
  const labels = topics.filter(topic => checkedTopics.value[topic.value]).map(topic => t(topic.label));
  if (!labels.length) return t('components.none');
  return new Intl.ListFormat(locale.value, { type: 'conjunction' }).format(labels);
});

// Accordion
const faqs = [
  { value: 'theme', title: 'components.faqTheme', body: 'components.faqThemeBody' },
  { value: 'install', title: 'components.faqInstall', body: 'components.faqInstallBody' },
  { value: 'offline', title: 'components.faqOffline', body: 'components.faqOfflineBody' },
] as const satisfies readonly { value: string; title: MessageKey; body: MessageKey }[];

// Calendar: IonDatetime works with local ISO dates (YYYY-MM-DD).
function localIsoDate(date: Date): string {
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
const pickedDate = ref(localIsoDate(new Date()));
const pickedDateLabel = computed(() => {
  const [year, month, day] = pickedDate.value.split('-').map(Number);
  return new Intl.DateTimeFormat(locale.value, { dateStyle: 'full' }).format(new Date(year, month - 1, day));
});
function changeDate(value: string | string[] | null | undefined) {
  if (typeof value === 'string') pickedDate.value = value.slice(0, 10);
}

// More controls
const cities = [
  { value: 'beijing', label: 'components.cityBeijing' },
  { value: 'shanghai', label: 'components.cityShanghai' },
  { value: 'guangzhou', label: 'components.cityGuangzhou' },
] as const satisfies readonly { value: string; label: MessageKey }[];
const city = ref<(typeof cities)[number]['value']>('shanghai');
const volume = ref(60);
const view = ref<'list' | 'grid'>('list');
</script>

<template>
  <IonPage>
    <IonHeader class="ion-no-border">
      <IonToolbar class="app-toolbar">
        <IonButtons slot="start">
          <IonBackButton :key="locale" default-href="/" :aria-label="t('components.back')" :disabled="isPageTransitioning" />
        </IonButtons>
        <IonTitle>{{ t('components.navLabel') }}</IonTitle>
      </IonToolbar>
    </IonHeader>

    <IonContent class="app-content">
      <div class="app-main showcase">
        <header class="intro">
          <h1>{{ t('components.heading') }}</h1>
          <p>{{ t('components.intro') }}</p>
        </header>

        <section class="demo" aria-labelledby="input-title">
          <div class="demo-heading">
            <span class="emblem"><MaterialIcon name="edit" /></span>
            <h2 id="input-title">{{ t('components.input') }}</h2>
          </div>
          <div class="fields">
            <IonInput
              v-model="nickname"
              :label="t('components.name')"
              label-placement="floating"
              fill="outline"
              :placeholder="t('components.namePlaceholder')"
              :maxlength="20"
              counter
              clear-input
            />
            <IonInput
              v-model="email"
              type="email"
              inputmode="email"
              autocomplete="email"
              :label="t('components.email')"
              label-placement="floating"
              fill="outline"
              :helper-text="t('components.emailHelper')"
              :error-text="t('components.emailError')"
              :class="{ 'ion-touched': emailTouched, 'ion-invalid': emailInvalid }"
              @ion-blur="emailTouched = true"
            />
            <IonTextarea
              v-model="note"
              :label="t('components.note')"
              label-placement="floating"
              fill="outline"
              :placeholder="t('components.notePlaceholder')"
              auto-grow
              :rows="1"
            />
          </div>
        </section>

        <section class="demo" aria-labelledby="selection-title">
          <div class="demo-heading">
            <span class="emblem round"><MaterialIcon name="check_box" /></span>
            <h2 id="selection-title">{{ t('components.selection') }}</h2>
          </div>
          <IonList lines="none" class="plain-list" :aria-label="t('components.topics')">
            <IonItem v-for="topic in topics" :key="topic.value">
              <IonCheckbox v-model="checkedTopics[topic.value]" justify="start" label-placement="end">
                {{ t(topic.label) }}
              </IonCheckbox>
            </IonItem>
            <IonItem>
              <IonToggle v-model="notifications" justify="space-between">
                {{ t('components.notifications') }}
              </IonToggle>
            </IonItem>
          </IonList>
          <p class="summary" role="status">{{ t('components.selected') }}{{ topicSummary }}</p>
        </section>

        <section class="demo" aria-labelledby="accordion-title">
          <div class="demo-heading">
            <span class="emblem"><MaterialIcon name="view_agenda" /></span>
            <h2 id="accordion-title">{{ t('components.accordion') }}</h2>
          </div>
          <IonAccordionGroup class="faq" value="theme">
            <IonAccordion v-for="faq in faqs" :key="faq.value" :value="faq.value">
              <IonItem slot="header">
                <IonLabel>{{ t(faq.title) }}</IonLabel>
              </IonItem>
              <p slot="content" class="answer">{{ t(faq.body) }}</p>
            </IonAccordion>
          </IonAccordionGroup>
        </section>

        <section class="demo" aria-labelledby="calendar-title">
          <div class="demo-heading">
            <span class="emblem round"><MaterialIcon name="calendar_month" /></span>
            <h2 id="calendar-title">{{ t('components.calendar') }}</h2>
          </div>
          <IonDatetime
            :value="pickedDate"
            presentation="date"
            :locale="locale"
            :first-day-of-week="1"
            @ion-change="changeDate($event.detail.value)"
          />
          <p class="summary" role="status">{{ t('components.pickedDate') }}{{ pickedDateLabel }}</p>
        </section>

        <section class="demo wide" aria-labelledby="more-title">
          <div class="demo-heading">
            <span class="emblem"><MaterialIcon name="tune" /></span>
            <h2 id="more-title">{{ t('components.more') }}</h2>
          </div>
          <div class="controls">
            <IonSelect
              v-model="city"
              :label="t('components.city')"
              label-placement="floating"
              fill="outline"
              interface="popover"
            >
              <IonSelectOption v-for="option in cities" :key="option.value" :value="option.value">
                {{ t(option.label) }}
              </IonSelectOption>
            </IonSelect>
            <IonRange v-model="volume" :min="0" :max="100" :step="5" pin label-placement="start">
              <div slot="label">{{ t('components.volume') }}</div>
            </IonRange>
            <IonSegment v-model="view" :aria-label="t('components.view')">
              <IonSegmentButton value="list">
                <IonLabel>{{ t('components.viewList') }}</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="grid">
                <IonLabel>{{ t('components.viewGrid') }}</IonLabel>
              </IonSegmentButton>
            </IonSegment>
          </div>
        </section>
      </div>
    </IonContent>
  </IonPage>
</template>

<style scoped>
.showcase {
  display: grid;
  gap: 0.875rem;
}

.intro {
  padding: 0.5rem 0.25rem 0.75rem;
}

.intro p {
  margin-top: 0.5rem;
}

.demo {
  min-width: 0;
  padding: 1.25rem 1.5rem 1.5rem;
  background: var(--app-surface);
  border-radius: 1.75rem;
}

.demo-heading {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.emblem {
  flex: none;
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  background: var(--app-accent);
  color: var(--app-on-accent);
  border-radius: 1rem;
}

.emblem.round {
  background: var(--app-blue);
  color: var(--app-on-blue);
  border-radius: 50%;
}

.fields,
.controls {
  display: grid;
  gap: 1rem;
}

/* Ionic items and lists sit on the card surface instead of the page background. */
.demo ion-list,
.demo ion-item,
.demo ion-accordion {
  --background: transparent;
  background: transparent;
}

.plain-list {
  padding: 0;
}

.plain-list ion-item {
  --padding-start: 0;
  --inner-padding-end: 0;
  --min-height: 3rem;
}

.plain-list ion-toggle {
  width: 100%;
}

.summary {
  margin-top: 0.75rem;
  font-size: 0.9375rem;
}

.faq ion-item {
  --padding-start: 0.25rem;
  --inner-padding-end: 0.25rem;
}

.answer {
  margin: 0;
  padding: 0 0.25rem 1rem;
}

/* The month and year wheels fade into --background-rgb, so both must match the card. */
ion-datetime {
  --background: var(--app-surface);
  --background-rgb: var(--app-surface-rgb);
  width: 100%;
  max-width: 22rem;
  margin-inline: auto;
  border-radius: 1rem;
}

ion-segment {
  --background: color-mix(in srgb, var(--app-outline) 12%, transparent);
}

@media (min-width: 48rem) {
  .showcase {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.25rem;
  }

  .intro,
  .wide {
    grid-column: 1 / -1;
  }

  .demo {
    padding: 2rem;
  }

  .controls {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-items: center;
  }
}
</style>
