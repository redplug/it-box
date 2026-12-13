import type { SliceState } from '../types';

export interface Pt {
  x: number;
  y: number;
}

export const FIXED_PRISMS: ReadonlyArray<{ polygon: Pt[]; depth: number }> = [
  {
    // Tilted asymmetric quadrilateral shifted right & up
    polygon: [
      { x: -0.35, y: -0.75 },
      { x: 0.78, y: -0.45 },
      { x: 0.9, y: 0.35 },
      { x: -0.15, y: 0.55 },
    ],
    depth: 0.35,
  },
  {
    // Skewed triangle shifted left & down
    polygon: [
      { x: -0.65, y: -0.72 },
      { x: 0.62, y: 0.22 },
      { x: -0.52, y: 0.85 },
    ],
    depth: 0.38,
  },
  {
    // Asymmetric pentagon shifted right & down
    polygon: [
      { x: -0.25, y: -0.55 },
      { x: 0.68, y: -0.32 },
      { x: 0.92, y: 0.42 },
      { x: 0.25, y: 0.88 },
      { x: -0.48, y: 0.38 },
    ],
    depth: 0.34,
  },
  {
    // Asymmetric hexagon shifted left & up
    polygon: [
      { x: -0.75, y: -0.78 },
      { x: 0.18, y: -0.82 },
      { x: 0.52, y: -0.18 },
      { x: 0.22, y: 0.52 },
      { x: -0.58, y: 0.48 },
      { x: -0.88, y: -0.15 },
    ],
    depth: 0.36,
  },
  {
    // Steeply angled trapezoid shifted right
    polygon: [
      { x: -0.18, y: -0.78 },
      { x: 0.72, y: -0.62 },
      { x: 0.88, y: 0.68 },
      { x: -0.32, y: 0.48 },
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
