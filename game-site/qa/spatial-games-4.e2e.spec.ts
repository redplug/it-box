import { expect, test } from '@playwright/test';
import { spatialSolutions4 } from '../src/games/spatial/engine-4';

for (const [slug, moves] of Object.entries(spatialSolutions4)) {
  test(`${slug} solves from catalog and records its turns`, async ({ page }) => {
    await page.goto('/?dimension=3d');
    await page.locator(`a.game-card[href="/games/${slug}"]`).click();
    const game = page.locator('.spatial');
    await game.getByText('시작', { exact: true }).click();
    for (const action of moves) await game.locator('.moves').getByRole('button', { name: action, exact: true }).click();
    await expect(game.locator('strong').filter({ hasText: '완료' })).toBeVisible();
    await expect(page.locator('#game-result-title')).toContainText(String(moves.length));
    await game.getByText('새 게임').click();
    await expect(game.getByText('시작', { exact: true })).toBeVisible();
  });
}

test('batch four games fit 360px mobile width without page errors', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const slug of Object.keys(spatialSolutions4)) {
    await page.goto(`/games/${slug}`);
    await expect(page.locator('.spatial svg polygon').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  }
  expect(errors).toEqual([]);
});
