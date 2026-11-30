import { expect, test, type Page } from '@playwright/test';
import { createGame, move, type Direction } from '../src/games/2048/engine';
import { createMemoryGame } from '../src/games/memory-match/engine';
import { createMinesweeperGame, revealCell } from '../src/games/minesweeper/engine';
import { generateSecretNumber } from '../src/games/number-baseball/engine';

const random = () => 0;
const result = (page: Page) => page.locator('#game-result-title');
const directions = { up: 'ArrowUp', right: 'ArrowRight', down: 'ArrowDown', left: 'ArrowLeft' } as const;

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
    localStorage.setItem('game-site:locale', 'en');
  });
});

test('reports completed number baseball, hangman and Sokoban rounds', async ({ page }) => {
  await page.goto('/games/number-baseball');
  const guess = page.locator('#number-baseball-guess');
  await guess.fill(generateSecretNumber(random));
  await guess.press('Enter');
  await expect(result(page)).toHaveText('Final score · 1 attempts');

  await page.goto('/games/hangman');
  for (const letter of 'VUE') await page.getByRole('button', { name: letter, exact: true }).click();
  await expect(result(page)).toHaveText('Final score · 0 wrong guesses');

  await page.goto('/games/sokoban');
  await expect(page.locator('h1')).toBeVisible();
  for (const direction of 'ULLURURDRDL') {
    const keys = { U: 'ArrowUp', L: 'ArrowLeft', R: 'ArrowRight', D: 'ArrowDown' };
    await page.keyboard.press(keys[direction as keyof typeof keys]);
  }
  await expect(result(page)).toHaveText('Final score · 11 moves');
});

test('reports actual reaction, Minesweeper and memory results', async ({ page }) => {
  await page.clock.install();
  await page.goto('/games/reaction');
  const pad = page.locator('.reaction-pad');
  await pad.click();
  await page.clock.runFor(1_650);
  await expect(pad).toHaveClass(/ready/);
  await pad.click();
  await expect(result(page)).toHaveText(/Final score · \d+ ms/);

  await page.goto('/games/minesweeper');
  const cells = page.getByRole('gridcell');
  await cells.first().click();
  await page.clock.runFor(2_000);
  const board = revealCell(createMinesweeperGame(), 0, random);
  for (const [index, cell] of board.cells.entries()) {
    if (!cell.revealed && !cell.mine) await cells.nth(index).click();
  }
  await expect(result(page)).toHaveText(/Final score · [2-9] seconds/);

  await page.goto('/games/memory-match');
  const cards = createMemoryGame({ random }).cards;
  for (let pair = 0; pair < 8; pair++) {
    for (const card of cards.filter(item => item.pairId === pair)) await cells.nth(card.id).click();
    await page.clock.runFor(550);
  }
  await expect(result(page)).toHaveText('Final score · 8 moves');
});

test('reports three arcade scores on game over', async ({ page }) => {
  await page.clock.install();
  await page.goto('/games/snake');
  await page.locator('.snake-game .primary').click();
  await page.clock.runFor(5_000);
  await expect(result(page)).toHaveText(/Final score · \d+ points/);

  await page.goto('/games/flappy');
  await page.locator('.sky').click();
  await page.clock.runFor(4_000);
  await expect(result(page)).toHaveText(/Final score · \d+ points/);

  await page.goto('/games/breakout');
  await page.locator('.breakout .actions button').first().click();
  await page.clock.runFor(30_000);
  await expect(result(page)).toHaveText(/Final score · \d+ points/);
});

test('reports 2048 after a full game', async ({ page }) => {
  const playback: Direction[] = [];
  let state = createGame(random);
  let choice = 3;
  while (state.status === 'playing' && playback.length < 200) {
    const options = (Object.keys(directions) as Direction[])
      .map(direction => ({ direction, ...move(state, direction, random) }))
      .filter(option => option.changed);
    if (!options.length) break;
    choice = (Math.imul(choice, 1_664_525) + 1_013_904_223) >>> 0;
    const next = options[Math.floor(choice / 2 ** 32 * options.length)];
    state = next.state;
    playback.push(next.direction);
  }
  expect(state.status).toBe('game-over');
  await page.goto('/games/2048');
  await expect(page.locator('#game-2048-title')).toBeVisible();
  for (const direction of playback) await page.keyboard.press(directions[direction]);
  await expect(result(page)).toHaveText(`Final score · ${state.score.toLocaleString('en')} points`);
});
