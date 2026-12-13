<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { finishRound, isRecordControl } from '../../../composables/useGameRecords';
import { useGameLocale } from '../../../composables/useGameLocale';
import { TOTAL_ARROWS, advance, computeScore, createRun, setAimBase, shoot, toSceneState } from './engine';
import { drawScene, toWorld } from './scene';
import '../skill.css';

const copyByLocale = {
  ko: {
    start: '시작',
    retry: '다시 하기',
    shoot: '발사',
    arrows: '화살',
    score: '오차 합계',
    controls: '과녁을 드래그해 바람을 계산하고 조준한 뒤 놓아 발사하세요. (방향키 + 스페이스바 지원)',
    unavailable: '이 브라우저에서는 게임 화면을 그릴 수 없습니다.',
  },
  en: {
    start: 'Start',
    retry: 'Play again',
    shoot: 'Shoot',
    arrows: 'Arrows',
    score: 'Total error',
    controls: 'Drag on the target to aim against the wind, then release to shoot. (Arrow keys + Space supported)',
    unavailable: 'This browser cannot draw the game.',
  },
  ja: {
    start: 'スタート',
    retry: 'もう一度',
    shoot: '発射',
    arrows: '矢',
    score: '誤差合計',
    controls: '的をドラッグして風を読み、狙いを定めて離すと発射します。（矢印キー＋スペース対応）',
    unavailable: 'このブラウザーではゲーム画面を描画できません。',
  },
  zh: {
    start: '开始',
    retry: '再玩一次',
    shoot: '射箭',
    arrows: '箭矢',
    score: '总误差',
    controls: '在靶面上拖动瞄准并抵消风偏，松开即可射箭。（支持方向键 + 空格键）',
    unavailable: '此浏览器无法绘制游戏画面。',
  },
};

const { locale, gameTitle, gameDescription } = useGameLocale();
const copy = computed(() => copyByLocale[locale.value]);

const canvas = ref<HTMLCanvasElement>();
const arena = ref<HTMLElement>();
const status = ref<'ready' | 'playing' | 'done'>('ready');
const arrowsUsed = ref(0);
const scoreMm = ref(0);
const available = ref(true);

let run = createRun();
let frame = 0;
let previous: number | undefined;
let context: CanvasRenderingContext2D | null = null;
let observer: ResizeObserver | undefined;

function draw() {
  const el = canvas.value;
  if (!el || !context || !el.clientWidth || !el.clientHeight) return;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const w = el.clientWidth;
  const h = el.clientHeight;
  if (el.width !== Math.round(w * ratio) || el.height !== Math.round(h * ratio)) {
    el.width = Math.round(w * ratio);
    el.height = Math.round(h * ratio);
  }
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  drawScene(context, w, h, toSceneState(run));
}

function stopLoop() {
  cancelAnimationFrame(frame);
  previous = undefined;
}

function tick(time: number) {
  if (status.value !== 'playing') return;
  const dt = Math.min(0.05, (time - (previous ?? time)) / 1000);
  previous = time;
  advance(run, dt);
  draw();
  frame = requestAnimationFrame(tick);
}

async function start() {
  if (!available.value) return;
  run = createRun();
  arrowsUsed.value = 0;
  scoreMm.value = 0;
  status.value = 'playing';
  previous = undefined;
  draw();
  frame = requestAnimationFrame(tick);
  await nextTick();
  arena.value?.focus({ preventScroll: true });
}

function doShoot() {
  if (status.value !== 'playing' || run.finished) return;
  shoot(run);
  arrowsUsed.value = run.hits.length;
  scoreMm.value = computeScore(run);
  draw();
  if (run.finished) {
    status.value = 'done';
    stopLoop();
    finishRound('wind-archery', scoreMm.value);
  }
}

function updatePointerAim(e: PointerEvent) {
  const el = canvas.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const world = toWorld(e.clientX - rect.left, e.clientY - rect.top, rect.width, rect.height);
  setAimBase(run, world.x, world.y);
}

function onPointerDown(e: PointerEvent) {
  if (status.value !== 'playing' || run.finished) return;
  run.drawing = true;
  updatePointerAim(e);
  (e.target as HTMLElement)?.setPointerCapture?.(e.pointerId);
  draw();
}

function onPointerMove(e: PointerEvent) {
  if (status.value !== 'playing' || !run.drawing) return;
  updatePointerAim(e);
  draw();
}

function onPointerUp() {
  if (status.value !== 'playing' || !run.drawing) return;
  doShoot();
}

function onPointerCancel() {
  if (!run.drawing) return;
  run.drawing = false;
  draw();
}

function onKeyDown(e: KeyboardEvent) {
  if (isRecordControl(e) || status.value !== 'playing' || run.finished) return;
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  const step = 0.04;
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    setAimBase(run, run.aimBase.x - step, run.aimBase.y);
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    setAimBase(run, run.aimBase.x + step, run.aimBase.y);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    setAimBase(run, run.aimBase.x, run.aimBase.y + step);
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    setAimBase(run, run.aimBase.x, run.aimBase.y - step);
  } else if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    doShoot();
  }
}

onMounted(() => {
  context = canvas.value?.getContext('2d') ?? null;
  available.value = Boolean(context);
  draw();
  if (canvas.value) {
    observer = new ResizeObserver(draw);
    observer.observe(canvas.value);
  }
  window.addEventListener('keydown', onKeyDown);
});

onBeforeUnmount(() => {
  stopLoop();
  observer?.disconnect();
  window.removeEventListener('keydown', onKeyDown);
});
</script>

<template>
  <section class="skill-game" aria-labelledby="archery-title">
    <header>
      <h1 id="archery-title">{{ gameTitle('wind-archery') }}</h1>
      <p class="skill-desc">{{ gameDescription('wind-archery') }}</p>
    </header>
    <div
      ref="arena"
      class="skill-arena"
      tabindex="0"
      aria-labelledby="archery-title"
      aria-describedby="archery-controls"
    >
      <canvas
        ref="canvas"
        aria-hidden="true"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerCancel"
      />
      <div class="skill-hud">
        {{ copy.arrows }}: {{ arrowsUsed }}/{{ TOTAL_ARROWS }} · {{ copy.score }}: {{ scoreMm.toLocaleString(locale) }} mm
      </div>
      <div v-if="status !== 'playing' || !available" class="skill-overlay">
        <p v-if="!available" role="status">{{ copy.unavailable }}</p>
        <button v-else type="button" @click="start">
          {{ status === 'ready' ? copy.start : copy.retry }}
        </button>
      </div>
    </div>
    <div class="skill-actions">
      <button type="button" :disabled="status !== 'playing' || run.finished" @click="doShoot">
        {{ copy.shoot }}
      </button>
    </div>
    <p id="archery-controls" class="skill-desc">{{ copy.controls }}</p>
  </section>
</template>
