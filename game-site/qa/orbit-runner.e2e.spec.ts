import { expect, test } from '@playwright/test';

test('groups games, draws a changing scene, pauses, and reports distance', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  const three = page.getByRole('region', { name: '3D 게임' });
  const two = page.getByRole('region', { name: '2D 게임' });
  await expect(three.locator('.game-card')).toHaveCount(11);
  await expect(two.locator('.game-card')).toHaveCount(22);
  await expect(page.locator('.game-menu-group').filter({ hasText: '3D 게임' }).getByRole('link')).toHaveCount(11);
  await three.getByRole('link', { name: /오비트 러너/ }).click();
  await expect(page).toHaveTitle(/오비트 러너/);
  const canvas = page.locator('canvas');
  const scene = () => canvas.evaluate((node: HTMLCanvasElement) => node.toDataURL());
  const before = await scene();
  await page.getByRole('button', { name: '출발' }).click();
  await page.clock.runFor(1200);
  expect(await scene()).not.toBe(before);
  await page.keyboard.press('Escape');
  const distance = await page.getByTestId('orbit-distance').innerText();
  await page.clock.runFor(2000);
  await expect(page.getByTestId('orbit-distance')).toHaveText(distance);
  await page.getByRole('button', { name: '계속 달리기' }).click();
  await page.clock.runFor(3400);
  await expect(page.locator('#game-result-title')).toHaveText('최종 기록 · 72 m');
  await expect(page.getByRole('heading', { name: '상위 10개 기록' })).toBeVisible();
});

test.describe('touch', () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 780 } });

  test('avoids the first obstacle and keeps the Japanese and Chinese controls on screen', async ({ page }) => {
    await page.clock.install();
    await page.addInitScript(() => { Math.random = () => 0; });
    await page.goto('/games/orbit-runner');
    const picker = page.locator('.itbox-toolbar select');
    await picker.selectOption('ja');
    await page.getByRole('button', { name: 'スタート' }).tap();
    await page.getByRole('button', { name: '右へ移動' }).tap();
    await page.clock.runFor(4200);
    await expect(page.locator('#game-result-title')).toHaveCount(0);
    expect(Number.parseInt(await page.getByTestId('orbit-distance').innerText())).toBeGreaterThan(72);
    await picker.selectOption('zh');
    await expect(page.getByRole('heading', { name: '轨道跑者' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  });
});
