# skill-polish 코드 리뷰 (정확성·보안·데이터 손실)

범위: d1be99e..7eb68d6, game-site/src/games/skill/

## 꼭 고칠 문제
없음.

- CurlingStone.vue: 탭·위로 20px 미만 끌기는 dragCancelled=true라 투구 소모 없음. onPointerCancel은 `if (!dragStart) return;` 가드가 있어 스톤 이동 중 cancel이 aim을 건드리지 않음.
- WindArchery.vue, SliceMaster.vue: pointercancel은 발사·절단 없이 진행 중 끌기만 버림.
- mapDragToAim의 null 반환: 호출처(컴포넌트 1곳, 테스트) 모두 처리됨.
- 참고(수정 불필요): SliceMaster에서 터치를 잡은 채 키보드로 절단을 확정한 뒤 pointercancel이 오면 화면의 절단선만 지워짐. 점수에는 영향 없음.

미실행: 테스트·빌드, 화면 확인(코드 정독만 함).

DOD: review_critical=PASS diff와 관련 컴포넌트·엔진 정독 결과 정확성·보안·데이터 손실 문제 없음

HEAD: 7eb68d6822dceca7a65f7fa93760cbf869017d39
