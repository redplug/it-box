## requirements
## this round (우선)
# 4회차 (경로 game-site/src/games/skill/)
1. curling/CurlingStone.vue onPointerCancel: 첫 줄에 `if (!dragStart) return;` (스톤 이동 중 cancel이 aim을 지워 투구 버튼이 먹통).
2. archery/WindArchery.vue, slice/SliceMaster.vue: pointercancel이 onPointerUp을 호출해 발사/절단됨. 취소는 발사·절단 없이 진행 중 끌기만 버려야 함(같은 가드 포함). 다른 컴포넌트는 수정하지 않음.


# 실력형 3D 게임 작은 문제 2건

## 목표 (Why)
실수 탭으로 투구가 날아가지 않게 하고, 시작 전 화면에서 과녁·하우스가 보이게 한다.

## 하지 않을 것
- 다른 게임 규칙·점수 방식 변경

## 완료 기준
- 컬링: 끌지 않은 탭(또는 위로 20px 미만)은 투구를 소모하지 않는다.
- 360x780에서 5종 시작 전 "시작" 버튼이 컬링 하우스, 양궁 과녁 등 핵심 그림을 가리지 않는다(버튼을 arena 아래쪽에 배치).
- 테스트·빌드 통과, 배포.

```gate
cd game-site && npx -y pnpm@9.11.0 test
cd game-site && npx -y pnpm@9.11.0 build
```


## verified head
HEAD: 7eb68d6822dceca7a65f7fa93760cbf869017d39
Both verify-review.md and verify-qa.md must end with `HEAD: 7eb68d6822dceca7a65f7fa93760cbf869017d39`.

## diff
diff --git a/game-site/src/games/skill/archery/WindArchery.vue b/game-site/src/games/skill/archery/WindArchery.vue
index 0f4b1e1..b536490 100644
--- a/game-site/src/games/skill/archery/WindArchery.vue
+++ b/game-site/src/games/skill/archery/WindArchery.vue
@@ -142,6 +142,12 @@ function onPointerUp() {
   doShoot();
 }
 
