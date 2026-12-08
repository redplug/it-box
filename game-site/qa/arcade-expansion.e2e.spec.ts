import { test, expect } from '@playwright/test';

test('dimension filter survives reload and links to the 3D game', async ({ page }) => {
  await page.goto('/?dimension=3d');
  await expect(page.locator('.game-card')).toHaveCount(41);
  await page.reload();
  await page.locator('.game-card').first().click();
  await expect(page).toHaveURL(/orbit-runner/);
});

for (const slug of ['lights-out', 'sliding-puzzle', 'maze-escape', 'sequence-memory', 'code-breaker']) {
  test(slug + ' finishes a ranked round', async ({ page }) => {
    await page.addInitScript(() => {
      Math.random = () => 0.1;
    });
    await page.goto('/games/' + slug);
    const section = page
      .locator('section')
      .filter({ has: page.locator('h1') })
      .first();
    if (slug === 'lights-out') {
      for (const button of await page.locator('.puzzle .grid button').all()) await button.click();
    } else if (slug === 'sliding-puzzle') {
      const cells = page.locator('.puzzle .grid button');
      await expect(cells).toHaveCount(9);
      const start = (await cells.allInnerTexts()).map((v) => Number(v) || 0).join('');
      const queue = [{ board: start, path: [] as number[] }],
        seen = new Set([start]);
      let solution: number[] | undefined;
      for (let k = 0; k < queue.length; k++) {
        const { board, path } = queue[k];
        if (board === '123456780') {
          solution = path;
          break;
        }
        const blank = board.indexOf('0');
        for (const i of [blank - 3, blank + 3, blank - 1, blank + 1]) {
          if (
            i < 0 ||
            i > 8 ||
            Math.abs((i % 3) - (blank % 3)) + Math.abs(Math.floor(i / 3) - Math.floor(blank / 3)) !== 1
          )
            continue;
          const a = board.split('');
          [a[i], a[blank]] = [a[blank], a[i]];
          const next = a.join('');
          if (!seen.has(next)) {
            seen.add(next);
            queue.push({ board: next, path: [...path, i] });
          }
        }
      }
      expect(solution).toBeDefined();
      for (const index of solution!) await cells.nth(index).click();
    } else if (slug === 'maze-escape') {
      for (const i of [1, 2, 9, 16, 17, 18, 11, 4, 5, 6, 13, 20, 27, 34, 41, 48])
        await page.locator('.puzzle .grid button').nth(i).click();
    } else if (slug === 'sequence-memory') {
      await section.getByRole('button', { name: '시작' }).click();
      await section.getByRole('button', { name: '1', exact: true }).click();
      await section.getByRole('button', { name: '2', exact: true }).click();
    } else {
      for (let i = 0; i < 3; i++) await section.getByRole('button', { name: /🔴/ }).click();
    }
    await expect(page.locator('#game-result-title')).toBeVisible();
  });
}

test('Sudoku candidates, conflicts, checks, undo, redo and hint', async ({ page }) => {
  await page.goto('/games/sudoku');
  const board = page.locator('.sudoku');
  const cell = board.locator('.board button:not(.given)').first();
  await cell.click();
  await expect(board.locator('.peer').first()).toBeVisible();
  await board.getByText('후보 메모').click();
  await board.getByRole('button', { name: '1', exact: true }).click();
  await expect(cell.locator('small')).toHaveText('1');
  await board.getByText('후보 자동 채우기').click();
  await expect(board.locator('small').filter({ hasText: /\d/ }).nth(1)).toBeVisible();
  await board.getByText('후보 메모').click();
  const digit = await board.locator('.given.peer').first().innerText();
  await board.getByRole('button', { name: digit, exact: true }).click();
  await expect(cell).toHaveClass(/conflict/);
  await expect(board.locator('.same').first()).toBeVisible();
  await board.getByText('입력 검사').click();
  await expect(cell).toHaveClass(/wrong/);
  await board.getByText('되돌리기').click();
  await expect(cell.locator('small')).toHaveCount(1);
  await board.getByText('다시 적용').click();
  await expect(cell).toHaveClass(/conflict/);
  await board.getByText('힌트', { exact: true }).click();
  await expect(cell).not.toHaveClass(/conflict/);
  await expect(board.getByText(/빈칸 ·/)).toBeVisible();
});

test('2048 move controls and Sokoban practice history', async ({ page }) => {
  await page.goto('/games/2048');
  const section = page.locator('.game-2048');
  const initial = await section.locator('.board-2048').innerText();
  await section
    .locator('button:enabled')
    .filter({ hasText: /^[↑←↓→]$/ })
    .first()
    .click();
  await section.getByText('되돌리기 (연습 모드)').click();
  expect(await section.locator('.board-2048').innerText()).toBe(initial);
  await expect(section.getByText(/최고 타일/)).toBeVisible();
  await page.goto('/games/sokoban');
  const game = page.locator('.sokoban');
  await expect(game).toBeVisible();
  await page.keyboard.press('ArrowUp');
  await expect(game.locator('.stats strong').first()).toHaveText('1');
  await game.getByText('이동 기록 재생').click();
  await expect(game.locator('.stats strong').first()).toHaveText('1');
  await game.getByText('되돌리기').click();
  await expect(game.locator('.stats strong').first()).toHaveText('0');
});

