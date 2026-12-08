## requirements
## this round (우선)
# 이번 회차 꼭 고칠 문제
1. locales/ko.yml 새 5개 도구 문자열이 모두 한국어인지, 프리렌더 dist/<slug>/index.html meta description이 한국어인지


# 생활 계산기 5종 (it-box.dev)

## 목표 (Why)
it-box.dev에 한국 사용자가 실제로 자주 찾는 계산기 5종을 추가해 독자적인 실사용 도구와 검색 유입을 늘린다. 모두 브라우저 안에서만 계산한다.

## 범위
1. `loan-calculator` 대출 상환 계산기 — 원금, 연이율, 기간(개월), 방식(원리금균등·원금균등·만기일시). 월 납입액, 총이자, 총상환액, 회차별 상환표(회차·납입액·원금·이자·잔액). 원 단위 반올림 규칙 명시, 마지막 회차에서 잔액 0으로 맞춤.
2. `savings-interest-calculator` 예금·적금 이자 계산기 — 예금(거치식)/적금(매월 납입), 단리/월복리, 연이율, 기간(개월), 과세 방식(일반 15.4% / 세금우대 9.5% / 비과세). 세전 이자, 세금, 세후 수령액.
3. `vat-calculator` 부가세 계산기 — 공급가액→부가세·합계, 합계(부가세 포함)→공급가액·부가세. 세율 10% 기본(변경 가능), 원 단위 절사/반올림 선택, 여러 줄 일괄 계산.
4. `area-pyeong-converter` 평↔㎡ 변환기 — 1평 = 400/121 ㎡ (≈3.305785). 양방향 실시간, 자주 쓰는 평형(전용 59/84㎡ 등) 빠른 표.
5. `hourly-wage-converter` 시급↔월급·연봉 환산기 — 주 소정근로시간 입력(기본 40), 주휴시간 포함 월 환산(주 40시간 기준 209시간 = (40+8)×365/7/12 반올림), 시급→월급·연봉, 월급→시급. 주 15시간 미만이면 주휴 없음. 법정 최저임금 수치는 넣지 않는다(연도별로 바뀌므로).

각 도구: 기존 도구 패턴(`src/tools/<slug>/` index.ts, *.models.ts 순수 함수, *.models.test.ts, *.vue, guide.ts), `locales/ko.yml`·`en.yml` 문자열, `src/tools/index.ts` 등록, `src/content/tool-guides/korean.ts`에 가이드 등록. 계산 로직은 Number 대신 정수 원 단위 계산으로 오차를 피한다.

## 하지 않을 것 (Out of scope)
- 서버 전송, 새 의존성, 연도별 세법·최저임금·금리 데이터 내장
- 중도상환수수료, 거치기간, 변동금리
- 기존 도구 변경

## 완료 기준
- 5개 도구가 사이트에 등록되고 프리렌더 페이지·사이트맵에 포함된다.
- 각 계산 함수의 테스트가 손으로 검산한 값과 일치한다(대출 원리금균등 1억·연 4%·360개월 월 477,415원 등).
- 한국어 화면에 누락 문자열이 없다.

```gate
npx -y pnpm@9.11.0 typecheck
npx -y pnpm@9.11.0 vitest run --environment jsdom
npx -y pnpm@9.11.0 build
```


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


## verified head
HEAD: 356cbb3b1329cba96df8903f23e00c51f33e6f34
Both verify-review.md and verify-qa.md must end with `HEAD: 356cbb3b1329cba96df8903f23e00c51f33e6f34`.

