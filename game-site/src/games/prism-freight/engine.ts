export const stages = [
  { start: [2, 0, 1, 1], goal: [1, 1, 1, 1] },
  { start: [0, 2, 0, 3], goal: [1, 0, 3, 1] },
  { start: [3, 0, 0, 1, 2], goal: [0, 2, 1, 2, 1] },
  { start: [0, 0, 2, 4, 0, 1], goal: [2, 0, 1, 0, 1, 3] },
  { start: [0, 3, 1, 0, 0, 4], goal: [2, 0, 0, 3, 3, 0] },
] as const;

export function transfer(values: readonly number[], from: number, to: number): readonly number[] {
  if (!Number.isInteger(from) || !Number.isInteger(to) || Math.abs(from - to) !== 1
    || from < 0 || from >= values.length || to < 0 || to >= values.length || values[from] < 1) {
    return values;
  }

  const next = [...values];
  next[from]--;
  next[to]++;
  return next;
}

export function isDelivered(values: readonly number[], goal: readonly number[]): boolean {
  return values.length === goal.length && values.every((amount, index) => amount === goal[index]);
}

export function minimumTransfers(values: readonly number[], goal: readonly number[]): number {
  // Each boundary must pass the net surplus on its left side.
  let surplus = 0;
  let moves = 0;
  for (let i = 0; i < values.length - 1; i++) {
    surplus += values[i] - goal[i];
    moves += Math.abs(surplus);
  }
  return moves;
}
