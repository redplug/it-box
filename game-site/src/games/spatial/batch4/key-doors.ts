import { box, tiles, type SpatialGame } from '../engine-shared';

const walls = [1, 2, 4, 7, 10, 13, 16, 19, 22, 25, 28];
const redKey = 6, blueKey = 21, redDoor = 18, blueDoor = 33, exit = 35;
const dirs: Record<string, number> = { '↑': -6, '→': 1, '↓': 6, '←': -1 };

export function keyDoors(): SpatialGame {
  let pos = 0, keys = 0, moves = 0;
  const shortest = 14;
  return {
    blocks: () => tiles(6, (i, x, y) => [
      box(x, y, walls.includes(i) ? 0.55 : 0, walls.includes(i) ? '#6881a3' : i === pos ? '#77cfa7' : '#387d91', i === redKey ? '🔴' : i === blueKey ? '🔵' : i === redDoor ? '▣' : i === blueDoor ? '▣' : i === exit ? '⚑' : i === pos ? '◆' : '', 0.94, 0.94, walls.includes(i) ? 0.7 : 0.18),
      ...(i === pos ? [box(x, y, 0.2, '#f1bb61', '◆', 0.45, 0.45, 0.42)] : []),
    ]),
    actions: () => Object.keys(dirs),
    play: (key) => {
      const delta = dirs[key];
      if (delta === undefined) return;
      const next = pos + delta;
      if (next < 0 || next >= 36 || (delta === 1 && pos % 6 === 5) || (delta === -1 && pos % 6 === 0) || walls.includes(next)) return;
      if ((next === redDoor && !(keys & 1)) || (next === blueDoor && !(keys & 2))) return;
      pos = next; moves++;
      if (pos === redKey) keys |= 1;
      if (pos === blueKey) keys |= 2;
    },
    info: () => `🔑 ${keys & 1 ? '빨강' : '－'} ${keys & 2 ? '파랑' : '－'} · ${moves}/${shortest + 2}`,
    won: () => pos === exit && moves <= shortest + 2,
    lost: () => moves > shortest + 2,
  };
}
