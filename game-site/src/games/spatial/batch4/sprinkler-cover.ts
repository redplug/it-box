import { box, tiles, type SpatialGame } from '../engine-shared';

export const sprinklerPots = [2, 9, 11, 12, 16, 18, 25, 30, 35];
export const sprinklerRocks = [13, 15, 17, 27, 32];
const pots = sprinklerPots;
const rocks = sprinklerRocks;

export function sprinklerCover(): SpatialGame {
  const sprinklers = Array(36).fill(false);
  let cursor = 0;
  const wet = () => {
    const covered = new Set<number>();
    sprinklers.forEach((on, i) => {
      if (!on) return;
      covered.add(i);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        let x = i % 6 + dx, y = Math.floor(i / 6) + dy;
        while (x >= 0 && x < 6 && y >= 0 && y < 6) {
          const j = y * 6 + x;
          if (rocks.includes(j)) break;
          covered.add(j); x += dx; y += dy;
        }
      }
    });
    return covered;
  };
  return {
    blocks: () => {
      const wetCells = wet();
      return tiles(6, (i, x, y) => [
        box(x, y, rocks.includes(i) ? 0.55 : 0, rocks.includes(i) ? '#6881a3' : cursor === i ? '#f1bb61' : sprinklers[i] ? '#77cfa7' : '#387d91', pots.includes(i) ? '♧' : rocks.includes(i) ? '◆' : sprinklers[i] ? '✿' : '', 0.92, 0.92, rocks.includes(i) ? 0.7 : 0.18),
        ...(wetCells.has(i) && !sprinklers[i] && !rocks.includes(i) ? [box(x, y, 0.18, '#47b7d2', '', 0.84, 0.84, 0.08)] : []),
      ]);
    },
    actions: () => ['◀', '▶', '▲', '▼', '설치'],
    play: (key) => {
      if (key === '◀' && cursor % 6) cursor--;
      if (key === '▶' && cursor % 6 < 5) cursor++;
      if (key === '▲' && cursor >= 6) cursor -= 6;
      if (key === '▼' && cursor < 30) cursor += 6;
      if (key === '설치' && !rocks.includes(cursor)) {
        if (sprinklers[cursor]) sprinklers[cursor] = false;
        else if (sprinklers.filter(Boolean).length < 3) sprinklers[cursor] = true;
      }
    },
    info: () => `스프링클러 ${sprinklers.filter(Boolean).length}/3`,
    won: () => pots.every((i) => wet().has(i)),
  };
}
