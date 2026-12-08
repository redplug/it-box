import { box, type SpatialGame } from '../engine-shared';

type Cube = [number, number, number];
const initial: Cube[] = [[0, 0, 0], [0, 0, 1], [0, 0, 2], [0, 1, 0], [1, 0, 0]];
const axes = ['X', 'Y', 'Z'];
const rotate = (cubes: Cube[], axis: string): Cube[] =>
  cubes.map(([x, y, z]) => (axis === 'X' ? [x, -z, y] : axis === 'Y' ? [z, y, -x] : [-y, x, z]) as Cube);
const normalized = (points: Cube[]) => {
  const unique = [...new Set(points.map(([x, y]) => `${x},${y}`))].map((p) => p.split(',').map(Number) as [number, number]);
  const minX = Math.min(...unique.map(([x]) => x));
  const minY = Math.min(...unique.map(([, y]) => y));
  return unique.map(([x, y]) => `${x - minX},${y - minY}`).sort().join('|');
};
const projection = (cubes: Cube[]) => {
  const points = [...new Set(cubes.map(([x, y]) => `${x},${y}`))].map((p) => p.split(',').map(Number) as [number, number]);
  const minX = Math.min(...points.map(([x]) => x));
  const minY = Math.min(...points.map(([, y]) => y));
  return points.map(([x, y]) => [x - minX, y - minY] as const);
};

export function shadowMatch(): SpatialGame {
  const targetShape = ['Z', 'Y', 'X'].reduce((cubes, axis) => rotate(cubes, axis), initial);
  const target = normalized(targetShape);
  let cubes = initial.map((cube) => [...cube] as Cube);
  let moves = 0;
  const matches = () => normalized(cubes) === target;
  return {
    blocks: () => {
      const shadow = projection(cubes);
      const targetCells = projection(targetShape);
      const boardSize = Math.max(3, ...shadow.flatMap(([x, y]) => [x + 1, y + 1]), ...targetCells.flatMap(([x, y]) => [x + 1, y + 1]));
      const minX = Math.min(...cubes.map(([x]) => x));
      const minY = Math.min(...cubes.map(([, y]) => y));
      const minZ = Math.min(...cubes.map(([, , z]) => z));
      return [
        ...Array.from({ length: boardSize * boardSize }, (_, i) =>
          box(i % boardSize, Math.floor(i / boardSize), 0, '#387d91', '', 0.92, 0.92, 0.14),
        ),
        ...targetCells.map(([x, y]) => box(x, y, 0.02, '#77cfa7', ' ', 0.74, 0.74, 0.12)),
        ...shadow.map(([x, y]) => box(x, y, 0.08, '#6881a3', '·', 0.5, 0.5, 0.12)),
        ...cubes.map(([x, y, z]) => box(x - minX, y - minY, 0.26 + (z - minZ) * 0.28, '#e47b85', '', 0.78, 0.78, 0.28)),
      ];
    },
    actions: () => axes,
    play: (key) => {
      if (moves >= 8 || !axes.includes(key)) return;
      cubes = rotate(cubes, key);
      moves++;
    },
    won: matches,
    lost: () => moves >= 8 && !matches(),
    info: () => `목표 그림자와 투영 비교 · 회전 ${moves}/8`,
  };
}