## diff
 components.d.ts                                    |   6 +
 docs/intent/life-calculators.md                    |  29 ++++
 docs/tasks/life-calculators/analysis.md            |  20 +++
 docs/tasks/life-calculators/decisions.md           |   2 +
 docs/tasks/life-calculators/intent.md              |  29 ++++
 docs/tool-coverage.tsv                             |   5 +
 locales/en.yml                                     |  89 ++++++++++++
 locales/ko.yml                                     |  89 ++++++++++++
 .../tool-guide-translations/tool-guide-de.json     | 150 +++++++++++++++++++++
 .../tool-guide-translations/tool-guide-en.json     | 150 +++++++++++++++++++++
 .../tool-guide-translations/tool-guide-es.json     | 150 +++++++++++++++++++++
 .../tool-guide-translations/tool-guide-fr.json     | 150 +++++++++++++++++++++
 .../tool-guide-translations/tool-guide-ja.json     | 150 +++++++++++++++++++++
 .../tool-guide-translations/tool-guide-no.json     | 150 +++++++++++++++++++++
 .../tool-guide-translations/tool-guide-pt.json     | 150 +++++++++++++++++++++
 .../tool-guide-translations/tool-guide-uk.json     | 150 +++++++++++++++++++++
 .../tool-guide-translations/tool-guide-vi.json     | 150 +++++++++++++++++++++
 .../tool-guide-translations/tool-guide-zh.json     | 150 +++++++++++++++++++++
 src/content/tool-guides/korean.ts                  |  11 ++
 .../area-pyeong-converter.models.test.ts           |  10 ++
 .../area-pyeong-converter.models.ts                |  12 ++
 .../area-pyeong-converter.vue                      |  43 ++++++
 src/tools/area-pyeong-converter/guide.ts           |  23 ++++
 src/tools/area-pyeong-converter/index.ts           |  13 ++
 src/tools/hourly-wage-converter/guide.ts           |  23 ++++
 .../hourly-wage-converter.models.test.ts           |  12 ++
 .../hourly-wage-converter.models.ts                |  22 +++
 .../hourly-wage-converter.vue                      |  51 +++++++
 src/tools/hourly-wage-converter/index.ts           |  13 ++
 src/tools/index.ts                                 |   7 +-
 src/tools/loan-calculator/guide.ts                 |  23 ++++
 src/tools/loan-calculator/index.ts                 |  13 ++
 .../loan-calculator/loan-calculator.models.test.ts |  21 +++
 .../loan-calculator/loan-calculator.models.ts      |  40 ++++++
 src/tools/loan-calculator/loan-calculator.vue      |  71 ++++++++++
 src/tools/savings-interest-calculator/guide.ts     |  23 ++++
 src/tools/savings-interest-calculator/index.ts     |  13 ++
 .../savings-interest-calculator.models.test.ts     |  25 ++++
 .../savings-interest-calculator.models.ts          |  42 ++++++
 .../savings-interest-calculator.vue                |  78 +++++++++++
 src/tools/tool-workflows.e2e.spec.ts               |  47 +++++++
 src/tools/vat-calculator/guide.ts                  |  23 ++++
 src/tools/vat-calculator/index.ts                  |  13 ++
 .../vat-calculator/vat-calculator.models.test.ts   |  19 +++
 src/tools/vat-calculator/vat-calculator.models.ts  |  34 +++++
 src/tools/vat-calculator/vat-calculator.vue        |  72 ++++++++++
 46 files changed, 2565 insertions(+), 1 deletion(-)


