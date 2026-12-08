import { box, tiles, type SpatialGame } from '../engine-shared';

export function robotProgram(): SpatialGame {
  const heights = [0, 1, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 2, 3, 4];
  const start = 0,
    goal = 19;
  let pos = start,
    dir = 0,
    queue: string[] = [],
    runs = 0,
    won = false,
    lost = false,
    successes = 0,
    failures = 0;
  const delta = [-5, 1, 5, -1];
  return {
    blocks: () => [
      ...tiles(5, (i, x, y) => [box(x, y, 0, '#387d91', String(heights[i]), 0.96, 0.96, 0.2 + heights[i] * 0.18)]),
      box(pos % 5, Math.floor(pos / 5), 0.45, '#f1bb61', '🤖', 0.55, 0.55, 0.5),
      box(goal % 5, Math.floor(goal / 5), 0.24, '#77cfa7', '⚑'),
    ],
    actions: () => ['전진', '좌회전', '우회전', '지움', '실행'],
    play: (key) => {
      if (won || lost) return;
      if (key === '지움') {
        queue = [];
        return;
      }
      if (key !== '실행') {
        if (queue.length < 10) queue.push(key);
        return;
      }
      runs++;
      for (const command of queue) {
        if (command === '좌회전') dir = (dir + 3) % 4;
        else if (command === '우회전') dir = (dir + 1) % 4;
        else {
          const next = pos + delta[dir];
          if (
            next < 0 ||
            next >= 25 ||
            (dir === 1 && pos % 5 === 4) ||
            (dir === 3 && pos % 5 === 0) ||
            Math.abs(heights[next] - heights[pos]) >= 2
          )
            break;
          pos = next;
        }
      }
      won = pos === goal;
      if (won) successes++;
      else failures++;
      if (!won && runs >= 3) lost = true;
      pos = start;
      dir = 0;
      queue = [];
    },
    won: () => won,
    lost: () => lost,
    info: () => `명령 ${queue.length}/10 · 실행 ${runs}/3 · 성공 ${successes} 실패 ${failures}`,
  };
}
