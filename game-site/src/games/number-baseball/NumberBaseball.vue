<script setup lang="ts">
import { finishRound } from '../../composables/useGameRecords';
import { computed, ref } from 'vue';
import { evaluateGuess, generateSecretNumber, validateGuess, type GuessValidationError } from './engine';
import { useGameLocale } from '../../composables/useGameLocale';

interface Attempt {
  guess: string
  strikes: number
  balls: number
}

const notes = ref('');
const { locale } = useGameLocale();
const secret = ref(generateSecretNumber());
const guess = ref('');
const attempts = ref<Attempt[]>([]);
const validationError = ref<GuessValidationError | null>(null);
const isWon = computed(() => attempts.value.some(attempt => attempt.strikes === 3));

const copy = computed(() => ({ en: {
      instructions: 'Guess three unique digits. A strike is a correct digit in the correct position; a ball is a correct digit in the wrong position.',
      label: 'Your guess', placeholder: 'Enter 3 unique digits', submit: 'Check guess', newGame: 'New game', history: 'Guess history', guess: 'Guess', strikes: 'Strikes', balls: 'Balls', attempts: 'Attempts', won: `You won in ${attempts.value.length} attempts!`, answer: `The answer was ${secret.value}.`,
      errors: { length: 'Enter exactly three digits.', digits: 'Use digits only.', duplicate: 'Each digit must be unique.', leadingZero: 'The first digit cannot be zero.' },
    },
  ko: {
      instructions: '서로 다른 세 자리 숫자를 맞혀 보세요. 숫자와 위치가 모두 맞으면 스트라이크, 숫자만 맞고 위치가 다르면 볼입니다.',
      label: '추측한 숫자', placeholder: '서로 다른 숫자 3개 입력', submit: '확인', newGame: '새 게임', history: '시도 기록', guess: '입력', strikes: '스트라이크', balls: '볼', attempts: '시도', won: `${attempts.value.length}번 만에 맞혔습니다!`, answer: `정답은 ${secret.value}입니다.`,
      errors: { length: '숫자 3개를 입력하세요.', digits: '숫자만 입력할 수 있습니다.', duplicate: '같은 숫자를 중복해서 사용할 수 없습니다.', leadingZero: '첫 번째 숫자는 0이 될 수 없습니다.' },
    },
  ja: {
      instructions: "異なる3桁の数字を当てましょう。数字と位置が合えばストライク、数字だけが合えばボールです。",
      label: "推測された数", placeholder: "3 つの異なる番号を入力します", submit: "確認", newGame: "新しいゲーム", history: "試みの歴史", guess: "入力", strikes: "ストライク", balls: "ボール", attempts: "挑戦", won: `${attempts.value.length}回で正解しました！`, answer: `正解は ${secret.value} です。`,
      errors: { length: "3 つの数字を入力します。", digits: "数字のみ入力できます。", duplicate: "同じ番号を何度も使用することはできません。", leadingZero: "最初の数字はゼロにすることはできません。" },
    },
  zh: {
      instructions: "猜出三个互不相同的数字。数字和位置都对记为命中，数字对但位置不对记为错位。",
      label: "猜数字", placeholder: "输入 3 个不同的号码", submit: "确认", newGame: "新游戏", history: "尝试历史", guess: "键入", strikes: "命中", balls: "错位", attempts: "尝试", won: `${attempts.value.length}次猜中！`, answer: `答案是 ${secret.value}。`,
      errors: { length: "输入 3 个数字。", digits: "只能输入数字。", duplicate: "您不能一遍又一遍地使用相同的数字。", leadingZero: "第一个数字不能为零。" },
    } })[locale.value]);

function updateGuess(value: string) {
  guess.value = value.replace(/\D/g, '').slice(0, 3);
  validationError.value = null;
}

function submitGuess() {
  if (isWon.value) return;
  const error = validateGuess(guess.value);
  if (error) {
    validationError.value = error;
    return;
  }

  attempts.value.unshift({ guess: guess.value, ...evaluateGuess(secret.value, guess.value) });
  if (isWon.value) finishRound('number-baseball', attempts.value.length);
  guess.value = '';
  validationError.value = null;
}

function startNewGame() {
  notes.value = '';
  secret.value = generateSecretNumber();
  guess.value = '';
  attempts.value = [];
  validationError.value = null;
}
</script>

