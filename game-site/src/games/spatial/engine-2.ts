import { box, tiles, type SpatialGame } from './engine-shared';

const colors = ['#e47b85', '#f1bb61', '#77cfa7', '#6881a3'];

function laser(): SpatialGame {
  const state = [0, 1, 0];
  const symbols = ['|', '/', '━'];
  const trace = () => {
    const segments: ReturnType<typeof box>[] = [];
    let hit = false;
    for (let i = 0; i < 3; i++) {
      const startX = i;
      segments.push(box(startX + 0.35, 1, 0.28, '#f6df77', '', 0.34, 0.12, 0.12));
      segments.push(box(startX + 0.72, 1, 0.28, '#f6df77', '', 0.34, 0.12, 0.12));
      const mode = state[i];
      if (mode === 0) return { segments, hit };
      if (mode === 1) {
        segments.push(box(i + 1, 0.65, 0.28, '#f6df77', '', 0.12, 0.34, 0.12));
        segments.push(box(i + 1, 0.28, 0.28, '#f6df77', '', 0.12, 0.34, 0.12));
        return { segments, hit };
      }
    }
    segments.push(box(3.35, 1, 0.28, '#f6df77', '', 0.34, 0.12, 0.12));
    segments.push(box(3.65, 1, 0.28, '#f6df77', '', 0.34, 0.12, 0.12));
    hit = true;
    return { segments, hit };
  };
  return {
    blocks: () => {
      const { segments } = trace();
      return [
        ...tiles(4, (i, x, y) => [box(x, y, 0, '#387d91', '')]),
        box(0, 1, 0.25, '#d95d52', '◉', 0.48, 0.48, 0.48),
        box(4, 1, 0, '#f1bb61', '◎', 0.9, 0.9, 0.65),
        ...segments,
        ...state.map((v, i) => box(i + 1, 1, 0.42, colors[v], 'ABC'[i] + symbols[v], 0.82, 0.82, 0.42)),
      ];
    },
    actions: () => ['A', 'B', 'C'],
    play: k => {
      const i = 'ABC'.indexOf(k);
      if (i >= 0) state[i] = (state[i] + 1) % 3;
    },
    won: () => trace().hit,
    info: () => `◉ → ◎   ${state.map((v, i) => 'ABC'[i] + symbols[v]).join(' ')}`,
  };
}
function peg(): SpatialGame {
  const points = Array.from({ length: 4 }, (_, r) => Array.from({ length: r + 1 }, (_, c) => [r, c] as const)).flat();
  const jumps = [[0,3,1],[0,5,2],[1,6,3],[1,8,4],[2,7,4],[2,9,5],[3,0,1],[3,5,4],[5,0,2],[5,3,4],[6,1,3],[6,8,7],[7,2,4],[7,9,8],[8,1,4],[8,6,7],[9,2,5],[9,7,8]];
  let pegs = Array.from({ length: 10 }, (_, i) => i !== 1), from = -1;
  const legal = () => jumps.some(([a, b, m]) => pegs[a] && pegs[m] && !pegs[b]);
  return { blocks: () => points.flatMap(([r, c], i) => { const x = c - r / 2; return [box(x, r, 0, '#387d91', '', 0.9, 0.9, 0.18), ...(pegs[i] ? [box(x, r, 0.18, i === from ? '#f1bb61' : '#77cfa7', String(i + 1), 0.68, 0.68, 0.65)] : [])]; }), actions: () => Array.from({ length: 10 }, (_, i) => String(i + 1)), play: k => { const i = +k - 1; if (from < 0) { if (pegs[i]) from = i; } else { const jump = jumps.find(([a, b]) => a === from && b === i); if (jump && legal()) { pegs[jump[0]] = pegs[jump[2]] = false; pegs[jump[1]] = true; } from = -1; } }, won: () => pegs.filter(Boolean).length === 1, lost: () => pegs.filter(Boolean).length > 1 && !legal(), info: () => `● ${pegs.filter(Boolean).length} · ${from < 0 ? '—' : from + 1}` };
}
function nim(): SpatialGame {
  const piles = [3, 4, 5]; let playerWon = false, aiWon = false;
  function moveAi() { const xor = piles[0] ^ piles[1] ^ piles[2]; if (xor) { const i = piles.findIndex(v => (v ^ xor) < v); piles[i] ^= xor; } else { const i = piles.findIndex(v => v > 0); if (i >= 0) piles[i]--; } aiWon = piles.every(v => !v); }
  return { blocks: () => piles.flatMap((n, i) => Array.from({ length: n }, (_, j) => box(i * 1.5, 1, j * 0.3, colors[i], 'ABC'[i], 0.8, 0.8, 0.28))), actions: () => piles.flatMap((n, i) => Array.from({ length: n }, (_, j) => 'ABC'[i] + (j + 1))), play: k => { const i = 'ABC'.indexOf(k[0]), n = +k.slice(1); if (playerWon || aiWon || i < 0 || n <= 0 || n > piles[i]) return; piles[i] -= n; if (piles.every(v => !v)) playerWon = true; else moveAi(); }, won: () => playerWon, lost: () => aiWon, info: () => `A${piles[0]} B${piles[1]} C${piles[2]} · ${playerWon ? '✓ 🙂' : aiWon ? '✓ 🤖' : '▶ 🙂'}` };
}
function ferry(): SpatialGame {
  let side = [0, 0, 0, 0], farmer = 0, done = false;
  const names = ['🐺', '🐐', '🥬'];
  return { blocks: () => [0, 1].flatMap(b => [box(b * 4, 1, 0, '#387d91', '', 3.8, 3, 0.2), ...side.flatMap((s, i) => s === b ? [box(b * 4 - 1.25 + i * 0.8, 1, 0.25, i === 3 ? '#f1bb61' : colors[i], i === 3 ? '⚑' : names[i], 0.62, 0.62, 0.55)] : []), ...(farmer === b ? [box(b * 4 + 0.1, 1, 0.24, '#f6df77', '⛵', 0.52, 0.52, 0.4)] : [])]), actions: () => [...names, '⛵'], play: k => { const i = names.indexOf(k); if (i >= 0 && side[i] !== farmer) return; const to = 1 - farmer; if (i >= 0) side[i] = to; farmer = to; side[3] = to; const unattended = side.slice(0, 3).filter(s => s !== farmer); if ((side[0] === side[1] && unattended.includes(side[0])) || (side[1] === side[2] && unattended.includes(side[1]))) done = true; }, won: () => side.slice(0, 3).every(s => s === 1), lost: () => done, info: () => `${farmer ? '→' : '←'} · 🐺${side[0] ? '→' : '←'} 🐐${side[1] ? '→' : '←'} 🥬${side[2] ? '→' : '←'}` };
}
function flood(): SpatialGame {
  const grid = Array.from({ length: 36 }, (_, i) => Math.min(3, (i % 6 + Math.floor(i / 6)))); let moves = 0, current = grid[0];
  function fill(target: number) { const seen = new Set([0]), stack = [0]; while (stack.length) { const i = stack.pop()!; for (const n of [i % 6 ? i - 1 : -1, i % 6 < 5 ? i + 1 : -1, i >= 6 ? i - 6 : -1, i < 30 ? i + 6 : -1]) if (n >= 0 && !seen.has(n) && (grid[n] === current || grid[n] === target)) { seen.add(n); stack.push(n); } } return seen; }
  const actionColors = { R: colors[0], Y: colors[1], G: colors[2], B: colors[3] };
  return { blocks: () => tiles(6, (i, x, y) => [box(x, y, 0, colors[grid[i]], '', 0.96, 0.96, 0.2)]), actions: () => ['R', 'Y', 'G', 'B'], actionColor: key => actionColors[key as keyof typeof actionColors], play: k => { const c = { R: 0, Y: 1, G: 2, B: 3 }[k as 'R' | 'Y' | 'G' | 'B']; if (c === undefined || c === current) return; const region = fill(c); current = c; for (const i of region) grid[i] = c; moves++; }, won: () => grid.every(v => v === current), lost: () => moves >= 10 && !grid.every(v => v === current), info: () => `⟳ ${moves}/10 · ${'RYGB'[current]}` };
}
function jugs(): SpatialGame {
  const cap = [8, 5, 3], water = [8, 0, 0]; const pairs = cap.flatMap((_, a) => cap.map((_, b) => [a, b] as const).filter(([a, b]) => a !== b));
  return { blocks: () => water.map((v, i) => [box(i * 1.4, 1, 0, '#6881a3', '', 0.9, 0.9, 1.8), ...(v ? [box(i * 1.4, 1, 0.06, '#47b7d2', String(v), 0.68, 0.68, 1.65 * v / cap[i])] : []), box(i * 1.4, 1, 0, 'transparent', `${'ABC'[i]}${v}/${cap[i]}`, 1.02, 1.02, 1.82)]).flat(), actions: () => pairs.map(([a, b]) => `${'ABC'[a]}→${'ABC'[b]}`), play: k => { const [a, b] = pairs.find(([a, b]) => `${'ABC'[a]}→${'ABC'[b]}` === k) ?? [-1, -1]; if (a < 0) return; const n = Math.min(water[a], cap[b] - water[b]); water[a] -= n; water[b] += n; }, won: () => water.includes(4), info: () => `🎯 4L · A${water[0]} B${water[1]} C${water[2]}` };
}
function ridge(): SpatialGame {
  const h = Array.from({ length: 25 }, (_, i) => i < 5 ? i : 0); let pos = 0;
  const dirs = { '↑': -5, '→': 1, '↓': 5, '←': -1 };
  const actions = () => Object.entries(dirs).filter(([d, step]) => { const n = pos + step; return n >= 0 && n < 25 && (d !== '→' || pos % 5 < 4) && (d !== '←' || pos % 5 > 0) && Math.abs(h[n] - h[pos]) <= 1; }).map(([d]) => d);
  return { blocks: () => tiles(5, (i, x, y) => [box(x, y, 0, i === 4 ? '#f1bb61' : '#387d91', String(h[i]), 0.96, 0.96, 0.15), ...Array.from({ length: h[i] }, (_, z) => box(x, y, 0.15 + z * 0.22, '#6881a3', '', 0.7, 0.7, 0.22)), ...(i === pos ? [box(x, y, 0.3 + h[i] * 0.22, '#77cfa7', '◆', 0.66, 0.66, 0.55)] : [])]), actions, play: k => { if (actions().includes(k)) pos += dirs[k as keyof typeof dirs]; }, won: () => pos === 4, info: () => `⛰ ${h[pos]}/5` };
}
function cannon(): SpatialGame {
  let angle = 45, power = 30, shots = 0, hit = false; let arc: [number, number][] = [];
  let landed = 0;
  return { blocks: () => [...Array.from({ length: 6 }, (_, i) => box(i, 2, 0, '#387d91', '', 0.9, 0.9, 0.16)), box(5, 2, 0.2, '#f1bb61', '◎', 0.9, 0.9, 0.42), ...arc.map(([x, y]) => box(x, 2 - y / 20, 0.35, '#f6df77', '·', 0.13, 0.13, 0.13)), ...(shots ? [box(Math.min(5, landed / 20), 2, 0.22, '#e47b85', '◆', 0.35, 0.35, 0.35)] : [])], actions: () => ['∠+', '∠-', 'P+', 'P-', '🔥'], play: k => { if (k === '∠+') angle = Math.min(80, angle + 5); else if (k === '∠-') angle = Math.max(10, angle - 5); else if (k === 'P+') power += 2; else if (k === 'P-') power = Math.max(2, power - 2); else if (k === '🔥') { shots++; const range = power * power * Math.sin(2 * angle * Math.PI / 180) / 10; landed = range; arc = Array.from({ length: 8 }, (_, i) => [range * i / 7 / 20, Math.sin(angle * Math.PI / 180) * range * i / 7 * (1 - i / 7)]); hit = Math.abs(range - 100) <= 3; } }, won: () => hit, lost: () => shots >= 5 && !hit, info: () => `∠${angle}° P${power} · ↦ ${Math.round(landed)}/100 · 🔥 ${shots}/5` };
}
function sort(): SpatialGame {
  const tubes = [['R', 'G', 'R'], ['G', 'R', 'G'], [], []] as string[][]; let selected = -1;
  return { blocks: () => tubes.flatMap((t, i) => [box(i * 1.15, 1, 0, selected === i ? '#f1bb61' : 'transparent', '', 0.9, 0.9, 1.45), ...t.map((v, j) => box(i * 1.15, 1, 0.2 + j * 0.38, v === 'R' ? '#e47b85' : '#77cfa7', v, 0.68, 0.68, 0.35))]), actions: () => ['1', '2', '3', '4'], play: k => { const i = +k - 1; if (selected < 0) { if (tubes[i].length) selected = i; } else { const src = tubes[selected], dst = tubes[i], ball = src[src.length - 1]; if (i !== selected && dst.length < 3 && (!dst.length || dst[dst.length - 1] === ball)) dst.push(src.pop()!); selected = -1; } }, won: () => tubes.filter(t => t.length).every(t => t.length === 3 && t.every(v => v === t[0])), info: () => `◉ ${selected < 0 ? '—' : selected + 1} · 3` };
}
function pipe(): SpatialGame {
  const kinds: ('I' | 'L')[] = [
    'I', 'L', 'I', 'L',
    'L', 'L', 'L', 'I',
    'I', 'L', 'I', 'L',
    'L', 'I', 'L', 'I',
  ];
  const turns = [
    0, 0, 1, 2,
    1, 3, 1, 0,
    0, 2, 1, 3,
    0, 1, 2, 0,
  ];
  const openings = (i: number) => {
    const r = turns[i] % 4;
    if (kinds[i] === 'I') return r % 2 === 0 ? [0, 2] : [1, 3];
    return [r, (r + 1) % 4];
  };
  const glyph = (i: number) => {
    const r = turns[i] % 4;
    return kinds[i] === 'I' ? (r % 2 === 0 ? '┃' : '━') : ['┗', '┏', '┓', '┛'][r];
  };
  const deltas = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ];
  const wetSet = () => {
    const seen = new Set<number>([0]);
    const queue = [0];
    for (let q = 0; q < queue.length; q++) {
      const u = queue[q];
      const ux = u % 4;
      const uy = Math.floor(u / 4);
      for (const dir of openings(u)) {
        const vx = ux + deltas[dir][0];
        const vy = uy + deltas[dir][1];
        if (vx < 0 || vx >= 4 || vy < 0 || vy >= 4) continue;
        const v = vy * 4 + vx;
        if (!seen.has(v) && openings(v).includes((dir + 2) % 4)) {
          seen.add(v);
          queue.push(v);
        }
      }
    }
    return seen;
  };
  return {
    blocks: () => {
      const wet = wetSet();
      return tiles(4, (i, x, y) => [
        box(
          x,
          y,
          0,
          i === 0 ? '#f1bb61' : i === 15 ? '#e47b85' : wet.has(i) ? '#47b7d2' : '#6881a3',
          `${i + 1} ${i === 0 ? '◉' : i === 15 ? '◎' : ''} ${glyph(i)}`,
          0.94,
          0.94,
          0.2,
        ),
      ]);
    },
    actions: () => Array.from({ length: 16 }, (_, i) => String(i + 1)),
    play: k => {
      const i = +k - 1;
      if (i >= 0 && i < 16) turns[i] = (turns[i] + 1) % 4;
    },
    won: () => wetSet().has(15),
    info: () => `◉ → ◎ · ${wetSet().size}/16`,
  };
}

