# round 9 꼭 고칠 문제 (7·8·9번 게임 마무리)
batch3/ 아래 세 파일은 이미 있음. 아래만 고친다.
- 7번(컵 추적, batch3/shell-shuffle.ts): `positions[cup] = 칸` 구조인데 선택 판정이 `positions[guess] !== ball`로 칸/컵을 섞어 씀 → 고른 칸에 있는 컵 = `positions.indexOf(guess)`로 판정. 현재 vitest `fail spatial3-solutions-win shell-shuffle` 실패. 수순도 새 판정에 맞게. 정답 칸이 라운드마다 달라야 함.
- 8번(엘리베이터, batch3/elevator-dispatch.ts): shortestMoves BFS가 탑승(열기)을 모델링하지 않아 0을 돌려줌 → limit=2. 상태(층, 탑승 비트, 완료 비트)에서 행동 ▲▼열기 모두 탐색하되 이동 횟수(▲▼)만 비용으로 세는 BFS(0-1 BFS 또는 Dijkstra)로 최적 이동 수 계산. 테스트: 최적값이 0보다 큼, 정답 수순이 한도 안, 단순 전략(맨 위까지 매층 열기 후 내려오며 매층 열기)은 한도 초과.
- 9번(판자 다리, batch3/bridge-planks.ts): 테스트 추가 — 전수 탐색으로 해가 정확히 1개(판자 순서 무관, 구간별 판자 집합 기준), 큰 판자부터 넣는 그리디 실패. 해가 여러 개면 판자 길이 조정.
- 세 파일 모두 한 줄 압축 코드 정리(npx prettier --write, 실패 시 수동).
- registry.ts·useGameLocale.ts 4개 언어 설명을 새 버튼(▶/왼쪽·가운데·오른쪽, ▲▼열기, P1..P7·구간·회수)에 맞게.
