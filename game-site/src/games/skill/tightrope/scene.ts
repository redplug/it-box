import type { TightropeState } from '../types';

export function drawScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: TightropeState,
): void {
  const horizon = height * 0.36;
  const focal = Math.min(width * 0.9, height * 1.6);

  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#080d25');
  sky.addColorStop(0.45, '#25204e');
  sky.addColorStop(1, '#0a1028');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Stars
  for (let i = 1; i < 48; i++) {
    ctx.fillStyle = i % 5 === 0 ? '#f2fcff' : '#576587';
    ctx.fillRect((i * 113.7) % width, (i * 67.3) % horizon, i % 5 === 0 ? 2 : 1, 1);
  }

  // Distant canyon / tower silhouettes
  ctx.fillStyle = '#121936';
  ctx.beginPath();
  ctx.moveTo(0, horizon + 20);
  ctx.lineTo(width * 0.22, horizon - 14);
  ctx.lineTo(width * 0.38, horizon + 8);
  ctx.lineTo(width * 0.5, horizon - 6);
  ctx.lineTo(width * 0.65, horizon + 10);
  ctx.lineTo(width * 0.82, horizon - 18);
  ctx.lineTo(width, horizon + 16);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  const project = (x: number, y: number, z: number): [number, number] => {
    const scale = focal / z;
    return [width * 0.5 + x * scale, horizon + (2.6 - y) * scale];
  };

  // Perspective tightrope
  const [rx0, ry0] = project(0, 0, 2.8);
  const [rx1, ry1] = project(0, 0, 60);
  ctx.strokeStyle = '#65dbc9';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(rx0, ry0);
  ctx.lineTo(rx1, ry1);
  ctx.stroke();

  // Subtle rope sleepers / markers
  for (let z = 4; z < 40; z += 4) {
    const [mx0, my0] = project(-0.08, 0, z);
    const [mx1, my1] = project(0.08, 0, z);
    ctx.strokeStyle = 'rgba(255, 193, 138, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(mx0, my0);
    ctx.lineTo(mx1, my1);
    ctx.stroke();
  }

  // Character pivot on rope
  const [px, py] = project(0, 0, 5.2);
  const fallDrop = state.fallen ? Math.min(height * 0.35, 90) : 0;
  const charScale = Math.min(width, height) * 0.0032;

  ctx.save();
  ctx.translate(px, py + fallDrop);
  ctx.rotate(state.angle);

  const danger = Math.abs(state.angle) >= 0.45 || state.fallen;
  const bodyColor = danger ? '#ee766e' : '#65dbc9';

  // Legs
  ctx.strokeStyle = '#f2fcff';
  ctx.lineWidth = 5 * charScale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-4 * charScale, -22 * charScale);
  ctx.moveTo(0, 0);
  ctx.lineTo(4 * charScale, -22 * charScale);
  ctx.stroke();

  // Torso
  ctx.strokeStyle = bodyColor;
  ctx.lineWidth = 8 * charScale;
  ctx.beginPath();
  ctx.moveTo(0, -22 * charScale);
  ctx.lineTo(0, -48 * charScale);
  ctx.stroke();

  // Head
  ctx.fillStyle = '#f2fcff';
  ctx.beginPath();
  ctx.arc(0, -58 * charScale, 8 * charScale, 0, Math.PI * 2);
  ctx.fill();

  // Balance pole
  ctx.strokeStyle = '#ffc18a';
  ctx.lineWidth = 3.5 * charScale;
  ctx.beginPath();
  ctx.moveTo(-64 * charScale, -34 * charScale);
  ctx.lineTo(64 * charScale, -34 * charScale);
  ctx.stroke();

  ctx.fillStyle = '#65dbc9';
  ctx.beginPath();
  ctx.arc(-64 * charScale, -34 * charScale, 3.5 * charScale, 0, Math.PI * 2);
  ctx.arc(64 * charScale, -34 * charScale, 3.5 * charScale, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Gust indicator (top margin 8px, arrow + numeric value)
  drawWindBadge(ctx, width - 12, 8, state.gust, 'GUST');
}

function drawWindBadge(
  ctx: CanvasRenderingContext2D,
  rightX: number,
  topY: number,
  gust: number,
  label: string,
): void {
  const dir = gust >= 0 ? 1 : -1;
  const mag = Math.abs(gust).toFixed(2);
  const text = `${label} ${gust >= 0 ? '+' : '-'}${mag}`;

  ctx.save();
  ctx.font = '600 12px system-ui, -apple-system, sans-serif';
  const textW = ctx.measureText(text).width;
  const boxW = textW + 34;
  const boxH = 24;
  const x = rightX - boxW;
  const y = topY;

  ctx.fillStyle = 'rgba(10, 16, 40, 0.78)';
  ctx.strokeStyle = '#576587';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, boxW, boxH, 12);
  ctx.fill();
  ctx.stroke();

  // Arrow
  const ax = x + 14;
  const ay = y + boxH * 0.5;
  ctx.strokeStyle = Math.abs(gust) > 0.6 ? '#ee766e' : '#65dbc9';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ax - 7 * dir, ay);
  ctx.lineTo(ax + 7 * dir, ay);
  ctx.lineTo(ax + 3 * dir, ay - 4);
  ctx.moveTo(ax + 7 * dir, ay);
  ctx.lineTo(ax + 3 * dir, ay + 4);
  ctx.stroke();

  ctx.fillStyle = '#f2fcff';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 26, ay + 0.5);
  ctx.restore();
}
