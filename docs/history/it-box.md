# it-box

- goal: it-box.dev: IT-Tools 기반 한국어 개발자 도구 사이트(Vue/Vite)와 game-site 운영
- path: projects/it-box/repo (하네스 구조)
- owner: m-02 (REGISTRY status paused, PM 미기동)
- priority: 미정 (사용자 결정)
- stack: Vue, Vite, pnpm, Playwright, Vercel 배포. game-site/ 는 독립 Vue/Vite 앱(game.it-box.dev)

## Milestones
- 운영 중. 최근 PR #12 date-placeholder 수정 병합(2026-11-12).
- 2026-11-15 정리 완료: .superpowers/ 삭제 후 .gitignore 에 추가, google-timeline-local-visualizer 계획 문서 커밋(3d6f549). 작업트리 clean.

## Summary
main, 커밋 67개, 원격 github.com/redplug/it-box(SSH). GPL-3.0, IT-Tools 파생물이라 NOTICE.md와 라이선스 고지 유지가 필요. 신규 게임은 docs/GAME_DEVELOPMENT_WORKFLOW.md 워크트리 규칙.
.vercel 은 프로젝트 연결 정보로 열지 않음. .env 는 없고 .env.example 만 추적됨.
