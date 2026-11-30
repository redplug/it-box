import { ref } from 'vue';

export function useBestScore(isBetter = (score: number, current: number) => score > current) {
  const best = ref<number | null>(null);

  function updateBest(score: number) {
    if (!Number.isFinite(score) || (best.value !== null && !isBetter(score, best.value))) return false;
    best.value = score;
    return true;
  }

  return { best, updateBest };
}
