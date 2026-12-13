import type { CurlingState } from '../types';

export function drawScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: CurlingState,
): void {
  const horizon = height * 0.22;
  const focal = width * 2.6;
  const camY = 2.8;

  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#080d25');
  sky.addColorStop(0.35, '#25204e');
  sky.addColorStop(1, '#0a1028');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const project = (x: number, y: number, h = 0): [number, number, number] => {
    const z = y + 6;
    const scale = focal / z;
    return [width * 0.5 + x * scale, horizon + (camY - h) * scale, scale];
  };

  const fillPoly = (pts: [number, number, number?][], color: string) => {
    ctx.beginPath();
    pts.forEach(([x, y, h], i) => {
      const [sx, sy] = project(x, y, h ?? 0);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };

  // Ice sheet & side rails
  fillPoly([[-2.2, 0], [2.2, 0], [2.2, 30.5], [-2.2, 30.5]], '#16203d');
  fillPoly([[-2.0, 0], [2.0, 0], [2.0, 30], [-2.0, 30]], '#d8ecfa');
  fillPoly([[-2.08, 0], [-2.0, 0], [-2.0, 30], [-2.08, 30]], '#65dbc9');
  fillPoly([[2.0, 0], [2.08, 0], [2.08, 30], [2.0, 30]], '#65dbc9');

  // Sheet lines
  fillPoly([[-2.0, 5.95], [2.0, 5.95], [2.0, 6.05], [-2.0, 6.05]], '#576587');
  fillPoly([[-2.0, 20.95], [2.0, 20.95], [2.0, 21.05], [-2.0, 21.05]], '#ee766e');
  fillPoly([[-2.0, 26.96], [2.0, 26.96], [2.0, 27.04], [-2.0, 27.04]], '#576587');
  fillPoly([[-0.03, 0], [0.03, 0], [0.03, 30], [-0.03, 30]], '#9bb4d4');

  // House rings at (0, 27)
  const drawRing = (r: number, color: string) => {
    const pts: [number, number][] = [];
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      pts.push([Math.cos(a) * r, 27 + Math.sin(a) * r]);
    }
    fillPoly(pts, color);
  };
  drawRing(1.8, '#3b6cb7');
  drawRing(1.2, '#f2fcff');
  drawRing(0.6, '#ee766e');
  drawRing(0.2, '#ffc18a');

  // Aim vector
  if (state.aim) {
    const { dx, dy, power } = state.aim;
    const len = 1.5 + power * 6.5;
    const [x0, y0] = project(0, 1.5, 0.05);
    const [x1, y1] = project(dx * len, 1.5 + dy * len, 0.05);
    ctx.strokeStyle = '#65dbc9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();

    ctx.fillStyle = '#ffc18a';
    ctx.beginPath();
    ctx.arc(x1, y1, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stones sorted back-to-front
  const allStones: { x: number; y: number; isMoving: boolean }[] = [
    ...state.stones.map((s) => ({ ...s, isMoving: false })),
    ...(state.moving ? [{ ...state.moving, isMoving: true }] : []),
  ].sort((a, b) => b.y - a.y);

  for (const s of allStones) {
    const [sx, sy, scale] = project(s.x, s.y, 0);
    const rx = Math.max(4, 0.145 * scale);
    const ry = Math.max(2.5, rx * 0.55);
    const h = Math.max(3, rx * 0.55);

    // Shadow
    ctx.fillStyle = 'rgba(10, 16, 40, 0.35)';
    ctx.beginPath();
    ctx.ellipse(sx + 1, sy + 1, rx * 1.05, ry * 1.05, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stone body
    ctx.fillStyle = '#576587';
    ctx.beginPath();
    ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(sx - rx, sy - h, rx * 2, h);

    // Stone top
    ctx.fillStyle = s.isMoving ? '#ffc18a' : '#8e9ec2';
    ctx.beginPath();
    ctx.ellipse(sx, sy - h, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Handle
    ctx.fillStyle = s.isMoving ? '#65dbc9' : '#ee766e';
    ctx.beginPath();
    ctx.ellipse(sx, sy - h - 1, rx * 0.48, ry * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
