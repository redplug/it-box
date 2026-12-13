# 4회차 (경로 game-site/src/games/skill/)
1. curling/CurlingStone.vue onPointerCancel: 첫 줄에 `if (!dragStart) return;` (스톤 이동 중 cancel이 aim을 지워 투구 버튼이 먹통).
2. archery/WindArchery.vue, slice/SliceMaster.vue: pointercancel이 onPointerUp을 호출해 발사/절단됨. 취소는 발사·절단 없이 진행 중 끌기만 버려야 함(같은 가드 포함). 다른 컴포넌트는 수정하지 않음.
