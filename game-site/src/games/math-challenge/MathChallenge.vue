<script setup lang="ts">
import { computed, ref } from 'vue';
import { useGameLocale } from '../../composables/useGameLocale';
import { finishRound } from '../../composables/useGameRecords';
import { topics, topicName } from './problems';
const { locale, gameTitle } = useGameLocale();
const labels = computed(
  () =>
    ({
      ko: ['유형', '혼합 도전 · 순위전', '연습', '답', '확인', '다음 문제', '정답', '다시 시작', '문제', '점수'],
      en: [
        'Topic',
        'Mixed challenge · ranked',
        'Practice',
        'Answer',
        'Check',
        'Next question',
        'Correct answer',
        'Restart',
        'Question',
        'Score',
      ],
      ja: ['種類', 'ミックス挑戦・ランキング', '練習', '答え', '確認', '次の問題', '正解', '最初から', '問題', '得点'],
      zh: ['类型', '混合挑战 · 排名', '练习', '答案', '核对', '下一题', '正确答案', '重新开始', '题目', '得分'],
    })[locale.value],
);
const mode = ref(-1),
  index = ref(0),
  questionNumber = ref(1),
  score = ref(0);
const problem = ref<[string, number]>(['', 0]);
const answer = ref<number | string>(''),
  checked = ref(false);
let pool: number[] = [];
function draw() {
  index.value = mode.value < 0 ? pool.splice(Math.floor(Math.random() * pool.length), 1)[0] : mode.value;
  problem.value = topics[index.value].build(1 + Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 12));
  answer.value = '';
  checked.value = false;
}
function restart() {
  questionNumber.value = 1;
  score.value = 0;
  pool = topics.map((_, i) => i);
  draw();
}
function check() {
  if (checked.value || answer.value === '' || !Number.isInteger(Number(answer.value))) return;
  checked.value = true;
  if (Number(answer.value) === problem.value[1]) score.value++;
  if (questionNumber.value === 10 && mode.value === -1) finishRound('math-challenge', score.value);
}
function next() {
  questionNumber.value++;
  draw();
}
restart();
</script>
<template>
  <section class="math-challenge">
    <h1>{{ gameTitle('math-challenge') }}</h1>
    <label
      >{{ labels[0] }}
      <select v-model.number="mode" @change="restart">
        <option :value="-1">{{ labels[1] }}</option>
        <option v-for="(topic, i) in topics" :key="i" :value="i">
          {{ labels[2] }} · {{ topicName(topic, locale) }}
        </option>
      </select></label
    >
    <p>{{ labels[8] }} {{ questionNumber }}/10 · {{ labels[9] }} {{ score }}</p>
    <h2>{{ topicName(topics[index], locale) }}</h2>
    <p class="expression">{{ problem[0] }}</p>
    <form v-if="!checked" @submit.prevent="check">
      <label>{{ labels[3] }} <input v-model="answer" type="number" step="1" required /></label>
      <button>{{ labels[4] }}</button>
    </form>
    <p v-if="checked" role="status">
      {{ Number(answer) === problem[1] ? '✓' : '✗' }} {{ labels[6] }} · {{ problem[1] }}
    </p>
    <button v-if="checked && questionNumber < 10" @click="next">{{ labels[5] }}</button>
    <button @click="restart">{{ labels[7] }}</button>
  </section>
</template>
<style scoped>
.math-challenge {
  max-width: 34rem;
  margin: auto;
  text-align: center;
}
.expression {
  font-size: 1.6rem;
  font-variant-numeric: tabular-nums;
}
input {
  width: 7rem;
}
input,
select,
button {
  font: inherit;
  padding: 0.5rem;
  max-width: 100%;
}
button {
  margin: 0.25rem;
}
</style>
