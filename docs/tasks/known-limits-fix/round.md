# check 회차 꼭 확인할 것
- 의도 파일 범위 1~6 각각 실제로 해결됐는지(테스트 이름 fix-laser-path, fix-pipe-connect, fix-cube-count-info, fix-loan-range, fix-vat-fraction).
- laser·pipe: 정답 수순 승리, 버튼 순서대로 한 번씩 누르면 승리 안 함, 빔·물길이 실제 상태대로 렌더, 승리 전 정답 비노출.
- vat: BigInt(amount) 사용 — 소수 금액·음수·큰 금액 입력에서 예외/오동작 없는지.
- loan: 601개월 이상에서 화면에 오류 문구(ko/en) 표시.
- tsconfig.vitest.json 타입 추가가 다른 빌드에 영향 없는지.
