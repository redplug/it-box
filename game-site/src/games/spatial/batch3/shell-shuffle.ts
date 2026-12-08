import { box, type SpatialGame } from '../engine-shared';

const cups = ['왼쪽', '가운데', '오른쪽'];
const swaps = [
  [0, 1],
  [2, 1],
  [0, 2],
  [1, 2],
  [1, 0],
  [2, 0],
  [0, 1],
  [2, 1],
  [1, 2],
  [0, 2],
  [2, 0],
  [1, 0],
];

export function shellShuffle(): SpatialGame {
  const rounds = [2, 4, 6];
  let round = 0,
    step = 0,
    ball = 0,
    selected = -1,
    lost = false;
  const positions = [0, 1, 2];
  const beginRound = () => {
    step = 0;
    selected = -1;
    ball = [0, 2, 1][round];
    positions.splice(0, 3, 0, 1, 2);
  };
  return {
    blocks: () =>
      positions.map((position, cup) =>
        box(
          position * 1.25,
          1,
          0,
          ['#e47b85', '#f1bb61', '#77cfa7'][cup],
          `${cups[position]}${step === 0 && round < 3 && position === ball ? '●' : ''}`,
          0.9,
          0.9,
          0.8,
        ),
      ),
    actions: () => (round >= 3 || lost ? [] : step < rounds[round] ? ['▶'] : cups),
    play: (key) => {
      if (key === '▶' && step < rounds[round]) {
        const [a, b] = swaps[(step + round * 2) % swaps.length];
        const pa = positions.indexOf(a),
          pb = positions.indexOf(b);
        [positions[pa], positions[pb]] = [positions[pb], positions[pa]];
        step++;
      } else if (step === rounds[round]) {
        const guess = cups.indexOf(key);
        if (guess < 0) return;
        if (positions.indexOf(guess) !== ball) lost = true;
        else {
          round++;
          if (round < 3) beginRound();
        }
      }
    },
    won: () => round === 3 && !lost,
    lost: () => lost,
    info: () =>
      lost
        ? '실패'
        : round === 3
        ? '완료'
        : step < rounds[round]
        ? `라운드 ${round + 1}/3 · 교환 ${step}/${rounds[round]}`
        : `라운드 ${round + 1}/3 · 컵 선택`,
  };
}
