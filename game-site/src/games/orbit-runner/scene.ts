import type { Run } from './engine';

type Point = [x: number, y: number, z: number];

export function drawScene(ctx: CanvasRenderingContext2D, width: number, height: number, run: Run) {
  const horizon = height * 0.36;
  const focal = Math.min(width * 0.79, height * 1.75);
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#080d25');
  sky.addColorStop(0.42, '#25204e');
  sky.addColorStop(1, '#101629');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  for (let i = 1; i < 80; i++) {
    ctx.fillStyle = i % 7 === 0 ? '#cce8ff' : '#6e7aa4';
    ctx.fillRect((i * 131.31) % width, (i * 79.79) % horizon, i % 7 === 0 ? 2 : 1, 1);
  }

  function shape(points: Point[], color: string) {
    ctx.beginPath();
    points.forEach(([x, y, z], i) => {
      const scale = focal / z;
      const screenX = width * 0.5 + x * scale;
      const screenY = horizon + (3.8 - y) * scale;
      if (i === 0) ctx.moveTo(screenX, screenY);
      else ctx.lineTo(screenX, screenY);
    });
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  function stripe(x: number, half: number, near: number, far: number, color: string) {
    shape([[x-half,0,near],[x+half,0,near],[x+half,0,far],[x-half,0,far]], color);
  }
  function crate(x: number, z: number) {
    const l = x - 0.83, r = x + 0.83, far = z + 2.8, top = 1.8;
    if (x < 0) shape([[r,0,z],[r,0,far],[r,top,far],[r,top,z]], '#a84a65');
    if (x > 0) shape([[l,0,z],[l,0,far],[l,top,far],[l,top,z]], '#a84a65');
    shape([[l,top,z],[r,top,z],[r,top,far],[l,top,far]], '#ffc18a');
    shape([[l,0,z],[r,0,z],[r,top,z],[l,top,z]], '#ee766e');
    shape([[l,0.2,z],[r,1.18,z],[r,1.43,z],[l,0.45,z]], '#742c4d');
  }
  function craft(x: number) {
    shape([[x-0.84,0.04,8],[x+0.84,0.04,8],[x+0.62,0.04,11],[x-0.62,0.04,11]], '#10152c');
    shape([[x-0.92,0.27,9],[x,0.45,13],[x+0.92,0.27,9],[x,0.39,9.7]], '#69eadb');
    shape([[x,0.45,13],[x-0.36,0.43,8.8],[x,1.3,9.7]], '#e1fbff');
    shape([[x,0.45,13],[x+0.36,0.43,8.8],[x,1.3,9.7]], '#6289db');
    shape([[x-0.36,0.43,8.8],[x+0.36,0.43,8.8],[x,1.3,9.7]], '#3669a8');
    shape([[x-0.28,0.52,8.8],[x+0.28,0.52,8.8],[x+0.17,0.73,8.8],[x-0.17,0.73,8.8]], '#95f9ee');
  }

  stripe(0, 3.55, 3, 151, '#202945');
  for (const edge of [-3.55, 3.55]) stripe(edge, 0.055, 3, 151, '#65dbc9');
  for (let z = 150 - run.distance % 10; z > 3; z -= 10) {
    for (const divider of [-1.17, 1.17]) stripe(divider, 0.027, z, z + 4.1, '#506491');
  }
  for (const row of [...run.rows].reverse()) {
    const z = row.distance - run.distance + 9;
    if (z > 9 && z < 148) for (const blocked of row.blocked) crate((blocked - 1) * 2.34, z);
  }
  craft((run.lane - 1) * 2.34);
  for (const row of run.rows) {
    const z = row.distance - run.distance + 9;
    if (z > 4 && z <= 9) for (const blocked of row.blocked) crate((blocked - 1) * 2.34, z);
  }
}
