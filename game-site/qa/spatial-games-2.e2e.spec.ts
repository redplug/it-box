import { expect, test } from '@playwright/test';
import { spatialSolutions } from '../src/games/spatial/engine-2';

for (const [slug, actions] of Object.entries(spatialSolutions)) {
  test(`${slug} solves from catalog and records its turns`, async ({ page }) => {
    await page.goto('/?dimension=3d');
    await page.locator(`a.game-card[href="/games/${slug}"]`).click();
    const game = page.locator('.spatial');
    const before = await game.locator('svg').innerHTML();
    await game.getByText('시점 회전').click();
    expect(await game.locator('svg').innerHTML()).not.toBe(before);
    await game.getByText('시작', { exact: true }).click();
    for (const key of actions) await game.locator('.moves').getByRole('button', { name: key, exact: true }).click();
    await expect(game.getByText('완료', { exact: true })).toBeVisible();
    await expect(page.locator('#game-result-title')).toContainText(String(actions.length));
    await game.getByText('새 게임').click();
    await expect(game.getByText('시작', { exact: true })).toBeVisible();
  });
}

test('two new games fit mobile width without page errors', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const slug of ['laser-relay', 'ball-sort']) {
    await page.goto(`/games/${slug}`);
    await expect(page.locator('.spatial svg polygon').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  }
  expect(errors).toEqual([]);
});
