import type { ArcheryState } from '../types';

export const TOTAL_ARROWS = 5;
export const FIXED_WINDS: ReadonlyArray<{ x: number; y: number }> = [
  { x: 0.14, y: -0.05 },
  { x: -0.18, y: 0.08 },
  { x: 0.22, y: 0.11 },
  { x: -0.12, y: -0.16 },
  { x: 0.25, y: -0.09 },
];

const WIND_SCALE = 0.65;

export interface ArcheryRun {
  aimBase: { x: number; y: number };
  aim: { x: number; y: number };
  hits: { x: number; y: number }[];
  drawing: boolean;
  elapsedS: number;
  finished: boolean;
}

export function createRun(): ArcheryRun {
  return {
    aimBase: { x: 0, y: 0 },
    aim: { x: 0, y: 0 },
    hits: [],
    drawing: false,
    elapsedS: 0,
    finished: false,
  };
}

export function currentWind(run: ArcheryRun): { x: number; y: number } {
  const idx = Math.min(run.hits.length, FIXED_WINDS.length - 1);
  return FIXED_WINDS[idx];
}

export function setAimBase(run: ArcheryRun, x: number, y: number): void {
  if (run.finished) return;
  run.aimBase = {
    x: Math.max(-0.85, Math.min(0.85, x)),
    y: Math.max(-0.85, Math.min(0.85, y)),
  };
  updateSway(run);
}

function updateSway(run: ArcheryRun): void {
  const amp = run.drawing ? 0.045 : 0.025;
  const sx = Math.sin(run.elapsedS * 3.1) * amp;
  const sy = Math.cos(run.elapsedS * 2.4) * amp;
  run.aim = { x: run.aimBase.x + sx, y: run.aimBase.y + sy };
}

export function advance(run: ArcheryRun, dtSeconds: number): void {
  if (run.finished) return;
  run.elapsedS += Math.min(0.1, Math.max(0, dtSeconds));
  updateSway(run);
}

export function shoot(run: ArcheryRun): void {
  if (run.finished) return;
  const w = currentWind(run);
  const hit = {
    x: run.aim.x + w.x * WIND_SCALE,
    y: run.aim.y + w.y * WIND_SCALE,
  };
  run.hits.push(hit);
  run.drawing = false;
  if (run.hits.length >= TOTAL_ARROWS) {
    run.finished = true;
  }
}

export function computeScore(run: ArcheryRun): number {
  let totalMm = 0;
  for (const h of run.hits) {
    totalMm += Math.round(Math.hypot(h.x, h.y) * 1000);
  }
  return Math.max(0, Math.round(totalMm));
}

export function toSceneState(run: ArcheryRun): ArcheryState {
  return {
    aim: run.aim,
    wind: currentWind(run),
    hits: run.hits,
    drawing: run.drawing,
  };
}
