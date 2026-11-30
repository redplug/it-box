<script setup lang="ts">
import { readStored, writeStored } from '../../composables/storage';
import { computed, ref } from 'vue';
import { createNumberGuessingGame, submitGuess } from './engine';
import { useGameLocale } from '../../composables/useGameLocale';

const storageKey = 'game-site:number-guessing:best';
const state = ref(createNumberGuessingGame());
const guess = ref<number | null>(null);
const best = ref(readBest());
const { locale } = useGameLocale();

const message = computed(() => {
  if (state.value.error) return state.value.error;
  if (state.value.status === 'won') return ({ en: `Correct! You got it in ${state.value.attempts} attempts.`, ko: `정답입니다! ${state.value.attempts}번 만에 맞혔어요.`, ja: `正解！ ${state.value.attempts}回で正解しました。`, zh: `猜对了！ ${state.value.attempts}次猜中。` })[locale.value];
  if (state.value.status === 'lost') return ({ en: `No attempts left. The answer was ${state.value.target}.`, ko: `기회를 모두 사용했습니다. 정답은 ${state.value.target}입니다.`, ja: `挑戦回数を使い切りました。正解は ${state.value.target} です。`, zh: `机会已经用完，答案是 ${state.value.target}。` })[locale.value];
  if (state.value.hint === 'higher') return ({ en: `Higher than ${state.value.lastGuess}.`, ko: `${state.value.lastGuess}보다 큰 수입니다.`, ja: `${state.value.lastGuess}より大きい数です。`, zh: `${state.value.lastGuess}还要大。` })[locale.value];
  if (state.value.hint === 'lower') return ({ en: `Lower than ${state.value.lastGuess}.`, ko: `${state.value.lastGuess}보다 작은 수입니다.`, ja: `${state.value.lastGuess}より小さい数です。`, zh: `${state.value.lastGuess}还要小。` })[locale.value];
  return ({ en: 'Guess a number between 1 and 100.', ko: '1부터 100 사이의 숫자를 맞혀 보세요.', ja: "1 から 100 の間の数値を推測してみてください。", zh: "尝试猜测 1 到 100 之间的数字。" })[locale.value];
});

function readBest(): number | null {
  const value = Number(readStored(storageKey));
  return Number.isFinite(value) && value > 0 ? value : null;
}

function saveBest(attempts: number) {
  if (best.value === null || attempts < best.value) {
    best.value = attempts;
    writeStored(storageKey, String(attempts));
  }
}

function submit() {
  if (guess.value === null) return;
  state.value = submitGuess(state.value, Number(guess.value));
  if (state.value.status === 'won') saveBest(state.value.attempts);
  guess.value = null;
}

function restart() {
  state.value = createNumberGuessingGame();
  guess.value = null;
}
</script>

<template>
  <section class="number-game" aria-labelledby="number-title">
    <h2 id="number-title">{{ ({ ko: '숫자 맞히기', en: 'Number Guessing', ja: '数字当て', zh: '猜数字' })[locale] }}</h2>
    <p class="record">{{ ({ ko: '도전', en: 'Attempts', ja: '挑戦回数', zh: '尝试次数' })[locale] }} {{ state.attempts }}/{{ state.maxAttempts }} · {{ ({ ko: '최고 기록', en: 'Best', ja: '自己ベスト', zh: '最佳纪录' })[locale] }} {{ best ? `${best}${({ ko: '회', en: '', ja: '回', zh: '次' })[locale]}` : (({ ko: '없음', en: 'none', ja: 'なし', zh: '暂无' })[locale]) }}</p>
    <p class="message" role="status" aria-live="polite">{{ message }}</p>
    <form v-if="state.status === 'playing'" @submit.prevent="submit">
      <label for="number-guess">{{ ({ ko: '숫자 입력', en: 'Enter a number', ja: '数字を入力', zh: '输入数字' })[locale] }}</label>
      <div class="controls">
        <input id="number-guess" v-model.number="guess" type="number" min="1" max="100" step="1" required autofocus>
        <button type="submit">{{ ({ ko: '확인', en: 'Guess', ja: '予想する', zh: '猜测' })[locale] }}</button>
      </div>
    </form>
    <button v-else type="button" class="restart" @click="restart">{{ ({ ko: '다시 하기', en: 'Play again', ja: 'もう一度遊ぶ', zh: '再玩一次' })[locale] }}</button>
  </section>
</template>

<style scoped>
.number-game { max-width: 34rem; margin: 0 auto; text-align: center; }
.record { color: var(--muted, #667085); }
.message { min-height: 3rem; font-size: 1.15rem; font-weight: 600; }
form { display: grid; gap: .5rem; text-align: left; }
.controls { display: flex; gap: .65rem; }
input { min-width: 0; flex: 1; padding: .8rem; border: 1px solid #98a2b3; border-radius: .6rem; font: inherit; }
button { padding: .8rem 1.1rem; border: 0; border-radius: .6rem; background: #1570ef; color: white; font: inherit; font-weight: 700; cursor: pointer; }
button:focus-visible, input:focus-visible { outline: 3px solid #84adff; outline-offset: 2px; }
.restart { margin-top: .75rem; }
</style>
