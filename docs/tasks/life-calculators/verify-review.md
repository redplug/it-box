# verify-review (HEAD 356cbb3)

## 꼭 고칠 문제
없음.

- 이번 회차 항목: locales/ko.yml의 새 5개 도구 블록(loan, savings, vat, area-pyeong, hourly-wage)은 title, description, 라벨, 오류 문자열이 모두 한국어다. 영문 잔존 값은 없다. 프리렌더(scripts/prerender-plugin.ts:81-88)는 ko.yml의 description을 meta description에 그대로 넣는다. 그래서 dist/<slug>/index.html의 meta description도 한국어일 것으로 본다. worktree에 dist가 없어 빌드 산출물은 직접 열어 보지 못했다.

## 참고
- src/tools/loan-calculator/loan-calculator.models.ts:4 가 던지는 'tools.loan-calculator.errors.months' 키는 ko.yml과 en.yml에 없다. .vue는 catch로 오류를 버리고 null을 돌려주므로 화면에 노출되지 않는다. 표시 계획이 생기면 키를 추가해야 한다.
- 위 키 외에 .vue에서 쓰는 errors.invalidInput은 ko.yml에 있다. .vue에서 오류 메시지를 화면에 보여 주지는 않는다.
- hourly-wage-converter.models.ts: 주 40시간 초과 시 주휴를 40h 기준 8h로 상한 처리했다. 요구사항은 이 경우를 따로 규정하지 않았다.
- 정확성 검토 범위: 5개 models 코드를 읽었다. 테스트와 빌드는 실행하지 않았다.

DOD: review_critical=PASS 꼭 고칠 문제 0개: ko.yml 5개 도구 문자열 전부 한국어, prerender는 ko.yml description 사용(dist 미실행 확인)
HEAD: 356cbb3b1329cba96df8903f23e00c51f33e6f34
