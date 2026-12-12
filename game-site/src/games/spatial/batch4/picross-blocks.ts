import { box, tiles, type SpatialGame } from '../engine-shared';

export const picrossSolution = ['#####', '#.#.#', '###..', '..###', '#..#.'];
const solution = picrossSolution;
const clues = (line: string[]) =>
  line
    .join('')
    .split(/\.+/)
    .filter(Boolean)
    .map((part) => part.length);
const rowClues = solution.map((row) => clues([...row]));
const colClues = Array.from({ length: 5 }, (_, x) => clues(solution.map((row) => row[x])));

export function picrossBlocks(): SpatialGame {
  const cells = Array(25).fill(false);
  let cursor = 0;
  const runs = (line: boolean[]) => {
    const out: number[] = [];
    let count = 0;
    for (const filled of line) {
      if (filled) count++;
      else if (count) {
        out.push(count);
        count = 0;
      }
    }
    if (count) out.push(count);
    return out;
  };
  const won = () =>
    Array.from({ length: 5 }, (_, y) => runs(cells.slice(y * 5, y * 5 + 5))).every(
      (run, y) => String(run) === String(rowClues[y]),
    ) &&
    Array.from({ length: 5 }, (_, x) => runs(Array.from({ length: 5 }, (_, y) => cells[y * 5 + x]))).every(
      (run, x) => String(run) === String(colClues[x]),
    );
  return {
    blocks: () => [
      ...tiles(5, (i, x, y) => [
        box(
          x + 2,
          y + 1,
          0,
          cursor === i ? '#f1bb61' : cells[i] ? '#77cfa7' : '#387d91',
          cells[i] ? '■' : '',
          0.92,
          0.92,
          0.2,
        ),
      ]),
      ...rowClues.flatMap((clue, y) =>
        clue.map((n, i) => box(i * 0.65, y + 1, 0, '#6881a3', String(n), 0.55, 0.55, 0.28)),
      ),
      ...colClues.flatMap((clue, x) =>
        clue.map((n, i) => box(x + 2, i * 0.65, 0, '#6881a3', String(n), 0.55, 0.55, 0.28)),
      ),
    ],
    actions: () => ['◀', '▶', '▲', '▼', '세우기'],
    play: (key) => {
      if (key === '◀') cursor = cursor % 5 ? cursor - 1 : cursor;
      if (key === '▶') cursor = cursor % 5 < 4 ? cursor + 1 : cursor;
      if (key === '▲') cursor = cursor >= 5 ? cursor - 5 : cursor;
      if (key === '▼') cursor = cursor < 20 ? cursor + 5 : cursor;
      if (key === '세우기') cells[cursor] = !cells[cursor];
    },
    won,
    info: () => `칸 ${Math.floor(cursor / 5) + 1},${(cursor % 5) + 1}`,
  };
}
