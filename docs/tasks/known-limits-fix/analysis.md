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
