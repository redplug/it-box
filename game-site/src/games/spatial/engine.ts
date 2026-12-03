export interface Block {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  color: string;
  mark: string;
  round?: boolean;
}
function box(x: number, y: number, z: number, color: string, mark = '', w = 0.86, d = 0.86, h = 0.34): Block {
  return { x, y, z, color, mark, w, d, h };
}
const sea = '#387d91',
  gold = '#f1bb61',
  pink = '#e47b85',
  mint = '#77cfa7',
  stone = '#6881a3';
export interface SpatialGame {
  blocks: () => Block[];
  actions: () => string[];
  play: (key: string) => void;
  won: () => boolean;
  lost?: () => boolean;
  info: () => string;
  animate?: boolean;
}
function tiles(n: number, draw: (i: number, x: number, y: number) => Block[]): Block[] {
  return Array.from({ length: n * n }, (_, i) => draw(i, i % n, Math.floor(i / n))).flat();
}
const arrows = ['↑', '→', '↓', '←'];
const dx = [0, 1, 0, -1],
  dy = [-1, 0, 1, 0];
function adjacent(i: number, n: number, k: number) {
  const x = (i % n) + dx[k],
    y = Math.floor(i / n) + dy[k];
  return x >= 0 && x < n && y >= 0 && y < n ? y * n + x : -1;
}

