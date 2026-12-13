<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { finishRound, isRecordControl } from '../../../composables/useGameRecords';
import { useGameLocale } from '../../../composables/useGameLocale';
import { advance, computeScore, createRun, startInrun, toSceneState, triggerJump } from './engine';
import { drawScene } from './scene';
import '../skill.css';

const copyByLocale = {
  ko: {
    start: '활주 시작',
    retry: '다시 하기',
    jump: '점프 / 자세 유지',
    distance: '비거리',
    controls: '도약대 끝에서 누르고, 비행 중 길게 눌러 자세를 잡은 뒤 착지 전에 놓으세요.',
    unavailable: '이 브라우저에서는 게임 화면을 그릴 수 없습니다.',
  },
  en: {
    start: 'Start inrun',
    retry: 'Play again',
    jump: 'Jump / Hold posture',
    distance: 'Distance',
    controls: 'Press near the ramp end to jump, hold in flight for posture, release before landing.',
    unavailable: 'This browser cannot draw the game.',
  },
  ja: {
    start: '滑走開始',
    retry: 'もう一度',
    jump: 'ジャンプ / 姿勢維持',
    distance: '飛距離',
    controls: '踏み切り台の手前で押してジャンプし、飛行中は長押しで姿勢を保ち、着地前に離します。',
    unavailable: 'このブラウザーではゲーム画面を描画できません。',
  },
  zh: {
    start: '开始助滑',
    retry: '再玩一次',
    jump: '起跳 / 保持姿势',
    distance: '距离',
    controls: '在跳台末端按下起跳，飞行中长按保持姿势，着陆前松开。',
    unavailable: '此浏览器无法绘制游戏画面。',
  },
};

const { locale, gameTitle, gameDescription } = useGameLocale();
const copy = computed(() => copyByLocale[locale.value]);

const canvas = ref<HTMLCanvasElement>();
const arena = ref<HTMLElement>();
const status = ref<'ready' | 'playing' | 'done'>('ready');
const scoreCm = ref(0);
const available = ref(true);

let run = createRun();
let frame = 0;
let previous: number | undefined;
let context: CanvasRenderingContext2D | null = null;
let observer: ResizeObserver | undefined;
let holding = false;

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
  advance(run, dtMs, holding);
  draw();
  if (run.phase === 'landed') {
    scoreCm.value = computeScore(run);
    status.value = 'done';
    holding = false;
    stopLoop();
    finishRound('ski-jump', scoreCm.value);
  } else {
    frame = requestAnimationFrame(tick);
  }
}

async function start() {
  if (!available.value) return;
  run = createRun();
  startInrun(run);
  scoreCm.value = 0;
  holding = false;
  status.value = 'playing';
  previous = undefined;
  draw();
  frame = requestAnimationFrame(tick);
  await nextTick();
  arena.value?.focus({ preventScroll: true });
}

function pressAction() {
  if (status.value !== 'playing') return;
  if (run.phase === 'inrun') {
    triggerJump(run);
  }
  holding = true;
}

function releaseAction() {
  holding = false;
}

function onKeyDown(e: KeyboardEvent) {
  if (isRecordControl(e) || status.value !== 'playing') return;
  if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter') {
    e.preventDefault();
    if (!e.repeat) pressAction();
  }
}

function onKeyUp(e: KeyboardEvent) {
  if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter') {
    releaseAction();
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
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', releaseAction);
});

onBeforeUnmount(() => {
  stopLoop();
  observer?.disconnect();
  window.removeEventListener('keydown', onKeyDown);
  window.removeEventListener('keyup', onKeyUp);
  window.removeEventListener('blur', releaseAction);
});
</script>

<template>
  <section class="skill-game" aria-labelledby="ski-title">
    <header>
      <h1 id="ski-title">{{ gameTitle('ski-jump') }}</h1>
      <p class="skill-desc">{{ gameDescription('ski-jump') }}</p>
    </header>
    <div
      ref="arena"
      class="skill-arena"
      tabindex="0"
      aria-labelledby="ski-title"
      aria-describedby="ski-controls"
      @pointerdown="pressAction"
      @pointerup="releaseAction"
      @pointercancel="releaseAction"
    >
      <canvas ref="canvas" aria-hidden="true" />
      <div class="skill-hud">
        {{ copy.distance }}: {{ scoreCm.toLocaleString(locale) }} cm
      </div>
      <div v-if="status !== 'playing' || !available" class="skill-overlay">
        <p v-if="!available" role="status">{{ copy.unavailable }}</p>
        <button v-else type="button" @click.stop="start">
          {{ status === 'ready' ? copy.start : copy.retry }}
        </button>
      </div>
    </div>
    <div class="skill-actions">
      <button
        type="button"
        :disabled="status !== 'playing'"
        @pointerdown.prevent="pressAction"
        @pointerup="releaseAction"
        @pointerleave="releaseAction"
        @pointercancel="releaseAction"
      >
        {{ copy.jump }}
      </button>
    </div>
    <p id="ski-controls" class="skill-desc">{{ copy.controls }}</p>
  </section>
</template>
