import { expect, test } from '@playwright/test';

const skillGames = [
  'curling-stone',
  'tightrope',
  'wind-archery',
  'ski-jump',
  'slice-master',
] as const;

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
      for (let i = 0; i < 3; i++) {
        const throwBtn = page.getByRole('button', { name: '투구' });
        await expect(throwBtn).toBeEnabled({ timeout: 10000 });
        await throwBtn.click();
      }
    } else if (slug === 'tightrope') {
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
        await page.getByRole('button', { name: '자르기' }).click();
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
    await page.getByRole('button', { name: '자르기' }).click();
    if (i < 4) await page.getByRole('button', { name: '다음 도형' }).click();
  }

  await expect(page.locator('#game-result-title')).toBeVisible();
  await page.locator('.game-round-result input').first().fill('테스터');
  await page.getByRole('button', { name: '저장' }).click();
  await expect(page.getByText('42위 / 전체 100개')).toBeVisible();
});
