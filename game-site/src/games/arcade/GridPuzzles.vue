<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useGameLocale } from '../../composables/useGameLocale';
import { finishRound } from '../../composables/useGameRecords';
const route = useRoute();
const slug = computed(() => String(route.name));
const { locale, gameTitle, gameDescription } = useGameLocale();
const tiles = ref<number[]>([]);
const moves = ref(0),
  won = ref(false),
  player = ref(0);
const size = computed(() => (slug.value === 'maze-escape' ? 7 : 3));
function neighbors(i: number) {
  const n = size.value;
  return [i - n, i + n, ...(i % n ? [i - 1] : []), ...(i % n < n - 1 ? [i + 1] : [])].filter(
    (j) => j >= 0 && j < n * n,
  );
}
function toggle(i: number) {
  for (const j of [i, ...neighbors(i)]) tiles.value[j] ^= 1;
}
function swap(i: number, j: number) {
  [tiles.value[i], tiles.value[j]] = [tiles.value[j], tiles.value[i]];
}
function reset() {
  moves.value = 0;
  player.value = 0;
  won.value = false;
  if (slug.value === 'lights-out') {
    tiles.value = Array(9).fill(0);
    for (let i = 0; i < 9; i++) if (Math.random() < 0.5) toggle(i);
    if (!tiles.value.some(Boolean)) toggle(4);
  } else if (slug.value === 'sliding-puzzle') {
    tiles.value = [1, 2, 3, 4, 5, 6, 7, 8, 0];
    let blank = 8;
    for (let i = 0; i < 41; i++) {
      const options = neighbors(blank);
      const next = options[Math.floor(Math.random() * options.length)];
      swap(blank, next);
      blank = next;
    }
  } else {
    tiles.value = ['0001000', '1101010', '0000010', '0111110', '0001010', '1101010', '0000000']
      .join('')
      .split('')
      .map(Number);
  }
}
function play(i: number) {
  if (won.value) return;
  if (slug.value === 'lights-out') {
    toggle(i);
    won.value = !tiles.value.some(Boolean);
  } else if (slug.value === 'sliding-puzzle') {
    const blank = tiles.value.indexOf(0);
    if (!neighbors(blank).includes(i)) return;
    swap(i, blank);
    won.value = tiles.value.every((v, j) => v === (j + 1) % 9);
  } else {
    if (tiles.value[i] || !neighbors(player.value).includes(i)) return;
    player.value = i;
    won.value = i === 48;
  }
  moves.value++;
  if (won.value) finishRound(slug.value, moves.value);
}
watch(slug, reset, { immediate: true });
</script>
<template>
  <section class="puzzle">
    <h1>{{ gameTitle(slug) }}</h1>
    <p>{{ gameDescription(slug) }}</p>
    <div class="grid" :style="{ gridTemplateColumns: 'repeat(' + size + ',1fr)' }">
      <button
        v-for="(v, i) in tiles"
        :key="i"
        :aria-label="i + 1 + ' · ' + v"
        :disabled="won || (slug === 'maze-escape' && !!v)"
        @click="play(i)"
      >
        {{
          slug === 'maze-escape'
            ? i === player
              ? '●'
              : i === 48
              ? '⚑'
              : v
              ? '■'
              : '·'
            : slug === 'lights-out'
            ? v
              ? '☀'
              : '○'
            : v || '·'
        }}
      </button>
    </div>
    <p aria-live="polite">
      {{ { ko: '이동', en: 'Moves', ja: '手数', zh: '步数' }[locale] }} · {{ moves }} {{ won ? '✓' : '' }}
    </p>
    <button @click="reset">{{ { ko: '새 게임', en: 'New game', ja: '新しいゲーム', zh: '新游戏' }[locale] }}</button>
  </section>
</template>
<style scoped>
.puzzle {
  max-width: 32rem;
  margin: auto;
  text-align: center;
}
.grid {
  display: grid;
  gap: 0.25rem;
  margin: 1rem auto;
  max-width: 22rem;
}
.grid button {
  aspect-ratio: 1;
  font-size: clamp(1rem, 4vw, 2rem);
}
button {
  color: var(--text-color);
  background: var(--control-background);
  border: 1px solid var(--border-color);
  border-radius: 0.5rem;
  padding: 0.5rem;
  cursor: pointer;
}
</style>
