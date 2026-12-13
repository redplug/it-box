import { describe, expect, it } from 'vitest';
import { advance, computeScore, createRun, startInrun, triggerJump } from './engine';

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
});
