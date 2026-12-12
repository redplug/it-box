# 리뷰: known-limits-fix

## 꼭 고칠 문제
없음.

## 확인한 round.md 항목
- 범위 1~6: 각 fix-* 테스트가 있고 spatial 테스트 46개 통과(직접 실행).
- laser: 초기 [0,1,0], 정답 A,A,B,C,C로 승리. 한 번씩 누르면(A=1 꺾임) 승리 안 함. 빔은 trace()로 상태대로 렌더, 정답은 UI에 노출 안 됨.
- pipe: 4x4 BFS(양끝 개구 일치 검사)로 판정, 첫 줄만 돌려도 승리 안 함, 해 존재 테스트 통과.
- vat: 금액은 정규식으로 양의 정수만 통과하므로 소수·음수는 앞단에서 거부. 309자리 이상(Infinity)이나 지수 표기 세율은 BigInt에서 예외가 나지만 vue가 try/catch로 null 처리해 화면 오동작 없음.
- loan: evaluateLoan이 601 이상에서 errors.months 키를 반환하고 ko/en 문구가 있으며 n-alert로 표시. n-input-number max 제거로 601 입력 가능해짐.
- tsconfig.vitest.json: types에 vite-plugin-pwa/client 추가. tsconfig.app.json이 이미 같은 d.ts를 포함하므로 다른 빌드 영향 없음.

## 참고
- loan: 개월 입력을 비우면(null) months 오류 문구가 표시됨(허용 가능한 동작).
- 전체 gate(typecheck/e2e/build)는 실행하지 않음.

## 하네스 문제
없음.

DOD: review_critical=PASS 꼭 고칠 문제 0개, 6건 모두 코드·테스트로 확인
HEAD: 94d9487cbc035204d146fed20a22402a56363bfe
