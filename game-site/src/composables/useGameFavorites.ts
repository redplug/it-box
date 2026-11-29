import { computed, ref } from 'vue';
import { readStored, writeStored } from './storage';

const favoriteSlugs = ref<string[]>(readFavorites());

function readFavorites(): string[] {
  try {
    const items: unknown = JSON.parse(readStored('game-site:favorites') || '[]');
    return Array.isArray(items) && items.every(item => typeof item === 'string') ? items : [];
  } catch {
    return [];
  }
}

function persist() { writeStored('game-site:favorites', JSON.stringify(favoriteSlugs.value)); }

export function useGameFavorites() {
  return {
    favoriteSlugs: computed(() => favoriteSlugs.value),
    isFavorite: (slug: string) => favoriteSlugs.value.includes(slug),
    toggleFavorite(slug: string) {
      favoriteSlugs.value = favoriteSlugs.value.includes(slug)
        ? favoriteSlugs.value.filter(item => item !== slug)
        : [...favoriteSlugs.value, slug];
      persist();
    },
  };
}
