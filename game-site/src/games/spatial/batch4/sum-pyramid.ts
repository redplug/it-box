import { box, type SpatialGame } from '../engine-shared';

export const sumPyramidInitial = [2, 0, 4, 5, 0, 0, 9, 0, 0, 28];
export const sumPyramidShown = [0, 2, 3, 6, 9];
export const sumPyramidRows = [[0, 1, 2, 3], [4, 5, 6], [7, 8], [9]];

export function sumPyramid(): SpatialGame {
  const values = [...sumPyramidInitial];
  const shown = new Set(sumPyramidShown);
  let selected = 1;
  const rows = sumPyramidRows;
  const open = () => values.map((_, i) => i).filter((i) => !shown.has(i));
  return {
    blocks: () =>
      rows.flatMap((row, y) =>
        row.map((i, x) =>
          box(
            x + (3 - row.length) / 2,
            3 - y,
            0,
            i === selected && !shown.has(i) ? '#f1bb61' : shown.has(i) ? '#6881a3' : '#77cfa7',
            String(values[i]),
            0.78,
            0.78,
            0.35,
          ),
        ),
      ),
    actions: () => ['◀', '▶', '＋', '－'],
    play: (key) => {
      const editable = open();
      if (key === '◀') selected = editable[(editable.indexOf(selected) + editable.length - 1) % editable.length];
      if (key === '▶') selected = editable[(editable.indexOf(selected) + 1) % editable.length];
      if (key === '＋') values[selected] = Math.min(20, values[selected] + 1);
      if (key === '－') values[selected] = Math.max(0, values[selected] - 1);
    },
    won: () =>
      rows.slice(1).every((row, y) => row.every((i, x) => values[i] === values[rows[y][x]] + values[rows[y][x + 1]])),
    info: () => `선택 ${open().indexOf(selected) + 1}/${open().length}`,
  };
}
