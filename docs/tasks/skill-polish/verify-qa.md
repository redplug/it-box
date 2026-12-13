## 꼭 고칠 문제

없음.

## 확인
- `pnpm@9.11.0 test`: 32 파일 157 테스트 통과. `pnpm@9.11.0 build` 통과.
- chromium `qa/skill-games.e2e.spec.ts`(저장소 밖 @playwright/test, preview 5051): 7건 통과.
- 360x780 CDP 터치 cancel(임시 spec 6건 통과, 콘솔 에러 없음)
  - 컬링: 조준 중 cancel은 투구 0/3 유지, 조준선 원복(캔버스 동일), 투구 버튼 정상. 스톤 이동 중 cancel 후에도 버튼 먹통 없음. 끌던 중 Space 투구 후 cancel도 다음 투구 정상. 다음 드래그 투구 정상.
  - 양궁: cancel 시 발사 없음. 다음 드래그·발사 버튼 정상, 5발 종료.
  - 슬라이스: cancel 시 절단 없음, 절단선 제거, 자르기 버튼 비활성, Space로도 절단 안 됨. 다음 드래그 절단, 다음 도형, cancel 후 키보드 절단 정상.
- 시작 전 화면 5종: 컬링 하우스, 양궁 과녁, 슬라이스 도형, 스키 선수는 안 가림.

## 참고(차단 아님)
- 외줄타기: 시작 버튼 윗부분이 캐릭터 다리 아래쪽과 겹침.
- 양궁: cancel 후 조준점은 끌던 위치에 남음(발사는 없음).
- 배포는 확인 안 함. 실기기 터치 아닌 Chromium 에뮬레이션.

DOD: blockers=PASS test·build·chromium e2e 통과, round.md 2개 항목의 터치 cancel 동작 확인

HEAD: 7eb68d6822dceca7a65f7fa93760cbf869017d39