export const creators2 = { 'laser-relay': laser, 'peg-jump': peg, 'pyramid-nim': nim, 'river-ferry': ferry, 'flood-tiles': flood, 'water-jugs': jugs, 'ridge-climb': ridge, 'cannon-arc': cannon, 'ball-sort': sort, 'pipe-link': pipe };
export const spatialSolutions: Record<keyof typeof creators2, string[]> = {
  'laser-relay': ['A', 'A', 'B', 'C', 'C'], 'peg-jump': ['7','2','1','4','6','1','4','6','10','3','1','6','8','10','10','3'], 'pyramid-nim': ['A2', 'C1', 'C1', 'C1', 'C1', 'C1'],
  'river-ferry': ['🐐', '⛵', '🐺', '🐐', '🥬', '⛵', '🐐'], 'flood-tiles': ['Y', 'G', 'B'],
  'water-jugs': ['A→B', 'B→C', 'C→A', 'B→C', 'A→B', 'B→C'], 'ridge-climb': ['→', '→', '→', '→'],
  'cannon-arc': ['P+', '🔥'], 'ball-sort': ['1', '3', '1', '4', '1', '3', '2', '4', '2', '3', '2', '4'], 'pipe-link': ['1', '2', '2', '6', '7', '11', '15', '15', '16'],
};
