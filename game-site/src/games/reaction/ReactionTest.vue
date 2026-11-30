<script setup lang="ts">
import { readStored, writeStored } from '../../composables/storage';
import { computed, onBeforeUnmount, ref } from 'vue';
import { activateReactionGame, createReactionGame, markReady, startReactionGame } from './engine';
import { useGameLocale } from '../../composables/useGameLocale';

const storageKey = 'game-site:reaction:best';
const state = ref(createReactionGame());
const best = ref(readBest());
let timer: ReturnType<typeof setTimeout> | undefined;
const { locale } = useGameLocale();

const label = computed(() => ({
  idle: ({ en: 'Click to start', ko: '시작하려면 누르세요', ja: "クリックして開始します", zh: "点击开始" })[locale.value],
  waiting: ({ en: 'Wait for green…', ko: '초록색이 될 때까지 기다리세요…', ja: "緑色になるまで待ってください...", zh: "等它变成绿色..." })[locale.value],
  ready: ({ en: 'Click now!', ko: '지금 누르세요!', ja: "今すぐクリック！", zh: "立即点击！" })[locale.value],
  result: `${state.value.reactionMs}ms · ${({ en: 'Click to retry', ko: '다시 하려면 누르세요', ja: "もう一度押すと再挑戦できます", zh: "按下再做一次" })[locale.value]}`,
  'false-start': ({ en: 'Too early! Click to retry', ko: '너무 빨랐어요! 다시 하려면 누르세요', ja: "早すぎます！ もう一度押すと再挑戦できます", zh: "太快了！ 按下再做一次" })[locale.value],
}[state.value.status]));

function readBest(): number | null {
  const value = Number(readStored(storageKey));
  return Number.isFinite(value) && value >= 0 ? value : null;
}

function saveBest(result: number) {
  if (best.value === null || result < best.value) {
    best.value = result;
    writeStored(storageKey, String(result));
  }
}

function begin() {
  state.value = startReactionGame(state.value);
  timer = setTimeout(() => {
    state.value = markReady(state.value);
    timer = undefined;
  }, 1500 + Math.floor(Math.random() * 3001));
}

function activate() {
  if (state.value.status === 'idle' || state.value.status === 'result' || state.value.status === 'false-start') {
    begin();
    return;
  }
  state.value = activateReactionGame(state.value);
  if (state.value.status === 'false-start' && timer) {
    clearTimeout(timer);
    timer = undefined;
  }
  if (state.value.status === 'result' && state.value.reactionMs !== null) saveBest(state.value.reactionMs);
}

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer);
});
</script>

<template>
  <section class="reaction-game" aria-labelledby="reaction-title">
    <h2 id="reaction-title">{{ ({ ko: '반응 속도 테스트', en: 'Reaction Test', ja: '反応速度テスト', zh: '反应速度测试' })[locale] }}</h2>
    <p>{{ ({ ko: '최고 기록', en: 'Best', ja: '自己ベスト', zh: '最佳纪录' })[locale] }} {{ best === null ? (({ ko: '없음', en: 'none', ja: 'なし', zh: '暂无' })[locale]) : `${best}ms` }}</p>
    <button type="button" class="reaction-pad" :class="state.status" @click="activate">
      <span role="status" aria-live="polite">{{ label }}</span>
    </button>
    <p class="help">{{ ({ ko: '마우스, 터치, Enter 또는 Space 키로 플레이할 수 있습니다.', en: 'Use mouse, touch, Enter, or Space to play.', ja: 'マウス、タッチ、Enterキー、またはスペースキーで遊べます。', zh: '可使用鼠标、触摸、回车键或空格键操作。' })[locale] }}</p>
  </section>
</template>

<style scoped>
.reaction-game { max-width: 42rem; margin: 0 auto; text-align: center; }
.reaction-pad { width: 100%; min-height: 18rem; padding: 2rem; border: 0; border-radius: 1rem; background: #1570ef; color: white; font: inherit; font-size: clamp(1.2rem, 4vw, 2rem); font-weight: 800; cursor: pointer; touch-action: manipulation; }
.reaction-pad.waiting { background: #b42318; }
.reaction-pad.ready { background: #067647; }
.reaction-pad.false-start { background: #b54708; }
.reaction-pad:focus-visible { outline: 4px solid #84adff; outline-offset: 4px; }
.help { color: var(--muted, #667085); font-size: .9rem; }
@media (max-width: 600px) { .reaction-pad { min-height: 14rem; } }
</style>
