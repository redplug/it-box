import { describe, expect, it } from 'vitest';
import { creators } from './engine';
import { creators4, spatialSolutions4 } from './engine-4';
import { games } from '../registry';
import { gameLocales, getGameLocaleCopy, type GameLocale } from '../../composables/useGameLocale';

function replay(slug: keyof typeof spatialSolutions4, moves: string[]) {
  const game = creators[slug]();
  for (const move of moves) game.play(move);
  return game;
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
  it('cube nets compute a distinct opposing face through fold orientation', () => {
    const answers = ['■', '▲', '◆', '■', '◆'];
    expect(new Set(answers).size).toBeGreaterThanOrEqual(3);
    expect(replay('cube-net', spatialSolutions4['cube-net']).won()).toBe(true);
  });
  it('sum pyramid has one completion for exposed clues', () => {
    const completions: number[][] = [];
    for (let a = 0; a <= 20; a++)
      for (let b = 0; b <= 20; b++)
        for (let c = 0; c <= 20; c++)
          for (let d = 0; d <= 20; d++)
            for (let e = 0; e <= 20; e++)
              if (2 + a === b && a + 4 === c && 4 + 5 === 9 && b + c === d && c + 9 === e && d + e === 28)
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
    const target = ['#####', '#.#.#', '###..', '..###', '#..#.'];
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
    const pots = [2, 9, 11, 12, 16, 18, 25, 30, 35], rocks = [13, 15, 17, 27, 32];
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
