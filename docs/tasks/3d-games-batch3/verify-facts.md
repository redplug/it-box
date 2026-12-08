## requirements
## this round (우선)
# check 회차 꼭 확인할 것
- 신규 3D 10종(engine-3.ts + batch3/*.ts)이 의도 파일의 "생각해야 풀리는 게임" 기준을 만족하는지: 승리 전 정답 노출 없음, 승리 판정이 상태 규칙 기반.
- 각 게임 spatialSolutions3 수순으로 실제 승리, 엘리베이터 이동 한도 계산이 탑승 포함 BFS인지.
- 31종 카탈로그, 4개 언어 설명, 360px 모바일.


# 신규 3D 게임 10종 (3차)

## 목표 (Why)
game.it-box.dev의 3D 카탈로그를 21종 → 31종으로 늘린다. 기존 게임(2D 포함)과 규칙이 겹치지 않고, 실제로 생각해야 풀리는 게임만 추가한다. 버튼을 순서대로 한 번씩 누르면 끝나는 게임은 불합격.

## 범위
기존 `game-site/src/games/spatial` 엔진(`SpatialGame` 인터페이스, `box`/`tiles`)을 그대로 쓰고 새 파일 `engine-3.ts`에 아래 10종을 추가한다.

| slug | 제목 | 규칙 |
|---|---|---|
| sky-towers | 고층 빌딩 퍼즐 | 4×4 칸에 높이 1~4 건물을 행·열마다 한 번씩. 가장자리 숫자 = 그 방향에서 보이는 건물 수. 칸 선택 후 높이 입력 |
| traffic-jam | 주차장 탈출 | 6×6 주차장, 차는 길이 방향으로만 이동. 빨간 차를 출구로. 최소 8수 이상 필요한 고정 배치 |
| cube-count | 큐브 세기 | 쌓인 큐브 더미(뒤에 숨은 큐브 포함) 개수를 4지선다로 맞히기, 5라운드 중 4개 이상 정답 |
| shadow-match | 그림자 맞추기 | 폴리큐브를 X/Y/Z축으로 90° 회전해 위에서 본 그림자를 목표 실루엣과 일치 |
| rain-basin | 빗물 웅덩이 | 기둥 높이를 올려(블록 N개 제한) 고이는 빗물 양을 정확히 목표치로 |
| rail-switch | 선로 전환기 | 분기기를 전환해 열차 세 대를 각자 색 역으로 보냄. 열차 출발 후엔 전환 불가 순서 문제 |
| chain-blast | 연쇄 폭발 | 폭탄마다 폭발 범위(가로/세로/주변) 다름. 기폭 2회 안에 모든 상자 파괴 |
| shell-shuffle | 컵 추적 | 컵 3~4개 섞는 과정을 단계별로 보여준 뒤 공 위치 맞히기, 라운드마다 섞기 횟수 증가, 3라운드 |
| elevator-dispatch | 엘리베이터 배차 | 층마다 목적층이 다른 승객. 정원 제한 엘리베이터로 이동 횟수 제한 안에 전원 배송 |
| bridge-planks | 판자 다리 | 길이가 다른 판자 묶음으로 강 구간 여러 개를 정확한 길이 합으로 덮기(부분합) |

## 하지 않을 것 (Out of scope)
- three.js 등 새 의존성, 새 렌더러
- 기존 게임 동작 변경
- it-box.dev 본 사이트 변경

## 완료 기준
- 10종이 레지스트리·4개 언어 제목/설명·점수 규칙·아이콘·사이트맵에 등록되고 `/?dimension=3d`에서 31종이 보인다.
- 각 게임은 결정적(시드 고정)이고 `spatialSolutions3`의 정답 수순으로 승리, 오답 수순으로는 승리하지 않음을 단위 테스트로 확인한다.
- 정답 수순은 "모든 버튼을 순서대로 한 번씩"이 아니다.
- e2e로 시작→풀이→완료→기록 표시→새 게임까지 통과한다.
- 360px 폭에서 가로 스크롤과 콘솔 오류가 없다.

```gate
cd game-site && npx -y pnpm@9.11.0 test
cd game-site && npx -y pnpm@9.11.0 build
cd game-site && npx playwright test qa/spatial-games.e2e.spec.ts qa/spatial-games-2.e2e.spec.ts qa/spatial-games-3.e2e.spec.ts --project=chromium
```


# 분석: 3D 게임 3차 10종

| 요구 | 산출물 |
| --- | --- |
| 10종 로직 | game-site/src/games/spatial/engine-3.ts (`creators3`, `spatialSolutions3`) |
| 단위 테스트 | game-site/src/games/spatial/engine-3.test.ts |
| 등록 | engine.ts(`creators` 병합), registry.ts, score-rules.mjs, useGameLocale.ts(4개 언어), GameIcon.vue, public/sitemap.xml |
| e2e | game-site/qa/spatial-games-3.e2e.spec.ts, qa/arcade-expansion.e2e.spec.ts 카운트 21→31 |

참고 구현: engine-2.ts / engine-2.test.ts / qa/spatial-games-2.e2e.spec.ts (PR #21 d567cf2 패턴 그대로).
영향: 3D 카탈로그 카운트 단언, SpatialSlug 타입, 사이트맵.
2차의 약점(정답이 버튼 순서대로 한 번씩, pipe-link가 첫 줄만 사용)을 반복하지 않는다.
범위 밖: 의도 파일 그대로.
화면 작업: 기존 SpatialGame.vue 렌더러 재사용 → 디자인 단계 생략.


## verified head
HEAD: da7ede83aae0b9e72d6d8393fd3b267831922771
Both verify-review.md and verify-qa.md must end with `HEAD: da7ede83aae0b9e72d6d8393fd3b267831922771`.

## diff
 docs/tasks/3d-games-batch3/round.md                |   7 +
 docs/tasks/3d-games-batch3/spec.md                 |  16 +
 game-site/public/sitemap.xml                       |  10 +
 game-site/qa/arcade-expansion.e2e.spec.ts          |   2 +-
 game-site/qa/spatial-games-3.e2e.spec.ts           |  28 +
 game-site/src/components/GameIcon.vue              |  10 +
 game-site/src/composables/useGameLocale.ts         | 608 ++++++++++++++++++++-
 game-site/src/games/registry.ts                    | 291 ++++++++--
 game-site/src/games/score-rules.mjs                |  10 +
 .../src/games/spatial/batch3/bridge-planks.ts      |  76 +++
 game-site/src/games/spatial/batch3/chain-blast.ts  |  69 +++
 game-site/src/games/spatial/batch3/cube-count.ts   |  39 ++
 .../src/games/spatial/batch3/elevator-dispatch.ts  | 108 ++++
 game-site/src/games/spatial/batch3/rail-switch.ts  |  39 ++
 game-site/src/games/spatial/batch3/rain-basin.ts   |  49 ++
 game-site/src/games/spatial/batch3/shadow-match.ts |  54 ++
 .../src/games/spatial/batch3/shell-shuffle.ts      |  76 +++
 game-site/src/games/spatial/batch3/sky-towers.ts   |  67 +++
 game-site/src/games/spatial/engine-2.test.ts       |   4 +-
 game-site/src/games/spatial/engine-3.test.ts       | 343 ++++++++++++
 game-site/src/games/spatial/engine-3.ts            | 176 ++++++
 game-site/src/games/spatial/engine.ts              |   3 +-
 22 files changed, 2024 insertions(+), 61 deletions(-)


diff 생략: 파일별로 직접 읽을 것
diff --git a/docs/tasks/3d-games-batch3/round.md b/docs/tasks/3d-games-batch3/round.md
new file mode 100644
index 0000000..f945761
--- /dev/null
+++ b/docs/tasks/3d-games-batch3/round.md
@@ -0,0 +1,7 @@
+# round 9 꼭 고칠 문제 (7·8·9번 게임 마무리)
+batch3/ 아래 세 파일은 이미 있음. 아래만 고친다.
+- 7번(컵 추적, batch3/shell-shuffle.ts): `positions[cup] = 칸` 구조인데 선택 판정이 `positions[guess] !== ball`로 칸/컵을 섞어 씀 → 고른 칸에 있는 컵 = `positions.indexOf(guess)`로 판정. 현재 vitest `fail spatial3-solutions-win shell-shuffle` 실패. 수순도 새 판정에 맞게. 정답 칸이 라운드마다 달라야 함.
+- 8번(엘리베이터, batch3/elevator-dispatch.ts): shortestMoves BFS가 탑승(열기)을 모델링하지 않아 0을 돌려줌 → limit=2. 상태(층, 탑승 비트, 완료 비트)에서 행동 ▲▼열기 모두 탐색하되 이동 횟수(▲▼)만 비용으로 세는 BFS(0-1 BFS 또는 Dijkstra)로 최적 이동 수 계산. 테스트: 최적값이 0보다 큼, 정답 수순이 한도 안, 단순 전략(맨 위까지 매층 열기 후 내려오며 매층 열기)은 한도 초과.
+- 9번(판자 다리, batch3/bridge-planks.ts): 테스트 추가 — 전수 탐색으로 해가 정확히 1개(판자 순서 무관, 구간별 판자 집합 기준), 큰 판자부터 넣는 그리디 실패. 해가 여러 개면 판자 길이 조정.
+- 세 파일 모두 한 줄 압축 코드 정리(npx prettier --write, 실패 시 수동).
+- registry.ts·useGameLocale.ts 4개 언어 설명을 새 버튼(▶/왼쪽·가운데·오른쪽, ▲▼열기, P1..P7·구간·회수)에 맞게.
diff --git a/docs/tasks/3d-games-batch3/spec.md b/docs/tasks/3d-games-batch3/spec.md
new file mode 100644
index 0000000..e60030d
--- /dev/null
+++ b/docs/tasks/3d-games-batch3/spec.md
@@ -0,0 +1,16 @@
+## 공통 규칙
+- 화면(블록 색·마크·info)에 정답이나 "맞음/틀림" 여부를 승리 전 노출 금지. 상태만 보여줌.
+- 결정적. 버튼 최대 약 16개, 이름 고유.
+- 승리 판정은 화면에 보이는 상태에서 계산(하드코딩된 정답 비교 대신 규칙 검사). 단 sky-towers는 규칙 검사 = 라틴 방진 + 단서 일치.
+
+## 게임 명세
+1. sky-towers: 4×4, 고정 칸 4개(변경 불가, 다른 색) + 빈칸 12개(높이 0). 네 변 모두 단서 16개를 정답 배치에서 계산해 판 바깥 작은 블록에 숫자로 표시. 칸 선택 방식: `◀ ▶ ▲ ▼` 커서 이동 + `1 2 3 4` + `지움`. 승리 = 모든 행·열 1~4 한 번씩 + 16개 단서 모두 일치. 테스트: 브루트포스로 해 유일성 확인.
+2. cube-count: 라운드 5개, 각 라운드는 3×3 또는 4×4 높이맵(뒤쪽이 높아 가려진 큐브 존재). 블록은 실제 쌓인 큐브로 렌더(z=층). 정답 = 높이 합. 선택지 4개는 정답±1~3 섞어 정답 위치가 라운드마다 다름. 5라운드 중 4개 이상 정답이면 승리, 2개 틀리면 패배.
+3. shadow-match: 큐브 4~5개짜리 비대칭 폴리큐브(3D 좌표). `X Y Z` 버튼으로 해당 축 90° 회전. 바닥 3×3 또는 4×4 격자에 목표 그림자(옅은 색 타일)를 그리고, 조각은 그 위 공중에 3D로 렌더 + 현재 그림자(위→아래 투영)를 바닥에 다른 색으로 겹쳐 표시. 승리 = 정규화(평행이동 제거)한 현재 투영 == 목표. 목표는 최소 3회전 필요(테스트에서 BFS로 확인). 이동 제한 8, 초과 시 패배.
+4. rain-basin: 기둥 7~8개 고정 높이. 물 = 표준 빗물 가두기 알고리즘(각 칸 min(leftMax,rightMax)-h). 각 칸에 물 블록을 실제 높이만큼 렌더. `기둥1..N` 누르면 해당 기둥 +1, 블록 예산 3, `되돌리기` 1개. 목표 물량 정확히 일치하면 승리, 예산 소진 후 불일치면 패배. 테스트: 브루트포스로 해 존재 + 기둥을 왼쪽부터 하나씩 올리는 수순은 실패.
+5. rail-switch: 차고 1곳 → 분기 S1(위/아래) → 각각 S2·S3(위/아래) → 역 A,B,C,D 4곳. 선로를 블록으로 그리고 분기 상태는 화살표 마크로만 표시. 열차 3대가 정해진 순서(예: C, A, D)로 대기, `출발`은 맨 앞 열차를 현재 분기대로 보냄. 열차 색 = 목적 역 색. 틀린 역 도착 시 패배. 버튼: `S1 S2 S3 출발`. 테스트: 정답 수순, 첫 열차 출발 전 분기 미조정 시 패배.
+6. chain-blast (불꽃 연쇄): 5×5 격자, 상자 8~10개 + 불꽃 장치 5~6개(종류: 가로 줄 전체/세로 줄 전체/주변 3×3, 마크로 표시). 불꽃 범위에 다른 장치가 있으면 연쇄 점화(BFS). 버튼 `B1..B6` 점화, 기회 2번. 모든 상자 제거 시 승리. 테스트: 1회 점화로 불가, 2회 조합 중 해가 1~2개뿐임을 전수 확인.
+7. shell-shuffle: 컵 3개, 라운드 3개(교환 2·4·6회, 고정 순서). 라운드 시작 시 공 위치 표시 → `▶` 누를 때마다 교환 한 번 진행(컵 위치가 실제로 바뀌어 렌더, 섞는 동안 공 숨김) → 교환 끝나면 `왼쪽 가운데 오른쪽`으로 선택. 3라운드 모두 맞히면 승리, 한 번 틀리면 패배. 정답이 매 라운드 같은 위치가 아니게.
+8. elevator-dispatch: 5층, 승객 5명(출발층·목적층 고정, 층에 대기 블록으로 표시). 정원 2. 버튼 `▲ ▼ 열기`. 열기: 목적층 승객 하차 → 대기 승객을 목록 순서대로 정원까지 탑승. 이동(▲▼) 한도 = BFS 최적해 + 2. 한도 초과 시 패배. 테스트: BFS 최적해 계산, 단순 전략(위로 끝까지 갔다 내려오며 매층 열기)은 한도 초과로 실패.
+9. bridge-planks: 강 구간 3개(예: 폭 7, 9, 5), 판자 7개(길이 예: 2,3,3,4,5,6,1 — 실제 값은 해가 정확히 하나가 되게 조정). 버튼 `판자 선택(P1..P7)` 후 `구간1..3`에 놓기, `회수`(마지막 판자 되돌림). 구간 합이 폭을 넘으면 놓기 거부. 세 구간 모두 정확히 채우면 승리. 테스트: 전수 탐색으로 해 1개, 큰 판자부터 넣는 그리디는 실패.
+
diff --git a/game-site/public/sitemap.xml b/game-site/public/sitemap.xml
index 8ae4f76..929e6bd 100644
--- a/game-site/public/sitemap.xml
+++ b/game-site/public/sitemap.xml
@@ -43,4 +43,14 @@
   <url><loc>https://game.it-box.dev/games/cannon-arc</loc></url>
   <url><loc>https://game.it-box.dev/games/ball-sort</loc></url>
   <url><loc>https://game.it-box.dev/games/pipe-link</loc></url>
+  <url><loc>https://game.it-box.dev/games/sky-towers</loc></url>
+  <url><loc>https://game.it-box.dev/games/traffic-jam</loc></url>
+  <url><loc>https://game.it-box.dev/games/cube-count</loc></url>
+  <url><loc>https://game.it-box.dev/games/shadow-match</loc></url>
+  <url><loc>https://game.it-box.dev/games/rain-basin</loc></url>
+  <url><loc>https://game.it-box.dev/games/rail-switch</loc></url>
+  <url><loc>https://game.it-box.dev/games/chain-blast</loc></url>
+  <url><loc>https://game.it-box.dev/games/shell-shuffle</loc></url>
+  <url><loc>https://game.it-box.dev/games/elevator-dispatch</loc></url>
+  <url><loc>https://game.it-box.dev/games/bridge-planks</loc></url>
 </urlset>
diff --git a/game-site/qa/arcade-expansion.e2e.spec.ts b/game-site/qa/arcade-expansion.e2e.spec.ts
index 366581f..bf2e30e 100644
--- a/game-site/qa/arcade-expansion.e2e.spec.ts
+++ b/game-site/qa/arcade-expansion.e2e.spec.ts
@@ -2,7 +2,7 @@ import { test, expect } from '@playwright/test';
 
 test('dimension filter survives reload and links to the 3D game', async ({ page }) => {
   await page.goto('/?dimension=3d');
-  await expect(page.locator('.game-card')).toHaveCount(21);
+  await expect(page.locator('.game-card')).toHaveCount(31);
   await page.reload();
   await page.locator('.game-card').first().click();
   await expect(page).toHaveURL(/orbit-runner/);
diff --git a/game-site/qa/spatial-games-3.e2e.spec.ts b/game-site/qa/spatial-games-3.e2e.spec.ts
new file mode 100644
index 0000000..5eda5d2
--- /dev/null
+++ b/game-site/qa/spatial-games-3.e2e.spec.ts
@@ -0,0 +1,28 @@
+import { expect, test } from '@playwright/test';
+import { spatialSolutions3 } from '../src/games/spatial/engine-3';
+
+for (const [slug, moves] of Object.entries(spatialSolutions3)) {
+  test(`${slug} solves from catalog and records its turns`, async ({ page }) => {
+    await page.goto('/?dimension=3d');
+    await page.locator(`a.game-card[href="/games/${slug}"]`).click();
+    const game = page.locator('.spatial');
+    await game.getByText('시작', { exact: true }).click();
+    for (const action of moves) await game.locator('.moves').getByRole('button', { name: action, exact: true }).click();
+    await expect(game.locator('strong').filter({ hasText: '완료' })).toBeVisible();
+    await expect(page.locator('#game-result-title')).toContainText(String(moves.length));
+    await game.getByText('새 게임').click();
+    await expect(game.getByText('시작', { exact: true })).toBeVisible();
+  });
+}
+
+test('two new games fit 360px mobile width without page errors', async ({ page }) => {
+  await page.setViewportSize({ width: 360, height: 780 });
+  const errors: string[] = [];
+  page.on('pageerror', (error) => errors.push(error.message));
+  for (const slug of ['traffic-jam', 'sky-towers']) {
+    await page.goto(`/games/${slug}`);
+    await expect(page.locator('.spatial svg polygon').first()).toBeVisible();
+    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
+  }
+  expect(errors).toEqual([]);
+});
diff --git a/game-site/src/components/GameIcon.vue b/game-site/src/components/GameIcon.vue
index 7eed3bf..22ca382 100644
--- a/game-site/src/components/GameIcon.vue
+++ b/game-site/src/components/GameIcon.vue
@@ -39,6 +39,16 @@ defineProps<{ slug: string }>();
     <path v-else-if="slug === 'torque-lab'" d="m3 8 18 2M12 9l-4 10h8zM5 8v5m14-3v5" />
     <path v-else-if="slug === 'knight-islands'" d="m5 20 2-5 6-4-5 1-2-2 5-7 4 2 3 9-1 6z" />
     <path v-else-if="slug === 'stack-dock'" d="m3 16 8-4 10 4-9 5zm1-5 7-4 9 4-8 4zm4-6 5-3 7 3-6 3z" />
+    <path v-else-if="slug === 'sky-towers'" d="M4 20V9h5v11m2 0V4h5v16m2 0v-8h3v8" />
+    <path v-else-if="slug === 'traffic-jam'" d="M3 4h18v16H3zm2 8h8m-2-3 3 3-3 3" />
+    <path v-else-if="slug === 'cube-count'" d="m4 8 8-4 8 4-8 4zm0 0v9l8 4 8-4V8m-8 4v9" />
+    <path v-else-if="slug === 'shadow-match'" d="m4 8 8-5 8 5-8 5zm0 0v9l8 4 8-4V8" />
+    <path v-else-if="slug === 'rain-basin'" d="M4 19V9h4v10m4 0V5h4v14m4 0v-8h2v8M3 21h18" />
+    <path v-else-if="slug === 'rail-switch'" d="M4 20V5m0 8 8-8m-8 8 8 7m0-14h8m-8 14h8" />
+    <path v-else-if="slug === 'chain-blast'" d="M12 3 14 9l6 3-6 3-2 6-3-6-6-3 6-3z" />
+    <path v-else-if="slug === 'shell-shuffle'" d="M4 17h5l-1-7a3 3 0 0 0-6 0zm9 0h5l-1-7a3 3 0 0 0-6 0z" />
+    <path v-else-if="slug === 'elevator-dispatch'" d="M5 20V4h14v16M12 16V8m-3 3 3-3 3 3M8 19h8" />
+    <path v-else-if="slug === 'bridge-planks'" d="M3 8h6v8H3m12-8h6v8h-6M9 12h6m-4-3 4 3-4 3" />
     <path v-else d="M5 5h14v14H5zM5 12h14M12 5v14" />
   </svg>
 </template>
diff --git a/game-site/src/composables/useGameLocale.ts b/game-site/src/composables/useGameLocale.ts
index 4db4bba..fbb8cad 100644
--- a/game-site/src/composables/useGameLocale.ts
+++ b/game-site/src/composables/useGameLocale.ts
@@ -13,38 +13,589 @@ export const locale = ref<GameLocale>(isGameLocale(stored) ? stored : 'ko');
 
 const copy = {
   ko: {
-    notice: '오픈소스 고지 및 개인정보처리방침', tools: 'it-box 도구', theme: '다크/라이트 모드 전환', guides: '사용 가이드', about: '정보',
-    siteTitle: 'it-box 게임', languageLabel: '언어 선택', subtitle: '간단한 웹게임', games: '게임', allGames: '모든 게임', favorites: '즐겨찾기', search: '게임 검색', language: '한국어',
-    home: '홈', menu: '메뉴 열기/닫기', description: '설치 없이 즐기는 간단한 무료 웹게임 모음입니다.',
-    accessibility: { directionControls: '방향 조작', up: '위로 이동', left: '왼쪽으로 이동', down: '아래로 이동', right: '오른쪽으로 이동', flap: '새 날리기', connectFourBoard: '커넥트 포 게임판', hiddenWord: '숨겨진 단어', sudokuBoard: '스도쿠 게임판', sudokuDigits: '숫자 선택', sudokuCell: (row: number, column: number) => `${row + 1}행 ${column + 1}열` },
+    notice: '오픈소스 고지 및 개인정보처리방침',
+    tools: 'it-box 도구',
+    theme: '다크/라이트 모드 전환',
+    guides: '사용 가이드',
+    about: '정보',
+    siteTitle: 'it-box 게임',
+    languageLabel: '언어 선택',
+    subtitle: '간단한 웹게임',
+    games: '게임',
+    allGames: '모든 게임',
+    favorites: '즐겨찾기',
+    search: '게임 검색',
+    language: '한국어',
+    home: '홈',
+    menu: '메뉴 열기/닫기',
+    description: '설치 없이 즐기는 간단한 무료 웹게임 모음입니다.',
+    accessibility: {
+      directionControls: '방향 조작',
+      up: '위로 이동',
+      left: '왼쪽으로 이동',
+      down: '아래로 이동',
+      right: '오른쪽으로 이동',
+      flap: '새 날리기',
+      connectFourBoard: '커넥트 포 게임판',
+      hiddenWord: '숨겨진 단어',
+      sudokuBoard: '스도쿠 게임판',
+      sudokuDigits: '숫자 선택',
+      sudokuCell: (row: number, column: number) => `${row + 1}행 ${column + 1}열`,
+    },
     dimensions: { '2d': '2D 게임', '3d': '3D 게임' },
-    titles: {"laser-relay": "레이저 중계", "peg-jump": "페그 점프", "pyramid-nim": "피라미드 님", "river-ferry": "강 건너기", "flood-tiles": "색 번짐", "water-jugs": "물통 계량", "ridge-climb": "고지대 등반", "cannon-arc": "포탄 궤적", "ball-sort": "색 공 정렬", "pipe-link": "파이프 연결", "tower-transfer": "하노이 부두", "lunar-descent": "달 착륙선", "glacier-slide": "빙하 활주", "die-stamps": "주사위 인장", "fossil-strata": "화석 발굴지", "gear-cascade": "연동 기어", "skyline-carver": "스카이라인 조각", "torque-lab": "균형 실험실", "knight-islands": "기사의 군도", "stack-dock": "공중 적재장", 'math-challenge': '수학 챌린지', "lights-out": "불 끄기", "sliding-puzzle": "슬라이딩 퍼즐", "maze-escape": "미로 탈출", "sequence-memory": "순서 기억", "code-breaker": "색상 암호", 'orbit-runner': '오비트 러너',  'number-guessing': '숫자 맞히기', 'number-baseball': '숫자 야구', reaction: '반응속도 테스트', 'tic-tac-toe': '틱택토', snake: '뱀 게임', '2048': '2048 숫자 퍼즐', minesweeper: '지뢰찾기', 'memory-match': '카드 짝맞추기', 'connect-four': '커넥트 포', breakout: '벽돌깨기', hangman: '행맨', sokoban: '창고 밀기', sudoku: '스도쿠', flappy: '플래피 점프', typing: '타이핑 스프린트', 'prism-freight': '프리즘 배송' },
-    descriptions: {"laser-relay": "A, B, C 거울을 돌려 레이저를 수신기에 보내세요.", "peg-jump": "페그를 건너뛰어 마지막 하나만 남기세요.", "pyramid-nim": "한 탑에서 블록을 1개 이상 가져가세요. 마지막 블록을 가져가는 사람이 이깁니다.", "river-ferry": "늑대, 염소, 양배추를 농부와 함께 안전하게 건너세요.", "flood-tiles": "색을 골라 영역을 넓혀 10수 안에 보드를 한 색으로 만드세요.", "water-jugs": "물통 사이로 물을 옮겨 4리터를 만드세요.", "ridge-climb": "높이 차이가 1 이하인 칸을 지나 최고 봉우리에 오르세요.", "cannon-arc": "각도와 출력을 맞춰 표적을 명중하세요. 발사 기회는 5회입니다.", "ball-sort": "공을 옮겨 같은 색 세 개씩 튜브에 정렬하세요.", "pipe-link": "타일을 돌려 수원과 배수구를 연결하세요.", "tower-transfer": "기둥 두 개를 차례로 눌러 원반을 C로 옮기세요. 큰 원반은 작은 원반 위에 놓을 수 없습니다.", "lunar-descent": "↓로 자유 낙하하거나 ▲로 연료를 써서 감속하세요. 착지 속도는 초속 2m 이하여야 합니다.", "glacier-slide": "빙판에서 한 번 밀면 바위나 가장자리까지 미끄러집니다. 깃발에서 멈추세요.", "die-stamps": "주사위를 굴려 금색 칸에 지정된 숫자가 윗면에 오도록 세 번 도장을 찍으세요.", "fossil-strata": "번호를 눌러 한 층씩 탐사하세요. 센서 ⌖는 화석까지의 가로·세로·깊이 거리의 합입니다. 12번 안에 거리를 0으로 만드세요.", "gear-cascade": "기어를 돌리면 바로 오른쪽 기어도 함께 90도 돌아갑니다. 화살표 셋을 ↑로 맞추세요.", "skyline-carver": "번호를 눌러 건물을 한 층씩 깎으세요. 목표 높이를 넘겨 깎으면 조각이 깨집니다.", "torque-lab": "↔로 받침점과의 거리, ＋로 추의 무게를 바꾸세요. 세 번 균형을 맞추고 ⚖로 확인하세요.", "knight-islands": "체스 나이트처럼 L자로 뛰어 금색 섬 네 곳을 순서대로 방문하세요. 지나온 섬은 다시 밟을 수 없습니다.", "stack-dock": "움직이는 화물이 겹칠 때 ▼를 누르세요. 튀어나온 부분은 떨어집니다. 여섯 층을 쌓으세요.", 'math-challenge': '30가지 유형의 수학 문제에 도전하세요.', "lights-out": "칸을 눌러 자신과 상하좌우의 불을 바꾸고 모두 끄세요.", "sliding-puzzle": "빈칸 옆 타일을 눌러 1부터 8까지 정렬하세요.", "maze-escape": "인접한 길을 눌러 깃발까지 이동하세요.", "sequence-memory": "반짝이는 숫자를 기억하고 같은 순서로 누르세요.", "code-breaker": "세 색을 눌러 암호를 맞히세요. ◎는 위치까지 일치, ◇는 색만 일치합니다.", 'orbit-runner': '우주 항로에서 차선을 바꿔 장애물을 피하고 멀리 달리세요.',  'number-guessing': '열 번 안에 1부터 100 사이의 숫자를 맞혀 보세요.', 'number-baseball': '스트라이크와 볼 힌트로 숨겨진 세 자리 숫자를 맞혀 보세요.', reaction: '신호가 나타난 순간 최대한 빠르게 반응해 보세요.', 'tic-tac-toe': '한 기기에서 두 명이 번갈아 즐기는 3×3 게임입니다.', snake: '먹이를 먹고 몸을 키워 최고 점수에 도전하세요.', '2048': '같은 숫자를 합쳐 2048 타일을 만들어 보세요.', minesweeper: '안전한 칸을 열고 지뢰를 찾아 보드를 클리어하세요.', 'memory-match': '카드를 뒤집어 모든 짝을 찾아보세요.', 'connect-four': '상대보다 먼저 같은 색 말 네 개를 이어 보세요.', breakout: '패들을 움직여 모든 벽돌을 깨 보세요.', hangman: '숨겨진 단어를 한 글자씩 맞혀 보세요.', sokoban: '모든 상자를 목표 지점으로 밀어 넣으세요.', sudoku: '논리적으로 숫자를 배치해 9×9 퍼즐을 완성하세요.', flappy: '새를 날려 파이프 사이를 통과하며 점수를 올리세요.', typing: '문장을 빠르고 정확하게 입력해 기록을 세우세요.', 'prism-freight': '정거장 사이로 빛을 옮겨 각 정거장의 목표 수량을 맞추세요.' },
+    titles: {
+      'sky-towers': '고층 빌딩 퍼즐',
+      'traffic-jam': '주차장 탈출',
+      'cube-count': '큐브 세기',
+      'shadow-match': '그림자 맞추기',
+      'rain-basin': '빗물 웅덩이',
+      'rail-switch': '선로 전환기',
+      'chain-blast': '연쇄 폭발',
+      'shell-shuffle': '컵 추적',
+      'elevator-dispatch': '엘리베이터 배차',
+      'bridge-planks': '판자 다리',
+      'laser-relay': '레이저 중계',
+      'peg-jump': '페그 점프',
+      'pyramid-nim': '피라미드 님',
+      'river-ferry': '강 건너기',
+      'flood-tiles': '색 번짐',
+      'water-jugs': '물통 계량',
+      'ridge-climb': '고지대 등반',
+      'cannon-arc': '포탄 궤적',
+      'ball-sort': '색 공 정렬',
+ 

## how to run
```
cd game-site && npx -y pnpm@9.11.0 test
cd game-site && npx -y pnpm@9.11.0 build
cd game-site && npx playwright test qa/spatial-games.e2e.spec.ts qa/spatial-games-2.e2e.spec.ts qa/spatial-games-3.e2e.spec.ts --project=chromium
```
