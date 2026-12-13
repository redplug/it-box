<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { finishRound, isRecordControl } from '../../../composables/useGameRecords';
import { useGameLocale } from '../../../composables/useGameLocale';
import { advance, createRun, toSceneState } from './engine';
import { drawScene } from './scene';
import '../skill.css';

const copyByLocale = {
  ko: {
    start: '시작',
    retry: '다시 하기',
    left: '왼쪽 기울이기',
    right: '오른쪽 기울이기',
    time: '버틴 시간',
    controls: '좌우 버튼이나 방향키를 눌러 균형을 잡으세요.',
    unavailable: '이 브라우저에서는 게임 화면을 그릴 수 없습니다.',
  },
  en: {
    start: 'Start',
    retry: 'Play again',
    left: 'Lean left',
    right: 'Lean right',
    time: 'Survived',
    controls: 'Hold left/right buttons or arrow keys to keep your balance.',
    unavailable: 'This browser cannot draw the game.',
  },
  ja: {
    start: 'スタート',
    retry: 'もう一度',
    left: '左へ傾ける',
    right: '右へ傾ける',
    time: '耐えた時間',
    controls: '左右のボタンまたは矢印キーを押し続けてバランスを取ります。',
    unavailable: 'このブラウザーではゲーム画面を描画できません。',
  },
  zh: {
    start: '开始',
    retry: '再玩一次',
    left: '向左倾斜',
    right: '向右倾斜',
    time: '坚持时间',
    controls: '长按左右按钮或方向键保持平衡。',
    unavailable: '此浏览器无法绘制游戏画面。',
  },
};

const { locale, gameTitle, gameDescription } = useGameLocale();
const copy = computed(() => copyByLocale[locale.value]);

const canvas = ref<HTMLCanvasElement>();
const arena = ref<HTMLElement>();
const status = ref<'ready' | 'playing' | 'done'>('ready');
const elapsedMs = ref(0);
const available = ref(true);

let run = createRun();
let frame = 0;
let previous: number | undefined;
let context: CanvasRenderingContext2D | null = null;
let observer: ResizeObserver | undefined;
let heldLeft = false;
let heldRight = false;

function currentInput(): -1 | 0 | 1 {
  if (heldLeft && !heldRight) return -1;
  if (heldRight && !heldLeft) return 1;
  return 0;
}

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
  const dtMs = Math.min(50, time - (previous ?? time));
  previous = time;
  advance(run, dtMs, currentInput());
  elapsedMs.value = run.elapsedMs;
  draw();
  if (run.fallen) {
    status.value = 'done';
    heldLeft = false;
    heldRight = false;
    stopLoop();
    finishRound('tightrope', elapsedMs.value);
  } else {
    frame = requestAnimationFrame(tick);
  }
}

async function start() {
  if (!available.value) return;
  run = createRun();
  elapsedMs.value = 0;
  heldLeft = false;
  heldRight = false;
  status.value = 'playing';
  previous = undefined;
  draw();
  frame = requestAnimationFrame(tick);
  await nextTick();
  arena.value?.focus({ preventScroll: true });
}

function onKeyDown(e: KeyboardEvent) {
  if (isRecordControl(e) || status.value !== 'playing') return;
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    heldLeft = true;
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    heldRight = true;
  }
}

function onKeyUp(e: KeyboardEvent) {
  if (e.key === 'ArrowLeft') heldLeft = false;
  else if (e.key === 'ArrowRight') heldRight = false;
}

function clearInputs() {
  heldLeft = false;
  heldRight = false;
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
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', clearInputs);
});

onBeforeUnmount(() => {
  stopLoop();
  observer?.disconnect();
  window.removeEventListener('keydown', onKeyDown);
  window.removeEventListener('keyup', onKeyUp);
  window.removeEventListener('blur', clearInputs);
});
</script>

<template>
  <section class="skill-game" aria-labelledby="tightrope-title">
    <header>
      <h1 id="tightrope-title">{{ gameTitle('tightrope') }}</h1>
      <p class="skill-desc">{{ gameDescription('tightrope') }}</p>
    </header>
    <div
      ref="arena"
      class="skill-arena"
      tabindex="0"
      aria-labelledby="tightrope-title"
      aria-describedby="tightrope-controls"
    >
      <canvas ref="canvas" aria-hidden="true" />
      <div class="skill-hud">
        {{ copy.time }}: {{ elapsedMs.toLocaleString(locale) }} ms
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
        type="button"
        :disabled="status !== 'playing'"
        @pointerdown.prevent="heldLeft = true"
        @pointerup="heldLeft = false"
        @pointerleave="heldLeft = false"
        @pointercancel="heldLeft = false"
      >
        ← {{ copy.left }}
      </button>
      <button
        type="button"
        :disabled="status !== 'playing'"
        @pointerdown.prevent="heldRight = true"
        @pointerup="heldRight = false"
        @pointerleave="heldRight = false"
        @pointercancel="heldRight = false"
      >
        {{ copy.right }} →
      </button>
    </div>
    <p id="tightrope-controls" class="skill-desc">{{ copy.controls }}</p>
  </section>
</template>
