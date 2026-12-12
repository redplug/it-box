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
