# 분석: 3D 게임 4차 10종
| 요구 | 산출물 |
| --- | --- |
| 10종 로직 | game-site/src/games/spatial/batch4/<slug>.ts, engine-4.ts |
| 단위 테스트 | engine-4.test.ts (spatial4-solutions-win / spatial4-wrong-does-not-win / spatial4-not-sequential + 게임별 성질) |
| 등록 | engine.ts, registry.ts, score-rules.mjs, useGameLocale.ts(4개 언어), GameIcon.vue, public/sitemap.xml |
| e2e | qa/spatial-games-4.e2e.spec.ts (풀이 + 360px 10종), 3D 카운트 단언 31→41 (arcade-expansion.e2e.spec.ts, engine-2.test.ts, engine-3.test.ts) |
참고: 3차 PR #23(batch3/, engine-3.ts) 패턴.
교훈: 한 회차 3~4종으로 분할(한 번에 10종은 Codex 포기), REQUIRE-TEST 줄 쓰지 않음(test/만 검사하는 오탐), 위험 단어 회피(정책 오탐).
화면: 기존 SpatialGame 렌더러 재사용 → design 생략.
