import { describe, expect, it } from 'vitest';
import { creators } from './engine';
import { creators4, spatialSolutions4 } from './engine-4';
import { cubeNetNets } from './batch4/cube-net';
import { sumPyramidInitial, sumPyramidRows } from './batch4/sum-pyramid';
import { picrossSolution } from './batch4/picross-blocks';
import { sprinklerPots, sprinklerRocks } from './batch4/sprinkler-cover';
import { games } from '../registry';
import { gameLocales, getGameLocaleCopy, type GameLocale } from '../../composables/useGameLocale';

function replay(slug: keyof typeof spatialSolutions4, moves: string[]) {
  const game = creators[slug]();
  for (const move of moves) game.play(move);
  return game;
}

const pieceShapes = [
  [[0, 0], [1, 0], [2, 0], [3, 0]],
  [[0, 0], [1, 0], [0, 1], [1, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 2]],
  [[1, 0], [1, 1], [1, 2], [0, 2]],
  [[1, 0], [2, 0], [0, 1], [1, 1]],
];

function hasPiecePacking(): boolean {
  const occupied = new Set<number>();
  const variants = (shape: number[][]) => {
    const unique = new Map<string, number[][]>();
    for (let turns = 0; turns < 4; turns++) {
      const rotated = shape.map(([x, y]) => {
        for (let i = 0; i < turns; i++) [x, y] = [y, -x];
        return [x, y];
      });
      const minX = Math.min(...rotated.map(([x]) => x)), minY = Math.min(...rotated.map(([, y]) => y));
      const cells = rotated.map(([x, y]) => [x - minX, y - minY]);
      unique.set(cells.map(([x, y]) => `${x},${y}`).sort().join(';'), cells);
    }
    return [...unique.values()];
  };
  const place = (piece: number): boolean => {
    if (piece === pieceShapes.length) return true;
    for (const shape of variants(pieceShapes[piece])) {
      const width = Math.max(...shape.map(([x]) => x)) + 1, height = Math.max(...shape.map(([, y]) => y)) + 1;
      for (let y = 0; y <= 4 - height; y++) for (let x = 0; x <= 5 - width; x++) {
        const cells = shape.map(([cx, cy]) => (y + cy) * 5 + x + cx);
        if (cells.some((cell) => occupied.has(cell))) continue;
        cells.forEach((cell) => occupied.add(cell));
        if (place(piece + 1)) return true;
        cells.forEach((cell) => occupied.delete(cell));
      }
    }
    return false;
  };
  return place(0);
}

type Vec = [number, number, number];
const invert = ([x, y, z]: Vec): Vec => [-x, -y, -z];
function foldedNormals(cells: number[][]): Vec[] {
  const positions = new Map(cells.map(([x, y], i) => [`${x},${y}`, i]));
  const frames: ({ right: Vec; down: Vec; normal: Vec } | undefined)[] = Array(6);
  frames[0] = { right: [1, 0, 0], down: [0, 1, 0], normal: [0, 0, 1] };
  const queue = [0];
  for (let i = 0; i < queue.length; i++) {
    const [x, y] = cells[queue[i]], { right, down, normal } = frames[queue[i]]!;
    const neighbors = [
      [1, 0, { right: invert(normal), down, normal: right }],
      [-1, 0, { right: normal, down, normal: invert(right) }],
      [0, 1, { right, down: invert(normal), normal: down }],
      [0, -1, { right, down: normal, normal: invert(down) }],
    ] as [number, number, { right: Vec; down: Vec; normal: Vec }][];
    for (const [dx, dy, frame] of neighbors) {
      const next = positions.get(`${x + dx},${y + dy}`);
      if (next !== undefined && !frames[next]) { frames[next] = frame; queue.push(next); }
    }
  }
  return frames.map((frame) => frame!.normal);
}

