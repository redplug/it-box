import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

async function loadGames() {
  const { useGameLocale } = await import('./useGameLocale');
  const { useGameFavorites } = await import('./useGameFavorites');
  const { useBestScore } = await import('./useBestScore');
  return { lang: useGameLocale(), favorites: useGameFavorites(), score: useBestScore() };
}

it('keeps controls usable when storage throws', async () => {
  const blocked = () => { throw new Error('Storage blocked'); };
  vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked, removeItem: blocked });
  const { lang, favorites, score } = await loadGames();
  lang.setLocale('en');
  favorites.toggleFavorite('snake');
  expect(lang.locale.value).toBe('en');
  expect(favorites.isFavorite('snake')).toBe(true);
  expect(score.updateBest(10)).toBe(true);
  expect(score.best.value).toBe(10);
});

it('recovers invalid values and restores valid changes on reload', async () => {
  const values = new Map([['game-site:locale', 'fr'], ['game-site:favorites', 'null'], ['game-site:snake:best', '100']]);
  vi.stubGlobal('localStorage', { getItem: (key: string) => values.get(key) ?? null, setItem: values.set.bind(values) });
  const { lang, favorites, score } = await loadGames();
  expect(lang.locale.value).toBe('ko');
  expect(favorites.favoriteSlugs.value).toEqual([]);
  expect(score.best.value).toBeNull();
  lang.setLocale('en');
  favorites.toggleFavorite('snake');
  score.updateBest(5);
  vi.resetModules();
  const restored = await loadGames();
  expect(restored.lang.locale.value).toBe('en');
  expect(restored.favorites.isFavorite('snake')).toBe(true);
  expect(restored.score.best.value).toBeNull();
  expect(values.get('game-site:snake:best')).toBe('100');
});
