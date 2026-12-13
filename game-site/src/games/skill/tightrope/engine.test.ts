import { describe, expect, it } from 'vitest';
import { advance, createRun } from './engine';

function simulate(policy: (angle: number, ms: number) => -1 | 0 | 1, maxMs = 30000): number {
  const run = createRun();
  for (let ms = 0; ms < maxMs && !run.fallen; ms++) {
    advance(run, 1, policy(run.angle, run.elapsedMs));
  }
  return run.elapsedMs;
}

describe('skill-engines tightrope', () => {
  it('scores deterministically for identical inputs', () => {
    const p = (angle: number) => (angle > 0 ? -1 : 1) as -1 | 1;
    expect(simulate(p)).toBe(simulate(p));
  });

  it('gives a higher score when actively balancing than with no input', () => {
    const active = simulate((angle) => (angle > 0 ? -1 : 1));
    const idle = simulate(() => 0);
    expect(active).toBeGreaterThan(idle);
  });

  it('gives different scores for slightly different inputs', () => {
    const a = simulate((angle) => (angle > 0.01 ? -1 : angle < -0.01 ? 1 : 0));
    const b = simulate((angle) => (angle > 0.08 ? -1 : angle < -0.08 ? 1 : 0));
    expect(a).not.toBe(b);
  });
});
