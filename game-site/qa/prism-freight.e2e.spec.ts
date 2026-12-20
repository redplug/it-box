import { expect, test } from '@playwright/test';
import { games, isInternalGame } from '../src/games/registry';
import { getSiteMetadata } from '../src/composables/useGameLocale';

const route = '/games/prism-freight';

test('wins with the keyboard and undoes a different stage', async ({ page }) => {
  await page.goto(route);
  const station = page.getByTestId('station');
  await station.first().focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowDown');
  await expect(station.nth(1)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('status')).toContainText('최소 이동');
  await expect(page.getByTestId('best')).toHaveText('1');
  await expect(station.nth(3)).toHaveAttribute('aria-disabled', 'true');
  await station.nth(3).dispatchEvent('click');
  await expect(page.getByTestId('moves')).toHaveText('1');
  await page.getByRole('button', { name: '다음 스테이지' }).click();
  await expect(page.getByTestId('moves')).toHaveText('0');
  await station.nth(1).click();
  await station.first().click();
  await expect(page.getByTestId('moves')).toHaveText('1');
  await page.getByRole('button', { name: '되돌리기' }).click();
  await expect(page.getByTestId('moves')).toHaveText('0');
  await expect(station.nth(1).locator('.amount')).toHaveText('2 / 0');
  await page.reload();
  await expect(page.getByTestId('best')).toHaveText('—');
  await expect(page.getByTestId('moves')).toHaveText('0');
});

test.describe('touch viewport', () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 780 } });
  test('touch controls fit and Japanese and Chinese persist', async ({ page }) => {
    await page.goto('/');
    const picker = page.locator('.itbox-toolbar select');
    for (const [locale, title] of [['ja', 'プリズム配送'], ['zh', '棱镜配送']]) {
      await picker.selectOption(locale);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await page.locator('.game-card').filter({ hasText: title }).tap();
      await expect(page.getByRole('heading', { name: title })).toBeVisible();
      const station = page.getByTestId('station');
      await expect.poll(async () => (await station.first().boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await station.first().tap();
      await station.nth(2).tap();
      await expect(page.getByTestId('moves')).toHaveText('0');
      await station.nth(1).tap();
      await expect(page.getByTestId('moves')).toHaveText('1');
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
      await page.goto('/');
    }
    await page.locator('.itbox-toolbar .navbar-buttons').getByRole('button').tap();
    await expect(page.locator('html')).toHaveClass(/light-theme/);
  });
});

for (const language of ['ja', 'zh'] as const) {
  test(`every game opens with localized route metadata in ${language}`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.addInitScript(lang => localStorage.setItem('game-site:locale', lang), language);
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const game of games.filter(isInternalGame)) {
      await page.goto(`/games/${game.slug}`);
      await expect(page).toHaveTitle(getSiteMetadata(language, game.slug).title);
      const title = page.locator('.page-content').getByRole('heading', { level: 1 }).or(page.locator('.page-content').getByRole('heading', { level: 2 })).first();
      await expect(title).toBeVisible();
      await expect(title).not.toHaveText(/[가-힣]/);
    }
    expect(errors).toEqual([]);
  });
}

test('completes all five stages and can restart the final stage', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('game-site:locale', 'en'));
  await page.goto(route);
  const station = page.getByTestId('station');
  const expectedMoves = [1, 4, 5, 10, 10];
  for (let stage = 0; stage < expectedMoves.length; stage++) {
    const values = (await station.locator('.amount').allTextContents()).map(amount => amount.split('/').map(Number));
    for (let i = 0; i < values.length - 1; i++) {
      while (values[i][0] > values[i][1]) {
        await station.nth(i).click();
        await station.nth(i + 1).click();
        values[i][0]--;
        values[i + 1][0]++;
      }
      while (values[i][0] < values[i][1]) {
        const source = values.findIndex(([amount], index) => index > i && amount > 0);
        expect(source).toBeGreaterThan(i);
        for (let j = source; j > i; j--) {
          await station.nth(j).click();
          await station.nth(j - 1).click();
        }
        values[source][0]--;
        values[i][0]++;
      }
    }
    await expect(page.getByTestId('moves')).toHaveText(String(expectedMoves[stage]));
    await expect(page.getByTestId('status')).toContainText('fewest moves');
    if (stage < expectedMoves.length - 1) {
      await page.getByRole('button', { name: 'Next stage' }).click();
    }
  }
  await expect(page.getByTestId('status')).toContainText('Final stage complete');
  await expect(page.locator('#game-result-title')).toHaveText('Final score · 30 moves');
  await page.getByRole('button', { name: 'Restart' }).click();
  await expect(page.getByTestId('moves')).toHaveText('0');
  await expect(page.getByTestId('status')).toContainText('Choose a station');
});
