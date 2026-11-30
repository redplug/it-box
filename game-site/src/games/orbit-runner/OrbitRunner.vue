<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { finishRound } from '../../composables/useGameRecords';
import { useGameLocale } from '../../composables/useGameLocale';
import { advance, changeLane, createRun } from './engine';
import { drawScene } from './scene';

const copyByLocale = {
  ko: { start: '출발', pause: '일시정지', resume: '계속 달리기', retry: '다시 달리기', crashed: '장애물에 부딪혔어요', distance: '거리', controls: '좌우 방향키나 화면 버튼으로 차선을 바꾸세요.', unavailable: '이 브라우저에서는 게임 화면을 그릴 수 없습니다.' },
  en: { start: 'Start run', pause: 'Pause', resume: 'Resume', retry: 'Run again', crashed: 'Obstacle hit', distance: 'Distance', controls: 'Use the left and right arrow keys or on-screen buttons to change lanes.', unavailable: 'This browser cannot draw the game.' },
  ja: { start: 'スタート', pause: '一時停止', resume: '再開', retry: 'もう一度走る', crashed: '障害物に衝突しました', distance: '距離', controls: '左右の矢印キーまたは画面のボタンでレーンを変更します。', unavailable: 'このブラウザーではゲーム画面を描画できません。' },
  zh: { start: '开始', pause: '暂停', resume: '继续', retry: '再跑一次', crashed: '撞上障碍物了', distance: '距离', controls: '使用左右方向键或屏幕按钮切换车道。', unavailable: '此浏览器无法绘制游戏画面。' },
};

const { locale, copy: siteCopy, gameTitle, gameDescription } = useGameLocale();
const copy = computed(() => copyByLocale[locale.value]);
const canvas = ref<HTMLCanvasElement>();
const arena = ref<HTMLElement>();
const status = ref<'ready' | 'running' | 'paused' | 'crashed'>('ready');
const distance = ref(0);
const available = ref(true);
let run = createRun();
let frame = 0;
let previous: number | undefined;
let context: CanvasRenderingContext2D | null = null;
let observer: ResizeObserver | undefined;

function draw() {
  const element = canvas.value;
  if (!element || !context || !element.clientWidth || !element.clientHeight) return;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const width = element.clientWidth;
  const height = element.clientHeight;
  if (element.width !== Math.round(width * ratio) || element.height !== Math.round(height * ratio)) {
    element.width = Math.round(width * ratio);
    element.height = Math.round(height * ratio);
  }
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  drawScene(context, width, height, run);
}

function stop() {
  cancelAnimationFrame(frame);
  previous = undefined;
}

function update(time: number) {
  if (status.value !== 'running') return;
  const dt = Math.min(0.05, (time - (previous ?? time)) / 1000);
  previous = time;
  advance(run, dt);
  distance.value = Math.floor(run.distance);
  draw();
  if (run.crashed) {
    status.value = 'crashed';
    stop();
    finishRound('orbit-runner', distance.value);
  } else {
    frame = requestAnimationFrame(update);
  }
}

async function play() {
  if (!available.value || status.value === 'running') return;
  if (status.value !== 'paused') {
    run = createRun();
    distance.value = 0;
  }
  status.value = 'running';
  previous = undefined;
  frame = requestAnimationFrame(update);
  await nextTick();
  if (status.value === 'running') arena.value?.focus({ preventScroll: true });
}

function pause() {
  if (status.value !== 'running') return;
  status.value = 'paused';
  stop();
}

function steer(direction: -1 | 1) {
  if (status.value === 'running') run.lane = changeLane(run, direction);
}

function keys(event: KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'Escape' && status.value === 'running') pause();
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  if (!event.repeat) steer(event.key === 'ArrowLeft' ? -1 : 1);
}

function onVisibility() {
  if (document.hidden) pause();
}

onMounted(() => {
  context = canvas.value?.getContext('2d') ?? null;
  available.value = Boolean(context);
  draw();
  if (canvas.value) {
    observer = new ResizeObserver(draw);
    observer.observe(canvas.value);
  }
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('blur', pause);
});

onBeforeUnmount(() => {
  stop();
  observer?.disconnect();
  document.removeEventListener('visibilitychange', onVisibility);
  window.removeEventListener('blur', pause);
});
</script>

<template>
  <section class="orbit-runner" aria-labelledby="orbit-title" @keydown="keys">
    <header>
      <h1 id="orbit-title">{{ gameTitle('orbit-runner') }}</h1>
      <p>{{ gameDescription('orbit-runner') }}</p>
    </header>
    <div ref="arena" class="orbit-arena" tabindex="0" aria-labelledby="orbit-title" aria-describedby="orbit-controls">
      <canvas ref="canvas" aria-hidden="true" />
      <p class="orbit-distance">{{ copy.distance }} <strong data-testid="orbit-distance">{{ distance.toLocaleString(locale) }} m</strong></p>
      <div v-if="status !== 'running' || !available" class="orbit-overlay">
        <p v-if="!available" role="status">{{ copy.unavailable }}</p>
        <template v-else>
          <p v-if="status === 'crashed'" role="status">{{ copy.crashed }}</p>
          <button type="button" @click="play">{{ status === 'ready' ? copy.start : status === 'paused' ? copy.resume : copy.retry }}</button>
        </template>
      </div>
    </div>
    <div class="orbit-actions">
      <button type="button" :aria-label="siteCopy.accessibility.left" :disabled="status !== 'running'" @click="steer(-1)">←</button>
      <button type="button" :disabled="status !== 'running'" @click="pause">{{ copy.pause }}</button>
      <button type="button" :aria-label="siteCopy.accessibility.right" :disabled="status !== 'running'" @click="steer(1)">→</button>
    </div>
    <p id="orbit-controls" class="orbit-controls">{{ copy.controls }}</p>
  </section>
</template>

<style scoped>
.orbit-runner { width: min(100%, 48rem); margin: 0 auto; text-align: center; }
.orbit-runner h1 { margin: 0 0 .4rem; font-size: clamp(2rem, 6vw, 3rem); }
.orbit-runner header p, .orbit-controls { color: var(--muted-color); }
.orbit-arena { position: relative; overflow: hidden; border: 1px solid #576587; border-radius: 1rem; background: #0a1028; color: #f2fcff; }
.orbit-arena canvas { display: block; width: 100%; height: clamp(280px, 58vw, 440px); }
.orbit-distance { position: absolute; inset: .7rem auto auto .8rem; margin: 0; padding: .35rem .6rem; background: #101429; border-radius: .35rem; font-variant-numeric: tabular-nums; }
.orbit-overlay { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .6rem; background: #07132966; }
.orbit-overlay p { margin: 0; padding: .4rem .6rem; background: #101429; border-radius: .4rem; }
.orbit-overlay button, .orbit-actions button { min-height: 48px; min-width: 52px; padding: .4rem .9rem; border: 1px solid currentColor; border-radius: .55rem; font-weight: 700; cursor: pointer; }
.orbit-overlay button { background: #a5ffeb; color: #14273b; }
.orbit-actions { display: flex; justify-content: center; gap: .55rem; margin-top: .75rem; }
.orbit-actions button { background: var(--control-background); color: var(--text-color); touch-action: manipulation; }
.orbit-actions button:disabled { opacity: .55; cursor: default; }
.orbit-controls { margin: .6rem 0 0; }
</style>
