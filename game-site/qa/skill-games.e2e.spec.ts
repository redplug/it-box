import { expect, test } from '@playwright/test';

const skillGames = [
  'curling-stone',
  'tightrope',
  'wind-archery',
  'ski-jump',
  'slice-master',
] as const;

test.beforeEach(async ({ page }) => {
  await page.route('**/_vercel/**', (route) => route.fulfill({ status: 204, body: '' }));
});

for (const slug of skillGames) {
  test(`${slug} plays a round at 360x780 without horizontal scroll or console errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto(`/games/${slug}`);
    await expect(page.locator('.skill-arena canvas')).toBeVisible();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);

    await page.locator('.skill-overlay button').click();

    if (slug === 'curling-stone') {
      const canvasBox = await page.locator('.skill-arena canvas').boundingBox();
      expect(canvasBox).not.toBeNull();
      // Dragging downward cancels throw
      await page.mouse.move(canvasBox!.x + canvasBox!.width / 2, canvasBox!.y + canvasBox!.height * 0.4);
      await page.mouse.down();
      await page.mouse.move(canvasBox!.x + canvasBox!.width / 2, canvasBox!.y + canvasBox!.height * 0.7);
      await page.mouse.up();
      await expect(page.locator('.skill-hud')).toContainText('0/3');

      // Dragging upward with 30px horizontal drift throws
      await page.mouse.move(canvasBox!.x + canvasBox!.width / 2, canvasBox!.y + canvasBox!.height * 0.7);
      await page.mouse.down();
      await page.mouse.move(canvasBox!.x + canvasBox!.width / 2 + 30, canvasBox!.y + canvasBox!.height * 0.3);
      await page.mouse.up();

      for (let i = 1; i < 3; i++) {
        const throwBtn = page.getByRole('button', { name: '투구' });
        await expect(throwBtn).toBeEnabled({ timeout: 10000 });
        await throwBtn.click();
      }
    } else if (slug === 'tightrope') {
      const leftBtn = page.locator('.skill-actions button').first();
      const rightBtn = page.locator('.skill-actions button').last();
      await expect(leftBtn).toBeVisible();
      await expect(rightBtn).toBeVisible();
      const leftBox = await leftBtn.boundingBox();
      const rightBox = await rightBtn.boundingBox();
      expect(leftBox).not.toBeNull();
      expect(rightBox).not.toBeNull();
      expect(leftBox!.y + leftBox!.height).toBeLessThanOrEqual(780);
      expect(rightBox!.y + rightBox!.height).toBeLessThanOrEqual(780);
      // Wait for gusts to topple the walker
      await expect(page.locator('#game-result-title')).toBeVisible({ timeout: 15000 });
    } else if (slug === 'wind-archery') {
      const shootBtn = page.getByRole('button', { name: '발사' });
      for (let i = 0; i < 5; i++) {
        await shootBtn.click();
      }
    } else if (slug === 'ski-jump') {
      await expect(page.locator('#game-result-title')).toBeVisible({ timeout: 15000 });
    } else if (slug === 'slice-master') {
      for (let i = 0; i < 5; i++) {
        const cutBtn = page.getByRole('button', { name: '자르기' });
        await expect(cutBtn).toBeDisabled();
        await page.keyboard.press('ArrowLeft');
        await expect(cutBtn).toBeEnabled();
        await cutBtn.click();
        if (i < 4) await page.getByRole('button', { name: '다음 도형' }).click();
      }
    }

    await expect(page.locator('#game-result-title')).toBeVisible({ timeout: 15000 });
    expect(errors).toEqual([]);
  });
}

test('shows all-time rank outside top 10 with mocked /api/game-records', async ({ page }) => {
  await page.route('**/api/game-records*', async (route) => {
    const method = route.request().method();
    if (method === 'GET') {
      await route.fulfill({ json: { scores: [] } });
      return;
    }
    if (method === 'POST') {
      await route.fulfill({
        json: {
          ranked: false,
          rank: 42,
          total: 100,
          name: '테스터',
          scores: [],
        },
      });
      return;
    }
    await route.continue();
  });

  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/games/slice-master');
  await page.locator('.skill-overlay button').click();
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('ArrowLeft');
    await page.getByRole('button', { name: '자르기' }).click();
    if (i < 4) await page.getByRole('button', { name: '다음 도형' }).click();
  }

  await expect(page.locator('#game-result-title')).toBeVisible();
  await page.locator('.game-round-result input').first().fill('테스터');
  await page.getByRole('button', { name: '저장' }).click();
  await expect(page.getByText('42위 / 전체 100개')).toBeVisible();
});
