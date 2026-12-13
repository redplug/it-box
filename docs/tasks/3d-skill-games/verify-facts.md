## requirements
## this round (우선)
# 3회차 꼭 고칠 문제 (경로는 game-site/src/games/skill/)
1. curling/CurlingStone.vue onPointerMove 좌우 감도: 360x780(canvas 약 328x288)에서 위로 60~130px 끌며 좌우 30px 어긋나면 돌이 장외(30000mm). 수정 기준: 위로 60~130px 모든 길이 x 좌우 ±30px 에서 돌이 시트 안(|x|<2, 벌점 아님). 권장: 방향각을 좌우 px에 작게 비례(예: angle = dxPx/30 * 2도, 최대 ±8도)하고 세기는 세로 길이로. 컴포넌트에서 매핑을 engine.ts 순수 함수로 옮기고 위 조건 전체를 vitest로 검사.
2. ski/scene.ts: 비행 중(도약 후 3~9.5초) 선수 머리·몸통이 "비거리" HUD(좌상단) 뒤에 가려짐. 카메라를 바꿔 비행·착지 내내 선수 전체가 HUD 아래 영역(canvas y >= 56px)에 보이게. 순수 투영 함수로 분리해 전 비행 구간을 vitest로 검사.


# 실력형 3D 게임 5종 (기록 등수 경쟁)

## 목표 (Why)
지금 game.it-box.dev의 3D 게임은 대부분 고정 퍼즐(이동 수 기록)이라 동점이 많아 기록 경쟁이 약하다. 내 기록이 남들 기록 중 몇 등인지 보이는 실력형 3D 게임을 추가한다. (Why는 기획 추정, 사용자 restate 승인)

## 대상 (Who)
game.it-box.dev 방문자.

## 진행 순서
1. 기존 게임 전체(`game-site/src/games/registry.ts`)를 분석해 새 3D 게임 5종 검토서를 `docs/tasks/3d-skill-games/review.md`에 쓴다. 게임별: 규칙, 점수 단위·분해능, 기존 게임과 겹치지 않는 근거, 구현 방식·난이도, 필요한 의존성.
2. **검토서를 사용자에게 보여 주고 멈춘다.** 승인한 게임만 만든다. 이 승인은 사용자만 할 수 있는 결정이다.
3. 승인분을 개발하고 game.it-box.dev에 배포한다.

## 제약
- 기존 게임과 규칙이 겹치지 않는다.
- 점수는 거리·ms·정밀도처럼 잘게 갈린다(동점 드묾).
- 모바일 360px 지원.
- 새 의존성(three.js 등)은 기본으로 쓰지 않는다. 필요하면 검토서에 이유를 적고 승인받는다.

## 하지 않을 것 (Out of scope)
- 게임을 가로지르는 통합 랭킹 화면
- 로그인·계정
- 부정 기록 방지 강화
- 기존 게임 규칙 변경
- it-box.dev 본 사이트 변경

## 완료 기준
- 검토서에 5종이 위 항목대로 비교돼 있다.
- 승인한 게임이 끝나면 내 기록의 전체 등수(N등)가 보이고, 상위 10 밖이어도 보인다.
- 승인한 게임이 레지스트리·4개 언어 제목/설명·점수 규칙·아이콘·사이트맵에 등록되고 e2e 통과, 360px에서 가로 스크롤·콘솔 오류 없음.
- game.it-box.dev 운영 배포 후 노출 확인.

```gate
test -f docs/tasks/3d-skill-games/review.md
cd game-site && npx -y pnpm@9.11.0 test
cd game-site && npx -y pnpm@9.11.0 build
```


# 분석

