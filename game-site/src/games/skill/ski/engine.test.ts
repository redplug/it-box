import { describe, expect, it } from 'vitest';
import { advance, computeScore, createRun, startInrun, triggerJump } from './engine';
import { createSkiProjection } from './scene';

function simulateJump(jumpAtX: number, holdFlightMs: number): number {
  const run = createRun();
  startInrun(run);
  let jumped = false;
  let flightMs = 0;
  for (let ms = 0; ms < 20000 && run.phase !== 'landed'; ms++) {
    if (!jumped && run.phase === 'inrun' && run.x >= jumpAtX) {
      triggerJump(run);
      jumped = true;
    }
    const holding = run.phase === 'flight' && flightMs < holdFlightMs;
    if (run.phase === 'flight') flightMs++;
    advance(run, 1, holding);
  }
  return computeScore(run);
}

describe('skill-engines ski-jump', () => {
  it('scores deterministically for identical inputs', () => {
    expect(simulateJump(-0.5, 1800)).toBe(simulateJump(-0.5, 1800));
  });

  it('gives a higher score for well-timed jump and flight posture than early jump', () => {
    const good = simulateJump(-0.3, 2000);
    const early = simulateJump(-15, 0);
    expect(good).toBeGreaterThan(early);
  });

  it('gives cm-level differences for slightly different timing', () => {
    const a = simulateJump(-0.5, 1800);
    const b = simulateJump(-0.8, 1800);
    expect(a).not.toBe(b);
  });

  it('keeps entire skier below top-left HUD (y >= 56px) throughout flight and landing on 328x288', () => {
    const run = createRun();
    startInrun(run);
    let jumped = false;
    for (let ms = 0; ms < 14000 && run.phase !== 'landed'; ms += 10) {
      if (!jumped && run.phase === 'inrun' && run.x >= -0.3) {
        triggerJump(run);
        jumped = true;
      }
      advance(run, 10, false);
      if (jumped) {
        const { skierSize, toScreen } = createSkiProjection(328, 288, run);
        const [, sy] = toScreen(run.x, run.y);
        const helmetTopY = sy - skierSize * 0.96;
        expect(helmetTopY).toBeGreaterThanOrEqual(56);
        expect(sy).toBeLessThanOrEqual(288);
      }
    }
    expect(jumped).toBe(true);
  });
});
