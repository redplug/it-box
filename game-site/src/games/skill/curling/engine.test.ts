import { describe, expect, it } from 'vitest';
import { advance, computeScore, createRun, releaseThrow, setAim } from './engine';

function playThreeThrows(aims: Array<[number, number, number]>) {
  const run = createRun();
  for (const [dx, dy, power] of aims) {
    setAim(run, dx, dy, power);
    releaseThrow(run);
    for (let i = 0; i < 600 && !run.finished && run.movingIndex !== null; i++) {
      advance(run, 1 / 60);
    }
  }
  return computeScore(run);
}

describe('skill-engines curling-stone', () => {
  it('scores deterministically for identical inputs', () => {
    const aims: Array<[number, number, number]> = [
      [0, 1, 0.66],
      [0.02, 1, 0.65],
      [-0.02, 1, 0.67],
    ];
    expect(playThreeThrows(aims)).toBe(playThreeThrows(aims));
  });

  it('gives a better (lower) score for accurate throws than off-sheet throws', () => {
    const good = playThreeThrows([
      [0, 1, 0.665],
      [0.04, 1, 0.665],
      [-0.04, 1, 0.665],
    ]);
    const bad = playThreeThrows([
      [0, 1, 1.0],
      [0.5, 1, 1.0],
      [-0.5, 1, 1.0],
    ]);
    expect(good).toBeLessThan(bad);
  });

  it('gives different scores for slightly different inputs', () => {
    const a = playThreeThrows([
      [0, 1, 0.65],
      [0.03, 1, 0.65],
      [-0.03, 1, 0.65],
    ]);
    const b = playThreeThrows([
      [0, 1, 0.69],
      [0.03, 1, 0.69],
      [-0.03, 1, 0.69],
    ]);
    expect(a).not.toBe(b);
  });
});