test('number practice warns on duplicates and keeps practice out of rankings', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0.5;
  });
  await page.goto('/games/number-guessing');
  const input = page.locator('#number-guess');
  await input.fill('20');
  await input.press('Enter');
  await expect(page.getByText('남은 범위 · 21–100')).toBeVisible();
  await input.fill('20');
  await input.press('Enter');
  await expect(page.getByText('이미 시도한 숫자입니다.')).toBeVisible();
  await page.getByText(/중간값 연습/).click();
  await expect(input).toHaveValue('60');
  await input.fill('51');
  await input.press('Enter');
  await expect(page.locator('.number-game .message')).toContainText('정답');
  await expect(page.locator('#game-result-title')).toHaveCount(0);
  await page.goto('/games/number-baseball');
  await page.getByLabel('후보 메모').fill('123');
  await expect(page.getByLabel('후보 메모')).toHaveValue('123');
});

test('scoreboard filters, refreshes, downloads and copies ranked entries', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (text: string) => {
          document.body.dataset.copied = text;
          return Promise.resolve();
        },
      },
    }),
  );
  await page.route('**/api/game-records?game=lights-out', (route) =>
    route.fulfill({
      json: {
        scores: ['Alice', 'Bob'].map((name, i) => ({
          name,
          id: name,
          score: i + 1,
          comment: i ? '' : 'hello',
          createdAt: '2026-12-01T00:00:00Z',
        })),
      },
    }),
  );
  await page.goto('/games/lights-out');
  const board = page.locator('.game-scoreboard');
  await board.getByLabel('이름 검색').fill('Bob');
  await expect(board.locator('.score-entry')).toHaveCount(1);
  await board.getByLabel('코멘트 있는 기록').check();
  await expect(board.locator('.score-entry')).toHaveCount(0);
  await board.getByLabel('이름 검색').fill('');
  await board.getByText('새로고침').click();
  await expect(board.locator('.score-entry')).toContainText('Alice');
  const download = page.waitForEvent('download');
  await board.getByText('CSV 다운로드').click();
  expect((await download).suggestedFilename()).toBe('lights-out-scores.csv');
  await board.getByText('기록 복사').click();
  await expect(page.locator('body')).toHaveAttribute('data-copied', /Alice.*hello/);
});

test('catalog finds, sorts, reopens and shares filtered games', async ({ page }) => {
  await page.goto('/');
  const controls = page.locator('.catalog-controls').first();
  const cards = page.locator('section[aria-labelledby] .game-card');
  await controls.getByLabel('제목 검색').fill('불 끄기');
  await expect(cards).toHaveCount(1);
  await controls.getByLabel('설명 검색').fill('상하좌우');
  await controls.getByLabel('장르').selectOption('puzzle');
  await controls.getByLabel('점수판 지원').check();
  await controls.getByLabel('이름순').check();
  await expect(page).toHaveURL(/sort=1/);
  await page.reload();
  await expect(cards).toHaveCount(1);
  await controls.getByText('무작위 게임').click();
  await expect(page).toHaveURL(/lights-out$/);
  await page.goto('/');
  await page.getByText('마지막 게임 열기').click();
  await expect(page).toHaveURL(/lights-out$/);
});

test('common game actions work in place and navigate within 2D', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (text: string) => {
          document.body.dataset.copied = text;
          return Promise.resolve();
        },
      },
    }),
  );
  await page.goto('/games/lights-out');
  const actions = page.locator('.game-actions');
  await actions.getByText('집중 모드').click();
  await expect(page.locator('.sidebar')).toBeHidden();
  await actions.getByText('집중 모드').click();
  await actions.getByText('게임 주소 복사').click();
  await expect(page.locator('body')).toHaveAttribute('data-copied', /games\/lights-out$/);
  await actions.getByText('즐겨찾기').click();
  await expect(actions.getByText('즐겨찾기')).toHaveAttribute('aria-pressed', 'true');
  if (await page.evaluate(() => document.fullscreenEnabled)) {
    await actions.getByText('전체 화면').click();
    await expect(actions.getByText('전체 화면')).toHaveAttribute('aria-pressed', 'true');
    await actions.getByText('전체 화면').click();
  }
  await actions.getByText('같은 분류 다음 게임').click();
  await expect(page).toHaveURL(/games\/sliding-puzzle$/);
});

test('2048 marks the merge destination and Sokoban detects a trapped box after a swipe', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0.1;
  });
  await page.goto('/games/2048');
  await page.locator('.game-2048').getByRole('button', { name: '←', exact: true }).click();
  await expect(page.locator('.tile.merged')).toHaveText('4');
  await page.goto('/games/sokoban');
  const game = page.locator('.sokoban'),
    board = game.locator('.board');
  await expect(board).toBeVisible();
  await board.evaluate((node) => {
    for (const [type, y] of [
      ['touchstart', 100],
      ['touchend', 20],
    ] as const) {
      const event = new Event(type, { bubbles: true });
      Object.defineProperty(event, type === 'touchstart' ? 'touches' : 'changedTouches', {
        value: [{ clientX: 50, clientY: y }],
      });
      node.dispatchEvent(event);
    }
  });
  await expect(game.locator('.stats strong').first()).toHaveText('1');
  await page.keyboard.press('ArrowLeft');
  await expect(game.getByText(/밀 수 있는 방향/)).toContainText('↑');
  for (const key of ['Up', 'Up', 'Right', 'Up', 'Left', 'Left']) await page.keyboard.press('Arrow' + key);
  await expect(game.getByText('상자가 모서리에 갇혔습니다.')).toBeVisible();
});
