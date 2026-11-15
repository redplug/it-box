# Google Timeline 로컬 시각화 도구 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Google Timeline JSON을 외부 전송 없이 브라우저에서 분석해 기간별 이동 요약과 Canvas 경로 미리보기를 제공한다.

**Architecture:** 순수 TypeScript 파서가 지원 JSON 형식을 `TimelinePoint[]`로 정규화한다. Vue 화면은 파일 입력, 기간 선택, 요약, Canvas 그리기를 맡는다. 원본 파일·파일명·장소명은 정규화 결과에 보존하지 않는다.

**Tech Stack:** Vue 3, TypeScript, Vitest, Playwright, Naive UI, Canvas 2D.

**Spec:** `docs/superpowers/specs/2026-08-27-google-timeline-local-visualizer-design.md`

## Global Constraints

- 외부 네트워크 요청, Google API, 지도 SDK, 위치 권한, 로컬 저장소, 영상 인코더, 새 npm 의존성 금지.
- 파일 내용·파일명·좌표·날짜·요약을 Plausible 또는 다른 분석 이벤트로 보내지 않는다.
- 원본 `mahlernim/google-timeline-visualizer` 코드·로고·스크린샷·샘플 데이터를 복사하지 않는다.
- 테스트 fixture는 가상 좌표·가상 날짜만 사용한다.
- 새 코드 전부 TDD: 실패 테스트 확인 후 최소 구현을 작성한다.

---

### Task 1: Timeline 정규화·계산 도메인

**Files:**

- Create: `src/tools/google-timeline-visualizer/timeline.models.ts`
- Create: `src/tools/google-timeline-visualizer/timeline.models.test.ts`

**Interfaces:**

- Produces: `TimelinePoint`, `TimelineParseResult`, `normalizeTimeline(input: unknown)`, `filterPointsByDate(points, startDate, endDate)`, `calculateDistanceKm(points)`.
- Consumes: 없음.

- [ ] **Step 1: 현재 배열 형식 failing test 작성**

```ts
test('normalizes current Timeline array entries in timestamp order', () => {
  const result = normalizeTimeline([
    { startTime: '2025-01-02T00:00:00Z', latLng: '37.5665,126.9780' },
    { startTime: '2025-01-01T00:00:00Z', latLng: '35.1796,129.0756' },
  ]);

  expect(result).toEqual({
    points: [
      { latitude: 35.1796, longitude: 129.0756, timestamp: '2025-01-01T00:00:00.000Z' },
      { latitude: 37.5665, longitude: 126.978, timestamp: '2025-01-02T00:00:00.000Z' },
    ],
    error: undefined,
  });
});
```

- [ ] **Step 2: RED 확인**

Run: `pnpm vitest run src/tools/google-timeline-visualizer/timeline.models.test.ts`

Expected: FAIL because `timeline.models.ts` does not exist.

- [ ] **Step 3: 최소 타입·현재 배열 파서 구현**

```ts
export interface TimelinePoint {
  latitude: number
  longitude: number
  timestamp: string
}

export interface TimelineParseResult {
  points: TimelinePoint[]
  error?: 'unsupported-format'
}

export function normalizeTimeline(input: unknown): TimelineParseResult {
  // Read valid { startTime, latLng } entries, normalize ISO time, sort.
}
```

- [ ] **Step 4: GREEN 확인**

Run: `pnpm vitest run src/tools/google-timeline-visualizer/timeline.models.test.ts`

Expected: PASS.

- [ ] **Step 5: semanticSegments·검증·기간·거리 failing tests 작성**

