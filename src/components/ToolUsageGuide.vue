<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import type { ToolGuide } from '@/content/tool-guides';

const props = defineProps<{ path: string; guide: ToolGuide }>();
const { locale, t } = useI18n();
const translations = import.meta.glob<{ default: Record<string, ToolGuide> }>('../content/tool-guide-translations/*.json');
const localized = shallowRef<{ lang: string; guide: ToolGuide }>();

watch([() => props.path, locale], async ([path, lang], _, onCleanup) => {
  localized.value = undefined;
  const load = translations[`../content/tool-guide-translations/tool-guide-${lang}.json`];
  if (!load) {
    return;
  }
  let current = true;
  onCleanup(() => {
    current = false;
  });
  try {
    const guide = (await load()).default[path];
    if (current && guide) {
      localized.value = { lang, guide };
    }
  }
  catch {
    // Keep the Korean guide available if the translation chunk fails to load.
  }
}, { immediate: true });

const displayed = computed(() => localized.value?.guide ?? props.guide);
const language = computed(() => localized.value?.lang ?? 'ko');
const label = (key: string) => t(`usageGuide.${key}`, {}, { locale: language.value });
</script>

<template>
  <section class="tool-usage-guide" aria-labelledby="tool-usage-guide-title" :lang="language">
    <h2 id="tool-usage-guide-title">
      {{ label('title') }}
    </h2>
    <p class="purpose">
      {{ displayed.purpose }}
    </p>

    <h3>{{ label('steps') }}</h3>
    <ol>
      <li v-for="step in displayed.steps" :key="step">
        {{ step }}
      </li>
    </ol>

    <h3>{{ label('examples') }}</h3>
    <p>{{ displayed.example }}</p>
    <p>{{ displayed.limitations }}</p>

    <div class="safety-note">
      <strong>{{ label('safety') }}</strong>
      <p>{{ displayed.safety }}</p>
    </div>

    <template v-if="displayed.background?.length">
      <h3>{{ label('background') }}</h3>
      <p v-for="paragraph in displayed.background" :key="paragraph">
        {{ paragraph }}
      </p>
    </template>

    <template v-if="displayed.faq?.length">
      <h3>{{ label('faq') }}</h3>
      <div v-for="item in displayed.faq" :key="item.q" class="faq-item">
        <p class="faq-question">
          Q. {{ item.q }}
        </p>
        <p>A. {{ item.a }}</p>
      </div>
    </template>
  </section>
</template>

<style scoped>
.tool-usage-guide {
  width: 100%;
  max-width: 760px;
  margin: 38px auto 0;
  padding: 26px 28px;
  border: 1px solid rgba(24, 160, 88, .2);
  border-radius: 12px;
  background: rgba(24, 160, 88, .045);
  color: #39424e;
  line-height: 1.75;
  box-sizing: border-box;
}

h2 { margin: 0 0 10px; font-size: 22px; color: #26313a; }
h3 { margin: 22px 0 6px; font-size: 16px; color: #26313a; }
p { margin: 0; }
.purpose { color: #4f5c68; }
ol { margin: 8px 0 0; padding-left: 22px; }
.safety-note { margin-top: 22px; padding: 14px 16px; border-left: 3px solid #18a058; background: rgba(255, 255, 255, .65); }
.safety-note strong { color: #137a45; }
.safety-note p { margin-top: 3px; }
.faq-item { margin-top: 10px; }
.faq-question { font-weight: 700; color: #26313a; }
</style>
