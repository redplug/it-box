import type { SliceState } from '../types';

type Pt = { x: number; y: number };

function getProjection(width: number, height: number, depth = 0.35) {
  const cx = width * 0.5;
  const cy = height * 0.54;
  const scale = Math.max(width * 0.3, Math.min(width, height) * 0.28);
  const ySquash = 0.72;
  const depthPx = Math.max(18, depth * scale * 0.55);
  return { cx, cy, scale, ySquash, depthPx };
}

export function toWorld(
  px: number,
  py: number,
  width: number,
  height: number,
  depth = 0.35,
): { x: number; y: number } {
  const { cx, cy, scale, ySquash, depthPx } = getProjection(width, height, depth);
  return {
    x: (px - cx) / scale,
    y: (py - (cy - depthPx)) / (scale * ySquash),
  };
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

export function drawScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: SliceState,
): void {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#080d25');
  sky.addColorStop(0.5, '#25204e');
  sky.addColorStop(1, '#0a1028');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const { cx, cy, scale, ySquash, depthPx } = getProjection(width, height, state.depth || 0.35);

  const project = (p: Pt, top: boolean, ox = 0, oy = 0): [number, number] => [
    cx + (p.x + ox) * scale,
    cy + (p.y + oy) * scale * ySquash - (top ? depthPx : 0),
  ];

  const drawPrism = (poly: Pt[], ox: number, oy: number, topColor: string, sideColor: string) => {
    if (poly.length < 3) return;

    // Side faces (front-facing edges where next.x - curr.x < 0 or downward normal)
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const [ax0, ay0] = project(a, false, ox, oy);
      const [bx0, by0] = project(b, false, ox, oy);
      const [bx1, by1] = project(b, true, ox, oy);
      const [ax1, ay1] = project(a, true, ox, oy);

      ctx.fillStyle = sideColor;
      ctx.beginPath();
      ctx.moveTo(ax0, ay0);
      ctx.lineTo(bx0, by0);
      ctx.lineTo(bx1, by1);
      ctx.lineTo(ax1, ay1);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(10, 16, 40, 0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Top face
    ctx.fillStyle = topColor;
    ctx.beginPath();
    poly.forEach((p, i) => {
      const [sx, sy] = project(p, true, ox, oy);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f2fcff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  };

  if (state.cut && state.errorBp !== null) {
    const { x1, y1, x2, y2 } = state.cut;
    const [left, right] = splitPolygon(state.polygon, x1, y1, x2, y2);
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const nx = -(y2 - y1) / len;
    const ny = (x2 - x1) / len;
    const gap = 0.08;

    drawPrism(left, nx * gap, ny * gap, '#65dbc9', '#2b7a78');
    drawPrism(right, -nx * gap, -ny * gap, '#ffc18a', '#b37444');
  } else {
    drawPrism(state.polygon, 0, 0, '#65dbc9', '#2b7a78');

    if (state.cut) {
      const [sx1, sy1] = project({ x: state.cut.x1, y: state.cut.y1 }, true);
      const [sx2, sy2] = project({ x: state.cut.x2, y: state.cut.y2 }, true);
      ctx.strokeStyle = '#ee766e';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}
