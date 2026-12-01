<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue';
import { useGameLocale } from '../../composables/useGameLocale';
import { finishRound } from '../../composables/useGameRecords';
const { locale, gameTitle, gameDescription } = useGameLocale();
const sequence = ref<number[]>([]),
  position = ref(0),
  lit = ref(-1),
  phase = ref<'ready' | 'watch' | 'play' | 'over'>('ready');
const labels = {
  ko: { ready: '준비', watch: '순서를 보세요', play: '따라 누르세요', over: '종료' },
  en: { ready: 'Ready', watch: 'Watch', play: 'Repeat', over: 'Game over' },
  ja: { ready: '準備', watch: '見てください', play: '順番に押す', over: '終了' },
  zh: { ready: '准备', watch: '观察顺序', play: '重复顺序', over: '结束' },
};
let timer: ReturnType<typeof setTimeout>;
function next() {
  phase.value = 'watch';
  position.value = 0;
  sequence.value.push(Math.floor(Math.random() * 4));
  let index = 0;
  function show() {
    lit.value = sequence.value[index++];
    timer = setTimeout(() => {
      lit.value = -1;
      timer = setTimeout(() => {
        if (index < sequence.value.length) show();
        else phase.value = 'play';
      }, 200);
    }, 500);
  }
  timer = setTimeout(show, 350);
}
function play(i: number) {
  if (phase.value !== 'play') return;
  if (i !== sequence.value[position.value]) {
    phase.value = 'over';
    finishRound('sequence-memory', sequence.value.length - 1);
    return;
  }
  if (++position.value === sequence.value.length) next();
}
function start() {
  clearTimeout(timer);
  sequence.value = [];
  lit.value = -1;
  next();
}
onBeforeUnmount(() => clearTimeout(timer));
</script>
<template>
  <section>
    <h1>{{ gameTitle('sequence-memory') }}</h1>
    <p>{{ gameDescription('sequence-memory') }}</p>
    <p aria-live="polite">{{ labels[locale][phase] }} · {{ Math.max(0, sequence.length - 1) }}</p>
    <div>
      <button v-for="i in 4" :key="i" :class="{ lit: lit === i - 1 }" :disabled="phase !== 'play'" @click="play(i - 1)">
        {{ i }}
      </button>
    </div>
    <button @click="start">{{ { ko: '시작', en: 'Start', ja: '開始', zh: '开始' }[locale] }}</button>
  </section>
</template>
<style scoped>
section {
  text-align: center;
}
div {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.5rem;
  max-width: 18rem;
  margin: 1rem auto;
}
div button {
  aspect-ratio: 1;
  font-size: 2rem;
  border-radius: 1rem;
}
button.lit {
  background: #ffd24a;
  color: #111;
  outline: 4px solid #854d0e;
}
</style>