| 요구 | 산출물 |
|---|---|
| 게임 5종 (review.md) | game-site/src/games/skill/{types.ts, skill.css, curling-stone, tightrope, wind-archery, ski-jump, slice-master}/ (engine.ts, engine.test.ts, scene.ts, *.vue) |
| 전체 등수 | server/game-records.js, api/game-records.js, useGameRecords.ts, GameScoreboard.vue, gameRecordCopy.ts, qa/game-records.api.integration.mjs |
| 등록 | registry.ts, useGameLocale.ts(4개 언어), score-rules.mjs(+d.mts), GameIcon.vue, Home.vue genre(), public/sitemap.xml |
| e2e | qa/skill-games.e2e.spec.ts 신규, 게임 수를 세는 기존 spec(3D 21 -> 26 등) 갱신 |

영향: 기존 게임 점수 저장 동작은 바뀌면 안 됨(rule.rank 없는 게임). preview/production 키 분리 유지.
범위 밖: 통합 랭킹, 로그인, 부정 방지, 기존 규칙 변경, it-box.dev 본 사이트.
화면 작업: 있음.


## verified head
HEAD: b240935c4de8f131c500d5f13d44ab9df73a15c5
Both verify-review.md and verify-qa.md must end with `HEAD: b240935c4de8f131c500d5f13d44ab9df73a15c5`.

## diff
 game-site/public/sitemap.xml                       |   5 +
 game-site/qa/arcade-expansion.e2e.spec.ts          |   2 +-
 game-site/qa/game-records.api.integration.mjs      |  15 ++
 game-site/qa/orbit-runner.e2e.spec.ts              |   4 +-
 game-site/qa/skill-games.e2e.spec.ts               | 124 ++++++++++
 game-site/server/game-records.js                   |  37 ++-
 game-site/server/game-records.test.ts              | 112 +++++++++
 game-site/src/components/GameIcon.vue              |   5 +
 game-site/src/components/GameScoreboard.vue        |  14 +-
 game-site/src/composables/gameRecordCopy.ts        |  16 +-
 game-site/src/composables/useGameLocale.ts         |  40 ++++
 game-site/src/composables/useGameRecords.ts        |   2 +
 game-site/src/games/registry.ts                    |  35 +++
 game-site/src/games/score-rules.d.mts              |   3 +-
 game-site/src/games/score-rules.mjs                |   5 +
 game-site/src/games/skill/archery/WindArchery.vue  | 223 +++++++++++++++++
 game-site/src/games/skill/archery/engine.test.ts   |  32 +++
 game-site/src/games/skill/archery/engine.ts        |  90 +++++++
 game-site/src/games/skill/curling/CurlingStone.vue | 243 +++++++++++++++++++
 game-site/src/games/skill/curling/engine.test.ts   |  92 +++++++
 game-site/src/games/skill/curling/engine.ts        | 185 ++++++++++++++
 game-site/src/games/skill/ski/SkiJump.vue          | 199 ++++++++++++++++
 game-site/src/games/skill/ski/engine.test.ts       |  59 +++++
 game-site/src/games/skill/ski/engine.ts            | 126 ++++++++++
 game-site/src/games/skill/ski/scene.ts             |  43 +++-
 game-site/src/games/skill/skill.css                |   2 +-
 game-site/src/games/skill/slice/SliceMaster.vue    | 265 +++++++++++++++++++++
 game-site/src/games/skill/slice/engine.test.ts     |  71 ++++++
 game-site/src/games/skill/slice/engine.ts          | 165 +++++++++++++
 game-site/src/games/skill/slice/scene.ts           |   3 +-
 game-site/src/games/skill/tightrope/Tightrope.vue  | 213 +++++++++++++++++
 game-site/src/games/skill/tightrope/engine.test.ts |  29 +++
 game-site/src/games/skill/tightrope/engine.ts      |  63 +++++
 game-site/src/games/spatial/engine-2.test.ts       |   2 +-
 game-site/src/games/spatial/engine-3.test.ts       |   2 +-
 game-site/src/games/spatial/engine-4.test.ts       |   2 +-
 game-site/src/pages/Home.vue                       |   2 +-
 37 files changed, 2499 insertions(+), 31 deletions(-)


