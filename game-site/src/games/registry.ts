import type { Component } from 'vue';

export interface GameDefinition {
  slug: string;
  title: string;
  description: string;
  dimension?: '3d';
  component?: () => Promise<Component>;
  href?: string;
}

export function isExternalGame(game: GameDefinition): game is GameDefinition & { href: string } {
  return typeof game.href === 'string' && game.href.length > 0;
}

export function isInternalGame(
  game: GameDefinition,
): game is GameDefinition & { component: () => Promise<Component> } {
  return !isExternalGame(game) && typeof game.component === 'function';
}

export const games: GameDefinition[] = [
  {
    slug: 'lights-out',
    title: '불 끄기',
    description: '칸을 눌러 자신과 상하좌우의 불을 바꾸고 모두 끄세요.',
    component: () => import('./arcade/GridPuzzles.vue'),
  },
  {
    slug: 'sliding-puzzle',
    title: '슬라이딩 퍼즐',
    description: '빈칸 옆 타일을 눌러 1부터 8까지 정렬하세요.',
    component: () => import('./arcade/GridPuzzles.vue'),
  },
  {
    slug: 'maze-escape',
    title: '미로 탈출',
    description: '인접한 길을 눌러 깃발까지 이동하세요.',
    component: () => import('./arcade/GridPuzzles.vue'),
  },
  {
    slug: 'sequence-memory',
    title: '순서 기억',
    description: '반짝이는 숫자를 기억하고 같은 순서로 누르세요.',
    component: () => import('./arcade/SequenceMemory.vue'),
  },
  {
    slug: 'code-breaker',
    title: '색상 암호',
    description: '세 색을 눌러 암호를 맞히세요. ◎는 위치까지 일치, ◇는 색만 일치합니다.',
    component: () => import('./arcade/CodeBreaker.vue'),
  },

  {
    slug: 'orbit-runner',
    title: '오비트 러너',
    description: '우주 항로에서 차선을 바꿔 장애물을 피하고 멀리 달리세요.',
    dimension: '3d',
    component: () => import('./orbit-runner/OrbitRunner.vue'),
  },
  {
    slug: 'prism-freight',
    title: '프리즘 배송',
    description: '정거장 사이로 빛을 옮겨 각 정거장의 목표 수량을 맞추세요.',
    component: () => import('./prism-freight/PrismFreight.vue'),
  },
  {
    slug: 'number-guessing',
    title: '숫자 맞히기',
    description: '열 번 안에 1부터 100 사이의 숫자를 맞혀 보세요.',
    component: () => import('./number-guessing/NumberGuessing.vue'),
  },
  {
    slug: 'number-baseball',
    title: '숫자 야구',
    description: '스트라이크와 볼 힌트로 숨겨진 세 자리 숫자를 맞혀 보세요.',
    component: () => import('./number-baseball/NumberBaseball.vue'),
  },
  {
    slug: 'reaction',
    title: '반응속도 테스트',
    description: '신호가 나타난 순간 최대한 빠르게 반응해 보세요.',
    component: () => import('./reaction/ReactionTest.vue'),
  },
  {
    slug: 'tic-tac-toe',
    title: '틱택토',
    description: '한 기기에서 두 명이 번갈아 즐기는 3×3 게임입니다.',
    component: () => import('./tic-tac-toe/TicTacToe.vue'),
  },
  {
    slug: 'snake',
    title: '뱀 게임',
    description: '먹이를 먹고 몸을 키워 최고 점수에 도전하세요.',
    component: () => import('./snake/Snake.vue'),
  },
  {
    slug: '2048',
    title: '2048 숫자 퍼즐',
    description: '같은 숫자를 합쳐 2048 타일을 만들어 보세요.',
    component: () => import('./2048/Number2048.vue'),
  },
  {
    slug: 'minesweeper',
    title: '지뢰찾기',
    description: '안전한 칸을 열고 지뢰를 찾아 보드를 클리어하세요.',
    component: () => import('./minesweeper/Minesweeper.vue'),
  },
  {
    slug: 'memory-match',
    title: '카드 짝맞추기',
    description: '카드를 뒤집어 모든 짝을 찾아보세요.',
    component: () => import('./memory-match/MemoryMatch.vue'),
  },
  {
    slug: 'connect-four',
    title: '커넥트 포',
    description: '상대보다 먼저 같은 색 말 네 개를 이어 보세요.',
    component: () => import('./connect-four/ConnectFour.vue'),
  },
  {
    slug: 'breakout',
    title: '벽돌깨기',
    description: '패들을 움직여 모든 벽돌을 깨 보세요.',
    component: () => import('./breakout/Breakout.vue'),
  },
  {
    slug: 'hangman',
    title: '행맨',
    description: '숨겨진 단어를 한 글자씩 맞혀 보세요.',
    component: () => import('./hangman/Hangman.vue'),
  },
  {
    slug: 'sokoban',
    title: '창고 밀기',
    description: '모든 상자를 목표 지점으로 밀어 넣으세요.',
    component: () => import('./sokoban/Sokoban.vue'),
  },
  {
    slug: 'sudoku',
    title: '스도쿠',
    description: '논리적으로 숫자를 배치해 9×9 퍼즐을 완성하세요.',
    component: () => import('./sudoku/Sudoku.vue'),
  },
  {
    slug: 'flappy',
    title: '플래피 점프',
    description: '새를 날려 파이프 사이를 통과하며 점수를 올리세요.',
    component: () => import('./flappy/Flappy.vue'),
  },
  {
    slug: 'typing',
    title: '타이핑 스프린트',
    description: '문장을 빠르고 정확하게 입력해 기록을 세우세요.',
    component: () => import('./typing/Typing.vue'),
  },
  {
    slug: 'math-challenge',
    title: '수학 챌린지',
    description: '30가지 유형의 수학 문제에 도전하세요.',
    component: () => import('./math-challenge/MathChallenge.vue'),
  },
  {
    slug: 'tower-transfer',
    dimension: '3d',
    title: '하노이 부두',
    description: '기둥 두 개를 차례로 눌러 원반을 C로 옮기세요. 큰 원반은 작은 원반 위에 놓을 수 없습니다.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'lunar-descent',
    dimension: '3d',
    title: '달 착륙선',
    description: '↓로 자유 낙하하거나 ▲로 연료를 써서 감속하세요. 착지 속도는 초속 2m 이하여야 합니다.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'glacier-slide',
    dimension: '3d',
    title: '빙하 활주',
    description: '빙판에서 한 번 밀면 바위나 가장자리까지 미끄러집니다. 깃발에서 멈추세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'die-stamps',
    dimension: '3d',
    title: '주사위 인장',
    description: '주사위를 굴려 금색 칸에 지정된 숫자가 윗면에 오도록 세 번 도장을 찍으세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'fossil-strata',
    dimension: '3d',
    title: '화석 발굴지',
    description:
      '번호를 눌러 한 층씩 탐사하세요. 센서 ⌖는 화석까지의 가로·세로·깊이 거리의 합입니다. 12번 안에 거리를 0으로 만드세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'gear-cascade',
    dimension: '3d',
    title: '연동 기어',
    description: '기어를 돌리면 바로 오른쪽 기어도 함께 90도 돌아갑니다. 화살표 셋을 ↑로 맞추세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'skyline-carver',
    dimension: '3d',
    title: '스카이라인 조각',
    description: '번호를 눌러 건물을 한 층씩 깎으세요. 목표 높이를 넘겨 깎으면 조각이 깨집니다.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'torque-lab',
    dimension: '3d',
    title: '균형 실험실',
    description: '↔로 받침점과의 거리, ＋로 추의 무게를 바꾸세요. 세 번 균형을 맞추고 ⚖로 확인하세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'knight-islands',
    dimension: '3d',
    title: '기사의 군도',
    description: '체스 나이트처럼 L자로 뛰어 금색 섬 네 곳을 순서대로 방문하세요. 지나온 섬은 다시 밟을 수 없습니다.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'laser-relay',
    dimension: '3d',
    title: '레이저 중계',
    description: 'A, B, C 거울을 돌려 빔을 수신기로 보내세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'peg-jump',
    dimension: '3d',
    title: '페그 점프',
    description: '말을 건너뛰어 마지막 페그 하나만 남기세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'pyramid-nim',
    dimension: '3d',
    title: '피라미드 님',
    description: '한 탑에서 블록을 1개 이상 가져가세요. 마지막 블록을 가져가는 사람이 이깁니다.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'river-ferry',
    dimension: '3d',
    title: '강 건너기',
    description: '늑대, 염소, 양배추를 농부와 함께 안전하게 강 건너편으로 옮기세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'flood-tiles',
    dimension: '3d',
    title: '색 번짐',
    description: '색을 골라 왼쪽 위 영역을 넓히고 10수 안에 보드를 채우세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'water-jugs',
    dimension: '3d',
    title: '물통 계량',
    description: '물통 사이에 물을 옮겨 정확히 4리터를 만드세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'ridge-climb',
    dimension: '3d',
    title: '고지대 등반',
    description: '높이 차이가 1 이하인 칸만 이동해 최고 봉우리에 오르세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'cannon-arc',
    dimension: '3d',
    title: '포탄 궤적',
    description: '각도와 출력을 조정해 표적에 포탄을 맞히세요. 발사 기회는 5회입니다.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'ball-sort',
    dimension: '3d',
    title: '색 공 정렬',
    description: '공을 옮겨 같은 색 공 세 개씩 튜브에 모으세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'pipe-link',
    dimension: '3d',
    title: '파이프 연결',
    description: '타일을 돌려 물길을 수원에서 배수구까지 연결하세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'stack-dock',
    dimension: '3d',
    title: '공중 적재장',
    description: '움직이는 화물이 겹칠 때 ▼를 누르세요. 튀어나온 부분은 떨어집니다. 여섯 층을 쌓으세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'sky-towers',
    dimension: '3d',
    title: '고층 빌딩 퍼즐',
    description:
      '방향키로 칸을 고르고 높이를 입력하세요. 고정 칸 4개를 제외한 12칸을 채워 행·열의 1~4와 가장자리 16개 단서를 맞추세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'traffic-jam',
    dimension: '3d',
    title: '주차장 탈출',
    description: '차 이름과 화살표 버튼으로 합법적으로 한 칸 이동하세요. 빨간 R 차를 오른쪽 출구로 빼세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'cube-count',
    dimension: '3d',
    title: '큐브 세기',
    description: '높은 더미 뒤에 가려진 큐브까지 세세요. 5라운드 중 4회 이상 맞히면 승리하고, 2회 틀리면 패배합니다.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'shadow-match',
    dimension: '3d',
    title: '그림자 맞추기',
    description: 'X·Y·Z 버튼으로 3D 조각을 90° 회전해 바닥 투영 그림자를 목표와 맞추세요. 회전은 8회까지입니다.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'rain-basin',
    dimension: '3d',
    title: '빗물 웅덩이',
    description: '기둥1~7을 눌러 블록 3개를 더하고 목표 빗물 10을 만드세요. 한 번 되돌릴 수 있습니다.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'rail-switch',
    dimension: '3d',
    title: '선로 전환기',
    description:
      'S1에서 S2(위) 또는 S3(아래)를 고르고, 해당 분기에서 A/B 또는 C/D를 선택하세요. 출발로 열차 3대를 순서대로 보내세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'chain-blast',
    dimension: '3d',
    title: '연쇄 폭발',
    description: '5×5 칸에서 가로·세로·주변 불꽃 장치 B1~B5를 두 번 점화해 상자 8개를 모두 없애세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'shell-shuffle',
    dimension: '3d',
    title: '컵 추적',
    description: '▶로 2·4·6회 컵을 바꾸고 공을 추적한 뒤 왼쪽·가운데·오른쪽을 고르세요. 한 번 틀리면 실패합니다.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'elevator-dispatch',
    dimension: '3d',
    title: '엘리베이터 배차',
    description:
      '▲·▼로 5층 엘리베이터를 이동하고 열기로 승객을 태우고 내리세요. 정원은 2명이며 BFS 최적 이동 횟수+2까지 허용됩니다.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'pancake-sort',
    dimension: '3d',
    title: '팬케이크 정렬',
    description: '뒤집기2~6 버튼으로 위에서부터 팬케이크를 뒤집어 작은 순서로 정렬하세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'cube-net',
    dimension: '3d',
    title: '전개도 접기',
    description: '평면 전개도를 접었을 때 ★의 맞은편 기호를 선택하세요. 5라운드 중 4회 정답이면 승리합니다.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'sum-pyramid',
    dimension: '3d',
    title: '숫자 피라미드',
    description: '◀ ▶로 빈칸을 고르고 ＋ －로 값을 바꾸세요. 각 블록은 아래 두 블록의 합입니다.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'marble-weigh',
    dimension: '3d',
    title: '무거운 구슬 찾기',
    description: 'M1~M8을 왼쪽·오른쪽 접시로 나눠 두 번 달고, 후보가 하나로 좁혀지면 지목하세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'robot-program',
    dimension: '3d',
    title: '로봇 프로그래밍',
    description: '전진·좌회전·우회전 버튼으로 명령을 짜고 실행해 높이 차 2 미만인 길로 로봇을 목표까지 보내세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'queen-towers',
    dimension: '3d',
    title: '퀸 타워',
    description: '◀ ▶ ▲ ▼로 칸을 고르고 놓기 버튼으로 퀸을 배치하세요. 행·열·대각선마다 한 개씩만 놓을 수 있습니다.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'sprinkler-cover',
    dimension: '3d',
    title: '정원 스프링클러',
    description: '◀ ▶ ▲ ▼로 칸을 고르고 설치 버튼으로 스프링클러를 최대 3개 놓아 모든 화분에 물을 주세요. 바위는 물길을 막습니다.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'piece-pack',
    dimension: '3d',
    title: '테트로미노 포장',
    description: '조각 버튼으로 테트로미노를 고르고 회전·방향 버튼으로 옮긴 뒤 놓으세요. 겹치지 않게 4×5 판을 채우고 빼기로 마지막 조각을 회수할 수 있습니다.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'key-doors',
    dimension: '3d',
    title: '열쇠와 문',
    description: '↑ → ↓ ← 버튼으로 미로를 이동하세요. 빨강·파랑 열쇠를 얻어 같은 색 문을 열고 출구로 가세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'picross-blocks',
    dimension: '3d',
    title: '블록 네모로직',
    description:
      '◀ ▶ ▲ ▼로 칸을 고르고 세우기 버튼으로 채우세요. 가장자리 숫자는 연속 블록 길이이며 행과 열 단서를 맞추세요.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'bridge-planks',
    dimension: '3d',
    title: '판자 다리',
    description:
      'P1~P7을 선택하고 구간1~3에 놓으세요. 강 폭은 7·9·8이며 넘치는 배치는 거부됩니다. 회수는 마지막 판자를 되돌립니다.',
    component: () => import('./spatial/SpatialGame.vue'),
  },
  {
    slug: 'curling-stone',
    dimension: '3d',
    title: '컬링 스톤',
    description: '빙판 위에서 방향과 힘을 조절해 3개의 스톤을 하우스 중심에 가깝게 보내세요.',
    component: () => import('./skill/curling/CurlingStone.vue'),
  },
  {
    slug: 'tightrope',
    dimension: '3d',
    title: '외줄타기',
    description: '거세지는 돌풍 속에서 좌우 균형을 잡아 최대한 오래 버티세요.',
    component: () => import('./skill/tightrope/Tightrope.vue'),
  },
  {
    slug: 'wind-archery',
    dimension: '3d',
    title: '바람 양궁',
    description: '흔들리는 조준과 바람을 계산해 5발의 화살을 과녁 중심에 꽂으세요.',
    component: () => import('./skill/archery/WindArchery.vue'),
  },
  {
    slug: 'ski-jump',
    dimension: '3d',
    title: '스키 점프',
    description: '도약대 타이밍과 비행 자세를 조절해 최대한 멀리 날아가세요.',
    component: () => import('./skill/ski/SkiJump.vue'),
  },
  {
    slug: 'slice-master',
    dimension: '3d',
    title: '슬라이스 마스터',
    description: '5개의 입체 도형을 직선 한 번으로 정확히 반으로 자르세요.',
    component: () => import('./skill/slice/SliceMaster.vue'),
  },
  {
    slug: 'chess',
    dimension: '3d',
    title: '3D 체스',
    description: '3D 보드에서 AI 또는 상대와 체스를 두세요.',
    href: 'https://chess.it-box.dev',
  },
  {
    slug:'night-survivor',
    dimension:'3d',
    title:'밤의 생존자',
    description:'몰려오는 몬스터를 피해 10분 생존하고 보스를 처치하세요. 계정 저장과 랭킹이 있습니다.',
    href:'https://survivor.it-box.dev',
  },
];

export const gameGroups = (['3d', '2d'] as const).map((dimension) => ({
  dimension,
  games: games.filter((game) => (game.dimension ?? '2d') === dimension),
}));
