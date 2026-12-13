# verify-review — 3d-skill-games (3회차)

## 꼭 고칠 문제
없음

## 참고
- curling/CurlingStone.vue onPointerDown/Up: 끌지 않고 탭만 해도(또는 pointercancel) 현재 조준값으로 투구 1회가 소모된다. 데이터 손실은 아님.
- 3회차 1번: mapDragToAim(각도 = dx/30*2도, 최대 ±8도) + 60~130px x ±30px vitest 확인. 최대 세기 0.70, 도달 y 약 28.6m < 30m.
- 3회차 2번: createSkiProjection은 선수의 화면 y를 상태와 무관하게 HUD 아래(56px + 1.15*size 이상)로 고정하므로 holding 여부와 상관없이 성립(테스트는 holding=false만 검사).

## 실행
worktree game-site: pnpm test 32 files / 156 tests 통과, pnpm build 성공. e2e는 이 리뷰에서 실행 안 함(QA 담당).

DOD: review_critical=PASS 3회차 두 항목 반영 확인, 정확성·보안·데이터 손실 치명 문제 0건

HEAD: b240935c4de8f131c500d5f13d44ab9df73a15c5
