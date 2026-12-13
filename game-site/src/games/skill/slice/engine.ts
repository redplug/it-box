import type { SliceState } from '../types';

export interface Pt {
  x: number;
  y: number;
}

export const FIXED_PRISMS: ReadonlyArray<{ polygon: Pt[]; depth: number }> = [
  {
    polygon: [
      { x: -0.75, y: -0.55 },
      { x: 0.75, y: -0.55 },
      { x: 0.75, y: 0.55 },
      { x: -0.75, y: 0.55 },
    ],
    depth: 0.35,
  },
  {
    polygon: [
      { x: 0, y: -0.85 },
      { x: 0.85, y: 0.65 },
      { x: -0.85, y: 0.65 },
    ],
    depth: 0.38,
  },
  {
    polygon: [
      { x: -0.55, y: -0.7 },
      { x: 0.65, y: -0.5 },
      { x: 0.8, y: 0.45 },
      { x: -0.1, y: 0.8 },
      { x: -0.8, y: 0.2 },
    ],
    depth: 0.34,
  },
  {
    polygon: [
      { x: -0.45, y: -0.75 },
      { x: 0.45, y: -0.75 },
      { x: 0.85, y: 0 },
      { x: 0.45, y: 0.75 },
      { x: -0.45, y: 0.75 },
      { x: -0.85, y: 0 },
    ],
    depth: 0.36,
  },
  {
    polygon: [
      { x: -0.4, y: -0.65 },
      { x: 0.55, y: -0.65 },
      { x: 0.9, y: 0.65 },
      { x: -0.85, y: 0.65 },
    ],
    depth: 0.4,
  },
];

export const TOTAL_SHAPES = FIXED_PRISMS.length;

export function polygonArea(poly: Pt[]): number {
  if (poly.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    sum += a.x * b.y - b.x * a.y;
  }
  return Math.abs(sum) * 0.5;
}

function splitPolygon(poly: Pt[], x1: number, y1: number, x2: number, y2: number): [Pt[], Pt[]] {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const side = (p: Pt) => dx * (p.y - y1) - dy * (p.x - x1);
  const left: Pt[] = [];
  const right: Pt[] = [];

  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const sa = side(a);
    const sb = side(b);

    if (sa >= 0) left.push(a);
    if (sa <= 0) right.push(a);

    if ((sa > 0 && sb < 0) || (sa < 0 && sb > 0)) {
      const t = sa / (sa - sb);
      const inter = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      left.push(inter);
      right.push(inter);
    }
  }
  return [left, right];
}

export interface SliceRun {
  index: number;
  cut: { x1: number; y1: number; x2: number; y2: number } | null;
  errorBp: number | null;
  totalErrorBp: number;
  finished: boolean;
}

export function createRun(): SliceRun {
  return {
    index: 0,
    cut: null,
    errorBp: null,
    totalErrorBp: 0,
    finished: false,
  };
}

export function applyCut(run: SliceRun, x1: number, y1: number, x2: number, y2: number): number {
  if (run.finished || run.errorBp !== null) return run.errorBp ?? 0;
  if (Math.hypot(x2 - x1, y2 - y1) < 1e-4) {
    x2 = x1;
    y2 = y1 + 1;
  }
  const prism = FIXED_PRISMS[run.index];
  const total = polygonArea(prism.polygon);
  const [left, right] = splitPolygon(prism.polygon, x1, y1, x2, y2);
  const areaA = polygonArea(left);
  const areaB = polygonArea(right);

  const errorBp = total <= 0 || areaA <= 1e-6 || areaB <= 1e-6
    ? 10000
    : Math.round((Math.abs(areaA - areaB) / total) * 10000);

  run.cut = { x1, y1, x2, y2 };
  run.errorBp = errorBp;
  run.totalErrorBp += errorBp;
  if (run.index >= TOTAL_SHAPES - 1) {
    run.finished = true;
  }
  return errorBp;
}

export function nextShape(run: SliceRun): boolean {
  if (run.finished || run.errorBp === null) return false;
  if (run.index < TOTAL_SHAPES - 1) {
    run.index += 1;
    run.cut = null;
    run.errorBp = null;
    return true;
  }
  run.finished = true;
  return false;
}

export function toSceneState(run: SliceRun): SliceState {
  const prism = FIXED_PRISMS[run.index];
  return {
    polygon: prism.polygon,
    depth: prism.depth,
    cut: run.cut,
    errorBp: run.errorBp,
  };
}
