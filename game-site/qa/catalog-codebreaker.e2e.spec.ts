import { expect, test } from '@playwright/test';

test('catalog favorites, discovery, reset, count and compact view', async ({ page }) => {
  await page.goto('/games/sudoku');
  await page.locator('.game-actions').getByText('즐겨찾기').click();
  await page.goto('/');
  const count = page.locator('.home-page output');
  const cards = page.locator('section[aria-labelledby] .game-card');
  await expect(cards.first()).toBeVisible();
  const total = await cards.count();
  await expect(count).toHaveText('검색 결과 · ' + total);
  await page.getByLabel('즐겨찾기만').check();
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText('스도쿠');
  await page.getByLabel('최근 게임 숨기기').check();
  await expect(count).toHaveText('검색 결과 · 0');
  await page.getByText('검색 조건 초기화').click();
  await expect(cards).toHaveCount(total);
  await page.getByLabel('간단히 보기').check();
  await expect(cards.first().locator('.card-description')).toBeHidden();
  await expect(cards.first().locator('.card-title')).toBeVisible();
  await page.getByLabel('간단히 보기').uncheck();
  await expect(cards.first().locator('.card-description')).toBeVisible();
});

test('code breaker keyboard, undo, attempts, candidate notes and numeric display', async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => 0; });
  await page.goto('/games/code-breaker');
  const game = page.locator('section[tabindex="0"]');
  await game.focus();
  await page.keyboard.press('2');
  await expect(game.locator('[aria-live]')).toHaveText('🟡');
  await game.getByText('마지막 색 지우기').click();
  await expect(game.locator('[aria-live]')).toHaveText('· · ·');
  await game.getByLabel('숫자로 표시').check();
  const note = game.getByRole('group').getByRole('checkbox').nth(2);
  await note.check();
  await expect(note).toBeChecked();
  await game.focus();
  await page.keyboard.type('234');
  await expect(game.locator('ol li')).toContainText('2 3 4');
  await expect(game.getByText('남은 시도 · 9')).toBeVisible();
  await game.getByText('새 게임').click();
  await expect(note).not.toBeChecked();
  await expect(game.getByText('남은 시도 · 10')).toBeVisible();
});
