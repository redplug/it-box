# 3회차 꼭 고칠 문제 (경로는 game-site/src/games/skill/)
1. curling/CurlingStone.vue onPointerMove 좌우 감도: 360x780(canvas 약 328x288)에서 위로 60~130px 끌며 좌우 30px 어긋나면 돌이 장외(30000mm). 수정 기준: 위로 60~130px 모든 길이 x 좌우 ±30px 에서 돌이 시트 안(|x|<2, 벌점 아님). 권장: 방향각을 좌우 px에 작게 비례(예: angle = dxPx/30 * 2도, 최대 ±8도)하고 세기는 세로 길이로. 컴포넌트에서 매핑을 engine.ts 순수 함수로 옮기고 위 조건 전체를 vitest로 검사.
2. ski/scene.ts: 비행 중(도약 후 3~9.5초) 선수 머리·몸통이 "비거리" HUD(좌상단) 뒤에 가려짐. 카메라를 바꿔 비행·착지 내내 선수 전체가 HUD 아래 영역(canvas y >= 56px)에 보이게. 순수 투영 함수로 분리해 전 비행 구간을 vitest로 검사.