diff 생략: 파일별로 직접 읽을 것
diff --git a/game-site/public/sitemap.xml b/game-site/public/sitemap.xml
index 2439d51..9daba90 100644
--- a/game-site/public/sitemap.xml
+++ b/game-site/public/sitemap.xml
@@ -17,6 +17,11 @@
   </url>
   <url><loc>https://game.it-box.dev/games/prism-freight</loc></url>
   <url><loc>https://game.it-box.dev/games/orbit-runner</loc></url>
+  <url><loc>https://game.it-box.dev/games/curling-stone</loc></url>
+  <url><loc>https://game.it-box.dev/games/tightrope</loc></url>
+  <url><loc>https://game.it-box.dev/games/wind-archery</loc></url>
+  <url><loc>https://game.it-box.dev/games/ski-jump</loc></url>
+  <url><loc>https://game.it-box.dev/games/slice-master</loc></url>
   <url><loc>https://game.it-box.dev/games/lights-out</loc></url>
   <url><loc>https://game.it-box.dev/games/sliding-puzzle</loc></url>
   <url><loc>https://game.it-box.dev/games/maze-escape</loc></url>
diff --git a/game-site/qa/arcade-expansion.e2e.spec.ts b/game-site/qa/arcade-expansion.e2e.spec.ts
index 88f4227..dcba592 100644
--- a/game-site/qa/arcade-expansion.e2e.spec.ts
+++ b/game-site/qa/arcade-expansion.e2e.spec.ts
@@ -2,7 +2,7 @@ import { test, expect } from '@playwright/test';
 
 test('dimension filter survives reload and links to the 3D game', async ({ page }) => {
   await page.goto('/?dimension=3d');
-  await expect(page.locator('.game-card')).toHaveCount(41);
+  await expect(page.locator('.game-card')).toHaveCount(46);
   await page.reload();
   await page.locator('.game-card').first().click();
   await expect(page).toHaveURL(/orbit-runner/);
diff --git a/game-site/qa/game-records.api.integration.mjs b/game-site/qa/game-records.api.integration.mjs
index 95c2e11..e6d8d57 100644
--- a/game-site/qa/game-records.api.integration.mjs
+++ b/game-site/qa/game-records.api.integration.mjs
@@ -78,9 +78,24 @@ test('validates requests, persists player and records, and atomically keeps the
     assert.deepEqual((await request('GET', 'snake')).data.scores.map(item => item.score), [12, 11, 10, 9, 8, 7, 6, 5, 4, 3]);
     const limited = await Promise.all(Array.from({ length: 11 }, () => request('POST', 'snake', entry(1), first.session)));
     assert.equal(limited.filter(response => response.status === 429).length, 1);
+
+    const rankEntries = await Promise.all(Array.from({ length: 10 }, (_, index) => request('POST', 'tightrope', entry(1000 + index * 100))));
+    assert.ok(rankEntries.every(response => response.status === 200));
+    const outsideRank = await request('POST', 'tightrope', entry(500));
+    assert.equal(outsideRank.data.ranked, false);
+    assert.equal(outsideRank.data.rank, 11);
+    assert.equal(outsideRank.data.total, 11);
+    const tie = entry(1500);
+    const tieRes = await request('POST', 'tightrope', tie);
+    assert.equal(tieRes.data.rank, 5);
+    assert.equal(tieRes.data.total, 12);
+    const dupRes = await request('POST', 'tightrope', tie);
+    assert.equal(dupRes.data.rank, 5);
+    assert.equal(dupRes.data.total, 12);
   } finally {
     await Promise.all([
       ...Array.from(games, game => db(['DEL', storage.board(game)])),
+      ...Array.from(games, game => db(['DEL', storage.rank(game)])),
       ...Array.from(players).flatMap(player => [db(['DEL', storage.player(player)]), db(['DEL', storage.limit(player)])]),
     ]);
   }
diff --git a/game-site/qa/orbit-runner.e2e.spec.ts b/game-site/qa/orbit-runner.e2e.spec.ts
index 1e0f0a7..0f4cf5d 100644
--- a/game-site/qa/orbit-runner.e2e.spec.ts
+++ b/game-site/qa/orbit-runner.e2e.spec.ts
@@ -5,9 +5,9 @@ test('groups games, draws a changing scene, pauses, and reports distance', async
   await page.goto('/');
   const three = page.getByRole('region', { name: '3D 게임' });
   const two = page.getByRole('region', { name: '2D 게임' });
-  await expect(three.locator('.game-card')).toHaveCount(21);
+  await expect(three.locator('.game-card')).toHaveCount(46);
   await expect(two.locator('.game-card')).toHaveCount(22);
-  await expect(page.locator('.game-menu-group').filter({ hasText: '3D 게임' }).getByRole('link')).toHaveCount(21);
+  await expect(page.locator('.game-menu-group').filter({ hasText: '3D 게임' }).getByRole('link')).toHaveCount(46);
   await three.getByRole('link', { name: /오비트 러너/ }).click();
   await expect(page).toHaveTitle(/오비트 러너/);
   const canvas = page.locator('canvas');
diff --git a/game-site/qa/skill-games.e2e.spec.ts b/game-site/qa/skill-games.e2e.spec.ts
new file mode 100644
index 0000000..51ac445
--- /dev/null
+++ b/game-site/qa/skill-games.e2e.spec.ts
@@ -0,0 +1,124 @@
+import { expect, test } from '@playwright/test';
+
+const skillGames = [
+  'curling-stone',
+  'tightrope',
+  'wind-archery',
+  'ski-jump',
+  'slice-master',
+] as const;
+
+test.beforeEach(async ({ page }) => {
+  await page.route('**/_vercel/**', (route) => route.fulfill({ status: 204, body: '' }));
+});
+
+for (const slug of skillGames) {
+  test(`${slug} plays a round at 360x780 without horizontal scroll or console errors`, async ({ page }) => {
+    const errors: string[] = [];
+    page.on('console', (msg) => {
+      if (msg.type() === 'error') errors.push(msg.text());
+    });
+    page.on('pageerror', (err) => errors.push(err.message));
+
+    await page.setViewportSize({ width: 360, height: 780 });
+    await page.goto(`/games/${slug}`);
+    await expect(page.locator('.skill-arena canvas')).toBeVisible();
+
+    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
+    expect(overflow).toBe(false);
+
+    await page.locator('.skill-overlay button').click();
+
+    if (slug === 'curling-stone') {
+      const canvasBox = await page.locator('.skill-arena canvas').boundingBox();
+      expect(canvasBox).not.toBeNull();
+      // Dragging downward cancels throw
+      await page.mouse.move(canvasBox!.x + canvasBox!.width / 2, canvasBox!.y + canvasBox!.height * 0.4);
+      await page.mouse.down();
+      await page.mouse.move(canvasBox!.x + canvasBox!.width / 2, canvasBox!.y + canvasBox!.height * 0.7);
+      await page.mouse.up();
+      await expect(page.locator('.skill-hud')).toContainText('0/3');
+
+      // Dragging upward with 30px horizontal drift throws
+      await page.mouse.move(canvasBox!.x + canvasBox!.width / 2, canvasBox!.y + canvasBox!.height * 0.7);
+      await page.mouse.down();
+      await page.mouse.move(canvasBox!.x + canvasBox!.width / 2 + 30, canvasBox!.y + canvasBox!.height * 0.3);
+      await page.mouse.up();
+
+      for (let i = 1; i < 3; i++) {
+        const throwBtn = page.getByRole('button', { name: '투구' });
+        await expect(throwBtn).toBeEnabled({ timeout: 10000 });
+        await throwBtn.click();
+      }
+    } else if (slug === 'tightrope') {
+      const leftBtn = page.locator('.skill-actions button').first();
+      const rightBtn = page.locator('.skill-actions button').last();
+      await expect(leftBtn).toBeVisible();
+      await expect(rightBtn).toBeVisible();
+      const leftBox = await leftBtn.boundingBox();
+      const rightBox = await rightBtn.boundingBox();
+      expect(leftBox).not.toBeNull();
+      expect(rightBox).not.toBeNull();
+      expect(leftBox!.y + leftBox!.height).toBeLessThanOrEqual(780);
+      expect(rightBox!.y + rightBox!.height).toBeLessThanOrEqual(780);
+      // Wait for gusts to topple the walker
+      await expect(page.locator('#game-result-title')).toBeVisible({ timeout: 15000 });
+    } else if (slug === 'wind-archery') {
+      const shootBtn = page.getByRole('button', { name: '발사' });
+      for (let i = 0; i < 5; i++) {
+        await shootBtn.click();
+      }
+    } else if (slug === 'ski-jump') {
+      await expect(page.locator('#game-result-title')).toBeVisible({ timeout: 15000 });
+    } else if (slug === 'slice-master') {
+      for (let i = 0; i < 5; i++) {
+        const cutBtn = page.getByRole('button', { name: '자르기' });
+        await expect(cutBtn).toBeDisabled();
+        await page.keyboard.press('ArrowLeft');
+        await expect(cutBtn).toBeEnabled();
+        await cutBtn.click();
+        if (i < 4) await page.getByRole('button', { name: '다음 도형' }).click();
+      }
+    }
+
+    await expect(page.locator('#game-result-title')).toBeVisible({ timeout: 15000 });
+    expect(errors).toEqual([]);
+  });
+}
+
+test('shows all-time rank outside top 10 with mocked /api/game-records', async ({ page }) => {
+  await page.route('**/api/game-records*', async (route) => {
+    const method = route.request().method();
+    if (method === 'GET') {
+      await route.fulfill({ json: { scores: [] } });
+      return;
+    }
+    if (method === 'POST') {
+      await route.fulfill({
+        json: {
+          ranked: false,
+          rank: 42,
+          total: 100,
+          name: '테스터',
+          scores: [],
+        },
+      });
+      return;
+    }
+    await route.continue();
+  });
+
+  await page.setViewportSize({ width: 360, height: 780 });
+  await page.goto('/games/slice-master');
+  await page.locator('.skill-overlay button').click();
+  for (let i = 0; i < 5; i++) {
+    await page.keyboard.press('ArrowLeft');
+    await page.getByRole('button', { name: '자르기' }).click();
+    if (i < 4) await page.getByRole('button', { name: '다음 도형' }).click();
+  }
+
+  await expect(page.locator('#game-result-title')).toBeVisible();
+  await page.locator('.game-round-result input').first().fill('테스터');
+  await page.getByRole('button', { name: '저장' }).click();
+  await expect(page.getByText('42위 / 전체 100개')).toBeVisible();
+});
diff --git a/game-site/server/game-records.js b/game-site/server/game-records.js
index f2625cc..f37755a 100644
--- a/game-site/server/game-records.js
+++ b/game-site/server/game-records.js
@@ -1,4 +1,11 @@
 const saveScore = `
+  local function rankInfo(key, score, lower)
+    local better = lower == '1'
+      and redis.call('ZCOUNT', key, '-inf', '(' .. score)
+      or redis.call('ZCOUNT', key, '(' .. score, '+inf')
+    return 1 + better, redis.call('ZCARD', key)
+  end
+
   local rows = redis.call('LRANGE', KEYS[1], 0, -1)
   local entry = cjson.decode(ARGV[1])
   local ranked = {}
@@ -6,6 +13,10 @@ const saveScore = `
     local item = cjson.decode(row)
     if item.id == entry.id then
       redis.call('SET', KEYS[2], item.name, 'EX', 31536000, 'NX')
+      if ARGV[3] == '1' then
+        local rank, total = rankInfo(KEYS[4], item.score, ARGV[2])
+        return {1, rows, redis.call('GET', KEYS[2]), rank, total}
+      end
       return {1, rows, redis.call('GET', KEYS[2])}
     end
     ranked[i] = item
@@ -16,6 +27,12 @@ const saveScore = `
   if attempts > 12 then return {-1, rows} end
 
   redis.call('SET', KEYS[2], entry.name, 'EX', 31536000)
+  local rank, total
+  if ARGV[3] == '1' then
+    redis.call('ZADD', KEYS[4], 'NX', entry.score, entry.id)
+    rank, total = rankInfo(KEYS[4], entry.score, ARGV[2])
+  end
+
   local position = #ranked + 1
   for i, item in ipairs(ranked) do
     if (ARGV[2] == '1' and entry.score < item.score)
@@ -25,12 +42,16 @@ const saveScore = `
       break
     end
   end
-  if position > 10 then return {0, rows, entry.name} end
+  if position > 10 then
+    if ARGV[3] == '1' then return {0, rows, entry.name, rank, total} end
+    return {0, rows, entry.name}
+  end
 
   table.insert(rows, position, ARGV[1])
   if #rows > 10 then table.remove(rows) end
   redis.call('DEL', KEYS[1])
   redis.call('RPUSH', KEYS[1], unpack(rows))
+  if ARGV[3] == '1' then return {1, rows, entry.name, rank, total} end
   return {1, rows, entry.name}
 `;
 
@@ -54,6 +75,7 @@ export function keys(environment) {
   const prefix = `itbox-games:${environment === 'production' ? 'production' : 'preview'}`;
   return {
     board: game => `${prefix}:board:${game}`,
+    rank: game => `${prefix}:rank:${game}`,
     player: id => `${prefix}:player:${id}`,
     limit: id => `${prefix}:limit:${id}`,
   };
@@ -67,9 +89,14 @@ export function publicScores(rows) {
 }
 
 export async function submitScore(db, keys, player, game, rule, entry) {
-  const [status, rows, name] = await db([
-    'EVAL', saveScore, 3, keys.board(game), keys.player(player), keys.limit(player),
-    JSON.stringify(entry), rule.lower ? '1' : '0',
+  const [status, rows, name, rank, total] = await db([
+    'EVAL', saveScore, 4, keys.board(game), keys.player(player), keys.limit(player), keys.rank(game),
+    JSON.stringify(entry), rule.lower ? '1' : '0', rule.rank ? '1' : '0',
   ]);
-  return { limited: status === -1, ranked: status === 1, name, scores: publicScores(rows) };
+  const result = { limited: status === -1, ranked: status === 1, name, scores: publicScores(rows) };
+  if (rule.rank && status !== -1) {
+    result.rank = rank;
+    result.total = total;
+  }
+  return result;
 }
diff --git a/game-site/server/game-records.test.ts b/game-site/server/game-records.test.ts
new file mode 100644
index 0000000..028acf0
--- /dev/null
+++ b/game-site/server/game-records.test.ts
@@ -0,0 +1,112 @@
+import { describe, expect, it } from 'vitest';
+import { keys, submitScore } from './game-records.js';
+
+function createFakeDb() {
+  const lists = new Map<string, string[]>();
+  const strings = new Map<string, string>();
+  const zsets = new Map<string, Map<string, number>>();
+  const limits = new Map<string, number>();
+
+  return async (command: unknown[]) => {
+    const [op, ...args] = command;
+    if (op !== 'EVAL') throw new Error(`Unsupported op: ${String(op)}`);
+    const [, , boardKey, playerKey, limitKey, rankKey, entryJson, lowerArg, rankArg] = args as string[];
+    const rows = [...(lists.get(boardKey) ?? [])];
+    const entry = JSON.parse(entryJson);
+
+    const rankInfo = (score: number) => {
+      const z = zsets.get(rankKey) ?? new Map<string, number>();
+      let better = 0;
+      for (const s of z.values()) {
+        if (lowerArg === '1' ? s < score : s > score) better++;
+      }
+      return [1 + better, z.size] as const;
+    };
+
+    for (const row of rows) {
+      const item = JSON.parse(row);
+      if (item.id === entry.id) {
+        if (!strings.has(playerKey)) strings.set(playerKey, item.name);
+        if (rankArg === '1') {
+          const [rank, total] = rankInfo(item.score);
+          return [1, rows, strings.get(playerKey) ?? null, rank, total];
+        }
+        return [1, rows, strings.get(playerKey) ?? null];
+      }
+    }
+
+    const attempts = (limits.get(limitKey) ?? 0) + 1;
+    limits.set(limitKey, attempts);
+    if (attempts > 12) return [-1, rows];
+
+    strings.set(playerKey, entry.name);
+    let rank: number | undefined;
+    let total: number | undefined;
+    if (rankArg === '1') {
+      let z = zsets.get(rankKey);
+      if (!z) {
+        z = new Map();
+        zsets.set(rankKey, z);
+      }
+      if (!z.has(entry.id)) z.set(entry.id, entry.score);
+      [rank, total] = rankInfo(entry.score);
+    }
+
+    let pos = rows.length;
+    for (let i = 0; i < rows.length; i++) {
+      const item = JSON.parse(rows[i]);
+      if ((lowerArg === '1' && entry.score < item.score)
+        || (lowerArg === '0' && entry.score > item.score)
+        || (entry.score === item.score && entry.createdAt < item.createdAt)) {
+        pos = i;
+        break;
+      }
+    }
+    if (pos >= 10) {
+      return rankArg === '1' ? [0, rows, entry.name, rank, total] : [0, rows, entry.name];
+    }
+    rows.splice(pos, 0, entryJson);
+    if (rows.length > 10) rows.pop();
+    lists.set(boardKey, rows);
+    return rankArg === '1' ? [1, rows, entry.name, rank, total] : [1, rows, entry.name];
+  };
+}
+
+describe('game-records all-time rank', () => {
+  it('tracks outside-top-10 rank, ties, and duplicate submissions without altering non-rank games', async () => {
+    const db = createFakeDb();
+    const storage = keys('development');
+    const rule = { unit: 'ms', min: 0, max: 600000, rank: true };
+
+    for (let i = 0; i < 10; i++) {
+      const res = await submitScore(db, storage, `p${i}`, 'tightrope', rule, {
+        id: `id-${i}`, name: `P${i}`, comment: '', score: 1000 + i * 100, createdAt: `2026-01-01T00:00:0${i}.000Z`,
+      });
+      expect(res.ranked).toBe(true);
+    }
+
+    const outside = await submitScore(db, storage, 'p-out', 'tightrope', rule, {
+      id: 'id-out', name: 'Out', comment: '', score: 500, createdAt: '2026-01-01T00:01:00.000Z',
+    });
+    expect(outside.ranked).toBe(false);
+    expect(outside.rank).toBe(11);
+    expect(outside.total).toBe(11);
+
+    const tieEntry = {
+      id: 'id-tie', name: 'Tie', comment: '', score: 1500, createdAt: '2026-01-01T00:02:00.000Z',
+    };
+    const tie = await submitScore(db, storage, 'p-tie', 'tightrope', rule, tieEntry);
+    expect(tie.rank).toBe(5);
+    expect(tie.total).toBe(12);
+
+    const dup = await submitScore(db, storage, 'p-tie', 'tightrope', rule, tieEntry);
+    expect(dup.rank).toBe(5);
+    expect(dup.total).toBe(12);
+
+    const nonRank = await submitScore(db, storage, 'p-s', 'snake', { unit: 'points', min: 0 }, {
+      id: 'id-s', name: 'S', comment: '', score: 10, createdAt: '2026-01-01T00:03:00.000Z',
+    });
+    expect(nonRank.rank).toBeUndefined();
+    expect(nonRank.total).toBeUndefined();
+  });
+});
diff --git a/game-site/src/components/GameIcon.vue b/game-site/src/components/GameIcon.vue
index d73c7e0..0503b04 100644
--- a/game-site/src/components/GameIcon.vue
+++ b/game-site/src/components/GameIcon.vue
@@ -25,6 +25,11 @@ defineProps<{ slug: string }>();
     <path v-else-if="slug === 'typing'" d="M4 6h16v12H4zM7 10h.01m3 0h.01m3 0h.01m3 0h.01M7 14h10" />
     <path v-else-if="slug === 'prism-freight'" d="m4 12 4-4 4 4-4 4zm8 0h6m-3-3 3 3-3 3" />
     <path v-else-if="slug === 'orbit-runner'" d="M12 3 4 18l8-3 8 3L12 3Zm0 12v6" />
+    <path v-else-if="slug === 'curling-stone'" d="M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm-3-2h6v2H9V4Z" />
+    <path v-else-if="slug === 'tightrope'" d="M3 16h18M12 5v11m-4-6 8-2" />
+    <path v-else-if="slug === 'wind-archery'" d="M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9Zm0 5a4 4 0 1 1-4 4 4 4 0 0 1 4-4Z" />
+    <path v-else-if="slug === 'ski-jump'" d="M3 6l8 5 10 7M12 8l3-3" />
+    <path v-else-if="slug === 'slice-master'" d="M5 7h14v10H5V7Zm-2 10L21 7" />
     <path v-else-if="slug === 'laser-relay'" d="M3 12h5m8 0h5M8 7l8 10M16 7 8 17" />
     <path v-else-if="slug === 'peg-jump'" d="M5 18h14M7 15v-3m5 3V6m5 9v-3" />
     <path v-else-if="slug === 'pyramid-nim'" d="m3 19 9-5 9 5-9 3zm3-6 6-4 6 4-6 3zm3-5 3-2 3 2-3 2z" />
diff --git a/game-site/src/components/GameScoreboard.vue b/game-site/src/components/GameScoreboard.vue
index 4829350..47e3724 100644
--- a/game-site/src/components/GameScoreboard.vue
+++ b/game-site/src/components/GameScoreboard.vue
@@ -13,6 +13,7 @@ let requestVersion = 0;
 const loadFailed = ref(false);
 const pending = ref(false);
 const resultState = ref<'prompt' | 'skip' | 'saved' | 'outside' | 'failed'>('prompt');
+const rankInfo = ref<{ rank: number; total: number } | null>(null);
 const name = ref('');
 const comment = ref('');
 const validComment = computed(() => validRecordText(comment.value, 60));
@@ -70,6 +71,7 @@ async function refresh() {
 
 watch(result, async value => {
   resultState.value = 'prompt';
+  rankInfo.value = null;
   name.value = playerName.value || '';
   comment.value = '';
   pending.value = false;
@@ -91,7 +93,12 @@ async function save() {
   try {
     const data = await recordScore(completedRound, name.value, comment.value);
     await refresh();
-    if (result.value === completedRound) resultState.value = data.ranked ? 'saved' : 'outside';
+    if (result.value === completedRound) {
+      resultState.value = data.ranked ? 'saved' : 'outside';
+      rankInfo.value = typeof data.rank === 'number' && typeof data.total === 'number'
+        ? { rank: data.rank, total: data.total }
+        : null;
+    }
   } catch {
     if (result.value === completedRound) resultState.value = 'failed';
   } finally {
@@ -120,7 

## how to run
```
test -f docs/tasks/3d-skill-games/review.md
cd game-site && npx -y pnpm@9.11.0 test
cd game-site && npx -y pnpm@9.11.0 build
```
