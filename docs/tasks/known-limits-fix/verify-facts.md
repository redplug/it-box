## requirements
## this round (우선)
# check 회차 꼭 확인할 것
- 의도 파일 범위 1~6 각각 실제로 해결됐는지(테스트 이름 fix-laser-path, fix-pipe-connect, fix-cube-count-info, fix-loan-range, fix-vat-fraction).
- laser·pipe: 정답 수순 승리, 버튼 순서대로 한 번씩 누르면 승리 안 함, 빔·물길이 실제 상태대로 렌더, 승리 전 정답 비노출.
- vat: BigInt(amount) 사용 — 소수 금액·음수·큰 금액 입력에서 예외/오동작 없는지.
- loan: 601개월 이상에서 화면에 오류 문구(ko/en) 표시.
- tsconfig.vitest.json 타입 추가가 다른 빌드에 영향 없는지.


# 알려진 한계 수정

## 목표 (Why)
지난 작업 보고에서 "알려진 한계"로 남긴 것 중 사용자 경험이나 테스트 신뢰도를 떨어뜨리는 6건을 고친다.

## 범위
게임 사이트(game-site)
1. laser-relay(`spatial/engine-2.ts`): 빔이 거울 상태와 관계없이 항상 직선으로 그려짐 → 빔을 실제 경로대로 그림(맞지 않은 거울에서 꺾이거나 멈춤). 퍼즐이 A·B·C를 한 번씩 누르면 끝나는 구조라면 거울 회전 상태를 3단계 이상으로 늘려 정답 수순이 "버튼 순서대로 한 번씩"이 아니게.
2. pipe-link(`spatial/engine-2.ts`): 첫 줄 4칸만 판정에 쓰이고 나머지 12칸은 의미 없음 → 직선·꺾임 타일로 된 4×4 판에서 수원→배수구까지 실제 연결 경로(BFS)로 판정, 물이 닿은 칸 표시. 해 존재 테스트.
3. cube-count(`spatial/batch3/cube-count.ts`): info가 누적 정답 수를 보여 줌 → 답한 라운드 수만 표시하고 정오는 끝난 뒤에만.
4. batch4 성질 테스트(`spatial/engine-4.test.ts`): sum-pyramid·picross-blocks·sprinkler-cover 테스트가 게임 상수를 복제 → 게임 파일에서 상수를 export해 테스트가 import.

본 사이트(it-box.dev)
5. loan-calculator: 601개월 이상 입력 시 오류 문구 없이 결과만 비어 보임 → 범위 밖 입력에 한국어/영어 오류 문구 표시.
6. vat-calculator: 소수 세율에서 부동소수점 오차로 1원 차이 가능 → 정수 연산(또는 오차 보정)으로 계산, 소수 세율 테스트 추가.

## 하지 않을 것 (Out of scope)
- rail-switch 출발 후 분기 잠금: 열차가 한 대씩 출발하는 구조라 퍼즐에 영향 없음(리뷰 판단과 동일).
- 새 게임·새 도구 추가, 다른 게임 동작 변경, 새 의존성.

## 완료 기준
- 위 6건 각각 단위 테스트로 확인(실패 메시지 `fail <이름>`).
- 기존 테스트·e2e 통과, 두 사이트 빌드 통과.
- 두 사이트 운영 배포 후 확인.

```gate
npx -y pnpm@9.11.0 typecheck
npx -y pnpm@9.11.0 vitest run --environment jsdom
npx -y pnpm@9.11.0 build
cd game-site && npx -y pnpm@9.11.0 test
cd game-site && npx -y pnpm@9.11.0 build
cd game-site && npx playwright test qa/spatial-games.e2e.spec.ts qa/spatial-games-2.e2e.spec.ts qa/spatial-games-3.e2e.spec.ts qa/spatial-games-4.e2e.spec.ts qa/arcade-expansion.e2e.spec.ts --project=chromium
```