```ts
test('reads route points from semanticSegments activity paths', () => {
  const result = normalizeTimeline({ semanticSegments: [{
    startTime: '2025-02-01T00:00:00Z',
    timelinePath: [{ point: '37.5,127.0', time: '2025-02-01T01:00:00Z' }],
  }] });
  expect(result.points).toHaveLength(1);
});

test('drops invalid and duplicate coordinates', () => {
  const result = normalizeTimeline([
    { startTime: '2025-01-01T00:00:00Z', latLng: '37.5,127.0' },
    { startTime: '2025-01-01T00:00:00Z', latLng: '37.5,127.0' },
    { startTime: 'not-a-date', latLng: '37.5,127.0' },
    { startTime: '2025-01-01T01:00:00Z', latLng: '-91,127.0' },
  ]);
  expect(result.points).toEqual([{ latitude: 37.5, longitude: 127, timestamp: '2025-01-01T00:00:00.000Z' }]);
});

test('returns unsupported-format for unknown JSON shapes', () => {
  expect(normalizeTimeline({ data: [] })).toEqual({ points: [], error: 'unsupported-format' });
});

test('filters inclusive local calendar dates', () => {
  const points = [{ latitude: 37.5, longitude: 127, timestamp: '2025-01-02T12:00:00.000Z' }];
  expect(filterPointsByDate(points, '2025-01-02', '2025-01-02')).toEqual(points);
});

test('calculates Haversine distance in kilometers', () => {
  expect(calculateDistanceKm([
    { latitude: 0, longitude: 0, timestamp: '2025-01-01T00:00:00.000Z' },
    { latitude: 0, longitude: 1, timestamp: '2025-01-01T01:00:00.000Z' },
  ])).toBeCloseTo(111.195, 3);
});
```

- [ ] **Step 6: RED 확인**

Run: `pnpm vitest run src/tools/google-timeline-visualizer/timeline.models.test.ts`

Expected: FAIL only on missing semantic extraction, validation, filter, or distance behavior.

- [ ] **Step 7: 최소 정규화·계산 구현**

```ts
export function filterPointsByDate(points: TimelinePoint[], startDate: string, endDate: string) {
  return points.filter(({ timestamp }) => {
    const date = new Date(timestamp).toLocaleDateString('en-CA');
    return date >= startDate && date <= endDate;
  });
}

export function calculateDistanceKm(points: TimelinePoint[]) {
  // Haversine sum for consecutive points; 0 below two points.
}
```

Read `semanticSegments[*].timelinePath[*].point` as `lat,lng`. Keep only finite latitude -90..90, longitude -180..180, valid ISO times. De-duplicate `timestamp/latitude/longitude`, then sort.

- [ ] **Step 8: GREEN 및 타입 검사**

