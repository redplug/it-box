import type { CurlingState } from '../types';

export const HOUSE_X = 0;
export const HOUSE_Y = 27;
export const START_X = 0;
export const START_Y = 1.5;
export const SHEET_HALF_W = 2.0;
export const SHEET_LEN = 30;
export const STONE_RADIUS = 0.145;
export const OUT_PENALTY_MM = 30000;
export const TOTAL_THROWS = 3;
export const FIXED_DT = 1 / 120;

const FRICTION = 1.15;
const MIN_SPEED = 0.02;
const MAX_LAUNCH_SPEED = 10.5;
const MIN_LAUNCH_SPEED = 2.0;

export interface CurlingRun {
  stones: { x: number; y: number; vx: number; vy: number }[];
  movingIndex: number | null;
  simulating: boolean;
  throwsUsed: number;
  outCount: number;
  aim: { dx: number; dy: number; power: number } | null;
  finished: boolean;
  accumulator: number;
}

export function createRun(): CurlingRun {
  return {
    stones: [],
    movingIndex: null,
    simulating: false,
    throwsUsed: 0,
    outCount: 0,
    aim: { dx: 0, dy: 1, power: 0.65 },
    finished: false,
    accumulator: 0,
  };
}

export function mapDragToAim(
  dxPx: number,
  dyPx: number,
  rectHeight: number,
): { dx: number; dy: number; power: number } | null {
  if (dyPx < 20) return null;
  const maxAngleRad = (8 * Math.PI) / 180;
  const angleRad = Math.max(-maxAngleRad, Math.min(maxAngleRad, (dxPx / 30) * ((2 * Math.PI) / 180)));
  const dx = Math.sin(angleRad);
  const dy = Math.cos(angleRad);
  const power = Math.min(1, Math.max(0.1, dyPx / Math.max(185, rectHeight * 0.65)));
  return { dx, dy, power };
}

export function setAim(run: CurlingRun, dx: number, dy: number, power: number): void {
  if (run.finished || run.simulating) return;
  const len = Math.hypot(dx, dy) || 1;
  const ndx = dx / len;
  const ndy = Math.max(0.2, dy / len);
  const nlen = Math.hypot(ndx, ndy);
  run.aim = {
    dx: ndx / nlen,
    dy: ndy / nlen,
    power: Math.max(0.05, Math.min(1, power)),
  };
}

export function releaseThrow(run: CurlingRun): boolean {
  if (run.finished || run.simulating || !run.aim) return false;
  const speed = MIN_LAUNCH_SPEED + run.aim.power * (MAX_LAUNCH_SPEED - MIN_LAUNCH_SPEED);
  run.stones.push({
    x: START_X,
    y: START_Y,
    vx: run.aim.dx * speed,
    vy: run.aim.dy * speed,
  });
  run.movingIndex = run.stones.length - 1;
  run.simulating = true;
  run.throwsUsed += 1;
  return true;
}

function stepFixed(run: CurlingRun, dt: number): void {
  for (const s of run.stones) {
    const speed = Math.hypot(s.vx, s.vy);
    if (speed <= MIN_SPEED) {
      s.vx = 0;
      s.vy = 0;
      continue;
    }
    const nextSpeed = Math.max(0, speed - FRICTION * dt);
    const scale = nextSpeed / speed;
    s.vx *= scale;
    s.vy *= scale;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
  }

  // Elastic stone-stone collisions
  for (let i = 0; i < run.stones.length; i++) {
    for (let j = i + 1; j < run.stones.length; j++) {
      const a = run.stones[i];
      const b = run.stones[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const minDist = STONE_RADIUS * 2;
      if (dist > 0 && dist < minDist) {
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = (minDist - dist) * 0.5;
        a.x -= nx * overlap;
        a.y -= ny * overlap;
        b.x += nx * overlap;
        b.y += ny * overlap;

        const rvx = b.vx - a.vx;
        const rvy = b.vy - a.vy;
        const vn = rvx * nx + rvy * ny;
        if (vn < 0) {
          const impulse = -vn * 0.92;
          a.vx -= impulse * nx;
          a.vy -= impulse * ny;
          b.vx += impulse * nx;
          b.vy += impulse * ny;
        }
      }
    }
  }

  // Remove stones that leave the sheet
  for (let i = run.stones.length - 1; i >= 0; i--) {
    const s = run.stones[i];
    if (Math.abs(s.x) > SHEET_HALF_W || s.y < 0 || s.y > SHEET_LEN) {
      run.stones.splice(i, 1);
      run.outCount += 1;
      if (run.movingIndex === i) run.movingIndex = null;
      else if (run.movingIndex !== null && run.movingIndex > i) run.movingIndex -= 1;
    }
  }

  const anyMoving = run.stones.some((s) => Math.hypot(s.vx, s.vy) > MIN_SPEED);
  if (!anyMoving) {
    for (const s of run.stones) {
      s.vx = 0;
      s.vy = 0;
    }
    run.movingIndex = null;
    run.simulating = false;
    if (run.throwsUsed >= TOTAL_THROWS) {
      run.finished = true;
      run.aim = null;
    }
  }
}

export function advance(run: CurlingRun, dtSeconds: number): void {
  if (run.finished || !run.simulating) return;
  run.accumulator += Math.min(0.1, Math.max(0, dtSeconds));
  while (run.accumulator >= FIXED_DT && !run.finished && run.simulating) {
    stepFixed(run, FIXED_DT);
    run.accumulator -= FIXED_DT;
  }
}

export function computeScore(run: CurlingRun): number {
  let total = run.outCount * OUT_PENALTY_MM;
  for (const s of run.stones) {
    total += Math.round(Math.hypot(s.x - HOUSE_X, s.y - HOUSE_Y) * 1000);
  }
  return Math.max(0, Math.round(total));
}

export function toSceneState(run: CurlingRun): CurlingState {
  return {
    stones: run.stones
      .filter((_, i) => i !== run.movingIndex)
      .map((s) => ({ x: s.x, y: s.y })),
    moving: run.movingIndex !== null && run.stones[run.movingIndex]
      ? { x: run.stones[run.movingIndex].x, y: run.stones[run.movingIndex].y }
      : null,
    aim: !run.simulating && !run.finished ? run.aim : null,
  };
}
