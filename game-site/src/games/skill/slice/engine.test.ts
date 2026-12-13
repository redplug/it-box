import { describe, expect, it } from 'vitest';
import { FIXED_PRISMS, TOTAL_SHAPES, applyCut, createRun, nextShape } from './engine';
import { toWorld } from './scene';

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

  it('does not allow center vertical or horizontal lines to score 0..50bp on any shape', () => {
    for (let i = 0; i < FIXED_PRISMS.length; i++) {
      const runV = createRun();
      for (let k = 0; k < i; k++) {
        applyCut(runV, 0, -2, 0, 2);
        nextShape(runV);
      }
      const errV = applyCut(runV, 0, -2, 0, 2);
      expect(errV).toBeGreaterThan(50);

      const runH = createRun();
      for (let k = 0; k < i; k++) {
        applyCut(runH, -2, 0, 2, 0);
        nextShape(runH);
      }
      const errH = applyCut(runH, -2, 0, 2, 0);
      expect(errH).toBeGreaterThan(50);
    }
  });

  it('inverts top-face projection in toWorld within 1px for any prism depth', () => {
    const width = 360;
    const height = 420;
    const cx = width * 0.5;
    const cy = height * 0.54;
    const scale = Math.max(width * 0.3, Math.min(width, height) * 0.28);
    const ySquash = 0.72;

    for (const prism of FIXED_PRISMS) {
      const depthPx = Math.max(18, prism.depth * scale * 0.55);
      const px = 142;
      const py = 188;
      const w = toWorld(px, py, width, height, prism.depth);
      const reprojectedX = cx + w.x * scale;
      const reprojectedY = cy + w.y * scale * ySquash - depthPx;
      expect(Math.hypot(reprojectedX - px, reprojectedY - py)).toBeLessThan(1);
    }
  });
});
