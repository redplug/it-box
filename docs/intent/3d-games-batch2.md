# 신규 3D 게임 10종 (2차)

## 목표 (Why)
game.it-box.dev의 3D 카탈로그를 10종 → 20종으로 늘린다. 기존 3D 10종과 규칙이 겹치지 않는, 실제로 끝까지 풀 수 있는 게임만 추가한다.

## 범위
기존 `game-site/src/games/spatial` 엔진(아이소메트릭 SVG 블록, `SpatialGame` 인터페이스)을 그대로 쓰고 아래 10종을 추가한다.
laser-relay, peg-jump, pyramid-nim, river-ferry, flood-tiles, water-jugs, ridge-climb, cannon-arc, ball-sort, pipe-link

## 하지 않을 것 (Out of scope)
- three.js 등 새 의존성, 새 렌더러
- 기존 게임 동작 변경
- it-box.dev 본 사이트 변경

## 완료 기준
- 10종이 레지스트리·4개 언어 제목/설명·점수 규칙·아이콘·사이트맵에 등록되고 `/?dimension=3d`에서 20종이 보인다.
- 각 게임은 결정적(시드 고정)이고 e2e로 시작→풀이→완료→기록 표시→새 게임까지 통과한다.
- 360px 폭에서 가로 스크롤과 콘솔 오류가 없다.

```gate
cd game-site && npx -y pnpm@9.11.0 test
cd game-site && npx -y pnpm@9.11.0 build
cd game-site && npx playwright test qa/spatial-games.e2e.spec.ts qa/spatial-games-2.e2e.spec.ts --project=chromium
```
