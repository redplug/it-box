import { expect, test } from '@playwright/test';

test('all thirty practice topics accept the mathematical result', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0.2;
  });
  await page.goto('/games/math-challenge');
  const game = page.locator('.math-challenge');
  const answers = [
    6, 0, 9, 3, 2, 9, 27, 3, 12, 18, 3, 3, 6, 3, 3, 9, 6, 6, 12, 24, 9, 12, 9, 27, 183, 303, 9, 51, 120, 21,
  ];
  await expect(game.locator('option')).toHaveCount(31);
  for (const [index, answer] of answers.entries()) {
    await game.locator('select').selectOption(String(index));
    await game.getByRole('spinbutton').fill(String(answer));
    await game.getByText('확인', { exact: true }).click();
    await expect(game.getByRole('status')).toHaveText('✓ 정답 · ' + answer);
    await expect(game.getByText('문제 1/10 · 점수 1')).toBeVisible();
  }
});

test('ranked mixed round counts correct answers once and displays the final result', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  await page.goto('/games/math-challenge');
  const game = page.locator('.math-challenge');
  const answers = [99, 0, 1, 1, 0, 1, 1, 1, 4, 6];
  for (const [index, answer] of answers.entries()) {
    await game.getByRole('spinbutton').fill(String(answer));
    await game.getByText('확인', { exact: true }).click();
    if (index === 0) await expect(game.getByRole('status')).toHaveText('✗ 정답 · 2');
    if (index < 9) await game.getByText('다음 문제').click();
  }
  await expect(page.locator('#game-result-title')).toContainText('9');
});
