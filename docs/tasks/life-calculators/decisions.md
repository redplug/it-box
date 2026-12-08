# decisions — life-calculators
design: 생략(기존 도구 화면 패턴 재사용, 새 시각 디자인 없음)
dev 1회차 FAIL: catalog-coverage 시나리오 누락, REQUIRE-TEST 표기 오류(프롬프트 문제)
dev 2회차: gate 전부 PASS. REQUIRE-TEST 검사가 test/ 폴더만 봐서 7건 오탐(테스트는 src/tools/*/ 에 존재 확인). harness-issue 기록. 3회차는 REQUIRE-TEST 없이 검증만.
check 1회차 FAIL: 적금 월복리 이자 중복합산(66,864,470원), e2e 3건 실패(loan 개월 입력 미반영으로 8,514,990 표시, vat 옵션 텍스트 불일치, pyeong 역방향 입력 미반영)
dev 4회차: 적금·대출·평 수정, vat e2e만 실패(드롭다운이 body로 텔레포트돼 tool 범위 locator로 못 찾음)
dev 5회차: vat 드롭다운이 e2e에서 열리지 않음 + 모드·세율·반올림 입력에 라벨 없음 → 라벨 있는 라디오로 변경 지시
dev 6회차: n-radio input이 라벨 위를 덮어 getByText 클릭 불가 → getByRole('radio').check()
check 2회차 PASS. 참고사항 중 vat 합계 행 공급가액 누락, 대출 개월 상한 없음(브라우저 멈춤)은 병합 전 수정
check 3회차 FAIL: vat 데이터 행 td 3개 vs 헤더 4열 → 값 밀림
check 4회차: review PASS, 단 locales/ko.yml 새 5개 도구 description이 영어 → 수정

## 결정 이력
- 무엇: it-box.dev 생활 계산기 5종(대출 상환, 예·적금 이자, 부가세, 평↔㎡, 시급↔월급) 추가.
- 왜: 한국 사용자 실사용 도구 확대(AdSense 독자 콘텐츠·검색 유입).
- 재시도: dev 1회차 e2e 시나리오 누락 / check 1회차 적금 월복리 중복합산·e2e 3건 / vat 드롭다운→라벨 있는 라디오 / 대출 개월 상한·vat 합계행 / vat 행 정렬 / ko 설명 영어→한국어.
- 하네스: codex-done REQUIRE-TEST가 test/ 폴더만 검사해 src 동거 테스트를 오탐(harness-issue 기록).
DOD: merged=PASS aade4d5
