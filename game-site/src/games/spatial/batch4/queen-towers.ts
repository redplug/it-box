import { box, tiles, type SpatialGame } from '../engine-shared';

export function queenTowers(): SpatialGame {
  const queens = Array(36).fill(false);
  queens[1] = true;
  let cursor = 0;
  const safe = (i: number) => {
    const x = i % 6, y = Math.floor(i / 6);
    return queens.every((queen, j) => !queen || j === i || j % 6 !== x && Math.floor(j / 6) !== y && Math.abs(j % 6 - x) !== Math.abs(Math.floor(j / 6) - y));
  };
  return {
    blocks: () => tiles(6, (i, x, y) => [
      box(x, y, 0, i === cursor ? '#f1bb61' : queens[i] ? '#77cfa7' : '#387d91', queens[i] ? '♛' : '', 0.92, 0.92, 0.2),
    ]),
    actions: () => ['◀', '▶', '▲', '▼', '놓기'],
    play: (key) => {
      if (key === '◀' && cursor % 6) cursor--;
      if (key === '▶' && cursor % 6 < 5) cursor++;
      if (key === '▲' && cursor >= 6) cursor -= 6;
      if (key === '▼' && cursor < 30) cursor += 6;
      if (key === '놓기' && cursor !== 1 && !queens[cursor] && queens.filter(Boolean).length < 6 && safe(cursor)) queens[cursor] = true;
      else if (key === '놓기' && cursor !== 1 && queens[cursor]) queens[cursor] = false;
    },
    info: () => `퀸 ${queens.filter(Boolean).length}/6`,
    won: () => queens.filter(Boolean).length === 6 && queens.every((q, i) => !q || safe(i)),
  };
}
