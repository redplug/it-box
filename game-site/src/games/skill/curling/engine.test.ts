import { describe, expect, it } from 'vitest';
import { advance, computeScore, createRun, mapDragToAim, releaseThrow, setAim } from './engine';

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

  it('always finishes 3 throws even when colliding stones leave the sheet', () => {
    let seed = 123456789;
    const next = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let trial = 0; trial < 30; trial++) {
      const run = createRun();
      for (let t = 0; t < 3; t++) {
        const dx = (next() - 0.5) * 0.4;
        const dy = 0.5 + next() * 0.5;
        const power = 0.2 + next() * 0.8;
        setAim(run, dx, dy, power);
        expect(releaseThrow(run)).toBe(true);
        for (let step = 0; step < 1200 && run.simulating; step++) {
          advance(run, 1 / 60);
        }
        expect(run.simulating).toBe(false);
      }
      expect(run.finished).toBe(true);
    }
  });

  it('keeps stone inside sheet for 60..130px upward drag with ±30px horizontal offset on 328x288 canvas', () => {
    for (let dyPx = 60; dyPx <= 130; dyPx += 10) {
      for (let dxPx = -30; dxPx <= 30; dxPx += 10) {
        const run = createRun();
        const aim = mapDragToAim(dxPx, dyPx, 288);
        expect(aim).not.toBeNull();
        const { dx, dy, power } = aim!;
        setAim(run, dx, dy, power);
        releaseThrow(run);
        for (let step = 0; step < 1200 && run.simulating; step++) {
          advance(run, 1 / 60);
        }
        expect(run.outCount).toBe(0);
        expect(Math.abs(run.stones[0].x)).toBeLessThan(2);
      }
    }
  });

  it('rejects drags with less than 20px upward movement', () => {
    expect(mapDragToAim(0, 0, 288)).toBeNull();
    expect(mapDragToAim(10, 19.9, 288)).toBeNull();
    expect(mapDragToAim(0, -15, 288)).toBeNull();
    expect(mapDragToAim(0, 20, 288)).not.toBeNull();
  });
});
