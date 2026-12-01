import { ref } from 'vue';
import { readStored, writeStored } from './storage';
const key = 'game-site:recent';
function restore(): string[] {
  try {
    const list = JSON.parse(readStored(key) || '[]');
    return Array.isArray(list) ? list.filter(item => typeof item === 'string').slice(0, 6) : [];
  } catch { return []; }
}
export const recentGames = ref(restore());
export function rememberGame(slug: string) {
  recentGames.value = [slug, ...recentGames.value.filter(item => item !== slug)].slice(0, 6);
  writeStored(key, JSON.stringify(recentGames.value));
}
