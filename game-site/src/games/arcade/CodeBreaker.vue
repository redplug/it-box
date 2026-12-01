<script setup lang="ts">
import { ref } from 'vue';
import { finishRound } from '../../composables/useGameRecords';
import { useGameLocale } from '../../composables/useGameLocale';
const { locale, gameTitle, gameDescription } = useGameLocale();
const symbols = ['🔴', '🟡', '🔵', '🟢'];
const code = ref<number[]>([]),
  guess = ref<number[]>([]);
const history = ref<{ digits: number[]; exact: number; near: number }[]>([]);
const over = ref(false);
function reset() {
  code.value = Array.from({ length: 3 }, () => Math.floor(Math.random() * 4));
  guess.value = [];
  history.value = [];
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
  <section>
    <h1>{{ gameTitle('code-breaker') }}</h1>
    <p>{{ gameDescription('code-breaker') }}</p>
    <div>
      <button v-for="(s, i) in symbols" :key="s" :disabled="over" @click="pick(i)">{{ s }} {{ i + 1 }}</button>
    </div>
    <p aria-live="polite">{{ guess.map((i) => symbols[i]).join(' ') || '· · ·' }}</p>
    <ol>
      <li v-for="(row, i) in history" :key="i">
        {{ row.digits.map((d) => symbols[d]).join(' ') }} · ◎ {{ row.exact }} · ◇ {{ row.near }}
      </li>
    </ol>
    <p v-if="over">{{ code.map((i) => symbols[i]).join(' ') }}</p>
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