# 분석: 알려진 한계 6건
| 요구 | 파일 | 테스트 |
| --- | --- | --- |
| 1 laser 빔 경로 | game-site/src/games/spatial/engine-2.ts (laser), spatialSolutions | engine-2.test.ts: fix-laser-path |
| 2 pipe 실제 연결 | engine-2.ts (pipe), spatialSolutions | engine-2.test.ts: fix-pipe-connect |
| 3 cube-count info | spatial/batch3/cube-count.ts | engine-3.test.ts: fix-cube-count-info |
| 4 테스트 상수 import | batch4/sum-pyramid.ts, picross-blocks.ts, sprinkler-cover.ts, engine-4.test.ts | 기존 테스트 유지 |
| 5 대출 범위 오류 문구 | src/tools/loan-calculator/loan-calculator.vue, models, locales/ko.yml·en.yml | loan-calculator.models.test.ts: fix-loan-range |
| 6 부가세 정수 연산 | src/tools/vat-calculator/vat-calculator.models.ts | vat-calculator.models.test.ts: fix-vat-fraction |
영향: laser·pipe 정답 수순 변경 → qa/spatial-games-2.e2e.spec.ts가 spatialSolutions 순회하므로 자동 반영. registry 설명 문구가 규칙과 맞게 갱신 필요(4개 언어).
화면: 기존 렌더러/Naive UI 재사용 → design 생략.


## verified head
HEAD: 94d9487cbc035204d146fed20a22402a56363bfe
Both verify-review.md and verify-qa.md must end with `HEAD: 94d9487cbc035204d146fed20a22402a56363bfe`.

## diff
 game-site/src/games/spatial/batch3/cube-count.ts   |   5 +-
 .../src/games/spatial/batch4/picross-blocks.ts     |   3 +-
 .../src/games/spatial/batch4/sprinkler-cover.ts    |   6 +-
 game-site/src/games/spatial/batch4/sum-pyramid.ts  |  10 +-
 game-site/src/games/spatial/engine-2.test.ts       |  33 ++++++
 game-site/src/games/spatial/engine-2.ts            | 123 +++++++++++++++++++--
 game-site/src/games/spatial/engine-3.test.ts       |  11 ++
 game-site/src/games/spatial/engine-4.test.ts       |  12 +-
 locales/en.yml                                     |   1 +
 locales/ko.yml                                     |   1 +
 .../loan-calculator/loan-calculator.models.test.ts |  16 ++-
 .../loan-calculator/loan-calculator.models.ts      |  12 ++
 src/tools/loan-calculator/loan-calculator.vue      |  19 ++--
 .../vat-calculator/vat-calculator.models.test.ts   |  34 +++++-
 src/tools/vat-calculator/vat-calculator.models.ts  |  14 ++-
 tsconfig.vitest.json                               |   2 +-
 16 files changed, 264 insertions(+), 38 deletions(-)


diff 생략: 파일별로 직접 읽을 것
diff --git a/game-site/src/games/spatial/batch3/cube-count.ts b/game-site/src/games/spatial/batch3/cube-count.ts
index b04f011..3b3f190 100644
--- a/game-site/src/games/spatial/batch3/cube-count.ts
+++ b/game-site/src/games/spatial/batch3/cube-count.ts
@@ -34,6 +34,9 @@ export function cubeCount(): SpatialGame {
     },
     won: () => round === rounds.length && correct >= 4,
     lost: () => wrong >= 2,
-    info: () => `라운드 ${Math.min(round + 1, 5)}/5 · 정답 ${correct}/4`,
+    info: () =>
+      round >= rounds.length || wrong >= 2
+        ? `완료 ${round}/5 · 정답 ${correct}/4`
+        : `라운드 ${round + 1}/5 · 응답 ${round}/5`,
   };
 }
diff --git a/game-site/src/games/spatial/batch4/picross-blocks.ts b/game-site/src/games/spatial/batch4/picross-blocks.ts
index cb5d942..98f1859 100644
--- a/game-site/src/games/spatial/batch4/picross-blocks.ts
+++ b/game-site/src/games/spatial/batch4/picross-blocks.ts
@@ -1,6 +1,7 @@
 import { box, tiles, type SpatialGame } from '../engine-shared';
 
