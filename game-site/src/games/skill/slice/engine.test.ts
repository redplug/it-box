import { describe, expect, it } from 'vitest';
import { TOTAL_SHAPES, applyCut, createRun, nextShape } from './engine';

function playAll(cuts: Array<[number, number, number, number]>) {
  const run = createRun();
  for (let i = 0; i < TOTAL_SHAPES; i++) {
    const [x1, y1, x2, y2] = cuts[i];
    applyCut(run, x1, y1, x2, y2);
    if (i < TOTAL_SHAPES - 1) nextShape(run);
  }
  return run.totalErrorBp;
}

describe('skill-engines slice-master', () => {
  it('scores deterministically for identical cuts', () => {
    const cuts: Array<[number, number, number, number]> = Array.from({ length: TOTAL_SHAPES }, () => [0, -1, 0, 1]);
    expect(playAll(cuts)).toBe(playAll(cuts));
  });

  it('gives a better (lower) score for centered cuts than off-center cuts', () => {
    const centered: Array<[number, number, number, number]> = Array.from({ length: TOTAL_SHAPES }, () => [0, -1, 0, 1]);
    const offCenter: Array<[number, number, number, number]> = Array.from({ length: TOTAL_SHAPES }, () => [0.6, -1, 0.6, 1]);
    expect(playAll(centered)).toBeLessThan(playAll(offCenter));
  });

  it('gives different scores for slightly different cuts', () => {
    const a: Array<[number, number, number, number]> = Array.from({ length: TOTAL_SHAPES }, () => [0.05, -1, 0.05, 1]);
    const b: Array<[number, number, number, number]> = Array.from({ length: TOTAL_SHAPES }, () => [0.15, -1, 0.15, 1]);
    expect(playAll(a)).not.toBe(playAll(b));
  });
});
