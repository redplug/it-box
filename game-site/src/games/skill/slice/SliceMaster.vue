<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { finishRound, isRecordControl } from '../../../composables/useGameRecords';
import { useGameLocale } from '../../../composables/useGameLocale';
import { FIXED_PRISMS, TOTAL_SHAPES, applyCut, createRun, nextShape, toSceneState } from './engine';
import { drawScene, toWorld } from './scene';
import '../skill.css';

const copyByLocale = {
  ko: {
    start: '시작',
    retry: '다시 하기',
    next: '다음 도형',
    cutBtn: '자르기',
    shape: '도형',
    total: '누적 오차',
    last: '이번 오차',
    controls: '도형 위를 드래그해 직선으로 반으로 자르세요. (좌우 방향키 + 스페이스바 지원)',
    unavailable: '이 브라우저에서는 게임 화면을 그릴 수 없습니다.',
  },
  en: {
    start: 'Start',
    retry: 'Play again',
    next: 'Next shape',
    cutBtn: 'Slice',
    shape: 'Shape',
    total: 'Total error',
    last: 'This cut',
    controls: 'Drag a straight line across the prism to slice it in half. (Arrow keys + Space supported)',
    unavailable: 'This browser cannot draw the game.',
  },
  ja: {
    start: 'スタート',
    retry: 'もう一度',
    next: '次の図形',
    cutBtn: '切る',
    shape: '図形',
    total: '合計誤差',
    last: '今回の誤差',
    controls: '図形の上をドラッグして直線で半分に切ってください。（左右矢印キー＋スペース対応）',
    unavailable: 'このブラウザーではゲーム画面を描画できません。',
  },
  zh: {
    start: '开始',
    retry: '再玩一次',
    next: '下一个形状',
    cutBtn: '切割',
    shape: '形状',
    total: '总误差',
    last: '本次误差',
    controls: '在棱柱上拖动一条直线将其平分。（支持左右方向键 + 空格键）',
    unavailable: '此浏览器无法绘制游戏画面。',
  },
};

const { locale, gameTitle, gameDescription } = useGameLocale();
const copy = computed(() => copyByLocale[locale.value]);

const canvas = ref<HTMLCanvasElement>();
const arena = ref<HTMLElement>();
const status = ref<'ready' | 'playing' | 'done'>('ready');
const shapeIndex = ref(0);
const lastErrorBp = ref<number | null>(null);
const totalErrorBp = ref(0);
const hasCutLine = ref(false);
const available = ref(true);

let run = createRun();
let context: CanvasRenderingContext2D | null = null;
let observer: ResizeObserver | undefined;
let dragStart: { x: number; y: number } | null = null;
let keyCutX = 0;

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

async function start() {
  if (!available.value) return;
  run = createRun();
  shapeIndex.value = 0;
  lastErrorBp.value = null;
  totalErrorBp.value = 0;
  hasCutLine.value = false;
  keyCutX = 0;
  status.value = 'playing';
  draw();
  await nextTick();
  arena.value?.focus({ preventScroll: true });
}

function commitCut(x1: number, y1: number, x2: number, y2: number) {
  if (status.value !== 'playing' || run.errorBp !== null) return;
  lastErrorBp.value = applyCut(run, x1, y1, x2, y2);
  totalErrorBp.value = run.totalErrorBp;
  draw();
  if (run.finished) {
    status.value = 'done';
    finishRound('slice-master', totalErrorBp.value);
  }
}

function advanceShape() {
  if (status.value !== 'playing' || run.errorBp === null) return;
  if (nextShape(run)) {
    shapeIndex.value = run.index;
    lastErrorBp.value = null;
    hasCutLine.value = false;
    keyCutX = 0;
    draw();
  }
}

function pointerWorld(e: PointerEvent) {
  const el = canvas.value;
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  const depth = FIXED_PRISMS[run.index]?.depth ?? 0.35;
  return toWorld(e.clientX - rect.left, e.clientY - rect.top, rect.width, rect.height, depth);
}

