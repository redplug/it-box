import type { Component } from 'vue';

export interface GameDefinition {
  slug: string
  title: string
  description: string
  dimension?: '3d'
  component: () => Promise<Component>
}

export const games: GameDefinition[] = [
  { slug: 'lights-out', title: '불 끄기', description: '칸을 눌러 자신과 상하좌우의 불을 바꾸고 모두 끄세요.', component: () => import('./arcade/GridPuzzles.vue') },
  { slug: 'sliding-puzzle', title: '슬라이딩 퍼즐', description: '빈칸 옆 타일을 눌러 1부터 8까지 정렬하세요.', component: () => import('./arcade/GridPuzzles.vue') },
  { slug: 'maze-escape', title: '미로 탈출', description: '인접한 길을 눌러 깃발까지 이동하세요.', component: () => import('./arcade/GridPuzzles.vue') },
  { slug: 'sequence-memory', title: '순서 기억', description: '반짝이는 숫자를 기억하고 같은 순서로 누르세요.', component: () => import('./arcade/SequenceMemory.vue') },
  { slug: 'code-breaker', title: '색상 암호', description: '세 색을 눌러 암호를 맞히세요. ◎는 위치까지 일치, ◇는 색만 일치합니다.', component: () => import('./arcade/CodeBreaker.vue') },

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
  { slug: 'math-challenge', title: '수학 챌린지', description: '30가지 유형의 수학 문제에 도전하세요.', component: () => import('./math-challenge/MathChallenge.vue') },
];

export const gameGroups = (['3d', '2d'] as const).map(dimension => ({
  dimension,
  games: games.filter(game => (game.dimension ?? '2d') === dimension),
}));