diff 생략: 파일별로 직접 읽을 것
diff --git a/components.d.ts b/components.d.ts
index 1cc1646..99622d1 100644
--- a/components.d.ts
+++ b/components.d.ts
@@ -14,6 +14,7 @@ declare module '@vue/runtime-core' {
     AdSlot: typeof import('./src/components/AdSlot.vue')['default']
     AgeDdayCalculator: typeof import('./src/tools/age-dday-calculator/age-dday-calculator.vue')['default']
     App: typeof import('./src/App.vue')['default']
+    AreaPyeongConverter: typeof import('./src/tools/area-pyeong-converter/area-pyeong-converter.vue')['default']
     AsciiTextDrawer: typeof import('./src/tools/ascii-text-drawer/ascii-text-drawer.vue')['default']
     'Base.layout': typeof import('./src/layouts/base.layout.vue')['default']
     Base64FileConverter: typeof import('./src/tools/base64-file-converter/base64-file-converter.vue')['default']
@@ -115,6 +116,7 @@ declare module '@vue/runtime-core' {
     HashVsEncryptionVsEncoding: typeof import('./src/content/guides/hash-vs-encryption-vs-encoding.md')['default']
     HmacGenerator: typeof import('./src/tools/hmac-generator/hmac-generator.vue')['default']
     'Home.page': typeof import('./src/pages/Home.page.vue')['default']
+    HourlyWageConverter: typeof import('./src/tools/hourly-wage-converter/hourly-wage-converter.vue')['default']
     HtmlEntities: typeof import('./src/tools/html-entities/html-entities.vue')['default']
     HtmlLinkExtractor: typeof import('./src/tools/html-link-extractor/html-link-extractor.vue')['default']
     HtmlToText: typeof import('./src/tools/html-to-text/html-to-text.vue')['default']
@@ -180,6 +182,7 @@ declare module '@vue/runtime-core' {
     KoreanTextUnicodeNormalization: typeof import('./src/content/guides/korean-text-unicode-normalization.md')['default']
     LineEndingConverter: typeof import('./src/tools/line-ending-converter/line-ending-converter.vue')['default']
     ListConverter: typeof import('./src/tools/list-converter/list-converter.vue')['default']
+    LoanCalculator: typeof import('./src/tools/loan-calculator/loan-calculator.vue')['default']
     LocaleSelector: typeof import('./src/modules/i18n/components/locale-selector.vue')['default']
     LocalToolPanel: typeof import('./src/tools/_shared/LocalToolPanel.vue')['default']
     LoremIpsumGenerator: typeof import('./src/tools/lorem-ipsum-generator/lorem-ipsum-generator.vue')['default']
@@ -201,6 +204,7 @@ declare module '@vue/runtime-core' {
     NCollapseTransition: typeof import('naive-ui')['NCollapseTransition']
     NColorPicker: typeof import('naive-ui')['NColorPicker']
     NConfigProvider: typeof import('naive-ui')['NConfigProvider']
+    NDataTable: typeof import('naive-ui')['NDataTable']
     NDatePicker: typeof import('naive-ui')['NDatePicker']
     NDivider: typeof import('naive-ui')['NDivider']
     NDynamicInput: typeof import('naive-ui')['NDynamicInput']
@@ -255,6 +259,7 @@ declare module '@vue/runtime-core' {
     RouterView: typeof import('vue-router')['RouterView']
     RsaKeyPairGenerator: typeof import('./src/tools/rsa-key-pair-generator/rsa-key-pair-generator.vue')['default']
     SafelinkDecoder: typeof import('./src/tools/safelink-decoder/safelink-decoder.vue')['default']
+    SavingsInterestCalculator: typeof import('./src/tools/savings-interest-calculator/savings-interest-calculator.vue')['default']
     SlugifyString: typeof import('./src/tools/slugify-string/slugify-string.vue')['default']
     SpanCopyable: typeof import('./src/components/SpanCopyable.vue')['default']
     SqlPrettify: typeof import('./src/tools/sql-prettify/sql-prettify.vue')['default']
@@ -286,6 +291,7 @@ declare module '@vue/runtime-core' {
     UserAgentResultCards: typeof import('./src/tools/user-agent-parser/user-agent-result-cards.vue')['default']
     UuidGenerator: typeof import('./src/tools/uuid-generator/uuid-generator.vue')['default']
     UuidVsUlid: typeof import('./src/content/guides/uuid-vs-ulid.md')['default']
+    VatCalculator: typeof import('./src/tools/vat-calculator/vat-calculator.vue')['default']
     WifiQrCodeGenerator: typeof import('./src/tools/wifi-qr-code-generator/wifi-qr-code-generator.vue')['default']
     WordFrequencyCounter: typeof import('./src/tools/word-frequency-counter/word-frequency-counter.vue')['default']
     XmlFormatter: typeof import('./src/tools/xml-formatter/xml-formatter.vue')['default']
diff --git a/docs/intent/life-calculators.md b/docs/intent/life-calculators.md
new file mode 100644
index 0000000..2272dfa
--- /dev/null
+++ b/docs/intent/life-calculators.md
@@ -0,0 +1,29 @@
+# 생활 계산기 5종 (it-box.dev)
+
+## 목표 (Why)
+it-box.dev에 한국 사용자가 실제로 자주 찾는 계산기 5종을 추가해 독자적인 실사용 도구와 검색 유입을 늘린다. 모두 브라우저 안에서만 계산한다.
+
+## 범위
+1. `loan-calculator` 대출 상환 계산기 — 원금, 연이율, 기간(개월), 방식(원리금균등·원금균등·만기일시). 월 납입액, 총이자, 총상환액, 회차별 상환표(회차·납입액·원금·이자·잔액). 원 단위 반올림 규칙 명시, 마지막 회차에서 잔액 0으로 맞춤.
+2. `savings-interest-calculator` 예금·적금 이자 계산기 — 예금(거치식)/적금(매월 납입), 단리/월복리, 연이율, 기간(개월), 과세 방식(일반 15.4% / 세금우대 9.5% / 비과세). 세전 이자, 세금, 세후 수령액.
+3. `vat-calculator` 부가세 계산기 — 공급가액→부가세·합계, 합계(부가세 포함)→공급가액·부가세. 세율 10% 기본(변경 가능), 원 단위 절사/반올림 선택, 여러 줄 일괄 계산.
+4. `area-pyeong-converter` 평↔㎡ 변환기 — 1평 = 400/121 ㎡ (≈3.305785). 양방향 실시간, 자주 쓰는 평형(전용 59/84㎡ 등) 빠른 표.
+5. `hourly-wage-converter` 시급↔월급·연봉 환산기 — 주 소정근로시간 입력(기본 40), 주휴시간 포함 월 환산(주 40시간 기준 209시간 = (40+8)×365/7/12 반올림), 시급→월급·연봉, 월급→시급. 주 15시간 미만이면 주휴 없음. 법정 최저임금 수치는 넣지 않는다(연도별로 바뀌므로).
+
+각 도구: 기존 도구 패턴(`src/tools/<slug>/` index.ts, *.models.ts 순수 함수, *.models.test.ts, *.vue, guide.ts), `locales/ko.yml`·`en.yml` 문자열, `src/tools/index.ts` 등록, `src/content/tool-guides/korean.ts`에 가이드 등록. 계산 로직은 Number 대신 정수 원 단위 계산으로 오차를 피한다.
+
+## 하지 않을 것 (Out of scope)
+- 서버 전송, 새 의존성, 연도별 세법·최저임금·금리 데이터 내장
+- 중도상환수수료, 거치기간, 변동금리
+- 기존 도구 변경
+
+## 완료 기준
+- 5개 도구가 사이트에 등록되고 프리렌더 페이지·사이트맵에 포함된다.
+- 각 계산 함수의 테스트가 손으로 검산한 값과 일치한다(대출 원리금균등 1억·연 4%·360개월 월 477,415원 등).
+- 한국어 화면에 누락 문자열이 없다.
+
+```gate
+npx -y pnpm@9.11.0 typecheck
+npx -y pnpm@9.11.0 vitest run --environment jsdom
+npx -y pnpm@9.11.0 build
+```
diff --git a/docs/tasks/life-calculators/analysis.md b/docs/tasks/life-calculators/analysis.md
new file mode 100644
index 0000000..2726152
--- /dev/null
+++ b/docs/tasks/life-calculators/analysis.md
@@ -0,0 +1,20 @@
+# 분석: 생활 계산기 5종
+
+| 요구 | 산출물 |
+| --- | --- |
+| 대출 상환 | src/tools/loan-calculator/ (models, test, vue, index, guide) |
+| 예·적금 이자 | src/tools/savings-interest-calculator/ |
+| 부가세 | src/tools/vat-calculator/ |
+| 평↔㎡ | src/tools/area-pyeong-converter/ |
+| 시급↔월급 | src/tools/hourly-wage-converter/ |
+
+공통 변경 파일: `src/tools/index.ts`(Math 카테고리 앞쪽 등록), `locales/ko.yml`·`locales/en.yml`(`tools.<slug>` 블록), `src/content/tool-guides/korean.ts`(가이드 import·등록).
+참고 구현: `src/tools/korean-number-converter`(입력→여러 결과 카드), `src/tools/age-dday-calculator`(입력 폼 여러 개 + n-table), `src/content/tool-guides/korean.ts`.
+
+영향
+- `src/content/tool-guides.test.ts`가 모든 도구의 가이드 존재를 단언 → 가이드 누락 시 실패.
+- `scripts/prerender-plugin.ts`가 `toolGuides` 키와 `locales/ko.yml` 제목·설명으로 페이지 생성 → 로캘 누락 시 빌드 경고/누락.
+- 사이트맵 URL 수 149 → 154.
+
+범위 밖: 의도 파일 그대로.
+화면 작업: 있음. 단 기존 Naive UI 도구 패턴을 그대로 따르므로 별도 디자인 단계 생략.
diff --git a/docs/tasks/life-calculators/decisions.md b/docs/tasks/life-calculators/decisions.md
new file mode 100644
index 0000000..80db376
--- /dev/null
+++ b/docs/tasks/life-calculators/decisions.md
@@ -0,0 +1,2 @@
+# decisions — life-calculators
+design: 생략(기존 도구 화면 패턴 재사용, 새 시각 디자인 없음)
diff --git a/docs/tasks/life-calculators/intent.md b/docs/tasks/life-calculators/intent.md
new file mode 100644
index 0000000..2272dfa
--- /dev/null
+++ b/docs/tasks/life-calculators/intent.md
@@ -0,0 +1,29 @@
+# 생활 계산기 5종 (it-box.dev)
+
+## 목표 (Why)
+it-box.dev에 한국 사용자가 실제로 자주 찾는 계산기 5종을 추가해 독자적인 실사용 도구와 검색 유입을 늘린다. 모두 브라우저 안에서만 계산한다.
+
+## 범위
+1. `loan-calculator` 대출 상환 계산기 — 원금, 연이율, 기간(개월), 방식(원리금균등·원금균등·만기일시). 월 납입액, 총이자, 총상환액, 회차별 상환표(회차·납입액·원금·이자·잔액). 원 단위 반올림 규칙 명시, 마지막 회차에서 잔액 0으로 맞춤.
+2. `savings-interest-calculator` 예금·적금 이자 계산기 — 예금(거치식)/적금(매월 납입), 단리/월복리, 연이율, 기간(개월), 과세 방식(일반 15.4% / 세금우대 9.5% / 비과세). 세전 이자, 세금, 세후 수령액.
+3. `vat-calculator` 부가세 계산기 — 공급가액→부가세·합계, 합계(부가세 포함)→공급가액·부가세. 세율 10% 기본(변경 가능), 원 단위 절사/반올림 선택, 여러 줄 일괄 계산.
+4. `area-pyeong-converter` 평↔㎡ 변환기 — 1평 = 400/121 ㎡ (≈3.305785). 양방향 실시간, 자주 쓰는 평형(전용 59/84㎡ 등) 빠른 표.
+5. `hourly-wage-converter` 시급↔월급·연봉 환산기 — 주 소정근로시간 입력(기본 40), 주휴시간 포함 월 환산(주 40시간 기준 209시간 = (40+8)×365/7/12 반올림), 시급→월급·연봉, 월급→시급. 주 15시간 미만이면 주휴 없음. 법정 최저임금 수치는 넣지 않는다(연도별로 바뀌므로).
+
+각 도구: 기존 도구 패턴(`src/tools/<slug>/` index.ts, *.models.ts 순수 함수, *.models.test.ts, *.vue, guide.ts), `locales/ko.yml`·`en.yml` 문자열, `src/tools/index.ts` 등록, `src/content/tool-guides/korean.ts`에 가이드 등록. 계산 로직은 Number 대신 정수 원 단위 계산으로 오차를 피한다.
+
+## 하지 않을 것 (Out of scope)
+- 서버 전송, 새 의존성, 연도별 세법·최저임금·금리 데이터 내장
+- 중도상환수수료, 거치기간, 변동금리
+- 기존 도구 변경
+
+## 완료 기준
+- 5개 도구가 사이트에 등록되고 프리렌더 페이지·사이트맵에 포함된다.
+- 각 계산 함수의 테스트가 손으로 검산한 값과 일치한다(대출 원리금균등 1억·연 4%·360개월 월 477,415원 등).
+- 한국어 화면에 누락 문자열이 없다.
+
+```gate
+npx -y pnpm@9.11.0 typecheck
+npx -y pnpm@9.11.0 vitest run --environment jsdom
+npx -y pnpm@9.11.0 build
+```
diff --git a/docs/tool-coverage.tsv b/docs/tool-coverage.tsv
index ecd468a..a7999d0 100644
--- a/docs/tool-coverage.tsv
+++ b/docs/tool-coverage.tsv
@@ -1,5 +1,6 @@
 path	spec	scenario
 /age-dday-calculator	tools/tool-workflows.e2e.spec.ts	exercise /age-dday-calculator
+/area-pyeong-converter	tools/tool-workflows.e2e.spec.ts	exercise /area-pyeong-converter
 /ascii-text-drawer	tools/tool-workflows.e2e.spec.ts	exercise /ascii-text-drawer
 /base-converter	tools/conversion-vectors.e2e.spec.ts	base-converter returns the expected result for a custom input
 /base32-to-text	tools/text-utilities/utilities.e2e.spec.ts	/base32-to-text transforms a custom value
@@ -46,6 +47,7 @@ path	spec	scenario
 /hash-text	tools/conversion-vectors.e2e.spec.ts	hash-text returns the expected result for a custom input
 /hex-to-text	tools/text-utilities/utilities.e2e.spec.ts	/hex-to-text transforms a custom value
 /hmac-generator	tools/conversion-vectors.e2e.spec.ts	hmac-generator returns the expected result for a custom input
+/hourly-wage-converter	tools/tool-workflows.e2e.spec.ts	exercise /hourly-wage-converter
 /html-entities	tools/conversion-vectors.e2e.spec.ts	html-entities returns the expected result for a custom input
 /html-link-extractor	tools/additional-tools.e2e.spec.ts	new tool: html-link-extractor supports direct access, sample and reset
 /html-to-text	tools/additional-tools.e2e.spec.ts	new tool: html-to-text supports direct access, sample and reset
@@ -85,6 +87,7 @@ path	spec	scenario
 /line-ending-converter	tools/additional-tools.e2e.spec.ts	new tool: line-ending-converter supports direct access, sample and reset
 /line-numberer	tools/text-utilities/utilities.e2e.spec.ts	/line-numberer transforms a custom value
 /list-converter	tools/list-converter/list-converter.e2e.spec.ts	Simple list should be converted with default settings
+/loan-calculator	tools/tool-workflows.e2e.spec.ts	exercise /loan-calculator
 /lorem-ipsum-generator	tools/tool-workflows.e2e.spec.ts	exercise /lorem-ipsum-generator
 /mac-address-generator	tools/tool-workflows.e2e.spec.ts	exercise /mac-address-generator
 /mac-address-lookup	tools/conversion-vectors.e2e.spec.ts	mac-address-lookup returns the expected result for a custom input
@@ -110,6 +113,7 @@ path	spec	scenario
 /rot13-converter	tools/text-utilities/utilities.e2e.spec.ts	/rot13-converter transforms a custom value
 /rsa-key-pair-generator	tools/tool-workflows.e2e.spec.ts	exercise /rsa-key-pair-generator
 /safelink-decoder	tools/conversion-vectors.e2e.spec.ts	safelink-decoder returns the expected result for a custom input
+/savings-interest-calculator	tools/tool-workflows.e2e.spec.ts	exercise /savings-interest-calculator
 /slugify-string	tools/conversion-vectors.e2e.spec.ts	slugify-string returns the expected result for a custom input
 /sql-prettify	tools/conversion-vectors.e2e.spec.ts	sql-prettify returns the expected result for a custom input
 /string-escape-converter	tools/additional-tools.e2e.spec.ts	new tool: string-escape-converter supports direct access, sample and reset
@@ -134,6 +138,7 @@ path	spec	scenario
 /url-parser	tools/conversion-vectors.e2e.spec.ts	url-parser returns the expected result for a custom input
 /user-agent-parser	tools/conversion-vectors.e2e.spec.ts	user-agent-parser returns the expected result for a custom input
 /uuid-generator	tools/tool-workflows.e2e.spec.ts	exercise /uuid-generator
+/vat-calculator	tools/tool-workflows.e2e.spec.ts	exercise /vat-calculator
 /wifi-qrcode-generator	tools/tool-workflows.e2e.spec.ts	/wifi-qrcode-generator renders the expected payload and clears stale output
 /word-frequency-counter	tools/additional-tools.e2e.spec.ts	new tool: word-frequency-counter supports direct access, sample and reset
 /xml-formatter	tools/conversion-vectors.e2e.spec.ts	xml-formatter returns the expected result for a custom input
diff --git a/locales/en.yml b/locales/en.yml
index 6ba2ea0..485465d 100644
--- a/locales/en.yml
+++ b/locales/en.yml
@@ -998,3 +998,92 @@ tools:
     limit: "File size limit: 50MiB. The entire file is read into memory."
     errors:
       unavailable: Web Crypto is unavailable. Use a supported browser over HTTPS or localhost.
+
+  loan-calculator:
+    title: 'Loan Repayment Calculator'
+    description: 'Calculate loan repayments and schedules.'
+    principal: 'Principal (won)'
+    rate: 'Annual rate (%)'
+    months: 'Months'
+    method: 'Method'
+    amortizing: 'Equal payment'
+    equalPrincipal: 'Equal principal'
+    bullet: 'Bullet'
+    firstPayment: 'First payment'
+    totalInterest: 'Total interest'
+    totalRepayment: 'Total repayment'
+    period: 'Period'
+    payment: 'Payment'
+    principalPart: 'Principal'
+    interest: 'Interest'
+    balance: 'Balance'
+    errors:
+      invalidInput: 'Enter valid values within supported ranges.'
+
+  savings-interest-calculator:
+    title: 'Savings Interest Calculator'
+    description: 'Calculate savings interest and tax.'
+    type: 'Type'
+    deposit: 'Deposit'
+    installment: 'Installment'
+    method: 'Method'
+    simple: 'Simple'
+    compound: 'Monthly compound'
+    amount: 'Amount / monthly deposit'
+    rate: 'Annual rate (%)'
+    months: 'Months'
+    tax: 'Tax'
+    general: 'General 15.4%'
+    preferential: 'Preferential 9.5%'
+    exempt: 'Tax exempt'
+    principalTotal: 'Principal total'
+    preTaxInterest: 'Pre-tax interest'
+    taxAmount: 'Tax'
+    afterTaxAmount: 'After-tax amount'
+    errors:
+      invalidInput: 'Enter valid values within supported ranges.'
+
+  vat-calculator:
+    title: 'VAT Calculator'
+    description: 'Calculate VAT for multiple amounts.'
+    mode: 'Mode'
+    modeLabel: 'Mode'
+    supplyToTotal: 'Supply to total'
+    totalToSupply: 'Total to supply'
+    rate: 'Rate (%)'
+    rateLabel: 'Rate (%)'
+    rounding: 'Rounding'
+    roundingLabel: 'Rounding'
+    floor: 'Truncate'
+    round: 'Round'
+    amounts: 'Amounts, one per line'
+    supply: 'Supply'
+    vat: 'VAT'
+    total: 'Total'
+    totals: 'Totals'
+    errors:
+      invalidInput: 'Enter valid values within supported ranges.'
+
+  area-pyeong-converter:
+    title: 'Pyeong and Square Meter Converter'
+    description: 'Convert pyeong and square meters.'
+    sqm: 'Square meters (㎡)'
+    pyeong: 'Pyeong (평)'
+    quick: 'Quick reference'
+    errors:
+      invalidInput: 'Enter valid values within supported ranges.'
+
+  hourly-wage-converter:
+    title: 'Hourly Wage Converter'
+    description: 'Convert hourly and monthly wages.'
+    weeklyHours: 'Weekly hours'
+    fromHourly: 'Hourly wage → monthly / annual'
+    hourlyWage: 'Hourly wage (won)'
+    monthlySalary: 'Monthly salary'
+    annualSalary: 'Annual salary'
+    fromMonthly: 'Monthly salary → hourly wage'
+    monthlyWage: 'Monthly wage (won)'
+    hourlyOutput: 'Hourly wage (won)'
+    monthHours: 'Monthly paid hours'
+    errors:
+      invalidInput: 'Enter valid values within supported ranges.'
diff --git a/locales/ko.yml b/locales/ko.yml
index 6b2710f..b6797d1 100644
--- a/locales/ko.yml
+++ b/locales/ko.yml
@@ -1002,3 +1002,92 @@ tools:
     limit: "파일 크기 제한: 50MiB. 파일 전체를 메모리에서 읽어 계산합니다."
     errors:
       unavailable: 이 브라우저에서는 Web Crypto를 사용할 수 없습니다. HTTPS 또는 localhost에서 실행하세요.
+
+  loan-calculator:
+    title: "대출 상환 계산기"
+    description: "원리금균등·원금균등·만기일시 방식별 월 납입액, 총이자, 회차별 상환표를 계산합니다."
+    principal: "원금 (원)"
+    rate: "연이율 (%)"
+    months: "개월"
+    method: "상환 방식"
+    amortizing: "원리금균등"
+    equalPrincipal: "원금균등"
+    bullet: "만기일시"
+    firstPayment: "첫 납입액"
+    totalInterest: "총 이자"
+    totalRepayment: "총 상환액"
+    period: "회차"
+    payment: "납입액"
+    principalPart: "원금"
+    interest: "이자"
+    balance: "잔액"
+    errors:
+      invalidInput: "올바른 범위의 값을 입력하세요."
+
+  savings-interest-calculator:
+    title: "예금·적금 이자 계산기"
+    description: "예금·적금의 단리·월복리 이자와 이자소득세를 빼고 받는 금액을 계산합니다."
+    type: "종류"
+    deposit: "예금"
+    installment: "적금"
+    metho

## how to run
```
npx -y pnpm@9.11.0 typecheck
npx -y pnpm@9.11.0 vitest run --environment jsdom
npx -y pnpm@9.11.0 build
```
