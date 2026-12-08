# verify-review (3d-games-batch4)

## 꼭 고칠 문제
1. game-site/src/games/spatial/batch4/piece-pack.ts:21 (`tiles(4, ...)`) - 판은 4행x5열인데 `tiles(4)`는 4x4 격자만 그린다. 5번째 열(cx=4)은 그려지지 않아 그 열에 놓은 조각이 화면에서 사라지고(정답 수순의 마지막 조각도 안 보임), 승리 판정(20칸)과 화면이 어긋난다. 근거: engine-shared.ts `tiles(n)`는 n*n개 생성, 코드는 `index = cy*5+cx`를 쓰므로 cx=4는 순회 대상이 아님. 4x5를 그리도록 수정 필요.
2. piece-pack.ts:3 - `shapes`가 모두 I 직선 4칸 조각 5개로 동일하다. spec 8번("I, O, T, L, S 등", 백트래킹으로 해 존재)과 다르고 생각할 거리가 없다(세로 5개를 나란히 놓으면 끝). 승리 후 `조각` 버튼 의미도 없음. engine-4.test.ts에 백트래킹/해 존재 테스트도 없다(spec 요구 테스트 누락).
3. game-site/src/games/spatial/batch4/cube-net.ts:3-47 nets[3] (`[0,0],[0,1],[1,1],[2,1],[2,2],[2,3]`) - 유효한 정육면체 전개도가 아니다. 접으면 셀1(0,1)과 셀5(2,3)가 같은 면에 겹치고 한 면이 비어, "★ 맞은편"이 물리적으로 정의되지 않는다(코드의 방향벡터 계산이 겹침을 검출하지 않고 답 '■'을 낸다). 근거: 독립적으로 주사위 굴리기 시뮬레이션을 돌리면 nets[3]만 면 5개만 채워지고 한 면에 두 셀이 겹침(나머지 4개 net은 6면 모두 유효, 답 ■▲◆◆... 중 net0,1,2,4는 솔루션과 일치). 11개 유효 전개도로 교체하고, 테스트에 "6개 법선이 모두 서로 다름" 검증 추가 필요.
4. game-site/src/games/spatial/engine-4.test.ts 'cube nets...' - 성질 테스트가 가짜에 가깝다. 하드코딩 `answers` 배열이 spatialSolutions4와 같은 값이고 replay로 승리만 확인하며, 접기 계산(oppositeIndex)을 독립 검증하지 않고 net 유효성도 검사하지 않아 3번을 못 잡았다.
5. game-site/src/games/spatial/batch4/key-doors.ts:9 / engine-4.test.ts - spec 10번이 요구한 BFS 최소 >=12 및 "파랑 문 먼저 가는 직선 경로 불가" 테스트가 아예 없다. 한도가 `shortest = 14` 하드코딩이라 벽/문 배치를 바꾸면 한도가 조용히 틀어진다(수작업 확인으로는 14가 맞음). BFS(열쇠 상태 포함)로 최소를 계산해 한도와 일치함을 테스트해야 한다.
6. key-doors.ts:17 - 빨강 문(18)·파랑 문(33)이 둘 다 같은 색(#387d91)에 같은 '▣' 마크라 어떤 문이 어떤 열쇠인지 화면에서 구분이 안 된다(spec: "같은 색 문"). 열쇠만 🔴/🔵. 문에 색/마크 구분 필요.

## 참고
- 확인 완료(정답 수순이 규칙대로 승리, 승리 전 정답 비노출, 상태 규칙 기반 승리): pancake-sort(BFS 최소 6, 한도 8), sum-pyramid(a=3 유일해, 수식으로 전수), marble-weigh(적대 규칙 spec대로, 4-4 후 확정 불가), robot-program(7칸 이동, 명령 9개), picross-blocks(해 유일 전수), queen-towers(고정 퀸 하에 해 1개), sprinkler-cover(2개 불가, 3개 전수), key-doors(수작업 BFS 14).
- sum-pyramid / picross / sprinkler 테스트는 게임 모듈 상수를 import하지 않고 값을 테스트에 복제해 쓴다. 게임 데이터가 바뀌어도 테스트가 통과할 수 있음(성질 검증이 게임과 분리됨). 현재 값은 일치.
- dev-report의 codex 보고는 "blocked / e2e 실행 불가(EPERM)"였고 게이트 PASS 줄은 별도. e2e(360px, 41종 카드)는 이 리뷰에서 실행하지 않음.
- 홈 카탈로그 4개 언어 41종: 로캘 테스트(모든 게임 x 4언어 제목/설명)가 존재하나 직접 실행은 안 함.

## 하네스 문제
없음.

DOD: review_critical=FAIL piece-pack 5열 미렌더·동일 I조각, cube-net nets[3] 무효 전개도, key-doors BFS 테스트 부재 등 6건
HEAD: 1f23ce7b9729acc0c8786578034df6f4f91564bc
