# 분석

| 요구 | 산출물 |
|---|---|
| 게임 5종 (review.md) | game-site/src/games/skill/{types.ts, skill.css, curling-stone, tightrope, wind-archery, ski-jump, slice-master}/ (engine.ts, engine.test.ts, scene.ts, *.vue) |
| 전체 등수 | server/game-records.js, api/game-records.js, useGameRecords.ts, GameScoreboard.vue, gameRecordCopy.ts, qa/game-records.api.integration.mjs |
| 등록 | registry.ts, useGameLocale.ts(4개 언어), score-rules.mjs(+d.mts), GameIcon.vue, Home.vue genre(), public/sitemap.xml |
| e2e | qa/skill-games.e2e.spec.ts 신규, 게임 수를 세는 기존 spec(3D 21 -> 26 등) 갱신 |

영향: 기존 게임 점수 저장 동작은 바뀌면 안 됨(rule.rank 없는 게임). preview/production 키 분리 유지.
범위 밖: 통합 랭킹, 로그인, 부정 방지, 기존 규칙 변경, it-box.dev 본 사이트.
화면 작업: 있음.