<template>
  <section class="number-baseball" aria-labelledby="number-baseball-title">
    <header>
      <h1 id="number-baseball-title">{{ ({ ko: '숫자 야구', en: 'Number Baseball', ja: '数字野球', zh: '数字棒球' })[locale] }}</h1>
      <p>{{ copy.instructions }}</p>
    </header>

    <div class="scoreboard" aria-live="polite">
      <div><span>{{ copy.strikes }}</span><strong>{{ attempts[0]?.strikes ?? 0 }}</strong></div>
      <div><span>{{ copy.balls }}</span><strong>{{ attempts[0]?.balls ?? 0 }}</strong></div>
      <div><span>{{ copy.attempts }}</span><strong>{{ attempts.length }}</strong></div>
    </div>

    <form v-if="!isWon" class="guess-form" @submit.prevent="submitGuess">
      <label for="number-baseball-guess">{{ copy.label }}</label>
      <div class="controls">
        <input id="number-baseball-guess" :value="guess" :placeholder="copy.placeholder" inputmode="numeric" autocomplete="off" maxlength="3" autofocus @input="updateGuess(($event.target as HTMLInputElement).value)">
        <button type="submit">{{ copy.submit }}</button>
      </div>
      <p v-if="validationError" class="validation" role="alert">{{ copy.errors[validationError] }}</p>
    </form>

    <div v-if="isWon" class="result" role="status">
      <strong>{{ copy.won }}</strong>
      <span>{{ copy.answer }}</span>
    </div>

    <div v-if="attempts.length" class="history">
      <h2>{{ copy.history }}</h2>
      <div class="history-row history-header"><span>{{ copy.guess }}</span><span>{{ copy.strikes }}</span><span>{{ copy.balls }}</span></div>
      <div v-for="attempt in attempts" :key="`${attempt.guess}-${attempts.length}`" class="history-row"><strong>{{ attempt.guess }}</strong><span>{{ attempt.strikes }}</span><span>{{ attempt.balls }}</span></div>
    </div>

    <label>{{ ({ko:"후보 메모",en:"Candidate notes",ja:"候補メモ",zh:"候选笔记"})[locale] }} <input v-model="notes" maxlength="160"></label>
    <button class="restart" type="button" @click="startNewGame">{{ copy.newGame }}</button>
  </section>
</template>

<style scoped>
.number-baseball { display: grid; justify-items: center; gap: 1.25rem; width: min(100%, 38rem); margin-inline: auto; }
header { text-align: center; }
h1 { margin: 0 0 .5rem; }
header p { max-width: 34rem; margin: 0; color: var(--muted, #667085); line-height: 1.6; }
.scoreboard { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .75rem; width: 100%; }
.scoreboard div { display: grid; gap: .25rem; justify-items: center; padding: .8rem; border: 1px solid var(--border, #344054); border-radius: .7rem; }
.scoreboard span, .history-header { color: var(--muted, #667085); font-size: .8rem; }
.scoreboard strong { font-size: 1.6rem; }
.guess-form, .history { width: 100%; }
.guess-form { display: grid; gap: .5rem; }
.controls { display: flex; gap: .65rem; }
input { min-width: 0; flex: 1; padding: .8rem; border: 1px solid #98a2b3; border-radius: .6rem; font: inherit; letter-spacing: .25em; text-align: center; }
button { padding: .8rem 1.1rem; border: 0; border-radius: .6rem; background: #1570ef; color: white; font: inherit; font-weight: 700; cursor: pointer; }
button:focus-visible, input:focus-visible { outline: 3px solid #84adff; outline-offset: 2px; }
.validation { margin: 0; color: #b42318; }
.result { display: grid; gap: .35rem; width: 100%; padding: 1rem; border-radius: .7rem; color: #067647; background: rgba(6, 118, 71, .12); text-align: center; }
.history h2 { margin: 0 0 .5rem; font-size: 1rem; }
.history-row { display: grid; grid-template-columns: 1fr 1fr 1fr; padding: .65rem .75rem; border-top: 1px solid var(--border, #344054); text-align: center; }
.restart { background: transparent; color: #1570ef; }
@media (max-width: 480px) { .controls { flex-direction: column; } }
</style>
