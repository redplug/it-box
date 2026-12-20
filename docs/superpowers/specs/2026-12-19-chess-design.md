# 3D 체스 외부 링크 카드 설계

## 개요
별도 앱으로 배포된 3D 체스(`https://chess.it-box.dev`)를 `game.it-box.dev` 게임 목록에서 찾을 수 있도록 3D 그룹에 외부 링크 카드를 추가한다. 체스 게임 코드는 `game-site` 내부로 이식하지 않으며, 점수판·기록 연동이나 광고 슬롯도 포함하지 않는다.

## 설계
- **레지스트리 (`game-site/src/games/registry.ts`)**: `GameDefinition`의 `component`를 선택 필드로 바꾸고 외부 주소용 선택 필드 `href?: string`을 추가한다. `isExternalGame`, `isInternalGame` 타입 가드를 제공하며, `slug: 'chess'`, `dimension: '3d'`, `href: 'https://chess.it-box.dev'` 항목을 등록한다.
- **라우터 (`game-site/src/router.ts`)**: `isInternalGame`으로 내부 게임만 `/games/:slug` 라우트에 등록하고, `rememberGame` 기록 대상에서도 외부 카드를 제외한다. `/games/chess` 라우트는 생성하지 않는다.
- **홈·사이드바·액션 (`Home.vue`, `GameShell.vue`, `GameActions.vue`)**:
  - 외부 카드는 `<a :href="game.href">`로 렌더링하여 같은 탭에서 `https://chess.it-box.dev`로 이동한다(`target="_blank"` 미사용).
  - 즐겨찾기, 검색(제목·설명), 장르(`versus`), 차원(`3d`), 점수판 지원, 이름순 정렬, 최근 게임 숨기기 필터가 외부 카드와 함께 정상 동작한다.
  - 최근 플레이 목록, 마지막 게임 열기, 무작위 게임, 같은 분류 다음 게임은 `isInternalGame`으로 내부 게임만 대상으로 삼아 외부 카드를 `/games/chess`로 열지 않는다.
- **아이콘·다국어 (`GameIcon.vue`, `useGameLocale.ts`)**: `chess` 전용 SVG 아이콘(체스 킹)을 추가하고 `ko`, `en`, `ja`, `zh` 4개 언어의 제목과 설명을 제공한다.

## 검증
- `game-site`에서 `pnpm build`(vue-tsc 포함) 및 `pnpm test` 통과.
- `game-site/src/games/registry.test.ts`에서 외부 카드 등록, 내부 라우트 미생성, 4개 언어 메타데이터, 같은 탭 외부 링크 및 필터/랜덤/최근 플레이 방어 로직 검증.

## 승인 기록
- **2026-12-19**: 사용자 승인 — 서브도메인(`chess.it-box.dev`) + `game.it-box.dev` 목록 외부 링크 카드 방식 및 `game/chess` 브랜치 진행 승인(push·PR·main 머지·Production 배포는 사용자 재승인 후 진행).