Run: `pnpm vitest run src/tools/google-timeline-visualizer/timeline.models.test.ts && pnpm typecheck`

Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add src/tools/google-timeline-visualizer/timeline.models.ts src/tools/google-timeline-visualizer/timeline.models.test.ts
git commit -m "feat: parse local Google Timeline exports"
```

### Task 2: 로컬 전용 Vue 시각화 화면

**Files:**

- Create: `src/tools/google-timeline-visualizer/google-timeline-visualizer.vue`
- Create: `src/tools/google-timeline-visualizer/google-timeline-visualizer.e2e.spec.ts`

**Interfaces:**

- Consumes: Task 1 exports.
- Produces: `timeline-privacy-notice`, `timeline-file-input`, `timeline-summary`, `timeline-canvas`, `timeline-reset` test IDs.

- [ ] **Step 1: failing E2E test 작성**

```ts
test('shows local-processing notice and analyzes fictional Timeline file', async ({ page }) => {
  await page.goto('/google-timeline-visualizer');
  await expect(page.getByTestId('timeline-privacy-notice')).toContainText('브라우저에서만 처리');
  await page.getByTestId('timeline-file-input').setInputFiles({
    name: 'fictional-timeline.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify([
      { startTime: '2025-01-01T00:00:00Z', latLng: '37.5,127.0' },
      { startTime: '2025-01-02T00:00:00Z', latLng: '37.6,127.1' },
    ])),
  });
  await expect(page.getByTestId('timeline-summary')).toContainText('2');
  await expect(page.getByTestId('timeline-canvas')).toBeVisible();
});
```

- [ ] **Step 2: RED 확인**

Run: `pnpm playwright test src/tools/google-timeline-visualizer/google-timeline-visualizer.e2e.spec.ts`

Expected: FAIL because route and component do not exist.

- [ ] **Step 3: 최소 Vue 화면 구현**

Use native `<input type="file" accept="application/json,.json">` with `data-testid="timeline-file-input"`. Call `JSON.parse(await file.text())` inside try/catch. Keep only normalized points and selected date refs; do not retain `File`, `file.name`, raw text, or parsed input.

```ts
async function onFileSelected(file: File) {
  if (!file.name.endsWith('.json') && file.type !== 'application/json') {
    error.value = 'JSON 파일만 선택할 수 있습니다.';
    return;
  }
  try {
    const result = normalizeTimeline(JSON.parse(await file.text()));
    // Store only result.points and safe state.
  }
  catch {
    error.value = '읽을 수 있는 Timeline JSON 파일이 아닙니다.';
  }
}
```

Render first-screen privacy notice, file input, inclusive start/end dates, summary, and Canvas 2D line preview. Canvas uses min/max coordinate scaling with margin; never renders place names or coordinate text. Use `requestAnimationFrame` only for line animation and cancel it in `onBeforeUnmount`.

- [ ] **Step 4: GREEN 확인**

Run: `pnpm playwright test src/tools/google-timeline-visualizer/google-timeline-visualizer.e2e.spec.ts`

Expected: PASS.

- [ ] **Step 5: invalid input·reset failing E2E tests 작성**

```ts
test('rejects non-JSON input without rendering summary', async ({ page }) => {
  await page.goto('/google-timeline-visualizer');
  await page.getByTestId('timeline-file-input').setInputFiles({
    name: 'not-json.txt', mimeType: 'text/plain', buffer: Buffer.from('x'),
  });
  await expect(page.getByTestId('timeline-error')).toContainText('JSON');
  await expect(page.getByTestId('timeline-summary')).toHaveCount(0);
});

test('clears local analysis state', async ({ page }) => {
  await page.goto('/google-timeline-visualizer');
  await page.getByTestId('timeline-file-input').setInputFiles({
    name: 'fictional-timeline.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify([{ startTime: '2025-01-01T00:00:00Z', latLng: '37.5,127.0' }])),
  });
  await page.getByTestId('timeline-reset').click();
  await expect(page.getByTestId('timeline-summary')).toHaveCount(0);
});
```

- [ ] **Step 6: RED 확인**

Run: `pnpm playwright test src/tools/google-timeline-visualizer/google-timeline-visualizer.e2e.spec.ts`

Expected: FAIL because reset/error behavior is absent.

- [ ] **Step 7: 최소 오류·reset 구현**

Render `timeline-error` only with errors and `timeline-summary` only with selected points. Reset all point/date/error refs and input element value. No file/raw JSON ref exists to clear.

- [ ] **Step 8: GREEN 및 타입 검사**

Run: `pnpm playwright test src/tools/google-timeline-visualizer/google-timeline-visualizer.e2e.spec.ts && pnpm typecheck`

Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add src/tools/google-timeline-visualizer/google-timeline-visualizer.vue src/tools/google-timeline-visualizer/google-timeline-visualizer.e2e.spec.ts
git commit -m "feat: add local timeline route preview"
```

### Task 3: 도구 등록·고지·사용 안내

**Files:**

- Create: `src/tools/google-timeline-visualizer/index.ts`
- Modify: `src/tools/index.ts`
- Modify: `src/content/tool-guides.ts`
- Modify: `locales/ko.yml`
- Modify: `locales/en.yml`
- Modify: `NOTICE.md`
- Test: `src/tools/google-timeline-visualizer/google-timeline-visualizer.e2e.spec.ts`

**Interfaces:**

- Produces: lazy-loaded route listed under `Images and videos`, Korean/English title and description, route-keyed usage guide.
- Consumes: Task 2 component and existing `defineTool` convention.