+function onPointerCancel() {
+  if (!run.drawing) return;
+  run.drawing = false;
+  draw();
+}
+
 function onKeyDown(e: KeyboardEvent) {
   if (isRecordControl(e) || status.value !== 'playing' || run.finished) return;
   if (e.altKey || e.ctrlKey || e.metaKey) return;
@@ -201,7 +207,7 @@ onBeforeUnmount(() => {
         @pointerdown="onPointerDown"
         @pointermove="onPointerMove"
         @pointerup="onPointerUp"
-        @pointercancel="onPointerUp"
+        @pointercancel="onPointerCancel"
       />
       <div class="skill-hud">
         {{ copy.arrows }}: {{ arrowsUsed }}/{{ TOTAL_ARROWS }} · {{ copy.score }}: {{ scoreMm.toLocaleString(locale) }} mm
diff --git a/game-site/src/games/skill/archery/scene.ts b/game-site/src/games/skill/archery/scene.ts
index 6489371..d99afc8 100644
--- a/game-site/src/games/skill/archery/scene.ts
+++ b/game-site/src/games/skill/archery/scene.ts
@@ -4,7 +4,7 @@ const TARGET_RADIUS = 0.61;
 
 function getProjection(width: number, height: number) {
   const cx = width * 0.5;
-  const cy = height * 0.54;
+  const cy = height * 0.48;
   const radiusPx = Math.max(width * 0.27, Math.min(width, height) * 0.28);
   const scale = radiusPx / TARGET_RADIUS;
   return { cx, cy, scale };
diff --git a/game-site/src/games/skill/curling/CurlingStone.vue b/game-site/src/games/skill/curling/CurlingStone.vue
index 7962414..912ad77 100644
--- a/game-site/src/games/skill/curling/CurlingStone.vue
+++ b/game-site/src/games/skill/curling/CurlingStone.vue
@@ -62,6 +62,7 @@ let previous: number | undefined;
 let context: CanvasRenderingContext2D | null = null;
 let observer: ResizeObserver | undefined;
 let dragStart: { x: number; y: number } | null = null;
+let dragStartAim: typeof run.aim = null;
 let dragCancelled = false;
 
 function draw() {
@@ -128,7 +129,8 @@ function onPointerDown(e: PointerEvent) {
   const rect = canvas.value?.getBoundingClientRect();
   if (!rect) return;
   dragStart = { x: e.clientX - rect.left, y: e.clientY - rect.top };
-  dragCancelled = false;
+  dragStartAim = run.aim ? { ...run.aim } : null;
+  dragCancelled = true;
   (e.target as HTMLElement)?.setPointerCapture?.(e.pointerId);
 }
 
@@ -138,26 +140,39 @@ function onPointerMove(e: PointerEvent) {
   if (!rect) return;
   const x = e.clientX - rect.left;
   const y = e.clientY - rect.top;
-  const dyPx = dragStart.y - y;
-  if (dyPx <= 8) {
+  const aim = mapDragToAim(x - dragStart.x, dragStart.y - y, rect.height);
+  if (!aim) {
     dragCancelled = true;
     return;
   }
   dragCancelled = false;
-  const { dx, dy, power } = mapDragToAim(x - dragStart.x, dyPx, rect.height);
-  setAim(run, dx, dy, power);
+  setAim(run, aim.dx, aim.dy, aim.power);
   draw();
 }
 
 function onPointerUp() {
   if (!dragStart) return;
   dragStart = null;
+  dragStartAim = null;
   if (!dragCancelled) {
     doThrow();
   }
   dragCancelled = false;
 }
 
+function onPointerCancel() {
+  if (!dragStart) return;
+  dragStart = null;
+  dragCancelled = false;
+  if (dragStartAim) {
+    setAim(run, dragStartAim.dx, dragStartAim.dy, dragStartAim.power);
+    dragStartAim = null;
+  } else {
+    run.aim = null;
+  }
+  draw();
+}
+
 function onKeyDown(e: KeyboardEvent) {
   if (isRecordControl(e) || status.value !== 'playing') return;
   if (e.altKey || e.ctrlKey || e.metaKey) return;
@@ -221,7 +236,7 @@ onBeforeUnmount(() => {
         @pointerdown="onPointerDown"
         @pointermove="onPointerMove"
         @pointerup="onPointerUp"
-        @pointercancel="onPointerUp"
+        @pointercancel="onPointerCancel"
       />
       <div class="skill-hud">
         {{ copy.throws }}: {{ throwsUsed }}/{{ TOTAL_THROWS }} · {{ copy.score }}: {{ scoreMm.toLocaleString(locale) }} mm
diff --git a/game-site/src/games/skill/curling/engine.test.ts b/game-site/src/games/skill/curling/engine.test.ts
index 42ab751..40f30a0 100644
--- a/game-site/src/games/skill/curling/engine.test.ts
+++ b/game-site/src/games/skill/curling/engine.test.ts
@@ -78,7 +78,9 @@ describe('skill-engines curling-stone', () => {
     for (let dyPx = 60; dyPx <= 130; dyPx += 10) {
       for (let dxPx = -30; dxPx <= 30; dxPx += 10) {
         const run = createRun();
-        const { dx, dy, power } = mapDragToAim(dxPx, dyPx, 288);
+        const aim = mapDragToAim(dxPx, dyPx, 288);
+        expect(aim).not.toBeNull();
+        const { dx, dy, power } = aim!;
         setAim(run, dx, dy, power);
         releaseThrow(run);
         for (let step = 0; step < 1200 && run.simulating; step++) {
@@ -89,4 +91,11 @@ describe('skill-engines curling-stone', () => {
       }
     }
   });
+
+  it('rejects drags with less than 20px upward movement', () => {
+    expect(mapDragToAim(0, 0, 288)).toBeNull();
+    expect(mapDragToAim(10, 19.9, 288)).toBeNull();
+    expect(mapDragToAim(0, -15, 288)).toBeNull();
+    expect(mapDragToAim(0, 20, 288)).not.toBeNull();
+  });
 });
diff --git a/game-site/src/games/skill/curling/engine.ts b/game-site/src/games/skill/curling/engine.ts
index e8eee1b..c586626 100644
--- a/game-site/src/games/skill/curling/engine.ts
+++ b/game-site/src/games/skill/curling/engine.ts
@@ -44,7 +44,8 @@ export function mapDragToAim(
   dxPx: number,
   dyPx: number,
   rectHeight: number,
-): { dx: number; dy: number; power: number } {
+): { dx: number; dy: number; power: number } | null {
+  if (dyPx < 20) return null;
   const maxAngleRad = (8 * Math.PI) / 180;
   const angleRad = Math.max(-maxAngleRad, Math.min(maxAngleRad, (dxPx / 30) * ((2 * Math.PI) / 180)));
   const dx = Math.sin(angleRad);
diff --git a/game-site/src/games/skill/skill.css b/game-site/src/games/skill/skill.css
index 03ab031..193bba8 100644
--- a/game-site/src/games/skill/skill.css
+++ b/game-site/src/games/skill/skill.css
@@ -42,8 +42,9 @@
   position: absolute;
   inset: 0;
   display: flex;
-  align-items: center;
+  align-items: flex-end;
   justify-content: center;
+  padding: 0.25rem 1rem;
   background: rgba(10, 16, 40, 0.45);
 }
 
@@ -55,6 +56,7 @@
   margin-top: 0.75rem;
 }
 
+.skill-overlay button,
 .skill-actions button {
   min-width: 44px;
   min-height: 44px;
diff --git a/game-site/src/games/skill/slice/SliceMaster.vue b/game-site/src/games/skill/slice/SliceMaster.vue
index 4ac34d9..11f69be 100644
--- a/game-site/src/games/skill/slice/SliceMaster.vue
+++ b/game-site/src/games/skill/slice/SliceMaster.vue
@@ -164,6 +164,14 @@ function onPointerUp(e: PointerEvent) {
   commitCut(startPt.x, startPt.y, pt.x, pt.y);
 }
 
+function onPointerCancel() {
+  if (!dragStart) return;
+  dragStart = null;
+  run.cut = null;
+  hasCutLine.value = false;
+  draw();
+}
+
 function onKeyDown(e: KeyboardEvent) {
   if (isRecordControl(e) || status.value !== 'playing') return;
   if (e.altKey || e.ctrlKey || e.metaKey) return;
@@ -229,7 +237,7 @@ onBeforeUnmount(() => {
         @pointerdown="onPointerDown"
         @pointermove="onPointerMove"
         @pointerup="onPointerUp"
-        @pointercancel="onPointerUp"
+        @pointercancel="onPointerCancel"
       />
       <div class="skill-hud">
         {{ copy.shape }}: {{ shapeIndex + 1 }}/{{ TOTAL_SHAPES }}


## how to run
```
cd game-site && npx -y pnpm@9.11.0 test
cd game-site && npx -y pnpm@9.11.0 build
```
