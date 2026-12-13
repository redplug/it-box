# 디자인 명세 (scene 그리기 + 공통 CSS)

디자인 담당 산출물만: `game-site/src/games/skill/types.ts`, `skill/skill.css`, `skill/<slug>/scene.ts` 5개. 다른 파일 수정 금지. 의존성 추가 금지. Canvas 2D 원근(3D 느낌), `src/games/orbit-runner/scene.ts` 방식.

## types.ts (그대로 작성, 개발이 이 상태를 만든다)
모든 좌표는 게임 세계 단위. scene은 상태를 읽기만 한다.
```ts
export interface CurlingState { stones: { x: number; y: number }[]; moving: { x: number; y: number } | null; aim: { dx: number; dy: number; power: number } | null }
// 시트: x -2.0..2.0 m, y 0(던지는 곳)..30 m, 하우스 중심 (0, 27), 반지름 1.8 m. power 0..1
export interface TightropeState { angle: number; gust: number; elapsedMs: number; fallen: boolean }
// angle 라디안(+ 오른쪽), |angle| >= 0.6 낙하. gust -1..1 (+ 오른쪽으로 미는 바람)
export interface ArcheryState { aim: { x: number; y: number }; wind: { x: number; y: number }; hits: { x: number; y: number }[]; drawing: boolean }
// 과녁 평면 m, 중심 (0,0), 반지름 0.61. wind m/s
export interface SkiState { phase: 'ready' | 'inrun' | 'flight' | 'landed'; x: number; y: number; angle: number; distanceM: number }
// x 도약대 끝에서 전방 m, y 높이 m(도약대 끝 = 0, inrun은 x<0, y>0). 착지 사면: y = -0.6 * x. angle 몸 기울기 라디안
export interface SliceState { polygon: { x: number; y: number }[]; depth: number; cut: { x1: number; y1: number; x2: number; y2: number } | null; errorBp: number | null }
// 볼록 다각형 밑면(-1..1 좌표)의 기둥. 위에서 비스듬히 본 입체로 그림. 선으로 수직 절단. errorBp 있으면 두 조각을 벌려 표시
```

## scene.ts 서명
`export function drawScene(ctx: CanvasRenderingContext2D, width: number, height: number, state: XState): void` (CSS px, DPR 변환은 호출자)
컬링은 추가로 `export function screenToSheet...` 불필요: 조작은 화면 끌기 벡터만 씀.
양궁·절단은 입력 좌표 변환이 필요하므로 `export function toWorld(px: number, py: number, width: number, height: number): {x:number;y:number}` 를 함께 export(그림과 같은 투영의 역변환).

## 수치 사양
- 배경 #0a1028, 하늘 그라데이션 #080d25→#25204e, 강조 #65dbc9, 위험 #ee766e, 금색 #ffc18a, 글자 #f2fcff.
- canvas 폭 328px(360px 화면)에서 과녁 지름 ≥ 160px, 컬링 하우스 가로 ≥ 90px, 스키 선수 ≥ 16px, 절단 입체 폭 ≥ 180px.
- 바람/돌풍은 canvas 안에 화살표+수치로 표시, 상단 8px 여백.

## skill.css (전역 클래스)
`.skill-game` (width:min(100%,48rem), margin auto, text-align center), `.skill-arena` (relative, radius 1rem, border 1px #576587, overflow hidden, touch-action none), `.skill-arena canvas` (block, width 100%, height clamp(360px,110vw,520px)), `.skill-hud` (좌상단 pill, tabular-nums), `.skill-overlay` (중앙 버튼), `.skill-actions` (flex wrap, gap .5rem, 버튼 min 44x44px). 설명 글자색 var(--muted-color).
