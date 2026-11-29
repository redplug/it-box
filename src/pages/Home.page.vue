<script setup lang="ts">
import { IconDragDrop } from '@tabler/icons-vue';
import { useHead } from '@vueuse/head';
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import Draggable from 'vuedraggable';
import ToolCard from '../components/ToolCard.vue';
import { useToolStore } from '@/tools/tools.store';
import { guides } from '@/content/guides.loader';

const toolStore = useToolStore();
const latestGuides = guides.slice(0, 6);
const ownToolPaths = ['/google-timeline-visualizer', '/csv-to-json', '/json-merge', '/css-gradient-generator', '/image-resizer', '/query-string-converter'];
const ownTools = computed(() => toolStore.tools.filter(tool => ownToolPaths.includes(tool.path)));

const { t } = useI18n();
useHead(computed(() => ({ title: t('site.homeTitle') })));

const favoriteTools = computed(() => toolStore.favoriteTools);

// Update favorite tools order when drag is finished
function onUpdateFavoriteTools() {
  toolStore.updateFavoriteTools(favoriteTools.value); // Update the store with the new order
}
</script>

<template>
  <div class="pt-50px">
    <div class="grid-wrapper">
      <section class="home-introduction" aria-labelledby="home-introduction-title">
        <p class="eyebrow">{{ t('homeIntro.eyebrow') }}</p>
        <h1 id="home-introduction-title">{{ t('homeIntro.title') }}</h1>
        <p>{{ t('homeIntro.intro') }}</p>
        <div class="home-principles">
          <div><strong>{{ t('homeIntro.local') }}</strong><span>{{ t('homeIntro.localDetail') }}</span></div>
          <div><strong>{{ t('homeIntro.verify') }}</strong><span>{{ t('homeIntro.verifyDetail') }}</span></div>
          <div><strong>{{ t('homeIntro.guides') }}</strong><span>{{ t('homeIntro.guidesDetail') }}</span></div>
        </div>
        <RouterLink class="guide-link" to="/guides">{{ t('homeIntro.read') }}</RouterLink>
      </section>

      <section class="home-block" aria-labelledby="home-guides-title">
        <h2 id="home-guides-title">{{ t('homeIntro.latest') }}</h2>
        <ul>
          <li v-for="guide in latestGuides" :key="guide.slug">
            <RouterLink :to="`/guides/${guide.slug}`">{{ guide.title }}</RouterLink>
          </li>
        </ul>
      </section>

      <section class="home-block" aria-labelledby="home-own-tools-title">
        <h2 id="home-own-tools-title">{{ t('homeIntro.own') }}</h2>
        <p>{{ t('homeIntro.ownDetail') }}</p>
        <ul>
          <li v-for="tool in ownTools" :key="tool.path">
            <RouterLink :to="tool.path">{{ tool.name }}</RouterLink>
          </li>
        </ul>
      </section>
      <div class="grid grid-cols-1 gap-12px lg:grid-cols-3 md:grid-cols-3 sm:grid-cols-2 xl:grid-cols-4" />

      <transition name="height">
        <div v-if="toolStore.favoriteTools.length > 0">
          <h3 class="mb-5px mt-25px text-neutral-400 font-500">
            {{ $t('home.categories.favoriteTools') }}
            <c-tooltip :tooltip="$t('home.categories.favoritesDndToolTip')">
              <n-icon :component="IconDragDrop" size="18" />
            </c-tooltip>
          </h3>
          <Draggable
            :list="favoriteTools"
            class="grid grid-cols-1 gap-12px lg:grid-cols-3 md:grid-cols-3 sm:grid-cols-2 xl:grid-cols-4"
            ghost-class="ghost-favorites-draggable"
            item-key="name"
            @end="onUpdateFavoriteTools"
          >
            <template #item="{ element: tool }">
              <ToolCard :tool="tool" />
            </template>
          </Draggable>
        </div>
      </transition>

      <div v-if="toolStore.newTools.length > 0">
        <h3 class="mb-5px mt-25px text-neutral-400 font-500">
          {{ t('home.categories.newestTools') }}
        </h3>
        <div class="grid grid-cols-1 gap-12px lg:grid-cols-3 md:grid-cols-3 sm:grid-cols-2 xl:grid-cols-4">
          <ToolCard v-for="tool in toolStore.newTools" :key="tool.name" :tool="tool" />
        </div>
      </div>

      <h3 class="mb-5px mt-25px text-neutral-400 font-500">
        {{ $t('home.categories.allTools') }}
      </h3>
      <div class="grid grid-cols-1 gap-12px lg:grid-cols-3 md:grid-cols-3 sm:grid-cols-2 xl:grid-cols-4">
        <ToolCard v-for="tool in toolStore.tools" :key="tool.name" :tool="tool" />
      </div>
      <AdSlot class="mt-8" placement="home-bottom" />
    </div>
  </div>
</template>

<style scoped lang="less">
.home-introduction {
  max-width: 900px;
  margin: 0 auto 28px;
  padding: 20px 24px;
  border: 1px solid #dfe7e2;
  border-radius: 14px;
  background: linear-gradient(135deg, rgba(24, 160, 88, .07), rgba(255, 255, 255, .4));
  color: #4b5560;
  line-height: 1.6;
}
.home-introduction h1 { margin: 4px 0 8px; color: #26313a; font-size: clamp(23px, 2.8vw, 32px); line-height: 1.25; letter-spacing: -.035em; }
.eyebrow { margin: 0; color: #16834a; font-size: 11px; font-weight: 700; letter-spacing: .1em; }
.home-introduction p { margin: 0; }
.home-principles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 16px 0; }
.home-principles div { display: flex; flex-direction: column; gap: 3px; padding: 10px 12px; border-radius: 8px; background: rgba(255, 255, 255, .7); }
.home-principles strong { color: #26313a; font-size: 14px; }
.home-principles span { font-size: 13px; line-height: 1.45; }
.guide-link { color: #16834a; font-weight: 700; text-decoration: none; }
.home-block { max-width: 900px; margin: 0 auto 28px; padding: 0 24px; color: #4b5560; line-height: 1.6; }
.home-block h2 { margin: 0 0 8px; color: #26313a; font-size: 20px; }
.home-block p { margin: 0 0 8px; }
.home-block ul { margin: 0; padding-left: 20px; }
.home-block a { color: #16834a; font-weight: 700; text-decoration: none; }
@media (max-width: 700px) { .home-introduction { padding: 22px 18px; } .home-principles { grid-template-columns: 1fr; } }
.height-enter-active,
.height-leave-active {
  transition: all 0.5s ease-in-out;
  overflow: hidden;
  max-height: 500px;
}

.height-enter-from,
.height-leave-to {
  max-height: 42px;
  overflow: hidden;
  opacity: 0;
  margin-bottom: 0;
}

.ghost-favorites-draggable {
  opacity: 0.4;
  background-color: #ccc;
  border: 2px dashed #666;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.2);
  transform: scale(1.1);
  animation: ghost-favorites-draggable-animation 0.2s ease-out;
}

@keyframes ghost-favorites-draggable-animation {
  0% {
    opacity: 0;
    transform: scale(0.9);
  }
  100% {
    opacity: 0.4;
    transform: scale(1.0);
  }
}
</style>
