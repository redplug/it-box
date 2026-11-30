import { describe, expect, it } from 'vitest';
import { advance, changeLane, createRun, type Run } from './engine';

function step(run: Run, count: number) {
  for (let index = 0; index < count; index++) advance(run, 0.05, () => 0);
}
describe('Orbit Runner', () => {
  it('stops at the first obstacle and does not advance after crashing', () => {
    const run = createRun();
    step(run, 100);
    expect(run).toMatchObject({ crashed: true, distance: 72 });
    step(run, 100);
    expect(run.distance).toBe(72);
  });

  it('allows lane changes, clamps the edge, and leaves a route through every row', () => {
    const run = createRun();
    run.lane = changeLane(run, 1);
    expect(changeLane(run, 1)).toBe(2);
    for (let index = 0; index < 400; index++) {
      const upcoming = run.rows.find(row => row.distance > run.distance);
      if (upcoming?.blocked.includes(run.lane)) {
        run.lane = ([0, 1, 2] as const).find(lane => !upcoming.blocked.includes(lane))!;
      }
      advance(run, 0.05, () => 0);
    }
    expect(run.crashed).toBe(false);
    expect(run.distance).toBeGreaterThan(450);
    expect(run.rows.every(row => new Set(row.blocked).size < 3)).toBe(true);
  });

  it('caps long frames to avoid teleporting through obstacles', () => {
    const run = createRun();
    advance(run, 10);
    expect(run.distance).toBeCloseTo(1.1);
  });
});