-const solution = ['#####', '#.#.#', '###..', '..###', '#..#.'];
+export const picrossSolution = ['#####', '#.#.#', '###..', '..###', '#..#.'];
+const solution = picrossSolution;
 const clues = (line: string[]) =>
   line
     .join('')
diff --git a/game-site/src/games/spatial/batch4/sprinkler-cover.ts b/game-site/src/games/spatial/batch4/sprinkler-cover.ts
index 6a6a269..36da36b 100644
--- a/game-site/src/games/spatial/batch4/sprinkler-cover.ts
+++ b/game-site/src/games/spatial/batch4/sprinkler-cover.ts
@@ -1,7 +1,9 @@
 import { box, tiles, type SpatialGame } from '../engine-shared';
 
-const pots = [2, 9, 11, 12, 16, 18, 25, 30, 35];
-const rocks = [13, 15, 17, 27, 32];
+export const sprinklerPots = [2, 9, 11, 12, 16, 18, 25, 30, 35];
+export const sprinklerRocks = [13, 15, 17, 27, 32];
+const pots = sprinklerPots;
+const rocks = sprinklerRocks;
 
 export function sprinklerCover(): SpatialGame {
   const sprinklers = Array(36).fill(false);
diff --git a/game-site/src/games/spatial/batch4/sum-pyramid.ts b/game-site/src/games/spatial/batch4/sum-pyramid.ts
index 92e382f..8c55dfa 100644
--- a/game-site/src/games/spatial/batch4/sum-pyramid.ts
+++ b/game-site/src/games/spatial/batch4/sum-pyramid.ts
@@ -1,10 +1,14 @@
 import { box, type SpatialGame } from '../engine-shared';
 
+export const sumPyramidInitial = [2, 0, 4, 5, 0, 0, 9, 0, 0, 28];
+export const sumPyramidShown = [0, 2, 3, 6, 9];
+export const sumPyramidRows = [[0, 1, 2, 3], [4, 5, 6], [7, 8], [9]];
+
 export function sumPyramid(): SpatialGame {
-  const values = [2, 0, 4, 5, 0, 0, 9, 0, 0, 28];
-  const shown = new Set([0, 2, 3, 6, 9]);
+  const values = [...sumPyramidInitial];
+  const shown = new Set(sumPyramidShown);
   let selected = 1;
-  const rows = [[0, 1, 2, 3], [4, 5, 6], [7, 8], [9]];
+  const rows = sumPyramidRows;
   const open = () => values.map((_, i) => i).filter((i) => !shown.has(i));
   return {
     blocks: () =>
diff --git a/game-site/src/games/spatial/engine-2.test.ts b/game-site/src/games/spatial/engine-2.test.ts
index 39d9fc9..f6c928a 100644
--- a/game-site/src/games/spatial/engine-2.test.ts
+++ b/game-site/src/games/spatial/engine-2.test.ts
@@ -45,4 +45,37 @@ describe('second spatial game batch', () => {
     for (let i = 0; i < 10; i++) flood.play(i % 2 ? 'R' : 'Y');
     expect(flood.lost?.()).toBe(true);
   });
+
+  it('fix-laser-path', () => {
+    const beamBlocks = (game: ReturnType<typeof creators['laser-relay']>) =>
+      game.blocks().filter((b) => b.color === '#f6df77');
+    const initial = creators['laser-relay']();
+    const initialBeam = beamBlocks(initial);
+    expect(initialBeam.some((b) => b.x > 3), 'fail fix-laser-path').toBe(false);
+
+    const once = creators['laser-relay']();
+    for (const action of once.actions()) once.play(action);
+    expect(once.won(), 'fail fix-laser-path').toBe(false);
+    expect(beamBlocks(once).some((b) => b.y < 1), 'fail fix-laser-path').toBe(true);
+
+    const solved = creators['laser-relay']();
+    for (const move of spatialSolutions['laser-relay']) solved.play(move);
+    expect(solved.won(), 'fail fix-laser-path').toBe(true);
+    expect(beamBlocks(solved).some((b) => b.x > 3), 'fail fix-laser-path').toBe(true);
+  });
+
+  it('fix-pipe-connect', () => {
+    const once = creators['pipe-link']();
+    for (const action of once.actions()) once.play(action);
+    expect(once.won(), 'fail fix-pipe-connect').toBe(false);
+
+    const firstRowOnly = creators['pipe-link']();
+    for (const move of ['1', '2', '3', '4']) firstRowOnly.play(move);
+    expect(firstRowOnly.won(), 'fail fix-pipe-connect').toBe(false);
+
+    const solved = creators['pipe-link']();
+    for (const move of spatialSolutions['pipe-link']) solved.play(move);
+    expect(solved.won(), 'fail fix-pipe-connect').toBe(true);
+    expect(solved.blocks().filter((b) => b.color === '#47b7d2').length, 'fail fix-pipe-connect').toBeGreaterThanOrEqual(5);
+  });
 });
diff --git a/game-site/src/games/spatial/engine-2.ts b/game-site/src/games/spatial/engine-2.ts
index 070c796..aed9deb 100644
--- a/game-site/src/games/spatial/engine-2.ts
+++ b/game-site/src/games/spatial/engine-2.ts
@@ -3,9 +3,47 @@ import { box, tiles, type SpatialGame } from './engine-shared';
 const colors = ['#e47b85', '#f1bb61', '#77cfa7', '#6881a3'];
 
 function laser(): SpatialGame {
-  const state = [0, 0, 0];
-  const aligned = () => state.every(Boolean);
-  return { blocks: () => [...tiles(4, (i, x, y) => [box(x, y, 0, '#387d91', '')]), box(0, 1, 0.25, '#d95d52', '◉', 0.48, 0.48, 0.48), box(4, 1, 0, '#f1bb61', '◎', 0.9, 0.9, 0.65), ...[0.35, 0.72, 1.08, 1.45, 1.82, 2.18, 2.55, 2.92, 3.28, 3.65].map(x => box(x, 1, 0.28, '#f6df77', '', 0.34, 0.12, 0.12)), ...state.map((v, i) => box(i + 1, 1, 0.42, colors[v], 'ABC'[i] + (v ? '\\' : '/'), 0.82, 0.82, 0.42))], actions: () => ['A', 'B', 'C'], play: k => { const i = 'ABC'.indexOf(k); if (i >= 0) state[i] ^= 1; }, won: aligned, info: () => `◉ → ◎   ${state.map((v, i) => 'ABC'[i] + (v ? '\\' : '/')).join(' ')}` };
+  const state = [0, 1, 0];
+  const symbols = ['|', '/', '━'];
+  const trace = () => {
+    const segments: ReturnType<typeof box>[] = [];
+    let hit = false;
+    for (let i = 0; i < 3; i++) {
+      const startX = i;
+      segments.push(box(startX + 0.35, 1, 0.28, '#f6df77', '', 0.34, 0.12, 0.12));
+      segments.push(box(startX + 0.72, 1, 0.28, '#f6df77', '', 0.34, 0.12, 0.12));
+      const mode = state[i];
+      if (mode === 0) return { segments, hit };
+      if (mode === 1) {
+        segments.push(box(i + 1, 0.65, 0.28, '#f6df77', '', 0.12, 0.34, 0.12));
+        segments.push(box(i + 1, 0.28, 0.28, '#f6df77', '', 0.12, 0.34, 0.12));
+        return { segments, hit };
+      }
+    }
+    segments.push(box(3.35, 1, 0.28, '#f6df77', '', 0.34, 0.12, 0.12));
+    segments.push(box(3.65, 1, 0.28, '#f6df77', '', 0.34, 0.12, 0.12));
+    hit = true;
+    return { segments, hit };
+  };
+  return {
+    blocks: () => {
+      const { segments } = trace();
+      return [
+        ...tiles(4, (i, x, y) => [box(x, y, 0, '#387d91', '')]),
+        box(0, 1, 0.25, '#d95d52', '◉', 0.48, 0.48, 0.48),
+        box(4, 1, 0, '#f1bb61', '◎', 0.9, 0.9, 0.65),
+        ...segments,
+        ...state.map((v, i) => box(i + 1, 1, 0.42, colors[v], 'ABC'[i] + symbols[v], 0.82, 0.82, 0.42)),
+      ];
+    },
+    actions: () => ['A', 'B', 'C'],
+    play: k => {
+      const i = 'ABC'.indexOf(k);
+      if (i >= 0) state[i] = (state[i] + 1) % 3;
+    },
+    won: () => trace().hit,
+    info: () => `◉ → ◎   ${state.map((v, i) => 'ABC'[i] + symbols[v]).join(' ')}`,
+  };
 }
 function peg(): SpatialGame {
   const points = Array.from({ length: 4 }, (_, r) => Array.from({ length: r + 1 }, (_, c) => [r, c] as const)).flat();
@@ -50,16 +88,83 @@ function sort(): SpatialGame {
   return { blocks: () => tubes.flatMap((t, i) => [box(i * 1.15, 1, 0, selected === i ? '#f1bb61' : 'transparent', '', 0.9, 0.9, 1.45), ...t.map((v, j) => box(i * 1.15, 1, 0.2 + j * 0.38, v === 'R' ? '#e47b85' : '#77cfa7', v, 0.68, 0.68, 0.35))]), actions: () => ['1', '2', '3', '4'], play: k => { const i = +k - 1; if (selected < 0) { if (tubes[i].length) selected = i; } else { const src = tubes[selected], dst = tubes[i], ball = src[src.length - 1]; if (i !== selected && dst.length < 3 && (!dst.length || dst[dst.length - 1] === ball)) dst.push(src.pop()!); selected = -1; } }, won: () => tubes.filter(t => t.length).every(t => t.length === 3 && t.every(v => v === t[0])), info: () => `◉ ${selected < 0 ? '—' : selected + 1} · 3` };
 }
 function pipe(): SpatialGame {
-  const turns = Array(16).fill(0);
-  const connected = () => [0, 1, 2, 3].every(i => turns[i] % 2 === 1);
-  const wet = () => { let n = 0; while (n < 4 && turns[n] % 2) n++; return n; };
-  return { blocks: () => tiles(4, (i, x, y) => [box(x, y, 0, i === 0 ? '#f1bb61' : i === 3 ? '#e47b85' : i < wet() ? '#47b7d2' : '#6881a3', `${i + 1} ${i === 0 ? '◉' : i === 3 ? '◎' : ''} ${i < 4 ? (turns[i] % 2 ? '━' : '┃') : '┼'}`, 0.94, 0.94, 0.2)]), actions: () => Array.from({ length: 16 }, (_, i) => String(i + 1)), play: k => { const i = +k - 1; if (i >= 0 && i < 16) turns[i]++; }, won: connected, info: () => `◉ → ◎ · ${wet()}/4` };
+  const kinds: ('I' | 'L')[] = [
+    'I', 'L', 'I', 'L',
+    'L', 'L', 'L', 'I',
+    'I', 'L', 'I', 'L',
+    'L', 'I', 'L', 'I',
+  ];
+  const turns = [
+    0, 0, 1, 2,
+    1, 3, 1, 0,
+    0, 2, 1, 3,
+    0, 1, 2, 0,
+  ];
+  const openings = (i: number) => {
+    const r = turns[i] % 4;
+    if (kinds[i] === 'I') return r % 2 === 0 ? [0, 2] : [1, 3];
+    return [r, (r + 1) % 4];
+  };
+  const glyph = (i: number) => {
+    const r = turns[i] % 4;
+    return kinds[i] === 'I' ? (r % 2 === 0 ? '┃' : '━') : ['┗', '┏', '┓', '┛'][r];
+  };
+  const deltas = [
+    [0, -1],
+    [1, 0],
+    [0, 1],
+    [-1, 0],
+  ];
+  const wetSet = () => {
+    const seen = new Set<number>([0]);
+    const queue = [0];
+    for (let q = 0; q < queue.length; q++) {
+      const u = queue[q];
+      const ux = u % 4;
+      const uy = Math.floor(u / 4);
+      for (const dir of openings(u)) {
+        const vx = ux + deltas[dir][0];
+        const vy = uy + deltas[dir][1];
+        if (vx < 0 || vx >= 4 || vy < 0 || vy >= 4) continue;
+        const v = vy * 4 + vx;
+        if (!seen.has(v) && openings(v).includes((dir + 2) % 4)) {
+          seen.add(v);
+          queue.push(v);
+        }
+      }
+    }
+    return seen;
+  };
+  return {
+    blocks: () => {
+      const wet = wetSet();
+      return tiles(4, (i, x, y) => [
+        box(
+          x,
+          y,
+          0,
+          i === 0 ? '#f1bb61' : i === 15 ? '#e47b85' : wet.has(i) ? '#47b7d2' : '#6881a3',
+          `${i + 1} ${i === 0 ? '◉' : i === 15 ? '◎' : ''} ${glyph(i)}`,
+          0.94,
+          0.94,
+          0.2,
+        ),
+      ]);
+    },
+    actions: () => Array.from({ length: 16 }, (_, i) => String(i + 1)),
+    play: k => {
+      const i = +k - 1;
+      if (i >= 0 && i < 16) turns[i] = (turns[i] + 1) % 4;
+    },
+    won: () => wetSet().has(15),
+    info: () => `◉ → ◎ · ${wetSet().size}/16`,
+  };
 }
 
 export const creators2 = { 'laser-relay': laser, 'peg-jump': peg, 'pyramid-nim': nim, 'river-ferry': ferry, 'flood-tiles': flood, 'water-jugs': jugs, 'ridge-climb': ridge, 'cannon-arc': cannon, 'ball-sort': sort, 'pipe-link': pipe };
 export const spatialSolutions: Record<keyof typeof creators2, string[]> = {
-  'laser-relay': ['A', 'B', 'C'], 'peg-jump': ['7','2','1','4','6','1','4','6','10','3','1','6','8','10','10','3'], 'pyramid-nim': ['A2', 'C1', 'C1', 'C1', 'C1', 'C1'],
+  'laser-relay': ['A', 'A', 'B', 'C', 'C'], 'peg-jump': ['7','2','1','4','6','1','4','6','10','3','1','6','8','10','10','3'], 'pyramid-nim': ['A2', 'C1', 'C1', 'C1', 'C1', 'C1'],
   'river-ferry': ['🐐', '⛵', '🐺', '🐐', '🥬', '⛵', '🐐'], 'flood-tiles': ['Y', 'G', 'B'],
   'water-jugs': ['A→B', 'B→C', 'C→A', 'B→C', 'A→B', 'B→C'], 'ridge-climb': ['→', '→', '→', '→'],
-  'cannon-arc': ['P+', '🔥'], 'ball-sort': ['1', '3', '1', '4', '1', '3', '2', '4', '2', '3', '2', '4'], 'pipe-link': ['1', '2', '3', '4'],
+  'cannon-arc': ['P+', '🔥'], 'ball-sort': ['1', '3', '1', '4', '1', '3', '2', '4', '2', '3', '2', '4'], 'pipe-link': ['1', '2', '2', '6', '7', '11', '15', '15', '16'],
 };
diff --git a/game-site/src/games/spatial/engine-3.test.ts b/game-site/src/games/spatial/engine-3.test.ts
index 0d794d4..40e5f9f 100644
--- a/game-site/src/games/spatial/engine-3.test.ts
+++ b/game-site/src/games/spatial/engine-3.test.ts
@@ -180,6 +180,17 @@ describe('third spatial game batch', () => {
     expect(game.lost?.()).toBe(true);
   });
 
+  it('fix-cube-count-info', () => {
+    const game = creators['cube-count']();
+    for (let round = 0; round < 5; round++) {
+      expect(game.info(), 'fail fix-cube-count-info').not.toContain('정답');
+      const answer = String(game.blocks().length);
+      game.play(answer);
+    }
+    expect(game.won(), 'fail fix-cube-count-info').toBe(true);
+    expect(game.info(), 'fail fix-cube-count-info').toContain('정답');
+  });
+
   it('shadow-match target needs at least three axis turns by BFS', () => {
     type Cube = [number, number, number];
     const rotate = (shape: Cube[], axis: string): Cube[] =>
diff --git a/game-site/src/games/spatial/engine-4.test.ts b/game-site/src/games/spatial/engine-4.test.ts
index 52fec3e..f984e98 100644
--- a/game-site/src/games/spatial/engine-4.test.ts
+++ b/game-site/src/games/spatial/engine-4.test.ts
@@ -2,6 +2,9 @@ import { describe, expect, it } from 'vitest';
 import { creators } from './engine';
 import { creators4, spatialSolutions4 } from './engine-4';
 import { cubeNetNets } from './batch4/cube-net';
+import { sumPyramidInitial, sumPyramidRows } from './batch4/sum-pyramid';
+import { picrossSolution } from './batch4/picross-blocks';
+import { sprinklerPots, sprinklerRocks } from './batch4/sprinkler-cover';
 import { games } from '../registry';
 import { gameLocales, getGameLocaleCopy, type GameLocale } from '../../composables/useGameLocale';
 
@@ -183,12 +186,15 @@ describe('fourth spatial game batch', () => {
   });
   it('sum pyramid has one completion for exposed clues', () => {
     const completions: number[][] = [];
+    const [v0, , v2, v3, , , v6, , , v9] = sumPyramidInitial;
+    const valid = (vals: number[]) =>
+      sumPyramidRows.slice(1).every((row, y) => row.every((i, x) => vals[i] === vals[sumPyramidRows[y][x]] + vals[sumPyramidRows[y][x + 1]]));
     for (let a = 0; a <= 20; a++)
       for (let b = 0; b <= 20; b++)
         for (let c = 0; c <= 20; c++)
           for (let d = 0; d <= 20; d++)
             for (let e = 0; e <= 20; e++)
-              if (2 + a === b && a + 4 === c && 4 + 5 === 9 && b + c === d && c + 9 === e && d + e === 28)
+              if (valid([v0, a, v2, v3, b, c, v6, d, e, v9]))
                 completions.push([a, b, c, d, e]);
     expect(completions).toEqual([[3, 5, 7, 12, 16]]);
     expect(replay('sum-pyramid', spatialSolutions4['sum-pyramid']).won()).toBe(true);
@@ -242,7 +248,7 @@ describe('fourth spatial game batch', () => {
     expect(replay('robot-program', spatialSolutions4['robot-program']).won()).toBe(true);
   });
   it('picross clues have one solution by exhaustive enumeration', () => {
-    const target = ['#####', '#.#.#', '###..', '..###', '#..#.'];
+    const target = picrossSolution;
     const runs = (line: string) =>
       line
         .split(/\.+/)
@@ -279,7 +285,7 @@ describe('fourth spatial game batch', () => {
     expect(replay('queen-towers', spatialSolutions4['queen-towers']).won()).toBe(true);
   });
   it('sprinkler covers have one or two three-unit solutions and no two-unit solution', () => {
-    const pots = [2, 9, 11, 12, 16, 18, 25, 30, 35], rocks = [13, 15, 17, 27, 32];
+    const pots = sprinklerPots, rocks = sprinklerRocks;
     const coverage = (i: number) => {
       const out = new Set([i]);
       for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
diff --git a/locales/en.yml b/locales/en.yml
index 485465d..81d0b22 100644
--- a/locales/en.yml
+++ b/locales/en.yml
@@ -1019,6 +1019,7 @@ tools:
     balance: 'Balance'
     errors:
       invalidInput: 'Enter valid values within supported ranges.'
+      months: 'Enter a term between 1 and 600 months.'
 
   savings-interest-calculator:
     title: 'Savings Interest Calculator'
diff --git a/locales/ko.yml b/locales/ko.yml
index b6797d1..2141efa 100644
--- a/locales/ko.yml
+++ b/locales/ko.yml
@@ -1023,6 +1023,7 @@ tools:
     balance: "잔액"
     errors:
       invalidInput: "올바른 범위의 값을 입력하세요."
+      months: "상환 기간은 1개월에서 600개월 사이로 입력하세요."
 
   savings-interest-calculator:
     title: "예금·적금 이자 계산기"
diff --git a/src/tools/loan-calculator/loan-calculator.models.test.ts b/src/tools/loan-calculator/loan-calculator.models.test.ts
index 1ed2251..bbd1111 100644
--- a/src/tools/loan-calculator/loan-calculator.models.test.ts
+++ b/src/tools/loan-calculator/loan-calculator.models.test.ts
@@ -1,7 +1,7 @@
 import { describe, expect, it } from 'vitest';
-import { calculateLoan } from './loan-calculator.models';
+import { calculateLoan, evaluateLoan } from './loan-calculator.models';
 
-describe('loan-calculator', () =>
+describe('loan-calculator', () => {
   it('matches required hand calculations', () => {
     const a = calculateLoan(100000000, 4, 360, 'amortizing');
     expect(a.monthlyPayment, 'fail loan-amortizing').toBe(477415);
@@ -18,4 +18,14 @@ describe('loan-calculator', () =>
     expect(() => calculateLoan(1, 4, 0, 'bullet')).toThrow();
     expect(() => calculateLoan(1, 4, 601, 'amortizing'), 'fail loan-amortizing').toThrow();
     expect(() => calculateLoan(Number.NaN, 4, 2, 'bullet')).toThrow();
-  }));
+  });
+
+  it('fix-loan-range', () => {
+    const over = evaluateLoan(10000000, 4, 601, 'amortizing');
+    expect(over.result, 'fail fix-loan-range').toBeNull();
+    expect(over.error, 'fail fix-loan-range').toBe('tools.loan-calculator.errors.months');
+    const ok = evaluateLoan(10000000, 4, 600, 'amortizing');
+    expect(ok.error, 'fail fix-loan-range').toBeNull();
+    expect(ok.result, 'fail fix-loan-range').not.toBeNull();
+  });
+});
diff --git a/src/tools/loan-calculator/loan-calculator.models.ts b/src/tools/loan-calculator/loan-calculator.models.ts
index 6fb4651..03320e8 100644
--- a/src/tools/loan-calculator/loan-calculator.models.ts
+++ b/src/tools/loan-calculator/loan-calculator.models.ts
@@ -38,3 +38,15 @@ export function calculateLoan(principal: number, rate: number, months: number, m
   });
   return { monthlyPayment: schedule[0].payment, totalInterest, totalRepayment: principal + totalInterest, schedule };
 }
+
+export function evaluateLoan(principal: number, rate: number, months: number, method: LoanMethod) {
+  try {
+    return { result: calculateLoan(principal, rate, months, method), error: null as string | null };
+  }
+  catch (e) {
+    return {
+      result: null,
+      error: e instanceof Error ? e.message : 'tools.loan-calculator.errors.invalidInput',
+    };
+  }
+}
diff --git a/src/tools/loan-calculator/loan-calculator.vue b/src/tools/loan-calculator/loan-calculator.vue
index c4baf1e..6fb538e 100644
--- a/src/tools/loan-calculator/loan-calculator.vue
+++ b/src/tools/loan-calculator/loan-calculator.vue
@@ -1,21 +1,16 @@
 <script setup lang="ts">
 import { computed, ref } from 'vue';
 import { useI18n } from 'vue-i18n';
-import { calculateLoan } from './loan-calculator.models';
+import { evaluateLoan } from './loan-calculator.models';
 
 const { t } = useI18n();
 const p = ref(10000000);
 const r = ref(4);
 const m = ref(12);
 const method = ref<'amortizing' | 'equalPrincipal' | 'bullet'>('amortizing');
-const result = computed(() => {
-  try {
-    return calcul

## how to run
```
npx -y pnpm@9.11.0 typecheck
npx -y pnpm@9.11.0 vitest run --environment jsdom
npx -y pnpm@9.11.0 build
cd game-site && npx -y pnpm@9.11.0 test
cd game-site && npx -y pnpm@9.11.0 build
cd game-site && npx playwright test qa/spatial-games.e2e.spec.ts qa/spatial-games-2.e2e.spec.ts qa/spatial-games-3.e2e.spec.ts qa/spatial-games-4.e2e.spec.ts qa/arcade-expansion.e2e.spec.ts --project=chromium
```
