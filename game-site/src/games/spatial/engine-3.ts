import { box, tiles, type SpatialGame } from './engine-shared';
import { skyTowers } from './batch3/sky-towers';
import { cubeCount } from './batch3/cube-count';
import { shadowMatch } from './batch3/shadow-match';
import { rainBasin } from './batch3/rain-basin';
import { railSwitch } from './batch3/rail-switch';
import { chainBlast } from './batch3/chain-blast';
import { shellShuffle } from './batch3/shell-shuffle';
import { elevatorDispatch } from './batch3/elevator-dispatch';
import { bridgePlanks } from './batch3/bridge-planks';

const colors = ['#e47b85', '#f1bb61', '#77cfa7', '#6881a3'];

function trafficJam(): SpatialGame {
  const cars = [
    { id: 'R', row: 2, col: 0, len: 2, horizontal: true, color: colors[0] },
    { id: 'A', row: 1, col: 0, len: 2, horizontal: true, color: colors[1] },
    { id: 'B', row: 3, col: 0, len: 2, horizontal: true, color: colors[2] },
    { id: 'C', row: 2, col: 4, len: 3, horizontal: false, color: colors[3] },
    { id: 'E', row: 5, col: 1, len: 2, horizontal: true, color: '#d98a52' },
    { id: 'G', row: 5, col: 3, len: 2, horizontal: true, color: '#9c7bd1' },
    { id: 'H', row: 1, col: 2, len: 2, horizontal: false, color: '#52a6aa' },
  ];
  let moves = 0;
  const legalMoves = () =>
    cars.flatMap((car) =>
      [-1, 1].flatMap((delta) => {
        const row = car.row + (car.horizontal ? 0 : delta),
          col = car.col + (car.horizontal ? delta : 0);
        const start = car.horizontal ? col : row;
        if (start < 0 || start + car.len > 6) return [];
        const occupied = cars
          .filter((other) => other !== car)
          .flatMap((other) =>
            Array.from(
              { length: other.len },
              (_, i) => `${other.row + (other.horizontal ? 0 : i)},${other.col + (other.horizontal ? i : 0)}`,
            ),
          );
        const next = Array.from(
          { length: car.len },
          (_, i) => `${row + (car.horizontal ? 0 : i)},${col + (car.horizontal ? i : 0)}`,
        );
        return next.some((cell) => occupied.includes(cell))
          ? []
          : [`${car.id}${car.horizontal ? (delta < 0 ? '←' : '→') : delta < 0 ? '↑' : '↓'}`];
      }),
    );
  return {
    blocks: () => [
      ...tiles(6, (i, x, y) => [
        box(x, y, 0, i % 6 === 5 && Math.floor(i / 6) === 2 ? '#f1bb61' : '#387d91', '', 0.96, 0.96, 0.12),
      ]),
      ...cars.flatMap((car) =>
        Array.from({ length: car.len }, (_, i) =>
          box(
            car.col + (car.horizontal ? i : 0),
            car.row + (car.horizontal ? 0 : i),
            0.18,
            car.color,
            car.id,
            0.82,
            0.82,
            0.5,
          ),
        ),
      ),
    ],
    actions: legalMoves,
    play: (key) => {
      if (!legalMoves().includes(key)) return;
      const car = cars.find((item) => key.startsWith(item.id))!;
      const delta = key.endsWith('←') || key.endsWith('↑') ? -1 : 1;
      if (car.horizontal) car.col += delta;
      else car.row += delta;
      moves++;
    },
    won: () => cars[0].col === 4,
    lost: () => moves >= 20 && cars[0].col !== 4,
    info: () => `R 출구까지 ${4 - cars[0].col}칸 · ${moves}/20`,
  };
}

export const creators3 = {
  'sky-towers': skyTowers,
  'traffic-jam': trafficJam,
  'cube-count': cubeCount,
  'shadow-match': shadowMatch,
  'rain-basin': rainBasin,
  'rail-switch': railSwitch,
  'chain-blast': chainBlast,
  'shell-shuffle': shellShuffle,
  'elevator-dispatch': elevatorDispatch,
  'bridge-planks': bridgePlanks,
};
export const spatialSolutions3: Record<keyof typeof creators3, string[]> = {
  'sky-towers': [
    '2',
    '▶',
    '3',
    '▶',
    '4',
    '▼',
    '◀',
    '◀',
    '◀',
    '2',
    '▶',
    '▶',
    '4',
    '▶',
    '1',
    '▼',
    '◀',
    '◀',
    '◀',
    '3',
    '▶',
    '4',
    '▶',
    '▶',
    '2',
    '▼',
    '◀',
    '◀',
    '◀',
    '4',
    '▶',
    '1',
    '▶',
    '2',
  ],
  'traffic-jam': ['E←', 'G←', 'C↓', 'H↑', 'R→', 'R→', 'R→', 'R→'],
  'cube-count': ['15', '26', '15', '29', '17'],
  'shadow-match': ['Z', 'Y', 'X'],
  'rain-basin': ['기둥1', '기둥1', '기둥1'],
  'rail-switch': ['S1', '출발', 'S1', '출발', 'S1', 'S3', '출발'],
  'chain-blast': ['B1', 'B2'],
  'shell-shuffle': ['▶', '▶', '오른쪽', '▶', '▶', '▶', '▶', '가운데', '▶', '▶', '▶', '▶', '▶', '▶', '왼쪽'],
  'elevator-dispatch': [
    '열기',
    '▲',
    '▲',
    '열기',
    '▼',
    '▼',
    '열기',
    '▲',
    '열기',
    '▲',
    '▲',
    '열기',
    '▲',
    '열기',
    '▼',
    '▼',
    '▼',
    '열기',
  ],
  'bridge-planks': [
    'P2',
    '구간1',
    'P7',
    '구간1',
    'P3',
    '구간1',
    'P4',
    '구간2',
    'P5',
    '구간2',
    'P6',
    '구간2',
    'P1',
    '구간3',
  ],
};
