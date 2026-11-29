import { expect, test } from '@playwright/test';

test('tool guide follows the language picker and tool navigation', async ({ page }) => {
  await page.goto('/line-numberer');
  const guide = page.locator('.tool-usage-guide');
  await expect(guide).toHaveAttribute('lang', 'ko');
  const koreanPurpose = await guide.locator('.purpose').innerText();
  await page.locator('.c-select-input').filter({ hasText: '한국어' }).click();
  await page.locator('.c-select-dropdown-option').getByText('日本語', { exact: true }).click();
  await expect(guide).toHaveAttribute('lang', 'ja');
  await expect(guide.getByRole('heading', { level: 2 })).toHaveText('このツールを安全に使うには');
  await expect(guide.locator('.purpose')).not.toHaveText(koreanPurpose);
  const lineNumberingPurpose = await guide.locator('.purpose').innerText();

  await page.getByRole('button', { name: /検索/ }).first().click();
  await page.locator('.palette-modal input').fill('テキストの反転');
  await page.getByRole('option').filter({ hasText: 'テキストの反転' }).first().click();
  await expect(page).toHaveURL(/\/grapheme-reverser$/);
  await expect(guide).toHaveAttribute('lang', 'ja');
  await expect(guide.locator('.purpose')).not.toHaveText(lineNumberingPurpose);
  await page.reload();
  await expect(guide).toHaveAttribute('lang', 'ja');
});

test('Korean guide remains usable when the selected translation fails to load', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('locale', 'en'));
  const failedChunk = page.waitForEvent('requestfailed', {
    predicate: request => request.url().includes('/tool-guide-en'),
  });
  await page.route('**/*tool-guide-en*', route => route.abort());
  await page.goto('/line-numberer');
  await failedChunk;
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  const guide = page.locator('.tool-usage-guide');
  await expect(guide).toHaveAttribute('lang', 'ko');
  await expect(guide.getByRole('heading', { level: 2 })).toHaveText('이 도구를 안전하게 사용하는 방법');
  await expect(guide.locator('.purpose')).toContainText('줄 번호');
});
