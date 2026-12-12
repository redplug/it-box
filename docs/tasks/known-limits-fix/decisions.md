# decisions — known-limits-fix
design: 생략(기존 렌더러·컴포넌트 재사용). rail-switch 잠금은 범위 밖(퍼즐 영향 없음)
dev1: agy가 셸 명령 권한 자동 거부로 변경 0. 사용자 결정 필요
agy 권한: 사용자 승인으로 ~/.gemini/antigravity-cli/settings.json에 개발 명령 20개 allow 규칙 추가(백업 settings.json.bak-*)
dev2: 6건 반영, gate 전체 PASS (tsconfig.vitest.json에 vite-plugin-pwa/client 타입 추가로 typecheck 해결)
check: review PASS(꼭 고칠 문제 0), QA PASS(본 사이트 vitest 679, game 136, e2e 57, preview 직접 확인).
결정 이력: agy 1회차 셸 권한 자동 거부로 변경 0 → 사용자 승인으로 agy allow 규칙 추가 후 2회차 성공. rail-switch 잠금은 범위 밖.
참고(미수정): 309자리 이상 금액은 오류 문구 없이 결과만 비움.
DOD: merged=PASS c9bf141
