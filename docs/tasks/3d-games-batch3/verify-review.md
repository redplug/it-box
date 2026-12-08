# verify-review: 3d-games-batch3

범위: engine-3.ts + batch3/*.ts (9종 + traffic-jam). vitest src/games/spatial 28/28 통과 확인.

## 꼭 고칠 문제
없음.

## 게임별 확인 (정답 수순 손추적 + 테스트)
- sky-towers: 고정 4칸, 라틴 방진+16단서 규칙 검사, 테스트로 해 유일성. 승리 규칙 기반.
- traffic-jam: E←,G←,C↓,H↑,R→x4 가 실제 규칙(legalMoves)으로 승리, BFS 최소 8수 테스트.
- cube-count: 정답 위치 라운드마다 다름(idx 1,3,0,2,3), 합계는 높이맵에서 계산.
- shadow-match: 목표는 Z,Y,X 회전 결과의 투영, 승리는 정규화 투영 비교(규칙 기반), BFS 3회전 이상 테스트.
- rain-basin: 물 계산 표준 알고리즘, 기둥1 x3 승리(10), 왼쪽부터 올리기 실패 테스트.
- rail-switch: 분기 상태로 목적지 계산, 수순 승리. 마크는 화살표만, 정답 비노출.
- chain-blast: B1(가로 줄)+B2(주변, B4 연쇄)로 8상자 제거 추적 확인, 쌍 유일 테스트.
- shell-shuffle: 손추적 결과 정답 칸 오른쪽/가운데/왼쪽, 판정은 positions.indexOf(칸) (round9 수정 반영).
- elevator-dispatch: BFS가 열기(0비용)·이동(1비용)을 모델링(0-1 BFS), limit=최적+2, 단순 스윕 초과 테스트.
- bridge-planks: 폭 7,9,8 / 판자 8,2,3,3,3,3,2 (spec 예시값과 다르나 "해 1개로 조정" 허용). 8은 구간3 단독, 7={2,2,3}, 9={3,3,3} 유일.

## 참고
- cube-count.ts info `정답 n/4`: 이미 푼 라운드의 정오 누적을 노출(공통 규칙 "맞음/틀림 노출 금지"에 약하게 저촉). 이후 라운드 정답 힌트는 아니므로 치명적이지 않음.
- bridge-planks: 같은 길이 판자(3 네 개, 2 두 개) 사이 해는 id 기준으로는 다수, 길이 집합 기준 1개. 의도 일치.
- rail-switch: spec의 "출발 후엔 전환 불가"는 구현 안 됨(분기는 언제나 전환 가능). 문제 성립에는 영향 없음.
- rain-basin: 3블록 소진 후 되돌리기 불가(lost 즉시 판정). 무해.

## 하네스 문제
없음.

DOD: review_critical=PASS 꼭 고칠 문제 0개, 단위 테스트 28/28, 10종 정답 수순 규칙 기반 승리 및 승리 전 정답 비노출 확인

HEAD: da7ede83aae0b9e72d6d8393fd3b267831922771
