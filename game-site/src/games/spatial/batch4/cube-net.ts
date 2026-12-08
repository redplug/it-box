import { box, type SpatialGame } from '../engine-shared';

export const cubeNetNets = [
  [
    [1, 0],
    [0, 1],
    [1, 1],
    [2, 1],
    [1, 2],
    [1, 3],
  ],
  [
    [0, 0],
    [1, 0],
    [2, 0],
    [1, 1],
    [1, 2],
    [1, 3],
  ],
  [
    [0, 0],
    [1, 0],
    [1, 1],
    [2, 1],
    [2, 2],
    [3, 2],
  ],
  [
    [0, 1],
    [1, 1],
    [2, 1],
    [3, 1],
    [1, 0],
    [1, 2],
  ],
  [
    [1, 0],
    [1, 1],
    [0, 1],
    [1, 2],
    [2, 2],
    [1, 3],
  ],
];
const faces = ['★', '●', '▲', '◆', '■', '✚'];
type Vec = [number, number, number];
type Orientation = { u: Vec; v: Vec; n: Vec };
const neg = ([x, y, z]: Vec): Vec => [-x, -y, -z];
function oppositeIndex(cells: number[][]): number {
  const byPosition = new Map(cells.map(([x, y], i) => [`${x},${y}`, i]));
  const orientations: (Orientation | undefined)[] = Array(6);
  orientations[0] = { u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] };
  const queue = [0];
  while (queue.length) {
    const i = queue.shift()!,
      [x, y] = cells[i],
      { u, v, n } = orientations[i]!;
    for (const [dx, dy, next] of [
      [1, 0, { u: neg(n), v, n: u }],
      [-1, 0, { u: n, v, n: neg(u) }],
      [0, 1, { u, v: neg(n), n: v }],
      [0, -1, { u, v: n, n: neg(v) }],
    ] as [number, number, Orientation][]) {
      const j = byPosition.get(`${x + dx},${y + dy}`);
      if (j !== undefined && !orientations[j]) {
        orientations[j] = next;
        queue.push(j);
      }
    }
  }
  return orientations.findIndex((o) => o?.n.every((v, i) => v === -orientations[0]!.n[i]));
}

export function cubeNet(): SpatialGame {
  let round = 0,
    correct = 0,
    wrong = 0;
  const choices = () => {
    const answer = faces[oppositeIndex(cubeNetNets[round])];
    return [answer, ...faces.filter((face) => face !== '★' && face !== answer).slice(round % 2, (round % 2) + 3)];
  };
  return {
    blocks: () => cubeNetNets[Math.min(round, 4)].map(([x, y], i) => box(x, y, 0, '#387d91', faces[i], 0.9, 0.9, 0.18)),
    actions: () => (round >= 5 || wrong >= 2 ? [] : choices().sort((a, b) => faces.indexOf(a) - faces.indexOf(b))),
    play: (key) => {
      if (!choices().includes(key) || round >= 5 || wrong >= 2) return;
      if (key === faces[oppositeIndex(cubeNetNets[round])]) correct++;
      else wrong++;
      round++;
    },
    won: () => round === 5 && correct >= 4,
    lost: () => wrong >= 2,
    info: () => `라운드 ${round}/5 · 정답 ${correct}`,
  };
}
