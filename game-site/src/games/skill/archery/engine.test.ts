import { describe, expect, it } from 'vitest';
import { FIXED_WINDS, advance, computeScore, createRun, setAimBase, shoot } from './engine';

function playRound(offsets: Array<[number, number]>) {
  const run = createRun();
  for (const [x, y] of offsets) {
    run.drawing = true;
    advance(run, 0.2);
    setAimBase(run, x, y);
    shoot(run);
  }
  return computeScore(run);
}

describe('skill-engines wind-archery', () => {
  it('scores deterministically for identical inputs', () => {
    const shots: Array<[number, number]> = FIXED_WINDS.map((w) => [-w.x * 0.65, -w.y * 0.65]);
    expect(playRound(shots)).toBe(playRound(shots));
  });

  it('gives a better (lower) score when compensating for wind than aiming blindly at center', () => {
    const compensated: Array<[number, number]> = FIXED_WINDS.map((w) => [-w.x * 0.65, -w.y * 0.65]);
    const blind: Array<[number, number]> = FIXED_WINDS.map(() => [0.5, 0.5]);
    expect(playRound(compensated)).toBeLessThan(playRound(blind));
  });

  it('gives different scores for slightly different inputs', () => {
    const a = playRound(FIXED_WINDS.map(() => [0, 0]));
    const b = playRound(FIXED_WINDS.map(() => [0.05, 0]));
    expect(a).not.toBe(b);
  });
});
