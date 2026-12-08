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
