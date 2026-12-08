import { box, type SpatialGame } from '../engine-shared';

export function pancakeSort(): SpatialGame {
  const stack = [3, 6, 1, 5, 2, 4];
  let turns = 0;
  return {
    blocks: () =>
      stack.flatMap((size, i) => [
        box(
          0,
          i,
          0,
          ['#e47b85', '#f1bb61', '#77cfa7', '#6881a3', '#d98a52', '#9c7bd1'][size - 1],
          String(size),
          0.35 + size * 0.12,
          0.72,
          0.2,
        ),
      ]),
    actions: () => (turns >= 8 ? [] : ['뒤집기2', '뒤집기3', '뒤집기4', '뒤집기5', '뒤집기6']),
    play: (key) => {
      const count = Number(key.replace('뒤집기', ''));
      if (count < 2 || count > 6 || turns >= 8) return;
      stack.splice(0, count, ...stack.slice(0, count).reverse());
      turns++;
    },
    won: () => stack.every((size, i) => i === 0 || stack[i - 1] < size),
    lost: () => turns >= 8 && !stack.every((size, i) => i === 0 || stack[i - 1] < size),
    info: () => `뒤집기 ${turns}/8`,
  };
}
