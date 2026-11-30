import { expect, it } from 'vitest';
import { isDelivered, minimumTransfers, stages, transfer } from './engine';

it('each stage is solvable in its displayed minimum', () => {
  for (const { start, goal } of stages) {
    let values: readonly number[] = start;
    let moves = 0;
    for (let i = 0; i < values.length - 1; i++) {
      while (values[i] > goal[i]) {
        values = transfer(values, i, i + 1);
        moves++;
      }
      while (values[i] < goal[i]) {
        const source = values.findIndex((amount, index) => index > i && amount > 0);
        expect(source).toBeGreaterThan(i);
        for (let j = source; j > i; j--) {
          values = transfer(values, j, j - 1);
          moves++;
        }
      }
    }
    expect(isDelivered(values, goal)).toBe(true);
    expect(moves).toBe(minimumTransfers(start, goal));
  }
});

it('moves exactly one unit to an adjacent station without mutating the board', () => {
  const start = [2, 0, 1];
  expect(transfer(start, 0, 1)).toEqual([1, 1, 1]);
  expect(start).toEqual([2, 0, 1]);
  for (const [from, to] of [[0, 2], [1, 0], [0, 0], [-1, 0], [2, 3], [0.5, 1.5]]) {
    expect(transfer(start, from, to)).toBe(start);
  }
  expect(isDelivered(start, [2, 0])).toBe(false);
});