function hanoi(): SpatialGame {
  const towers = [[3, 2, 1], [] as number[], [] as number[]];
  let hand = -1;
  return {
    blocks: () =>
      towers.flatMap((stack, i) => [
        box(i * 1.7, 1, 0, hand === i ? gold : sea, 'ABC'[i], 1.5, 1.5, 0.2),
        ...stack.map((v, j) => ({
          ...box(
            i * 1.7,
            1,
            0.2 + j * 0.37,
            [pink, gold, mint][v - 1],
            String(v),
            0.35 + v * 0.3,
            0.35 + v * 0.3,
            0.37,
          ),
          round: true,
        })),
      ]),
    actions: () => ['A', 'B', 'C'],
    play: (key) => {
      const i = 'ABC'.indexOf(key);
      if (hand < 0) {
        if (towers[i].length) hand = i;
        return;
      }
      const disk = towers[hand][towers[hand].length - 1];
      if (i !== hand && (!towers[i].length || towers[i][towers[i].length - 1] > disk))
        towers[i].push(towers[hand].pop()!);
      hand = -1;
    },
    info: () => (hand < 0 ? '→ C' : 'ABC'[hand] + ' → ?'),
    won: () => towers[2].length === 3,
  };
}
function lander(): SpatialGame {
  let altitude = 10,
    speed = 0,
    fuel = 5;
  return {
    blocks: () => [box(1, 1, 0, sea, 'H', 2, 2, 0.2), box(1, 1, 0.2 + altitude * 0.44, gold, '▼', 0.7, 0.7, 0.6)],
    actions: () => (fuel ? ['↓', '▲'] : ['↓']),
    play: (key) => {
      speed += 1;
      if (key === '▲' && fuel) {
        speed = Math.max(0, speed - 2);
        fuel--;
      }
      altitude = Math.max(0, altitude - speed);
    },
    info: () => `↕ ${altitude} m   ↓ ${speed} m/s   ⛽ ${fuel}`,
    won: () => altitude === 0 && speed <= 2,
    lost: () => altitude === 0 && speed > 2,
  };
}
function glacier(): SpatialGame {
  const walls = [3, 8, 13, 18, 16, 6];
  let pos = 0;
  return {
    blocks: () =>
      tiles(5, (i, x, y) => [
        box(
          x,
          y,
          0,
          walls.includes(i) ? stone : i === 24 ? gold : sea,
          i === 24 ? '⚑' : '',
          0.98,
          0.98,
          walls.includes(i) ? 0.85 : 0.18,
        ),
        ...(pos === i ? [box(x, y, 0.18, mint, '◆', 0.55, 0.55, 0.55)] : []),
      ]),
    actions: () => arrows,
    play: (key) => {
      const k = arrows.indexOf(key);
      let next = adjacent(pos, 5, k);
      while (next >= 0 && !walls.includes(next)) {
        pos = next;
        next = adjacent(pos, 5, k);
      }
    },
    info: () => `◆ (${(pos % 5) + 1}, ${Math.floor(pos / 5) + 1}) → ⚑`,
    won: () => pos === 24,
  };
}
function die(): SpatialGame {
  let pos = 4,
    faces = [1, 6, 2, 5, 3, 4],
    stage = 0;
  const targets = [
    [5, 4],
    [8, 2],
    [7, 1],
  ];
  return {
    blocks: () =>
      tiles(3, (i, x, y) => [
        box(
          x,
          y,
          0,
          targets[stage]?.[0] === i ? gold : sea,
          targets[stage]?.[0] === i ? String(targets[stage][1]) : '',
          0.98,
          0.98,
          0.16,
        ),
        ...(pos === i ? [box(x, y, 0.16, mint, String(faces[0]), 0.7, 0.7, 0.7)] : []),
      ]),
    actions: () => arrows,
    play: (key) => {
      const k = arrows.indexOf(key),
        next = adjacent(pos, 3, k);
      if (next < 0) return;
      const [t, b, n, s, e, w] = faces;
      faces = [
        [s, n, t, b, e, w],
        [w, e, n, s, t, b],
        [n, s, b, t, e, w],
        [e, w, n, s, b, t],
      ][k];
      pos = next;
      if (targets[stage][0] === pos && targets[stage][1] === faces[0]) stage++;
    },
    info: () => `⚄ ${faces[0]}   ⚑ ${stage}/3`,
    won: () => stage === 3,
  };
}
function dig(): SpatialGame {
  const depths = Array<number>(9).fill(3);
  const site = Math.floor(Math.random() * 9),
    layer = 1 + Math.floor(Math.random() * 3);
  let energy = 12,
    distance: number | null = null,
    found = false;
  return {
    blocks: () =>
      tiles(3, (i, x, y) => [
        box(
          x,
          y,
          0,
          found && site === i ? gold : depths[i] === 3 ? mint : stone,
          found && site === i ? '✧' : String(i + 1),
          0.93,
          0.93,
          0.18 + depths[i] * 0.43,
        ),
      ]),
    actions: () => depths.flatMap((n, i) => (n ? [String(i + 1)] : [])),
    play: (key) => {
      const i = Number(key) - 1;
      depths[i]--;
      energy--;
      distance =
        Math.abs((site % 3) - (i % 3)) +
        Math.abs(Math.floor(site / 3) - Math.floor(i / 3)) +
        Math.abs(layer - (3 - depths[i]));
      found = distance === 0;
    },
    info: () => `⚡ ${energy}   ⌖ ${distance ?? '—'}`,
    won: () => found,
    lost: () => energy === 0 && !found,
  };
}
function gears(): SpatialGame {
  const rings = [1, 2, 3];
  return {
    blocks: () =>
      rings.flatMap((v, i) => [
        box(i * 1.5, 1, 0, stone, 'ABC'[i], 1.3, 1.3, 0.3),
        { ...box(i * 1.5, 1, 0.3, [pink, gold, mint][i], arrows[v], 1.35, 1.35, 0.38), round: true },
      ]),
    actions: () => ['A', 'B', 'C'],
    play: (key) => {
      const i = 'ABC'.indexOf(key);
      rings[i] = (rings[i] + 1) % 4;
      if (i < 2) rings[i + 1] = (rings[i + 1] + 1) % 4;
    },
    info: () => rings.map((v) => arrows[v]).join('  ') + ' → ↑ ↑ ↑',
    won: () => rings.every((v) => v === 0),
  };
}
function skyline(): SpatialGame {
  const heights = [3, 3, 3, 3],
    goal = [1, 3, 2, 1];
  return {
    blocks: () =>
      heights.map((v, i) =>
        box(i % 2, Math.floor(i / 2), 0, [sea, pink, gold, mint][i], String(i + 1), 0.93, 0.93, 0.25 + v * 0.64),
      ),
    actions: () => heights.flatMap((h, i) => (h > 0 ? [String(i + 1)] : [])),
    play: (key) => {
      heights[Number(key) - 1]--;
    },
    info: () => heights.join(' · ') + ' → ' + goal.join(' · '),
    won: () => heights.every((v, i) => v === goal[i]),
    lost: () => heights.some((v, i) => v < goal[i]),
  };
}
function lever(): SpatialGame {
  let hook = 1,
    weight = 2,
    stage = 0;
  const torques = [6, 8, 9];
  return {
    blocks: () => [
      box(2, 1, 0, stone, '△', 0.6, 0.8, 0.8),
      box(2, 1, 0.8, sea, '', 4.8, 0.55, 0.2),
      box(0, 1, 1, pink, String(torques[stage] ?? 9), 0.65, 0.65, 0.7),
      box(2 + hook * 0.55, 1, 1, gold, String(weight), 0.6, 0.6, weight * 0.23),
    ],
    actions: () => ['↔', '＋', '⚖'],
    play: (key) => {
      if (key === '↔') hook = (hook % 4) + 1;
      else if (key === '＋') weight = (weight % 4) + 1;
      else if (hook * weight === torques[stage]) stage++;
    },
    info: () => `${torques[stage] ?? 9} N·m = ${weight} N × ${hook} m   ⚖ ${stage}/3`,
    won: () => stage === 3,
  };
}
function knight(): SpatialGame {
  let pos = 0;
  const trail = [pos];
  const targets = [7, 14, 23, 16];
  let stage = 0;
  function legal() {
    return Array.from({ length: 25 }, (_, i) => i).filter(
      (i) =>
        Math.abs((i % 5) - (pos % 5)) * Math.abs(Math.floor(i / 5) - Math.floor(pos / 5)) === 2 && !trail.includes(i),
    );
  }
  return {
    blocks: () =>
      tiles(5, (i, x, y) => [
        box(
          x,
          y,
          0,
          i === pos ? mint : i === targets[stage] ? gold : trail.includes(i) ? stone : sea,
          i === pos ? '♞' : String(i + 1),
          0.96,
          0.96,
          i === pos ? 0.68 : 0.2,
        ),
      ]),
    actions: () => legal().map((i) => String(i + 1)),
    play: (key) => {
      pos = Number(key) - 1;
      trail.push(pos);
      if (pos === targets[stage]) stage++;
    },
    info: () => `♞ ${pos + 1} → ⚑ ${(targets[stage] ?? pos) + 1}   ${stage}/4`,
    won: () => stage === 4,
    lost: () => !legal().length && stage < 4,
  };
}
function stack(): SpatialGame {
  const layers = [{ x: 1, w: 2 }];
  let start = performance.now(),
    miss = false;
  function center() {
    return 1 + 1.55 * Math.sin((performance.now() - start) / 520);
  }
  return {
    animate: true,
    blocks: () => [
      ...layers.map((v, i) => box(v.x, 1, i * 0.5, i % 2 ? mint : sea, '', v.w, 1.5, 0.5)),
      box(center(), 1, layers.length * 0.5, gold, '↓', layers[layers.length - 1].w, 1.5, 0.5),
    ],
    actions: () => ['▼'],
    play: () => {
      const old = layers[layers.length - 1],
        x = center(),
        width = old.w - Math.abs(x - old.x);
      if (width <= 0.01) {
        miss = true;
        return;
      }
      layers.push({ x: (old.x + x) / 2, w: width });
      start = performance.now();
    },
    info: () => `▤ ${layers.length - 1}/6`,
    won: () => layers.length === 7,
    lost: () => miss,
  };
}
export const creators = {
  'tower-transfer': hanoi,
  'lunar-descent': lander,
  'glacier-slide': glacier,
  'die-stamps': die,
  'fossil-strata': dig,
  'gear-cascade': gears,
  'skyline-carver': skyline,
  'torque-lab': lever,
  'knight-islands': knight,
  'stack-dock': stack,
};
export type SpatialSlug = keyof typeof creators;
