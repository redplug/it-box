import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { gameGroups, games, isExternalGame, isInternalGame } from './registry';
import { getScoreRule } from './score-rules.mjs';
import { gameLocales, getGameLocaleCopy, type GameLocale } from '../composables/useGameLocale';

describe('external game cards (3D chess)', () => {
  it('registers 3D chess in the 3D group as an external link to chess.it-box.dev', () => {
    const chess = games.find((game) => game.slug === 'chess');
    expect(chess).toBeDefined();
    expect(chess?.dimension).toBe('3d');
    expect(chess?.href).toBe('https://chess.it-box.dev');
    expect(chess?.component).toBeUndefined();
    expect(isExternalGame(chess!)).toBe(true);
    expect(isInternalGame(chess!)).toBe(false);

    const group3d = gameGroups.find((group) => group.dimension === '3d');
    expect(group3d?.games.some((game) => game.slug === 'chess')).toBe(true);
  });

  it('keeps all 68 internal games and excludes external cards from internal routes and leaderboards', () => {
    const internalGames = games.filter(isInternalGame);
    const externalGames = games.filter(isExternalGame);

    expect(internalGames).toHaveLength(68);
    expect(externalGames.map((game) => game.slug)).toEqual(['chess', 'night-survivor']);
    expect(internalGames.some((game) => game.slug === 'chess')).toBe(false);
    expect(getScoreRule('chess')).toBeUndefined();

    const routerSource = readFileSync(new URL('../router.ts', import.meta.url), 'utf8');
    expect(routerSource).toContain('games.filter(isInternalGame)');
  });

  it('provides localized titles and descriptions in all four locales for 3D chess', () => {
    for (const language of Object.keys(gameLocales) as GameLocale[]) {
      const copy = getGameLocaleCopy(language);
      expect(copy.titles.chess).toBeTruthy();
      expect(copy.descriptions.chess).toBeTruthy();
    }
  });

  it('renders dedicated chess icon and same-tab external links without breaking recent/random navigation', () => {
    const iconSource = readFileSync(new URL('../components/GameIcon.vue', import.meta.url), 'utf8');
    expect(iconSource).toContain("slug === 'chess'");

    const homeSource = readFileSync(new URL('../pages/Home.vue', import.meta.url), 'utf8');
    expect(homeSource).toContain("isExternalGame(game) ? 'a' : RouterLink");
    expect(homeSource).toContain('isExternalGame(game) ? { href: game.href }');
    expect(homeSource).not.toContain('target="_blank"');
    expect(homeSource).toContain('isInternalGame(game) && game.slug === slug');
    expect(homeSource).toContain('.filter(isInternalGame)');

    const shellSource = readFileSync(new URL('../components/GameShell.vue', import.meta.url), 'utf8');
    expect(shellSource).toContain("isExternalGame(game) ? 'a' : RouterLink");
    expect(shellSource).not.toContain('target="_blank"');
  });
});
