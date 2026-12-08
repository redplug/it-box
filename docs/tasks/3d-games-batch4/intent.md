# 신규 3D 게임 10종 (4차)

## 목표 (Why)
game.it-box.dev의 3D 카탈로그를 31종 → 41종으로 늘리고 운영 배포까지 끝낸다. 기존 53종(2D 포함)과 규칙이 겹치지 않고, 실제로 생각해야 풀리는 퍼즐만 추가한다.

## 범위
기존 `game-site/src/games/spatial` 엔진(`SpatialGame`, `box`/`tiles`)을 쓰고 `batch4/<slug>.ts` + `engine-4.ts`로 추가한다. 게임별 상세 명세: `docs/tasks/3d-games-batch4/spec.md`.

| slug | 제목 | 핵심 규칙 |
|---|---|---|
| pancake-sort | 팬케이크 뒤집기 | 크기 다른 6장 더미, 위에서 k장을 한 번에 뒤집어 크기순 정렬 |
| cube-net | 전개도 접기 | 전개도를 접었을 때 ★ 맞은편 면 맞히기, 5라운드 |
| sum-pyramid | 숫자 피라미드 | 각 블록 = 아래 두 블록의 합. 빈 칸 숫자 채우기 |
| marble-weigh | 무거운 구슬 찾기 | 구슬 8개 중 무거운 1개를 저울 2번으로 찾기(결과는 후보가 가장 많이 남는 쪽으로 정해짐) |
| robot-program | 로봇 명령 | 명령을 쌓은 뒤 실행, 높이 1 이하만 오르며 목표 도착 |
| picross-blocks | 블록 노노그램 | 5×5 행·열 단서대로 블록 세우기 |
| queen-towers | 여왕 탑 배치 | 6×6에 서로 공격하지 않게 6개 배치 |
| piece-pack | 조각 채우기 | 테트로미노 5개로 4×5 판 빈틈없이 채우기 |
| sprinkler-cover | 스프링클러 배치 | 바위에 막히는 십자 범위로 3개 배치해 모든 화분에 물 |
| key-doors | 열쇠와 문 | 색 열쇠를 모아 같은 색 문을 열고 이동 한도 안에 출구 도달 |

## 하지 않을 것 (Out of scope)
- three.js 등 새 의존성, 새 렌더러
- 기존 게임 동작 변경
- it-box.dev 본 사이트 변경

## 완료 기준
- 10종이 레지스트리·4개 언어 제목/설명·점수 규칙·아이콘·사이트맵에 등록되고 `/?dimension=3d`에서 41종이 보인다.
- 각 게임은 결정적이고, 승리 판정은 화면 상태에 대한 규칙 검사이며, 승리 전 정답을 노출하지 않는다.
- `spatialSolutions4` 정답 수순으로 승리, 버튼 순서대로 한 번씩·부분 수순으로는 승리하지 않음을 단위 테스트로 확인하고, 게임별 퍼즐 성질(해 유일성·BFS 최소 수·단순 전략 실패)을 테스트한다.
- e2e로 시작→풀이→완료→기록 표시→새 게임 통과, 360px 폭에서 10종 모두 가로 스크롤·콘솔 오류 없음.
- game.it-box.dev 운영 배포 후 41종 노출 확인.

```gate
cd game-site && npx -y pnpm@9.11.0 test
cd game-site && npx -y pnpm@9.11.0 build
cd game-site && npx playwright test qa/spatial-games.e2e.spec.ts qa/spatial-games-2.e2e.spec.ts qa/spatial-games-3.e2e.spec.ts qa/spatial-games-4.e2e.spec.ts qa/arcade-expansion.e2e.spec.ts --project=chromium
```
