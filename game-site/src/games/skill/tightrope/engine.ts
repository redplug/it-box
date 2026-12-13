import type { TightropeState } from '../types';

export const FALL_ANGLE = 0.6;
const GRAVITY = 1.6;
const DAMPING = 0.45;
const TORQUE = 3.2;

export interface TightropeRun {
  angle: number;
  omega: number;
  gust: number;
  elapsedMs: number;
  fallen: boolean;
  accumulatorMs: number;
}

export function createRun(): TightropeRun {
  return {
    angle: 0.005,
    omega: 0,
    gust: 0,
    elapsedMs: 0,
    fallen: false,
    accumulatorMs: 0,
  };
}

export function gustAtMs(ms: number): number {
  const t = ms / 1000;
  const amp = 0.04 + Math.max(0, t - 2.0) * 0.45;
  return Math.sin(t * 1.7) * amp + Math.cos(t * 2.9) * (amp * 0.4);
}

export function step1Ms(run: TightropeRun, input: -1 | 0 | 1): void {
  if (run.fallen) return;
  const dt = 0.001;
  run.gust = gustAtMs(run.elapsedMs);
  const acc = GRAVITY * Math.sin(run.angle) - DAMPING * run.omega + input * TORQUE + run.gust;
  run.omega += acc * dt;
  run.angle += run.omega * dt;
  run.elapsedMs += 1;
  if (Math.abs(run.angle) >= FALL_ANGLE) {
    run.fallen = true;
  }
}

export function advance(run: TightropeRun, dtMs: number, input: -1 | 0 | 1): void {
  if (run.fallen) return;
  run.accumulatorMs += Math.min(100, Math.max(0, dtMs));
  while (run.accumulatorMs >= 1 && !run.fallen) {
    step1Ms(run, input);
    run.accumulatorMs -= 1;
  }
}

export function toSceneState(run: TightropeRun): TightropeState {
  return {
    angle: run.angle,
    gust: run.gust,
    elapsedMs: run.elapsedMs,
    fallen: run.fallen,
  };
}
