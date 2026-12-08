## gate
```
PASS npx -y pnpm@9.11.0 typecheck
PASS npx -y pnpm@9.11.0 vitest run --environment jsdom
PASS npx -y pnpm@9.11.0 build
```
## codex report
```json
{"status":"done","files_changed":["locales/ko.yml"],"tests_run":[],"blockers":[],"harness_issues":[]}

```
DOD: build=PASS gate all pass
DOD: tests=PASS gate all pass
