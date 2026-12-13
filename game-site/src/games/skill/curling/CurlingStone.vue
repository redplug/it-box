<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { finishRound, isRecordControl } from '../../../composables/useGameRecords';
import { useGameLocale } from '../../../composables/useGameLocale';
import { TOTAL_THROWS, advance, computeScore, createRun, mapDragToAim, releaseThrow, setAim, toSceneState } from './engine';
import { drawScene } from './scene';
import '../skill.css';

const copyByLocale = {
  ko: {
    start: '시작',
    retry: '다시 하기',
    throwBtn: '투구',
    throws: '투구',
    score: '거리 합계',
    controls: '캔버스를 드래그해 방향과 힘을 정하고 놓아 투구하세요. (방향키 + 스페이스바 지원)',
    unavailable: '이 브라우저에서는 게임 화면을 그릴 수 없습니다.',
  },
  en: {
    start: 'Start',
    retry: 'Play again',
    throwBtn: 'Throw',
    throws: 'Throws',
    score: 'Total distance',
    controls: 'Drag on the ice to aim and set power, then release to throw. (Arrow keys + Space supported)',
    unavailable: 'This browser cannot draw the game.',
  },
  ja: {
    start: 'スタート',
    retry: 'もう一度',
    throwBtn: '投げる',
    throws: '投球',
    score: '合計距離',
    controls: '氷上をドラッグして方向と強さを決め、離して投げます。（矢印キー＋スペース対応）',
    unavailable: 'このブラウザーではゲーム画面を描画できません。',
  },
  zh: {
    start: '开始',
    retry: '再玩一次',
    throwBtn: '投壶',
    throws: '投壶',
    score: '总距离',
    controls: '在冰面上拖动设定方向和力度，松开即可投壶。（支持方向键 + 空格键）',
    unavailable: '此浏览器无法绘制游戏画面。',
  },
};

const { locale, gameTitle, gameDescription } = useGameLocale();
const copy = computed(() => copyByLocale[locale.value]);

const canvas = ref<HTMLCanvasElement>();
const arena = ref<HTMLElement>();
const status = ref<'ready' | 'playing' | 'done'>('ready');
const throwsUsed = ref(0);
const scoreMm = ref(0);
const simulating = ref(false);
const available = ref(true);

let run = createRun();
let frame = 0;
let previous: number | undefined;
let context: CanvasRenderingContext2D | null = null;
let observer: ResizeObserver | undefined;
let dragStart: { x: number; y: number } | null = null;
let dragStartAim: typeof run.aim = null;
let dragCancelled = false;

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
  simulating.value = run.simulating;
  scoreMm.value = computeScore(run);
  draw();
  if (run.finished) {
    status.value = 'done';
    stopLoop();
    finishRound('curling-stone', scoreMm.value);
  } else {
    frame = requestAnimationFrame(tick);
  }
}

async function start() {
  if (!available.value) return;
  run = createRun();
  throwsUsed.value = 0;
  scoreMm.value = 0;
  simulating.value = false;
  status.value = 'playing';
  previous = undefined;
  draw();
  frame = requestAnimationFrame(tick);
  await nextTick();
  arena.value?.focus({ preventScroll: true });
}

function doThrow() {
  if (status.value !== 'playing') return;
  if (releaseThrow(run)) {
    throwsUsed.value = run.throwsUsed;
    simulating.value = run.simulating;
    draw();
  }
}

function onPointerDown(e: PointerEvent) {
  if (status.value !== 'playing' || run.simulating) return;
  const rect = canvas.value?.getBoundingClientRect();
  if (!rect) return;
  dragStart = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  dragStartAim = run.aim ? { ...run.aim } : null;
  dragCancelled = true;
  (e.target as HTMLElement)?.setPointerCapture?.(e.pointerId);
}

function onPointerMove(e: PointerEvent) {
  if (!dragStart || status.value !== 'playing' || run.simulating) return;
  const rect = canvas.value?.getBoundingClientRect();
  if (!rect) return;
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const aim = mapDragToAim(x - dragStart.x, dragStart.y - y, rect.height);
  if (!aim) {
    dragCancelled = true;
    return;
  }
  dragCancelled = false;
  setAim(run, aim.dx, aim.dy, aim.power);
  draw();
}

function onPointerUp() {
  if (!dragStart) return;
  dragStart = null;
  dragStartAim = null;
  if (!dragCancelled) {
    doThrow();
  }
  dragCancelled = false;
}

function onPointerCancel() {
  if (!dragStart) return;
  dragStart = null;
  dragCancelled = false;
  if (dragStartAim) {
    setAim(run, dragStartAim.dx, dragStartAim.dy, dragStartAim.power);
    dragStartAim = null;
  } else {
    run.aim = null;
  }
  draw();
}

function onKeyDown(e: KeyboardEvent) {
  if (isRecordControl(e) || status.value !== 'playing') return;
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (!run.aim) return;
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    setAim(run, run.aim.dx - 0.015, run.aim.dy, run.aim.power);
    draw();
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    setAim(run, run.aim.dx + 0.015, run.aim.dy, run.aim.power);
    draw();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    setAim(run, run.aim.dx, run.aim.dy, run.aim.power + 0.04);
    draw();
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    setAim(run, run.aim.dx, run.aim.dy, run.aim.power - 0.04);
    draw();
  } else if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    doThrow();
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
  <section class="skill-game" aria-labelledby="curling-title">
    <header>
      <h1 id="curling-title">{{ gameTitle('curling-stone') }}</h1>
      <p class="skill-desc">{{ gameDescription('curling-stone') }}</p>
    </header>
    <div
      ref="arena"
      class="skill-arena"
      tabindex="0"
      aria-labelledby="curling-title"
      aria-describedby="curling-controls"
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
        {{ copy.throws }}: {{ throwsUsed }}/{{ TOTAL_THROWS }} · {{ copy.score }}: {{ scoreMm.toLocaleString(locale) }} mm
      </div>
      <div v-if="status !== 'playing' || !available" class="skill-overlay">
        <p v-if="!available" role="status">{{ copy.unavailable }}</p>
        <button v-else type="button" @click="start">
          {{ status === 'ready' ? copy.start : copy.retry }}
        </button>
      </div>
    </div>
    <div class="skill-actions">
      <button type="button" :disabled="status !== 'playing' || simulating" @click="doThrow">
        {{ copy.throwBtn }}
      </button>
    </div>
    <p id="curling-controls" class="skill-desc">{{ copy.controls }}</p>
  </section>
</template>
