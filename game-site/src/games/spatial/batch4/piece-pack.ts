import { box, tiles, type SpatialGame } from '../engine-shared';

const shapes = Array.from({ length: 5 }, () => [[0, 0], [1, 0], [2, 0], [3, 0]]);
const colors = ['#e47b85', '#f1bb61', '#77cfa7', '#a68add', '#55b5cf'];

export function piecePack(): SpatialGame {
  const placed: { piece: number; cells: number[] }[] = [];
  let piece = 0, x = 0, y = 0, rotation = 0;
  const cells = (id: number, px: number, py: number, turns: number) => shapes[id].map(([sx, sy]) => {
    let cx = sx, cy = sy;
    for (let i = 0; i < turns; i++) [cx, cy] = [cy, 3 - cx];
    return [px + cx, py + cy] as const;
  });
  const occupied = () => new Set(placed.flatMap((entry) => entry.cells));
  return {
    blocks: () => {
      const used = occupied();
      return [
        ...tiles(4, (i, cx, cy) => {
          const index = cy * 5 + cx;
          const owner = placed.find((entry) => entry.cells.includes(index));
          return [box(cx, cy, 0, owner ? colors[owner.piece] : '#387d91', owner ? String(owner.piece + 1) : '', 0.94, 0.94, owner ? 0.52 : 0.16)];
        }),
        ...cells(piece, x, y, rotation).filter(([cx, cy]) => cx >= 0 && cx < 5 && cy >= 0 && cy < 4 && !used.has(cy * 5 + cx)).map(([cx, cy]) => box(cx, cy, 0.18, colors[piece], '◆', 0.72, 0.72, 0.3)),
      ];
    },
    actions: () => ['조각', '회전', '◀', '▶', '▲', '▼', '놓기', '빼기'],
    play: (key) => {
      if (key === '조각') piece = (piece + 1) % shapes.length;
      if (key === '회전') rotation = (rotation + 1) % 4;
      if (key === '◀') x = Math.max(0, x - 1);
      if (key === '▶') x = Math.min(4, x + 1);
      if (key === '▲') y = Math.max(0, y - 1);
      if (key === '▼') y = Math.min(3, y + 1);
      if (key === '놓기') {
        const next = cells(piece, x, y, rotation);
        const used = occupied();
        if (next.every(([cx, cy]) => cx >= 0 && cx < 5 && cy >= 0 && cy < 4 && !used.has(cy * 5 + cx))) placed.push({ piece, cells: next.map(([cx, cy]) => cy * 5 + cx) });
      }
      if (key === '빼기') placed.pop();
    },
    info: () => `조각 ${piece + 1}/5 · 배치 ${placed.length}/5`,
    won: () => placed.length === 5 && occupied().size === 20,
  };
}