- [ ] **Step 1: route discoverability failing E2E assertion 추가**

```ts
test('registers local Timeline visualizer route', async ({ page }) => {
  await page.goto('/google-timeline-visualizer');
  await expect(page).toHaveTitle(/ - it-box$/);
  await expect(page.getByTestId('timeline-privacy-notice')).toBeVisible();
});
```

- [ ] **Step 2: RED 확인**

Run: `pnpm playwright test src/tools/google-timeline-visualizer/google-timeline-visualizer.e2e.spec.ts`

Expected: FAIL until tool index is registered.

- [ ] **Step 3: tool index·registry 구현**

```ts
export const tool = defineTool({
  name: translate('tools.google-timeline-visualizer.title'),
  path: '/google-timeline-visualizer',
  description: translate('tools.google-timeline-visualizer.description'),
  keywords: ['google', 'timeline', 'location history', 'travel', 'route', 'timeline.json'],
  component: () => import('./google-timeline-visualizer.vue'),
  icon: Route,
  createdAt: new Date('2026-08-27'),
});
```

Import and add tool under `Images and videos`. Add only `title` and `description` in Korean and English locale entries.

- [ ] **Step 4: guide·NOTICE 고지 구현**

Add route guide: purpose, JSON select → period select → Canvas check steps; limits (no maps/MP4/place-name lookup); safety (own data only, avoid shared devices). Add NOTICE paragraph: source repository URL, MIT link, independently written code/assets, no affiliation or endorsement.

- [ ] **Step 5: GREEN·회귀 검사**

Run: `pnpm playwright test src/tools/google-timeline-visualizer/google-timeline-visualizer.e2e.spec.ts && pnpm test:unit && pnpm typecheck && pnpm build`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/tools/google-timeline-visualizer/index.ts src/tools/index.ts src/content/tool-guides.ts locales/ko.yml locales/en.yml NOTICE.md src/tools/google-timeline-visualizer/google-timeline-visualizer.e2e.spec.ts
git commit -m "feat: register privacy-first Timeline visualizer"
```

### Task 4: 브라우저 privacy 검증

**Files:**

- Modify: Task 2 E2E spec only.

**Interfaces:**

- Consumes: completed route and fixture.
- Produces: proof no external service request occurs during analysis.

- [ ] **Step 1: external request guard failing test 작성**

```ts
test('does not request external services while analyzing a file', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', request => requests.push(request.url()));
  await page.goto('/google-timeline-visualizer');
  await page.getByTestId('timeline-file-input').setInputFiles({
    name: 'fictional-timeline.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify([{ startTime: '2025-01-01T00:00:00Z', latLng: '37.5,127.0' }])),
  });
  await expect(page.getByTestId('timeline-summary')).toBeVisible();
  expect(requests.filter(url => !url.startsWith('http://127.0.0.1:5050/'))).toEqual([]);
});
```

- [ ] **Step 2: RED 또는 baseline 확인**

Run: `pnpm preview --host 127.0.0.1` in one terminal, then `BASE_URL=http://127.0.0.1:5050 pnpm playwright test src/tools/google-timeline-visualizer/google-timeline-visualizer.e2e.spec.ts`.

Expected: Test exposes any future external request. Current local-only implementation passes once preview assets are excluded.

- [ ] **Step 3: production verification**

Run: `pnpm test:unit && pnpm typecheck && pnpm build`

Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/tools/google-timeline-visualizer/google-timeline-visualizer.e2e.spec.ts
git commit -m "test: verify local Timeline processing"
```

## Plan self-review

- Spec coverage: Tasks 1–2 cover local parsing, summaries, dates, Canvas, invalid input, reset. Task 3 covers route, guide, privacy, source transparency. Task 4 guards against external requests.
- Placeholder scan: No deferred behavior or unspecified error handling.
- Type consistency: Task 1 owns `TimelinePoint` and parser/filter/distance exports. Task 2 imports them. Task 3 lazy-loads Task 2 component.
