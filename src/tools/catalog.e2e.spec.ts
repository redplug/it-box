import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

for (const locale of ['ko', 'en', 'ja', 'zh']) {
  test(`all catalog entries open with matching titles in ${locale}`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.addInitScript(lang => localStorage.setItem('locale', lang), locale);
    await page.goto('/');
    const cards = page.locator('.grid-wrapper a.decoration-none');
    await expect(cards.first()).toBeVisible();
    const catalog = await cards.evaluateAll(links => Object.fromEntries(links.map(link => [
      link.getAttribute('href')!, link.querySelector('.truncat')!.textContent!.trim(),
    ])));
    const coverage = readFileSync('docs/tool-coverage.tsv', 'utf8').trim().split('\n').slice(1);
    expect(Object.keys(catalog).sort()).toEqual(coverage.map(row => row.split('\t')[0]));
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const [path, title] of Object.entries(catalog)) {
      await test.step(path, async () => {
        await page.goto(path);
        const heading = page.locator('.tool-header h1');
        await expect(heading).toBeVisible();
        expect.soft(await heading.innerText(), path).toBe(title);
        expect.soft(title, path).not.toMatch(/^tools\./);
        await expect.soft(page.locator('html'), path).toHaveAttribute('lang', locale);
        await expect.soft(page, path).toHaveTitle(`${title} - it-box`);
        expect.soft(errors.splice(0), path).toEqual([]);
      });
    }
  });
}

test('Japanese and Simplified Chinese are selectable and persist on reload', async ({ page }) => {
  await page.goto('/');
  const selector = page.locator('.c-select-input');
  const heading = page.locator('#home-introduction-title');
  await selector.filter({ hasText: '한국어' }).click();
  await page.locator('.c-select-dropdown-option').getByText('日本語', { exact: true }).click();
  await expect(heading).toHaveText('日々の開発に使えるオンラインツール');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
  await page.reload();
  await expect(selector.filter({ hasText: '日本語' })).toBeVisible();
  await page.goto('/csv-to-json');
  await expect(page.getByTestId('sample')).toHaveText('例を読み込む');
  await page.goto('/');
  await selector.filter({ hasText: '日本語' }).click();
  await page.locator('.c-select-dropdown-option').getByText('中文', { exact: true }).click();
  await expect(heading).toHaveText('日常开发在线工具');
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh');
  await page.reload();
  await expect(selector.filter({ hasText: '中文' })).toBeVisible();
  await page.goto('/csv-to-json');
  await expect(page.getByTestId('sample')).toHaveText('加载示例');
  await page.getByTestId('sample').click();
  await expect(page.getByTestId('area-content')).toContainText('Ada');
});
