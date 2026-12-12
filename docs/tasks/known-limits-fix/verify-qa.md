# QA: known-limits-fix
Worktree: /Users/redplug/dev/it-box/.wt/verify-qa-known-limits-fix (HEAD 94d9487). The verify-facts, round and intent files are untracked in the main tree, so I read them from there.

## 실행한 명령과 결과
Setup: `pnpm install --frozen-lockfile` at the worktree root and in game-site (both OK).
| 명령 | 결과 |
| --- | --- |
| `npx -y pnpm@9.11.0 typecheck` | 에러 없음 |
| `pnpm vitest run --environment jsdom` | 118 files, 679 tests passed (fix-loan-range, fix-vat-fraction 포함) |
| `pnpm build` (본 사이트) | 성공 |
| `cd game-site && pnpm test` | 27 files, 136 tests passed (fix-laser-path, fix-pipe-connect, fix-cube-count-info 포함) |
| `cd game-site && pnpm build` | 성공 |
| `playwright test qa/spatial-games{,-2,-3,-4}.e2e.spec.ts qa/arcade-expansion.e2e.spec.ts --project=chromium` | 57 passed |

## preview 직접 확인
I ran the previews on ports 4190 (본 사이트) and 4191 (game-site) and drove them with a Playwright script. Port 4178 was left alone.
- /loan-calculator, 601개월 입력: 오류 알림 "상환 기간은 1개월에서 600개월 사이로 입력하세요." 표시, 결과 표 0개. OK.
- /vat-calculator, 세율 10.1 + 공급가 1000: 부가세 101, 합계 1101. OK.
- /games/laser-relay: 렌더 정상(polygon 69개). 정답 수순 A,A,B,C,C로 "완료" 표시. OK.
- /games/pipe-link: 렌더 정상(polygon 48개). 정답 수순 1,2,2,6,7,11,15,15,16으로 "완료" 표시. OK.
- 스크립트 실행 중 pageerror는 0건.
- 4190·4191 서버는 종료했고 두 포트 모두 listen 상태가 아님을 확인.

## 코드 확인 (round.md)
- laser와 pipe의 단위 테스트가 "버튼 한 번씩 누르면 승리 안 함"을 검사하며 통과.
- vat: `BigInt(amount)`의 입력은 `/^\d+$/`와 `>0`으로 검증되므로 소수·음수는 invalidInput 오류로 처리됨(예외가 화면에 새지 않음). 309자리 이상 숫자는 Infinity가 되어 BigInt가 RangeError를 던지지만 vue의 try/catch가 잡아 결과가 비어 보임. 이 경우에는 오류 문구가 없음(경미).
- 이번 QA에서 en 로케일 화면은 직접 열어 보지 않음. en.yml에 키가 있는 것만 확인.
- tsconfig.vitest.json 변경은 typecheck와 두 빌드가 통과해 영향 없음.

## 막히는 문제
없음.

## 하네스 문제
없음. 한 가지 불편: verify-facts.md, round.md, intent.md가 untracked라 worktree에 없었음.

DOD: blockers=PASS 완료 기준 6건과 게이트 명령 6개가 모두 통과하고 preview 직접 확인도 모두 통과
HEAD: 94d9487cbc035204d146fed20a22402a56363bfe
