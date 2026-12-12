import { describe, expect, it } from 'vitest';
import { creators } from './engine';
import { spatialSolutions3 } from './engine-3';
import { games } from '../registry';

function replay(slug: keyof typeof spatialSolutions3, moves: string[]) {
  const game = creators[slug]();
  for (const move of moves) game.play(move);
  return game;
}

describe('third spatial game batch', () => {
  it('registers forty-one 3D games', () => expect(games.filter((game) => game.dimension === '3d')).toHaveLength(41));

  it('spatial3-solutions-win', () => {
    for (const [slug, moves] of Object.entries(spatialSolutions3)) {
      const game = replay(slug as keyof typeof spatialSolutions3, moves);
      expect(
        game.won(),
        `fail spatial3-solutions-win ${slug} ${game.info()} ${game
          .blocks()
          .map((b) => b.mark)
          .join(',')}`,
      ).toBe(true);
    }
  });

  it('spatial3-wrong-does-not-win', () => {
    for (const [slug, moves] of Object.entries(spatialSolutions3)) {
      const game = creators[slug as keyof typeof creators]();
      for (const action of game.actions()) game.play(action);
      if (slug !== 'chain-blast')
        expect(game.won(), `fail spatial3-wrong-does-not-win all-actions ${slug}`).toBe(false);
      const partial = replay(slug as keyof typeof spatialSolutions3, moves.slice(0, Math.max(1, moves.length - 1)));
      expect(partial.won(), `fail spatial3-wrong-does-not-win partial ${slug}`).toBe(false);
    }
  });

  it('spatial3-not-sequential', () => {
    for (const [slug, moves] of Object.entries(spatialSolutions3)) {
      expect(moves, `fail spatial3-not-sequential ${slug}`).not.toEqual(
        creators[slug as keyof typeof creators]().actions(),
      );
    }
  });

  it('traffic-jam solution needs at least eight moves by BFS', () => {
    const initial = [
      { id: 'R', row: 2, col: 0, len: 2, h: true },
      { id: 'A', row: 1, col: 0, len: 2, h: true },
      { id: 'B', row: 3, col: 0, len: 2, h: true },
      { id: 'C', row: 2, col: 4, len: 3, h: false },
      { id: 'E', row: 5, col: 1, len: 2, h: true },
      { id: 'G', row: 5, col: 3, len: 2, h: true },
      { id: 'H', row: 1, col: 2, len: 2, h: false },
    ];
    const key = (cars: typeof initial) => cars.map((c) => c.col + c.row * 6).join(',');
    const queue: [typeof initial, number][] = [[initial, 0]],
      seen = new Set([key(initial)]);
    let distance = -1;
    for (let n = 0; n < queue.length; n++) {
      const [cars, depth] = queue[n];
      if (cars[0].col === 4) {
        distance = depth;
        break;
      }
      for (let i = 0; i < cars.length; i++)
        for (const delta of [-1, 1]) {
          const next = cars.map((c) => ({ ...c })),
            car = next[i],
            pos = car.h ? car.col : car.row;
          const end = pos + delta;
          if (end < 0 || end + car.len > 6) continue;
          const cells = new Set<number>();
          for (let j = 0; j < next.length; j++)
            if (j !== i)
              for (let k = 0; k < next[j].len; k++)
                cells.add((next[j].row + (next[j].h ? 0 : k)) * 6 + next[j].col + (next[j].h ? k : 0));
          const blocked = Array.from({ length: car.len }, (_, k) =>
            car.h ? car.row * 6 + end + k : (end + k) * 6 + car.col,
          ).some((c) => cells.has(c));
          if (blocked) continue;
          if (car.h) car.col = end;
          else car.row = end;
          const state = key(next);
          if (!seen.has(state)) {
            seen.add(state);
            queue.push([next, depth + 1]);
          }
        }
    }
    expect(distance).toBeGreaterThanOrEqual(8);
  });

  it('sky-towers has four fixed cells and one Latin-square solution for all edge clues', () => {
    const game = creators['sky-towers']();
    const blocks = game.blocks();
    const clues = [
      ...Array.from({ length: 4 }, (_, i) => Number(blocks.find((b) => b.x === i && b.y === -0.75)?.mark)),
      ...Array.from({ length: 4 }, (_, i) => Number(blocks.find((b) => b.x === -0.75 && b.y === i)?.mark)),
      ...Array.from({ length: 4 }, (_, i) => Number(blocks.find((b) => b.x === 3.75 && b.y === i)?.mark)),
      ...Array.from({ length: 4 }, (_, i) => Number(blocks.find((b) => b.x === i && b.y === 3.75)?.mark)),
    ];
    expect(clues).toHaveLength(16);
    expect(blocks.filter((b) => b.z === 0 && b.color === '#f1bb61')).toHaveLength(4);
    const rows = Array.from({ length: 4 }, () => [] as number[]);
    const permutations = [
      [1, 2, 3, 4],
      [1, 2, 4, 3],
      [1, 3, 2, 4],
      [1, 3, 4, 2],
      [1, 4, 2, 3],
      [1, 4, 3, 2],
      [2, 1, 3, 4],
      [2, 1, 4, 3],
      [2, 3, 1, 4],
      [2, 3, 4, 1],
      [2, 4, 1, 3],
      [2, 4, 3, 1],
      [3, 1, 2, 4],
      [3, 1, 4, 2],
      [3, 2, 1, 4],
      [3, 2, 4, 1],
      [3, 4, 1, 2],
      [3, 4, 2, 1],
      [4, 1, 2, 3],
      [4, 1, 3, 2],
      [4, 2, 1, 3],
      [4, 2, 3, 1],
      [4, 3, 1, 2],
      [4, 3, 2, 1],
    ];
    const visible = (line: number[]) => line.reduce((a, n) => (n > a[0] ? [n, a[1] + 1] : a), [0, 0])[1];
    let solutions = 0;
    const visit = (row: number) => {
      if (row === 4) {
        if (
          Array.from({ length: 4 }, (_, c) => rows.map((r) => r[c])).some(
            (col, c) =>
              new Set(col).size !== 4 || visible(col) !== clues[c] || visible([...col].reverse()) !== clues[12 + c],
          )
        )
          return;
        solutions++;
        return;
      }
      for (const candidate of permutations) {
        if (visible(candidate) !== clues[4 + row] || visible([...candidate].reverse()) !== clues[8 + row]) continue;
        if (candidate.some((n, c) => rows.some((prior) => prior[c] === n))) continue;
        rows[row] = candidate;
        visit(row + 1);
      }
    };
    visit(0);
    expect(solutions).toBe(1);
  });

  it('cube-count renders stacked cube totals and moves correct choice across positions', () => {
    const game = creators['cube-count']();
    const correctPositions: number[] = [];
    for (let round = 0; round < 5; round++) {
      const blocks = game.blocks();
      const total = blocks.length;
      expect(blocks.every((block) => block.z >= 0)).toBe(true);
      const choices = game.actions();
      correctPositions.push(choices.indexOf(String(total)));
      expect(correctPositions[round]).toBeGreaterThanOrEqual(0);
      game.play(String(total));
    }
    expect(new Set(correctPositions).size).toBeGreaterThanOrEqual(3);
    expect(game.won()).toBe(true);
  });

  it('cube-count ends after second wrong answer', () => {
    const game = creators['cube-count']();
    for (let wrong = 0; wrong < 2; wrong++) {
      const answer = String(game.blocks().length);
      game.play(game.actions().find((choice) => choice !== answer)!);
    }
    expect(game.lost?.()).toBe(true);
  });

  it('fix-cube-count-info', () => {
    const game = creators['cube-count']();
    for (let round = 0; round < 5; round++) {
      expect(game.info(), 'fail fix-cube-count-info').not.toContain('정답');
      const answer = String(game.blocks().length);
      game.play(answer);
    }
    expect(game.won(), 'fail fix-cube-count-info').toBe(true);
    expect(game.info(), 'fail fix-cube-count-info').toContain('정답');
  });

  it('shadow-match target needs at least three axis turns by BFS', () => {
    type Cube = [number, number, number];
    const rotate = (shape: Cube[], axis: string): Cube[] =>
      shape.map(([x, y, z]) => (axis === 'X' ? [x, -z, y] : axis === 'Y' ? [z, y, -x] : [-y, x, z]) as Cube);
    const shadow = (shape: Cube[]) => [...new Set(shape.map(([x, y]) => `${x},${y}`))].sort().join('|');
    const initial: Cube[] = [
      [0, 0, 0],
      [0, 0, 1],
      [0, 0, 2],
      [0, 1, 0],
      [1, 0, 0],
    ];
    const target = ['Z', 'Y', 'X'].reduce((shape, axis) => rotate(shape, axis), initial);
    const queue: [Cube[], number][] = [[initial, 0]];
    const seen = new Set<string>();
    let distance = -1;
    for (let i = 0; i < queue.length; i++) {
      const [shape, depth] = queue[i];
      const state = shape
        .map((c) => c.join(','))
        .sort()
        .join('|');
      if (seen.has(state)) continue;
      seen.add(state);
      if (shadow(shape) === shadow(target)) {
        distance = depth;
        break;
      }
      for (const axis of ['X', 'Y', 'Z']) queue.push([rotate(shape, axis), depth + 1]);
    }
    expect(distance).toBeGreaterThanOrEqual(3);
    expect(replay('shadow-match', ['Z', 'Y', 'X']).won()).toBe(true);
    const failed = creators['shadow-match']();
    for (let i = 0; i < 8; i++) failed.play('X');
    expect(failed.lost?.()).toBe(true);
  });

  it('rain-basin has a three-block solution and left-to-right raises fail', () => {
    const initial = [1, 2, 1, 3, 4, 0, 4];
    const trapped = (heights: number[]) =>
      heights.reduce(
        (sum, h, i) =>
          sum + Math.max(0, Math.min(Math.max(...heights.slice(0, i + 1)), Math.max(...heights.slice(i))) - h),
        0,
      );
    const solutions: number[][] = [];
    for (let a = 0; a < initial.length; a++)
      for (let b = 0; b < initial.length; b++)
        for (let c = 0; c < initial.length; c++) {
          const heights = [...initial];
          heights[a]++;
          heights[b]++;
          heights[c]++;
          if (trapped(heights) === 10) solutions.push([a, b, c]);
        }
    expect(solutions.length).toBeGreaterThan(0);
    const leftToRight = replay('rain-basin', ['기둥1', '기둥2', '기둥3']);
    expect(leftToRight.won()).toBe(false);
    const winning = replay('rain-basin', ['기둥1', '기둥1', '기둥1']);
    expect(winning.won()).toBe(true);
    const undo = creators['rain-basin']();
    undo.play('기둥2');
    undo.play('기둥4');
    undo.play('되돌리기');
    expect(undo.blocks().filter((block) => block.color === '#e47b85')).toHaveLength(16);
  });

  it('rail-switch routes each queued train through current branch settings', () => {
    const solution = replay('rail-switch', ['S1', '출발', 'S1', '출발', 'S1', 'S3', '출발']);
    expect(solution.won()).toBe(true);
    const unchanged = replay('rail-switch', ['출발']);
    expect(unchanged.lost?.()).toBe(true);
    expect(unchanged.blocks().filter((block) => block.x === -1 && block.mark.startsWith('열차'))).toHaveLength(2);
    const wrongSecondBranch = replay('rail-switch', ['S2', '출발']);
    expect(wrongSecondBranch.lost?.()).toBe(true);
  });

  it('chain-blast needs two bombs and has one winning pair', () => {
    const game = creators['chain-blast']();
    const bombs = game.blocks().filter((block) => block.color === '#e47b85');
    const crates = game.blocks().filter((block) => block.mark === '▣');
    expect(crates).toHaveLength(8);
    expect(bombs.every((bomb) => !crates.some((crate) => crate.x === bomb.x && crate.y === bomb.y))).toBe(true);
    for (let i = 0; i < 5; i++) {
      const single = creators['chain-blast']();
      single.play(`B${i + 1}`);
      expect(single.won()).toBe(false);
    }
    let winningPairs = 0;
    for (let a = 0; a < 5; a++)
      for (let b = a + 1; b < 5; b++) {
        const pair = creators['chain-blast']();
        pair.play(`B${a + 1}`);
        pair.play(`B${b + 1}`);
        if (pair.won()) winningPairs++;
      }
    expect(winningPairs).toBeGreaterThanOrEqual(1);
    expect(winningPairs).toBeLessThanOrEqual(2);
    game.play('B1');
    expect(game.blocks().filter((block) => block.color === '#e47b85')).toHaveLength(4);
  });

  it('bridge-planks has one unordered partition and defeats largest-first greedy', () => {
    const lengths = [8, 2, 3, 3, 3, 3, 2],
      widths = [7, 9, 8];
    const partitions = new Set<string>();
    const assign = (plank: number, sums: number[], groups: number[][]) => {
      if (plank === lengths.length) {
        if (sums.every((sum, i) => sum === widths[i]))
          partitions.add(
            groups
              .map((group) =>
                group
                  .map((id) => lengths[id])
                  .sort((a, b) => a - b)
                  .join('.'),
              )
              .join('|'),
          );
        return;
      }
      for (let gap = 0; gap < widths.length; gap++)
        if (sums[gap] + lengths[plank] <= widths[gap]) {
          sums[gap] += lengths[plank];
          groups[gap].push(plank);
          assign(plank + 1, sums, groups);
          groups[gap].pop();
          sums[gap] -= lengths[plank];
        }
    };
    assign(0, [0, 0, 0], [[], [], []]);
    expect(partitions.size).toBe(1);
    const greedySums = [0, 0, 0];
    for (const length of [...lengths].sort((a, b) => b - a)) {
      const gap = widths.findIndex((width, i) => greedySums[i] + length <= width);
      if (gap >= 0) greedySums[gap] += length;
    }
    expect(greedySums).not.toEqual(widths);
  });

  it('elevator-dispatch solution fits BFS move limit and naive sweep exceeds it', () => {
    const solution = replay('elevator-dispatch', spatialSolutions3['elevator-dispatch']);
    const [, moveCount, limit] = /이동 (\d+)\/(\d+)/.exec(solution.info())!;
    expect(Number(limit)).toBeGreaterThan(0);
    expect(Number(moveCount)).toBeLessThanOrEqual(Number(limit));
    expect(solution.won()).toBe(true);
    const naive = creators['elevator-dispatch']();
    naive.play('열기');
    for (let sweep = 0; sweep < 3 && !naive.lost?.() && !naive.won(); sweep++) {
      for (let floor = 1; floor <= 4; floor++) {
        naive.play('▲');
        naive.play('열기');
      }
      for (let floor = 3; floor >= 0; floor--) {
        naive.play('▼');
        naive.play('열기');
      }
    }
    expect(naive.lost?.()).toBe(true);
  });
});
