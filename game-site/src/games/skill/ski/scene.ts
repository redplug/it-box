import type { SkiState } from '../types';

export interface SkiProjection {
  scale: number;
  skierSize: number;
  toScreen: (wx: number, wy: number) => [number, number];
}

export function createSkiProjection(
  width: number,
  height: number,
  state: Pick<SkiState, 'x' | 'y'>,
): SkiProjection {
  const baseScale = Math.max(4.5, width / 65);
  const slopeY = state.x >= 0 ? -0.6 * state.x : -0.55 * state.x;
  const dy = Math.max(1, state.y - slopeY);
  const hudSafeTop = 56;
  const bottomMargin = 20;
  const minSkierSize = 20;
  const availableH = Math.max(80, height - hudSafeTop - bottomMargin - minSkierSize * 1.1);
  const scale = Math.min(baseScale, availableH / dy);
  const skierSize = Math.max(minSkierSize, scale * 3.2);
  const topClearance = hudSafeTop + skierSize * 1.15;
  const syTarget = Math.max(topClearance, height * 0.38);
  const camX = state.x + 10;
  const toScreen = (wx: number, wy: number): [number, number] => [
    width * 0.35 + (wx - camX) * scale,
    syTarget - (wy - state.y) * scale,
  ];
  return { scale, skierSize, toScreen };
}

export function drawScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: SkiState,
): void {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#080d25');
  sky.addColorStop(0.5, '#25204e');
  sky.addColorStop(1, '#0a1028');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Distant mountain ridges
  ctx.fillStyle = '#141d3b';
  ctx.beginPath();
  ctx.moveTo(0, height * 0.65);
  ctx.lineTo(width * 0.18, height * 0.38);
  ctx.lineTo(width * 0.36, height * 0.56);
  ctx.lineTo(width * 0.58, height * 0.34);
  ctx.lineTo(width * 0.8, height * 0.52);
  ctx.lineTo(width, height * 0.4);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  const { scale, skierSize, toScreen } = createSkiProjection(width, height, state);

  // Inrun ramp (x < 0, y = -0.55 * x)
  const inrunStart = -55;
  const [ix0, iy0] = toScreen(inrunStart, -0.55 * inrunStart);
  const [ix1, iy1] = toScreen(0, 0);

  ctx.fillStyle = '#202945';
  ctx.beginPath();
  ctx.moveTo(ix0, iy0);
  ctx.lineTo(ix1, iy1);
  ctx.lineTo(ix1, height);
  ctx.lineTo(ix0, height);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#65dbc9';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(ix0, iy0);
  ctx.lineTo(ix1, iy1);
  ctx.stroke();

  // Landing slope: y = -0.6 * x for x >= 0
  const slopeEnd = Math.max(260, Math.ceil(state.x + 80));
  const [lx0, ly0] = toScreen(0, 0);
  const [lx1, ly1] = toScreen(slopeEnd, -0.6 * slopeEnd);

  ctx.fillStyle = '#d8ecfa';
  ctx.beginPath();
  ctx.moveTo(lx0, ly0);
  ctx.lineTo(lx1, ly1);
  ctx.lineTo(lx1, height);
  ctx.lineTo(lx0, height);
  ctx.closePath();
  ctx.fill();

  // 3D slope side shadow
  ctx.fillStyle = '#33446b';
  ctx.beginPath();
  ctx.moveTo(lx0, ly0 + 6);
  ctx.lineTo(lx1, ly1 + 6);
  ctx.lineTo(lx1, height);
  ctx.lineTo(lx0, height);
  ctx.closePath();
  ctx.fill();

  // Distance markers every 20m
  ctx.font = '600 11px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  for (let d = 20; d <= slopeEnd - 20; d += 20) {
    const [mx, my] = toScreen(d, -0.6 * d);
    if (mx < -20 || mx > width + 20) continue;
    ctx.strokeStyle = d >= 80 ? '#ffc18a' : '#576587';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx, my + 12);
    ctx.stroke();

    ctx.fillStyle = '#f2fcff';
    ctx.fillText(`${d}m`, mx, my + 24);
  }

  // Skier (guaranteed >= 16px at 328px width)
  const [sx, sy] = toScreen(state.x, state.y);

  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(state.angle);

  // Skis
  ctx.strokeStyle = '#ffc18a';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-skierSize * 0.75, 0);
  ctx.lineTo(skierSize * 0.85, 0);
  ctx.stroke();

  // Body
  ctx.strokeStyle = state.phase === 'flight' ? '#65dbc9' : '#ee766e';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-skierSize * 0.1, -2);
  ctx.lineTo(skierSize * 0.25, -skierSize * 0.65);
  ctx.stroke();

  // Helmet
  ctx.fillStyle = '#f2fcff';
  ctx.beginPath();
  ctx.arc(skierSize * 0.3, -skierSize * 0.78, skierSize * 0.18, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
