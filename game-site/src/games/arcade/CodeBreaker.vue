<script setup lang="ts">
import { computed, ref } from 'vue';
import { finishRound } from '../../composables/useGameRecords';
import { useGameLocale } from '../../composables/useGameLocale';
const { locale, gameTitle, gameDescription } = useGameLocale();
const symbols = ['🔴', '🟡', '🔵', '🟢'];
const code = ref<number[]>([]),
  guess = ref<number[]>([]);
const history = ref<{ digits: number[]; exact: number; near: number }[]>([]);
const labels = computed(() => ({
  ko: ['마지막 색 지우기','남은 시도','후보에서 제외할 색','숫자로 표시','숫자 키 1–4로 색을 입력하세요.'],
  en: ['Undo last color','Attempts left','Mark unlikely colors','Show numbers','Use number keys 1–4 to enter colors.'],
  ja: ['最後の色を消す','残り回数','候補から外す色','数字で表示','数字キー1～4で色を入力します。'],
  zh: ['撤销上个颜色','剩余次数','标记排除的颜色','显示数字','使用数字键1–4输入颜色。'],
})[locale.value]);
const excluded = ref<number[]>([]);
const numbered = ref(false);
function symbol(i: number) { return numbered.value ? String(i + 1) : symbols[i]; }
function keyInput(event: KeyboardEvent) {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || !/^[1-4]$/.test(event.key)) return;
  event.preventDefault();
  pick(Number(event.key) - 1);
}
const over = ref(false);
function reset() {
  code.value = Array.from({ length: 3 }, () => Math.floor(Math.random() * 4));
  guess.value = [];
  history.value = [];
  excluded.value = [];
  over.value = false;
}
function pick(digit: number) {
  if (over.value) return;
  guess.value.push(digit);
  if (guess.value.length !== 3) return;
  const digits = guess.value;
  const exact = digits.filter((d, i) => d === code.value[i]).length;
  const shared = symbols.reduce(
    (sum, _, i) => sum + Math.min(code.value.filter((d) => d === i).length, digits.filter((d) => d === i).length),
    0,
  );
  history.value.push({ digits, exact, near: shared - exact });
  guess.value = [];
  over.value = exact === 3 || history.value.length === 10;
  if (exact === 3) finishRound('code-breaker', history.value.length);
}
reset();
</script>
<template>
  <section tabindex="0" @keydown="keyInput">
    <h1>{{ gameTitle('code-breaker') }}</h1>
    <p>{{ gameDescription('code-breaker') }}</p>
    <p>{{ labels[4] }}</p>
    <div>
      <button v-for="(s, i) in symbols" :key="s" :disabled="over" @click="pick(i)">{{ numbered ? i + 1 : s + ' ' + (i + 1) }}</button>
    </div>
    <p aria-live="polite">{{ guess.map(symbol).join(' ') || '· · ·' }}</p>
    <button :disabled="!guess.length || over" @click="guess.pop()">{{ labels[0] }}</button>
    <p>{{ labels[1] }} · {{ 10 - history.length }}</p>
    <label><input v-model="numbered" type="checkbox"> {{ labels[3] }}</label>
    <fieldset><legend>{{ labels[2] }}</legend><label v-for="(s,i) in symbols" :key="s">
      <input v-model="excluded" type="checkbox" :value="i"> {{ symbol(i) }}
    </label></fieldset>
    <ol>
      <li v-for="(row, i) in history" :key="i">
        {{ row.digits.map(symbol).join(' ') }} · ◎ {{ row.exact }} · ◇ {{ row.near }}
      </li>
    </ol>
    <p v-if="over">{{ code.map(symbol).join(' ') }}</p>
    <button @click="reset">{{ { ko: '새 게임', en: 'New game', ja: '新しいゲーム', zh: '新游戏' }[locale] }}</button>
  </section>
</template>
<style scoped>
section {
  text-align: center;
  max-width: 34rem;
  margin: auto;
}
button {
  padding: 0.7rem;
  margin: 0.2rem;
  border-radius: 0.5rem;
}
ol {
  width: fit-content;
  margin: 1rem auto;
  text-align: left;
}
</style>