function onPointerDown(e: PointerEvent) {
  if (status.value !== 'playing' || run.errorBp !== null) return;
  const pt = pointerWorld(e);
  if (!pt) return;
  dragStart = pt;
  run.cut = { x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y };
  (e.target as HTMLElement)?.setPointerCapture?.(e.pointerId);
  draw();
}

function onPointerMove(e: PointerEvent) {
  if (!dragStart || status.value !== 'playing' || run.errorBp !== null) return;
  const pt = pointerWorld(e);
  if (!pt) return;
  if (Math.hypot(pt.x - dragStart.x, pt.y - dragStart.y) > 0.02) {
    hasCutLine.value = true;
  }
  run.cut = { x1: dragStart.x, y1: dragStart.y, x2: pt.x, y2: pt.y };
  draw();
}

function onPointerUp(e: PointerEvent) {
  if (!dragStart || status.value !== 'playing' || run.errorBp !== null) return;
  const pt = pointerWorld(e) ?? dragStart;
  const startPt = dragStart;
  dragStart = null;
  if (Math.hypot(pt.x - startPt.x, pt.y - startPt.y) <= 0.02) {
    run.cut = null;
    hasCutLine.value = false;
    draw();
    return;
  }
  commitCut(startPt.x, startPt.y, pt.x, pt.y);
}

function onPointerCancel() {
  if (!dragStart) return;
  dragStart = null;
  run.cut = null;
  hasCutLine.value = false;
  draw();
}

function onKeyDown(e: KeyboardEvent) {
  if (isRecordControl(e) || status.value !== 'playing') return;
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    keyCutX = Math.max(-0.8, keyCutX - 0.05);
    if (run.errorBp === null) {
      hasCutLine.value = true;
      run.cut = { x1: keyCutX, y1: -1.2, x2: keyCutX, y2: 1.2 };
      draw();
    }
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    keyCutX = Math.min(0.8, keyCutX + 0.05);
    if (run.errorBp === null) {
      hasCutLine.value = true;
      run.cut = { x1: keyCutX, y1: -1.2, x2: keyCutX, y2: 1.2 };
      draw();
    }
  } else if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    if (run.errorBp === null) {
      if (hasCutLine.value) commitCut(keyCutX, -1.2, keyCutX, 1.2);
    } else {
      advanceShape();
    }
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
  observer?.disconnect();
  window.removeEventListener('keydown', onKeyDown);
});
</script>

<template>
  <section class="skill-game" aria-labelledby="slice-title">
    <header>
      <h1 id="slice-title">{{ gameTitle('slice-master') }}</h1>
      <p class="skill-desc">{{ gameDescription('slice-master') }}</p>
    </header>
    <div
      ref="arena"
      class="skill-arena"
      tabindex="0"
      aria-labelledby="slice-title"
      aria-describedby="slice-controls"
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
        {{ copy.shape }}: {{ shapeIndex + 1 }}/{{ TOTAL_SHAPES }}
        <template v-if="lastErrorBp !== null"> · {{ copy.last }}: {{ lastErrorBp.toLocaleString(locale) }} ×0.01%</template>
        · {{ copy.total }}: {{ totalErrorBp.toLocaleString(locale) }} ×0.01%
      </div>
      <div v-if="status !== 'playing' || !available" class="skill-overlay">
        <p v-if="!available" role="status">{{ copy.unavailable }}</p>
        <button v-else type="button" @click="start">
          {{ status === 'ready' ? copy.start : copy.retry }}
        </button>
      </div>
    </div>
    <div class="skill-actions">
      <button
        v-if="status === 'playing' && lastErrorBp !== null && !run.finished"
        type="button"
        @click="advanceShape"
      >
        {{ copy.next }}
      </button>
      <button
        v-else
        type="button"
        :disabled="status !== 'playing' || lastErrorBp !== null || !hasCutLine"
        @click="commitCut(keyCutX, -1.2, keyCutX, 1.2)"
      >
        {{ copy.cutBtn }}
      </button>
    </div>
    <p id="slice-controls" class="skill-desc">{{ copy.controls }}</p>
  </section>
</template>
