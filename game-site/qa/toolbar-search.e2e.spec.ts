import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 360, height: 780 } });

test('toolbar opens catalog search and preserves active home filters', async ({ page }) => {
  await page.goto('/games/orbit-runner');
  const search = page.locator('.itbox-toolbar .search-button');
  await search.click();
  const title = page.locator('#game-title-search');
  await expect(title).toBeFocused();
  await title.fill('오비트');
  await expect(page.locator('.game-card')).toHaveCount(1);
  await search.click();
  await expect(title).toBeFocused();
  await expect(title).toHaveValue('오비트');
});
