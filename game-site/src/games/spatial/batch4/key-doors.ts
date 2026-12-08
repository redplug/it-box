import { box, tiles, type SpatialGame } from '../engine-shared';

const walls = [1, 2, 4, 7, 10, 13, 16, 19, 22, 25, 28];
const redKey = 6, blueKey = 21, redDoor = 34, blueDoor = 33, exit = 35;
const dirs: Record<string, number> = { '↑': -6, '→': 1, '↓': 6, '←': -1 };

function shortestPath(): number {
  const queue = [{ pos: 0, keys: 0, moves: 0 }], seen = new Set(['0:0']);
  for (let i = 0; i < queue.length; i++) {
    const { pos, keys, moves } = queue[i];
    if (pos === exit) return moves;
    for (const delta of Object.values(dirs)) {
      const next = pos + delta;
      if (next < 0 || next >= 36 || (delta === 1 && pos % 6 === 5) || (delta === -1 && pos % 6 === 0) || walls.includes(next)) continue;
      if ((next === redDoor && !(keys & 1)) || (next === blueDoor && !(keys & 2))) continue;
      const nextKeys = keys | (next === redKey ? 1 : 0) | (next === blueKey ? 2 : 0), state = `${next}:${nextKeys}`;
      if (seen.has(state)) continue;
      seen.add(state);
      queue.push({ pos: next, keys: nextKeys, moves: moves + 1 });
    }
  }
  return Infinity;
}

export function keyDoors(): SpatialGame {
  let pos = 0, keys = 0, moves = 0;
  const shortest = shortestPath();
  return {
    blocks: () => tiles(6, (i, x, y) => [
      box(x, y, walls.includes(i) ? 0.55 : 0, walls.includes(i) ? '#6881a3' : i === pos ? '#77cfa7' : i === redDoor ? '#c85e63' : i === blueDoor ? '#4a86cd' : '#387d91', i === redKey ? '🔴' : i === blueKey ? '🔵' : i === redDoor ? '▣R' : i === blueDoor ? '▣B' : i === exit ? '⚑' : i === pos ? '◆' : '', 0.94, 0.94, walls.includes(i) ? 0.7 : 0.18),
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
