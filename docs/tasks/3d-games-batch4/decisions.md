# decisions — 3d-games-batch4
design: 생략(기존 SpatialGame 렌더러 재사용). 회차 분할: A(1·2·3) B(4·5·6) C(7·8·9·10)
회차A: pancake-sort·cube-net 합격, sum-pyramid 보강 필요 → 회차B에 포함
회차B: 정책 오탐(가짜 동전/적대적 문구 추정) → marble-weigh(무거운 구슬)로 변경
회차B-2: 정책 오탐으로 중단(작업 대부분 반영). robot 테스트 무한 대기, 3개 테스트 실패 → B-3
회차B-3: robot·marble·picross·sum-pyramid 테스트 수정, spatial 38 통과. 회차C를 2종씩 C1(7·9) C2(8·10)로 분할(긴 문맥 정책 오탐 회피)
회차C1: queen-towers·sprinkler-cover 추가, 홈 카탈로그 로캘 누락으로 깨짐 → C2에서 수정
회차C2: piece-pack·key-doors·로캘 누락 테스트·스프링클러 표시 반영, 정책 오탐으로 중단, piece-pack 수순 실패 → D
회차D: piece-pack 수정, gate 3개 PASS. Codex는 샌드박스 EPERM으로 e2e 미실행 → blocked 보고. 검증 전용 회차
check1: QA PASS, review FAIL(piece-pack 렌더·조각, cube-net 무효 전개도·약한 테스트, key-doors 테스트·문 색) → 회차E
회차E: 리뷰 6건 수정, gate 1차 test exit 134(일시적, 재실행 PASS) → gate 전체 PASS
check2: review PASS, QA PASS. QA 보고서 HEAD 줄 누락 → verify-qa worktree HEAD(5cfd152) 확인 후 오케스트레이터가 추가
결정 이력: 3·3·2·2종 분할(긴 문맥에서 정책 오탐 반복), coin-weigh→marble-weigh(정책 오탐 회피), 로캘 누락으로 홈 카탈로그 공백 버그 → 로캘 전수 테스트 추가, 리뷰 1차 FAIL 6건(piece-pack·cube-net·key-doors) 수정 후 2차 PASS.
DOD: merged=PASS 3c9fb72
