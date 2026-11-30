# 게임 점수판 구현과 배포

1. 점수 기준 정의와 Redis API를 작성한다. 동시 제출, 동점, 상위 10개 삭제, 입력 검증을 확인한다.
2. 기존 게임의 종료 지점에 결과 보고를 연결한다. 공통 점수판과 선수 이름 편집을 한국어, 영어, 일본어, 간체 중국어로 제공한다.
3. 단위 테스트와 빌드, 실제 Redis 동시성 QA, 키보드 및 모바일 브라우저 QA를 진행한다.
4. 게임 Vercel Preview를 확인하고 PR을 병합한다. 게임 전용 Production 배포가 Ready이고 공식 도메인에서 API와 화면이 동작하는지 확인한다.

Redis 도구에서 `KV_REST_API_URL`과 `KV_REST_API_TOKEN` 또는 Upstash의 같은 역할 환경 변수를 게임 프로젝트에 연결한다. Production 이외에는 Preview 네임스페이스를 사용한다.

API 통합 검증은 연결된 테스트 Redis에서 `node --test game-site/qa/game-records.api.integration.mjs`로 실행한다. 점수를 실제 저장하는 브라우저 테스트는 비운영 환경에서만 `GAME_QA_WRITE_SCORES=1`로 켠다.
