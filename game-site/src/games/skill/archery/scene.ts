import type { ArcheryState } from '../types';

const TARGET_RADIUS = 0.61;

function getProjection(width: number, height: number) {
  const cx = width * 0.5;
  const cy = height * 0.48;
  const radiusPx = Math.max(width * 0.27, Math.min(width, height) * 0.28);
  const scale = radiusPx / TARGET_RADIUS;
  return { cx, cy, scale };
}

export function toWorld(
  px: number,
  py: number,
  width: number,
  height: number,
): { x: number; y: number } {
  const { cx, cy, scale } = getProjection(width, height);
  return {
    x: (px - cx) / scale,
    y: (cy - py) / scale,
  };
}

export function drawScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: ArcheryState,
): void {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#080d25');
  sky.addColorStop(0.45, '#25204e');
  sky.addColorStop(1, '#0a1028');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Range ground
  ctx.fillStyle = '#111936';
  ctx.fillRect(0, height * 0.68, width, height * 0.32);

  const { cx, cy, scale } = getProjection(width, height);
  const toScreen = (wx: number, wy: number): [number, number] => [
    cx + wx * scale,
    cy - wy * scale,
  ];

  // Target stand legs
  const rPx = TARGET_RADIUS * scale;
  ctx.strokeStyle = '#576587';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - rPx * 0.55, cy + rPx * 0.7);
  ctx.lineTo(cx - rPx * 0.85, cy + rPx * 1.45);
  ctx.moveTo(cx + rPx * 0.55, cy + rPx * 0.7);
  ctx.lineTo(cx + rPx * 0.85, cy + rPx * 1.45);
  ctx.stroke();

  // 3D target boss rim
  ctx.fillStyle = '#202945';
  ctx.beginPath();
  ctx.arc(cx + 5, cy + 5, rPx * 1.04, 0, Math.PI * 2);
  ctx.fill();

  // Concentric rings
  const rings: [number, string][] = [
    [1.0, '#f2fcff'],
    [0.8, '#1b2440'],
    [0.6, '#3b6cb7'],
    [0.4, '#ee766e'],
    [0.2, '#ffc18a'],
  ];
  for (const [frac, color] of rings) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, rPx * frac, 0, Math.PI * 2);
    ctx.fill();
  }

  // Inner X-ring
  ctx.strokeStyle = '#0a1028';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, rPx * 0.1, 0, Math.PI * 2);
  ctx.stroke();

  // Hits
  for (const hit of state.hits) {
    const [hx, hy] = toScreen(hit.x, hit.y);
    ctx.strokeStyle = '#0a1028';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + 8, hy - 10);
    ctx.stroke();

    ctx.fillStyle = '#65dbc9';
    ctx.beginPath();
    ctx.arc(hx, hy, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffc18a';
    ctx.beginPath();
    ctx.arc(hx + 8, hy - 10, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Aim reticle
  const [ax, ay] = toScreen(state.aim.x, state.aim.y);
  const reticleR = state.drawing ? 10 : 16;
  ctx.strokeStyle = state.drawing ? '#ffc18a' : '#65dbc9';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(ax, ay, reticleR, 0, Math.PI * 2);
  ctx.moveTo(ax - reticleR - 5, ay);
  ctx.lineTo(ax - reticleR + 4, ay);
  ctx.moveTo(ax + reticleR - 4, ay);
  ctx.lineTo(ax + reticleR + 5, ay);
  ctx.moveTo(ax, ay - reticleR - 5);
  ctx.lineTo(ax, ay - reticleR + 4);
  ctx.moveTo(ax, ay + reticleR - 4);
  ctx.lineTo(ax, ay + reticleR + 5);
  ctx.stroke();

  // Wind indicator (top margin 8px)
  drawWindIndicator(ctx, width - 12, 8, state.wind);
}

function drawWindIndicator(
  ctx: CanvasRenderingContext2D,
  rightX: number,
  topY: number,
  wind: { x: number; y: number },
): void {
  const speed = Math.hypot(wind.x, wind.y);
  const text = `${speed.toFixed(1)} m/s`;

  ctx.save();
  ctx.font = '600 12px system-ui, -apple-system, sans-serif';
  const textW = ctx.measureText(text).width;
  const boxW = textW + 36;
  const boxH = 26;
  const x = rightX - boxW;
  const y = topY;

  ctx.fillStyle = 'rgba(10, 16, 40, 0.78)';
  ctx.strokeStyle = '#576587';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, boxW, boxH, 13);
  ctx.fill();
  ctx.stroke();

  const cx = x + 15;
  const cy = y + boxH * 0.5;
  const angle = Math.atan2(-wind.y, wind.x);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.strokeStyle = speed > 3 ? '#ee766e' : '#65dbc9';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-7, 0);
  ctx.lineTo(7, 0);
  ctx.lineTo(3, -4);
  ctx.moveTo(7, 0);
  ctx.lineTo(3, 4);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#f2fcff';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 28, cy + 0.5);
  ctx.restore();
}
