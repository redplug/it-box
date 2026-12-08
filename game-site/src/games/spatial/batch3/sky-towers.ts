import { box, type SpatialGame } from '../engine-shared';

export function skyTowers(): SpatialGame {
  const solution = [1, 2, 3, 4, 2, 3, 4, 1, 3, 4, 1, 2, 4, 1, 2, 3];
  const fixed = new Set([0, 5, 10, 15]);
  const heights = solution.map((value, i) => (fixed.has(i) ? value : 0));
  const visible = (line: number[]) => {
    let tallest = 0;
    return line.reduce((count, height) => {
      if (height > tallest) {
        tallest = height;
        return count + 1;
      }
      return count;
    }, 0);
  };
  const clues = [
    ...Array.from({ length: 4 }, (_, col) => visible(solution.slice(col, 16).filter((_, i) => i % 4 === 0))),
    ...Array.from({ length: 4 }, (_, col) => visible(solution.slice(col * 4, col * 4 + 4))),
    ...Array.from({ length: 4 }, (_, col) => visible(solution.slice(col * 4, col * 4 + 4).reverse())),
    ...Array.from({ length: 4 }, (_, col) => visible(solution.slice(col, 16).filter((_, i) => i % 4 === 0).reverse())),
  ];
  let selected = 1;
  const valid = () => {
    if (heights.some((height) => height < 1 || height > 4)) return false;
    for (let i = 0; i < 4; i++) {
      const row = heights.slice(i * 4, i * 4 + 4);
      const col = heights.filter((_, j) => j % 4 === i);
      if (new Set(row).size !== 4 || new Set(col).size !== 4) return false;
      if (visible(row) !== clues[4 + i] || visible([...row].reverse()) !== clues[8 + i]) return false;
      if (visible(col) !== clues[i] || visible([...col].reverse()) !== clues[12 + i]) return false;
    }
    return true;
  };
  return {
    blocks: () => [
      ...Array.from({ length: 16 }, (_, i) => {
        const x = i % 4;
        const y = Math.floor(i / 4);
        const height = heights[i];
        return [
          box(x, y, 0, fixed.has(i) ? '#f1bb61' : selected === i ? '#e47b85' : '#387d91', '', 0.94, 0.94, 0.16),
          ...Array.from({ length: height }, (_, z) => box(x, y, 0.16 + z * 0.2, colors[z], '', 0.68, 0.68, 0.2)),
        ];
      }).flat(),
      ...Array.from({ length: 4 }, (_, i) => [
        box(i, -0.75, 0, '#6881a3', String(clues[i]), 0.7, 0.42, 0.2),
        box(i, 3.75, 0, '#6881a3', String(clues[12 + i]), 0.7, 0.42, 0.2),
        box(-0.75, i, 0, '#6881a3', String(clues[4 + i]), 0.42, 0.7, 0.2),
        box(3.75, i, 0, '#6881a3', String(clues[8 + i]), 0.42, 0.7, 0.2),
      ]).flat(),
    ],
    actions: () => ['◀', '▶', '▲', '▼', '1', '2', '3', '4', '지움'],
    play: (key) => {
      if (key === '◀') selected = selected % 4 ? selected - 1 : selected;
      else if (key === '▶') selected = selected % 4 < 3 ? selected + 1 : selected;
      else if (key === '▲') selected = selected >= 4 ? selected - 4 : selected;
      else if (key === '▼') selected = selected < 12 ? selected + 4 : selected;
      else if (/^[1-4]$/.test(key) && !fixed.has(selected)) heights[selected] = Number(key);
      else if (key === '지움' && !fixed.has(selected)) heights[selected] = 0;
    },
    won: valid,
    info: () => `커서 ${Math.floor(selected / 4) + 1}행 ${selected % 4 + 1}열 · 고정 칸 4`,
  };
}

const colors = ['#e47b85', '#f1bb61', '#77cfa7', '#6881a3'];