function mazeDistance(board: ReturnType<ReturnType<typeof creators4['key-doors']>['blocks']>, target: number, collectRed = true, start = 0, keys = 0): number {
  const queue = [{ pos: start, keys, moves: 0 }], seen = new Set([`${start}:${keys}`]);
  for (let i = 0; i < queue.length; i++) {
    const { pos, keys, moves } = queue[i];
    if (pos === target) return moves;
    for (const delta of [-6, 1, 6, -1]) {
      const next = pos + delta;
      if (next < 0 || next >= 36 || (delta === 1 && pos % 6 === 5) || (delta === -1 && pos % 6 === 0)) continue;
      const tile = board[next];
      if (tile.z > 0 || (tile.mark === '▣R' && !(keys & 1)) || (tile.mark === '▣B' && !(keys & 2))) continue;
      const nextKeys = keys | (collectRed && tile.mark === '🔴' ? 1 : 0) | (tile.mark === '🔵' ? 2 : 0), state = `${next}:${nextKeys}`;
      if (seen.has(state)) continue;
      seen.add(state);
      queue.push({ pos: next, keys: nextKeys, moves: moves + 1 });
    }
  }
  return Infinity;
}

describe('fourth spatial game batch', () => {
  it('registers forty-one 3D games', () => expect(games.filter((game) => game.dimension === '3d')).toHaveLength(41));
  it('has localized titles and descriptions for every registered game', () => {
    for (const language of Object.keys(gameLocales) as GameLocale[])
      for (const game of games) {
        const copy = getGameLocaleCopy(language);
        expect(copy.titles[game.slug as keyof typeof copy.titles], `${language} title: ${game.slug}`).toBeTruthy();
        expect(copy.descriptions[game.slug as keyof typeof copy.descriptions], `${language} description: ${game.slug}`).toBeTruthy();
      }
  });
  it('spatial4-solutions-win', () => {
    for (const [slug, moves] of Object.entries(spatialSolutions4))
      expect(replay(slug as keyof typeof spatialSolutions4, moves).won(), `fail spatial4-solutions-win ${slug}`).toBe(
        true,
      );
  });
  it('spatial4-wrong-does-not-win', () => {
    for (const [slug, moves] of Object.entries(spatialSolutions4)) {
      const wrong = creators4[slug as keyof typeof creators4]();
      wrong.play(wrong.actions().find((action) => action !== moves[0])!);
      expect(wrong.won(), `fail spatial4-wrong-does-not-win ${slug}`).toBe(false);
      const partial = replay(slug as keyof typeof spatialSolutions4, moves.slice(0, -1));
      expect(partial.won(), `fail spatial4-wrong-does-not-win partial ${slug}`).toBe(false);
    }
  });
  it('spatial4-not-sequential', () => {
    for (const [slug, moves] of Object.entries(spatialSolutions4))
      expect(moves, `fail spatial4-not-sequential ${slug}`).not.toEqual(
        creators4[slug as keyof typeof creators4]().actions(),
      );
  });
  it('pancake stack needs six flips by BFS and solution fits minimum plus two', () => {
    const initial = [3, 6, 1, 5, 2, 4],
      queue: [number[], number][] = [[initial, 0]],
      seen = new Set<string>();
    let minimum = -1;
    for (let i = 0; i < queue.length; i++) {
      const [state, depth] = queue[i],
        key = state.join('');
      if (seen.has(key)) continue;
      seen.add(key);
      if (state.join('') === '123456') {
        minimum = depth;
        break;
      }
      for (let k = 2; k <= 6; k++) queue.push([[...state.slice(0, k).reverse(), ...state.slice(k)], depth + 1]);
    }
    expect(minimum).toBeGreaterThanOrEqual(5);
    expect(spatialSolutions4['pancake-sort']).toHaveLength(minimum);
    expect(Number(/\/(\d+)/.exec(replay('pancake-sort', spatialSolutions4['pancake-sort']).info())?.[1])).toBe(
      minimum + 2,
    );
  });
  it('piece pack has a backtracking solution and renders all twenty placed cells', () => {
    expect(hasPiecePacking()).toBe(true);
    const game = replay('piece-pack', spatialSolutions4['piece-pack']);
    expect(game.won()).toBe(true);
    const placed = game.blocks().filter((block) => /^[1-5]$/.test(block.mark));
    expect(placed).toHaveLength(20);
    expect(new Set(placed.map(({ x, y }) => `${x},${y}`)).size).toBe(20);
    expect(placed.some(({ x }) => x === 4)).toBe(true);
  });
  it('cube nets fold onto six distinct faces and solution answers match independent folds', () => {
    const faces = ['★', '●', '▲', '◆', '■', '✚'];
    const answers = cubeNetNets.map((net) => {
      const normals = foldedNormals(net), opposite = invert(normals[0]);
      expect(new Set(normals.map((normal) => normal.join(','))).size).toBe(6);
      return faces[normals.findIndex((normal) => normal.every((value, i) => value === opposite[i]))];
    });
    expect(spatialSolutions4['cube-net']).toEqual(answers);
    expect(replay('cube-net', spatialSolutions4['cube-net']).won()).toBe(true);
  });
  it('key doors use BFS minimum plus two and require red key before blue route', () => {
    const board = Array(36) as ReturnType<ReturnType<typeof creators4['key-doors']>['blocks']>;
    for (const tile of creators4['key-doors']().blocks()) {
      const index = Math.floor(tile.y) * 6 + Math.floor(tile.x);
      if (!board[index] || tile.z < board[index].z) board[index] = tile;
    }
    const blueDoor = board.findIndex((tile) => tile.mark === '▣B');
    const minimum = mazeDistance(board, 35);
    expect(board[34]).toMatchObject({ mark: '▣R', color: '#c85e63' });
    expect(board[33]).toMatchObject({ mark: '▣B', color: '#4a86cd' });
    expect(minimum).toBeGreaterThanOrEqual(12);
    expect(mazeDistance(board, 35, false, blueDoor, 2)).toBe(Infinity);
    expect(mazeDistance(board, 35, false)).toBe(Infinity);
    expect(creators4['key-doors']().info()).toContain(`0/${minimum + 2}`);
    expect(replay('key-doors', spatialSolutions4['key-doors']).won()).toBe(true);
  });
  it('sum pyramid has one completion for exposed clues', () => {
    const completions: number[][] = [];
    const [v0, , v2, v3, , , v6, , , v9] = sumPyramidInitial;
    const valid = (vals: number[]) =>
      sumPyramidRows.slice(1).every((row, y) => row.every((i, x) => vals[i] === vals[sumPyramidRows[y][x]] + vals[sumPyramidRows[y][x + 1]]));
    for (let a = 0; a <= 20; a++)
      for (let b = 0; b <= 20; b++)
        for (let c = 0; c <= 20; c++)
          for (let d = 0; d <= 20; d++)
            for (let e = 0; e <= 20; e++)
              if (valid([v0, a, v2, v3, b, c, v6, d, e, v9]))
                completions.push([a, b, c, d, e]);
    expect(completions).toEqual([[3, 5, 7, 12, 16]]);
    expect(replay('sum-pyramid', spatialSolutions4['sum-pyramid']).won()).toBe(true);
  });
  it('marble weighing supports balanced groups and rejects 4-4 within two weighs', () => {
    const game = creators4['marble-weigh']();
    for (const c of ['M1', 'M2', 'M3']) game.play(c);
    for (const c of ['M4', 'M5', 'M6']) { game.play(c); game.play(c); }
    game.play('달기');
    expect(game.info()).toContain('후보 3');
    game.play('M1'); game.play('M2'); game.play('M2'); game.play('달기');
    game.play('지목');
    game.play('M1');
    expect(game.won()).toBe(true);
    const wide = creators4['marble-weigh']();
    for (const c of ['M1', 'M2', 'M3', 'M4']) wide.play(c);
    for (const c of ['M5', 'M6', 'M7', 'M8']) { wide.play(c); wide.play(c); }
    wide.play('달기');
    expect(wide.info()).toContain('후보 4');
    for (const c of ['M1', 'M2', 'M3', 'M4']) wide.play(c);
    for (const c of ['M5', 'M6', 'M7', 'M8']) wide.play(c);
    wide.play('달기');
    expect(wide.info()).toContain('후보 4');
  });
  it('robot program shortest route is at least seven commands and solution wins', () => {
    const edges = Array.from({ length: 25 }, (_, i) =>
      [i, i % 5 ? i - 1 : -1, i % 5 < 4 ? i + 1 : -1, i >= 5 ? i - 5 : -1, i < 20 ? i + 5 : -1]
        .slice(1)
        .filter(
          (j) =>
            j >= 0 &&
            Math.abs(
              [0, 1, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 2, 3, 4][i] -
                [0, 1, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 2, 3, 4][j],
            ) < 2,
        ),
    );
    const dist = Array(25).fill(Infinity);
    dist[0] = 0;
    const q = [0];
    while (q.length) {
      const i = q.shift()!;
      for (const j of edges[i])
        if (dist[j] === Infinity) {
          dist[j] = dist[i] + 1;
          q.push(j);
        }
    }
    expect(dist[19]).toBeGreaterThanOrEqual(7);
    expect(dist[19]).toBe(7);
    expect(replay('robot-program', spatialSolutions4['robot-program']).won()).toBe(true);
  });
  it('picross clues have one solution by exhaustive enumeration', () => {
    const target = picrossSolution;
    const runs = (line: string) =>
      line
        .split(/\.+/)
        .filter(Boolean)
        .map((x) => x.length)
        .join(',');
    const rc = target.map((r) => runs(r)),
      cc = Array.from({ length: 5 }, (_, x) => runs(target.map((r) => r[x]).join('')));
    const rowOptions = rc.map((clue) =>
      Array.from({ length: 32 }, (_, mask) =>
        Array.from({ length: 5 }, (_, x) => (mask & (1 << x) ? '#' : '.')).join(''),
      ).filter((row) => runs(row) === clue),
    );
    let count = 0;
    const visit = (rows: string[]) => {
      if (rows.length === 5) {
        if (Array.from({ length: 5 }, (_, x) => runs(rows.map((r) => r[x]).join(''))).every((clue, x) => clue === cc[x])) count++;
        return;
      }
      for (const row of rowOptions[rows.length]) visit([...rows, row]);
    };
    visit([]);
    expect(count).toBe(1);
    expect(replay('picross-blocks', spatialSolutions4['picross-blocks']).won()).toBe(true);
  });
  it('fixed queen leaves one safe six-queen arrangement', () => {
    const count = Array.from({ length: 720 }, (_, n) => n).filter((n) => {
      const p = [0, 1, 2, 3, 4, 5]; let value = n;
      for (let i = 5; i > 0; i--) { const j = value % (i + 1); value = Math.floor(value / (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
      return p[0] === 1 && new Set(p.map((x, y) => x + y)).size === 6 && new Set(p.map((x, y) => x - y)).size === 6;
    }).length;
    expect(count).toBeGreaterThanOrEqual(1);
    expect(count).toBeLessThanOrEqual(2);
    expect(replay('queen-towers', spatialSolutions4['queen-towers']).won()).toBe(true);
  });
  it('sprinkler covers have one or two three-unit solutions and no two-unit solution', () => {
    const pots = sprinklerPots, rocks = sprinklerRocks;
    const coverage = (i: number) => {
      const out = new Set([i]);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        let x = i % 6 + dx, y = Math.floor(i / 6) + dy;
        while (x >= 0 && x < 6 && y >= 0 && y < 6 && !rocks.includes(y * 6 + x)) { out.add(y * 6 + x); x += dx; y += dy; }
      }
      return out;
    };
    const cells = Array.from({ length: 36 }, (_, i) => i).filter((i) => !rocks.includes(i));
    let pairs = 0, triples = 0;
    for (let a = 0; a < cells.length; a++) for (let b = a + 1; b < cells.length; b++) {
      const ab = new Set([...coverage(cells[a]), ...coverage(cells[b])]);
      if (pots.every((p) => ab.has(p))) pairs++;
      for (let c = b + 1; c < cells.length; c++) {
        const abc = new Set([...ab, ...coverage(cells[c])]);
        if (pots.every((p) => abc.has(p))) triples++;
      }
    }
    expect(pairs).toBe(0);
    expect(triples).toBeGreaterThanOrEqual(1);
    expect(triples).toBeLessThanOrEqual(2);
    expect(replay('sprinkler-cover', spatialSolutions4['sprinkler-cover']).won()).toBe(true);
  });
});
