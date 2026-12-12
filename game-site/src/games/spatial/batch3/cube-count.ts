import { box, type SpatialGame } from '../engine-shared';

const rounds = [
  { heights: [1, 2, 1, 2, 4, 1, 1, 1, 2], offsets: [-1, 0, 2, 1] },
  { heights: [1, 2, 1, 1, 4, 3, 2, 1, 1, 2, 1, 1, 1, 2, 1, 2], offsets: [2, 1, -1, 0] },
  { heights: [1, 1, 2, 1, 4, 1, 2, 1, 2], offsets: [0, 2, -1, 1] },
  { heights: [1, 2, 1, 2, 4, 3, 1, 2, 1, 2, 1, 2, 1, 2, 2, 2], offsets: [1, -1, 0, 2] },
  { heights: [1, 1, 2, 1, 4, 3, 2, 1, 2], offsets: [-1, 2, 1, 0] },
];
const colors = ['#e47b85', '#f1bb61', '#77cfa7', '#6881a3'];

export function cubeCount(): SpatialGame {
  let round = 0;
  let correct = 0;
  let wrong = 0;
  const answer = (index: number) => rounds[index].heights.reduce((sum, height) => sum + height, 0);
  const choices = (index: number) => rounds[index].offsets.map((offset) => String(answer(index) + offset));
  return {
    blocks: () => {
      const current = rounds[Math.min(round, rounds.length - 1)];
      const size = current.heights.length === 9 ? 3 : 4;
      return current.heights.flatMap((height, i) =>
        Array.from({ length: height }, (_, z) =>
          box(i % size, Math.floor(i / size), z * 0.28, colors[(i + z) % colors.length], '', 0.78, 0.78, 0.28),
        ),
      );
    },
    actions: () => (round < rounds.length ? choices(round) : []),
    play: (key) => {
      if (round >= rounds.length || wrong >= 2 || !choices(round).includes(key)) return;
      if (Number(key) === answer(round)) correct++;
      else wrong++;
      round++;
    },
    won: () => round === rounds.length && correct >= 4,
    lost: () => wrong >= 2,
    info: () =>
      round >= rounds.length || wrong >= 2
        ? `완료 ${round}/5 · 정답 ${correct}/4`
        : `라운드 ${round + 1}/5 · 응답 ${round}/5`,
  };
}
