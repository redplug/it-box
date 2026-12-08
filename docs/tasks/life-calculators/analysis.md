# 분석: 생활 계산기 5종

| 요구 | 산출물 |
| --- | --- |
| 대출 상환 | src/tools/loan-calculator/ (models, test, vue, index, guide) |
| 예·적금 이자 | src/tools/savings-interest-calculator/ |
| 부가세 | src/tools/vat-calculator/ |
| 평↔㎡ | src/tools/area-pyeong-converter/ |
| 시급↔월급 | src/tools/hourly-wage-converter/ |

공통 변경 파일: `src/tools/index.ts`(Math 카테고리 앞쪽 등록), `locales/ko.yml`·`locales/en.yml`(`tools.<slug>` 블록), `src/content/tool-guides/korean.ts`(가이드 import·등록).
참고 구현: `src/tools/korean-number-converter`(입력→여러 결과 카드), `src/tools/age-dday-calculator`(입력 폼 여러 개 + n-table), `src/content/tool-guides/korean.ts`.

영향
- `src/content/tool-guides.test.ts`가 모든 도구의 가이드 존재를 단언 → 가이드 누락 시 실패.
- `scripts/prerender-plugin.ts`가 `toolGuides` 키와 `locales/ko.yml` 제목·설명으로 페이지 생성 → 로캘 누락 시 빌드 경고/누락.
- 사이트맵 URL 수 149 → 154.

범위 밖: 의도 파일 그대로.
화면 작업: 있음. 단 기존 Naive UI 도구 패턴을 그대로 따르므로 별도 디자인 단계 생략.
