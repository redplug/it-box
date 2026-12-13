# verify-qa (3회차)

대상: worktree `.wt/verify-qa-3d-skill-games`, 코드 수정 없음.

## 명령과 결과
- `test -f docs/tasks/3d-skill-games/review.md` : PASS
- `cd game-site && npx -y pnpm@9.11.0 install --frozen-lockfile` : PASS
- `npx -y pnpm@9.11.0 test` : PASS (32 files, 156 tests)
- `npx -y pnpm@9.11.0 build` (vue-tsc + vite) : PASS
- `GAME_QA_URL=http://localhost:5199 npx playwright test --project=chromium` (vite preview, Playwright 는 scratchpad 에 설치) : 81 passed, 1 skipped, 0 failed

## round.md 확인 (360x780, 실제 마우스 드래그, canvas 322x288)
1. 컬링 좌우 감도: PASS. 위로 60~130px(10px 간격) x 좌우 -30/0/+30, 추가로 (65,+30), (125,-30), 총 26회 첫 투구. 장외 벌점(30000mm) 0건. 거리 895~15,825mm. 같은 길이에서 좌우 30px 에 따른 차이는 0~244mm. 스크린샷으로 돌이 시트 안에 있음을 확인(표본 2장).
2. 스키 HUD 가림: PASS. 점프 입력 없음/1.8/2.3/2.7/3.1초 5회, 약 0.6초 간격 캡처. 비행~착지 모든 프레임에서 선수 머리/몸통/스키가 "비거리" HUD(canvas y 약 8~36px) 아래(머리 y 약 80px 이상)에 전부 보임. 마지막 결과 프레임은 페이지 스크롤로 상단 헤더가 canvas 를 덮은 것이며 HUD 가림 아님.
- 콘솔 오류/pageerror: 0건 (`/_vercel` 은 환경 탓이라 204 로 대체, `/api` 는 빈 응답 mock)

## 꼭 고칠 문제
없음

## 참고 (비차단)
- 스키 비행 중 일부 구간은 착지 사면이 화면 밖/하단 모서리에만 보임(높이 뜬 구간). round.md 기준 밖.
- 실기기 터치와 firefox/webkit, 실제 API(game-records integration)는 이번 범위에서 실행하지 않음.

DOD: blockers=PASS test/build/e2e 통과, round.md 두 항목 실측 통과, 필수 수정 없음

HEAD: b240935c4de8f131c500d5f13d44ab9df73a15c5
