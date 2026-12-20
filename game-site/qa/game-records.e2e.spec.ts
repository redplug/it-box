import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { games, isInternalGame } from '../src/games/registry';
import { getScoreRule } from '../src/games/score-rules.mjs';

test('exposes a leaderboard only on games with a scoring rule', async ({ page }) => {
  for (const game of games.filter(isInternalGame)) {
    await page.goto(`/games/${game.slug}`);
    await expect(page.locator('.game-scoreboard')).toHaveCount(getScoreRule(game.slug) ? 1 : 0);
  }
});

test('prompts after a result, saves to the server, edits and reuses the name', async ({ browser, page, request }, info) => {
  test.skip(process.env.GAME_QA_WRITE_SCORES !== '1', 'Requires a disposable records environment');
  const tag = randomUUID().slice(0, 8);
  const name = `Player ${tag}`;
  const updated = `선수 ${tag}`;
  const comment = '🐈'.repeat(60);
  await page.addInitScript(() => {
    Math.random = () => 0.5;
    const getItem = Storage.prototype.getItem;
    const setItem = Storage.prototype.setItem;
    Storage.prototype.getItem = function (key) {
      if (key.includes(':best') || key.includes(':player')) throw new Error('Client score storage read');
      return getItem.call(this, key);
    };
    Storage.prototype.setItem = function (key, value) {
      if (key.includes(':best') || key.includes(':player')) throw new Error('Client score storage write');
      return setItem.call(this, key, value);
    };
  });

  await page.goto('/games/number-guessing');
  const heading = page.locator('#game-result-title');
  await expect(heading).toHaveCount(0);
  await page.locator('input[type="number"]').fill('51');
  await page.locator('input[type="number"]').press('Enter');
  await expect(heading).toHaveText('최종 기록 · 1 회 시도');
  await expect(heading).toBeFocused();
  const result = page.locator('.game-round-result');
  await result.getByLabel('플레이어 이름').fill(name);
  const commentField = result.getByLabel(/한 줄 코멘트/);
  await commentField.fill(comment + 'X');
  await expect(result.getByRole('button', { name: '저장' })).toBeDisabled();
  await commentField.fill(comment);
  await result.getByRole('button', { name: '저장' }).click();
  await expect(result.getByRole('status')).toHaveText('점수판에 기록했어요.');
  await expect(page.locator('.game-player')).toContainText(name);
  await expect(page.locator('.score-entry').filter({ hasText: name })).toContainText(comment);
  const saved = await request.get('/api/game-records?game=number-guessing');
  const score = (await saved.json()).scores.find((row: { name: string }) => row.name === name);
  expect(score).toMatchObject({ name, comment, score: 1 });
  expect(Date.parse(score.createdAt)).toBeGreaterThan(0);

  await page.reload();
  await expect(page.locator('.game-player')).toContainText(name);
  const cookie = (await page.context().cookies()).find(cookie => cookie.name === 'itbox_game_player');
  expect(cookie?.httpOnly).toBe(true);
  const stranger = await browser.newPage({ baseURL: info.project.use.baseURL });
  try {
    await stranger.goto('/games/number-guessing');
    await expect(stranger.locator('.game-player')).toContainText('게스트');
    await expect(stranger.locator('.score-entry').filter({ hasText: name })).toContainText(comment);
  } finally {
    await stranger.close();
  }

  await page.goto('/games/typing');
  const player = page.locator('.game-player');
  await player.getByRole('button', { name: '이름 수정' }).click();
  const nameInput = player.getByLabel('플레이어 이름');
  await nameInput.fill('');
  await nameInput.pressSequentially(updated);
  await expect(page.locator('.typing .stats')).toContainText('오타 0');
  await player.getByRole('button', { name: '저장' }).click();
  await expect(player).toContainText(updated);
  await page.locator('h1').click();
  await page.keyboard.type('small steps make progress');
  await expect(heading).toHaveText('최종 기록 · 100 점');
  await expect(result.getByLabel('플레이어 이름')).toHaveValue(updated);
  await result.getByRole('button', { name: '건너뛰기' }).click();
  await expect(result.getByRole('button', { name: '저장' })).toHaveCount(0);
  const skipped = await request.get('/api/game-records?game=typing');
  expect(skipped.ok()).toBe(true);
  expect((await skipped.json()).scores).not.toEqual(expect.arrayContaining([expect.objectContaining({ name: updated })]));
});

test.describe('mobile localized results', () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 780 } });

  test('fits the comment form and translates it while a result is open', async ({ page }) => {
    await page.addInitScript(() => { Math.random = () => 0.5; });
    await page.goto('/games/number-guessing');
    await page.locator('.itbox-toolbar select').selectOption('ja');
    await page.locator('input[type="number"]').fill('51');
    await page.locator('input[type="number"]').press('Enter');
    await expect(page.locator('#game-result-title')).toHaveText('最終記録 · 1 回');
    await expect(page.locator('.game-round-result').getByLabel(/コメント/)).toBeVisible();
    await page.locator('.itbox-toolbar select').selectOption('zh');
    await expect(page.locator('#game-result-title')).toHaveText('最终成绩 · 1 次尝试');
    await expect(page.locator('.game-round-result').getByLabel(/单行留言/)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  });
});
