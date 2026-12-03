import { expect, test } from '@playwright/test';
const solutions: Record<string, string[]> = {
  'tower-transfer': 'ACABCBACBABCAC'.split(''),
  'lunar-descent': '↓↓↓▲▲↓'.split(''),
  'glacier-slide': ['↓', '→'],
  'die-stamps': ['→', '↓', '←'],
  'fossil-strata': ['1', '5', '5'],
  'gear-cascade': 'AAABBBCC'.split(''),
  'skyline-carver': ['1', '1', '3', '4', '4'],
  'torque-lab': ['↔', '↔', '⚖', '↔', '⚖', '↔', '↔', '↔', '＋', '⚖'],
  'knight-islands': ['8', '15', '24', '17'],
  'stack-dock': Array(6).fill('▼'),
};
for (const [slug, actions] of Object.entries(solutions)) {
  test(slug + ' is playable from the 3D catalog to a ranked finish', async ({ page }) => {
    if (slug === 'fossil-strata')
      await page.addInitScript(() => {
        Math.random = () => 0.5;
      });
    if (slug === 'stack-dock') {
      await page.clock.install();
      await page.clock.pauseAt(new Date(Date.now() + 1000));
    }
    await page.goto('/?dimension=3d');
    await page.locator('a.game-card[href="/games/' + slug + '"]').click();
    const game = page.locator('.spatial');
    await expect(game.locator('svg polygon').first()).toBeVisible();
    const before = await game.locator('svg').innerHTML();
    await game.getByText('시점 회전').click();
    expect(await game.locator('svg').innerHTML()).not.toBe(before);
    await game.getByText('시작', { exact: true }).click();
    for (const key of actions) await game.locator('.moves').getByRole('button', { name: key, exact: true }).click();
    await expect(game.getByText('완료', { exact: true })).toBeVisible();
    await expect(page.locator('#game-result-title')).toContainText(String(slug === 'stack-dock' ? 6 : actions.length));
    await game.getByText('새 게임').click();
    await expect(game.getByText('시작', { exact: true })).toBeVisible();
  });
}

test('mobile failed landing can restart and switch to another 3D game', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/games/lunar-descent');
  const game = page.locator('.spatial');
  await game.getByText('시작', {exact:true}).click();
  for(let i=0;i<4;i++) await game.getByRole('button',{name:'↓',exact:true}).click();
  await expect(game.getByText('실패',{exact:true})).toBeVisible();
  await expect(page.locator('#game-result-title')).toHaveCount(0);
  await game.getByText('새 게임').click();
  await page.locator('.game-actions').getByText('같은 분류 다음 게임').click();
  await expect(game.locator('h1')).toHaveText('빙하 활주');
  await game.getByText('시작',{exact:true}).click();
  await expect(game.locator('.moves button')).toHaveCount(4);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  expect(errors).toEqual([]);
});
