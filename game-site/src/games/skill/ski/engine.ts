import type { SkiState } from '../types';

const INRUN_START_X = -55;
const INRUN_SLOPE = -0.55;
const LANDING_SLOPE = -0.6;
const GRAVITY = 9.81;

export interface SkiRun {
  phase: 'ready' | 'inrun' | 'flight' | 'landed';
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  distanceM: number;
  elapsedMs: number;
  jumpedAtX: number | null;
  accumulatorMs: number;
}

export function createRun(): SkiRun {
  return {
    phase: 'ready',
    x: INRUN_START_X,
    y: INRUN_SLOPE * INRUN_START_X,
    vx: 0,
    vy: 0,
    angle: Math.atan(INRUN_SLOPE),
    distanceM: 0,
    elapsedMs: 0,
    jumpedAtX: null,
    accumulatorMs: 0,
  };
}

export function startInrun(run: SkiRun): void {
  if (run.phase !== 'ready') return;
  run.phase = 'inrun';
  run.vx = 10;
  run.vy = INRUN_SLOPE * 10;
}

export function triggerJump(run: SkiRun): void {
  if (run.phase !== 'inrun') return;
  run.jumpedAtX = run.x;
  const distToEnd = Math.abs(run.x);
  const timingQuality = Math.max(0, 1 - distToEnd / 8);
  const speed = Math.hypot(run.vx, run.vy);
  const launchAngle = 0.22 + timingQuality * 0.26;
  run.vx = speed * Math.cos(launchAngle * 0.5);
  run.vy = speed * Math.sin(launchAngle) + timingQuality * 3.5;
  run.phase = 'flight';
}

export function step1Ms(run: SkiRun, holding: boolean): boolean {
  if (run.phase === 'ready' || run.phase === 'landed') return run.phase === 'landed';
  const dt = 0.001;
  run.elapsedMs += 1;

  if (run.phase === 'inrun') {
    const accel = 7.2;
    run.vx += accel * dt;
    run.x += run.vx * dt;
    run.y = INRUN_SLOPE * run.x;
    run.vy = INRUN_SLOPE * run.vx;
    run.angle = Math.atan(INRUN_SLOPE);

    if (run.x >= 0) {
      run.x = 0;
      run.y = 0;
      const speed = Math.hypot(run.vx, run.vy);
      run.vx = speed * 0.96;
      run.vy = 1.2;
      run.phase = 'flight';
    }
    return false;
  }

  if (run.phase === 'flight') {
    const targetAngle = holding ? -0.22 : 0.05;
    run.angle += (targetAngle - run.angle) * 3.5 * dt;

    const aeroBonus = Math.max(0, 1 - Math.abs(run.angle + 0.22) * 2.2);
    const lift = aeroBonus * 3.4;
    const drag = (0.012 - aeroBonus * 0.005) * run.vx;

    run.vx = Math.max(5, run.vx - drag * dt);
    run.vy += (-GRAVITY + lift) * dt;
    run.x += run.vx * dt;
    run.y += run.vy * dt;

    const slopeY = LANDING_SLOPE * run.x;
    if (run.y <= slopeY && run.x > 0) {
      run.y = slopeY;
      const cleanPenalty = holding ? 0.92 : 1.0;
      run.distanceM = Math.max(0, Math.hypot(run.x, run.y) * cleanPenalty);
      run.phase = 'landed';
      return true;
    }
  }
  return false;
}

export function advance(run: SkiRun, dtMs: number, holding: boolean): void {
  if (run.phase === 'ready' || run.phase === 'landed') return;
  run.accumulatorMs += Math.min(100, Math.max(0, dtMs));
  while (run.accumulatorMs >= 1) {
    const landed = step1Ms(run, holding);
    run.accumulatorMs -= 1;
    if (landed) break;
  }
}

export function computeScore(run: SkiRun): number {
  return Math.max(0, Math.round(run.distanceM * 100));
}

export function toSceneState(run: SkiRun): SkiState {
  return {
    phase: run.phase,
    x: run.x,
    y: run.y,
    angle: run.angle,
    distanceM: run.distanceM,
  };
}
