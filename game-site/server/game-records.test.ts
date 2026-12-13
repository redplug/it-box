import { describe, expect, it } from 'vitest';
import { keys, submitScore } from './game-records.js';

function createFakeDb() {
  const lists = new Map<string, string[]>();
  const strings = new Map<string, string>();
  const zsets = new Map<string, Map<string, number>>();
  const limits = new Map<string, number>();

  return async (command: unknown[]) => {
    const [op, ...args] = command;
    if (op !== 'EVAL') throw new Error(`Unsupported op: ${String(op)}`);
    const [, , boardKey, playerKey, limitKey, rankKey, entryJson, lowerArg, rankArg] = args as string[];
    const rows = [...(lists.get(boardKey) ?? [])];
    const entry = JSON.parse(entryJson);

    const rankInfo = (score: number) => {
      const z = zsets.get(rankKey) ?? new Map<string, number>();
      let better = 0;
      for (const s of z.values()) {
        if (lowerArg === '1' ? s < score : s > score) better++;
      }
      return [1 + better, z.size] as const;
    };

    for (const row of rows) {
      const item = JSON.parse(row);
      if (item.id === entry.id) {
        if (!strings.has(playerKey)) strings.set(playerKey, item.name);
        if (rankArg === '1') {
          const [rank, total] = rankInfo(item.score);
          return [1, rows, strings.get(playerKey) ?? null, rank, total];
        }
        return [1, rows, strings.get(playerKey) ?? null];
      }
    }

    const attempts = (limits.get(limitKey) ?? 0) + 1;
    limits.set(limitKey, attempts);
    if (attempts > 12) return [-1, rows];

    strings.set(playerKey, entry.name);
    let rank: number | undefined;
    let total: number | undefined;
    if (rankArg === '1') {
      let z = zsets.get(rankKey);
      if (!z) {
        z = new Map();
        zsets.set(rankKey, z);
      }
      if (!z.has(entry.id)) z.set(entry.id, entry.score);
      [rank, total] = rankInfo(entry.score);
    }

    let pos = rows.length;
    for (let i = 0; i < rows.length; i++) {
      const item = JSON.parse(rows[i]);
      if ((lowerArg === '1' && entry.score < item.score)
        || (lowerArg === '0' && entry.score > item.score)
        || (entry.score === item.score && entry.createdAt < item.createdAt)) {
        pos = i;
        break;
      }
    }
    if (pos >= 10) {
      return rankArg === '1' ? [0, rows, entry.name, rank, total] : [0, rows, entry.name];
    }
    rows.splice(pos, 0, entryJson);
    if (rows.length > 10) rows.pop();
    lists.set(boardKey, rows);
    return rankArg === '1' ? [1, rows, entry.name, rank, total] : [1, rows, entry.name];
  };
}

describe('game-records all-time rank', () => {
  it('tracks outside-top-10 rank, ties, and duplicate submissions without altering non-rank games', async () => {
    const db = createFakeDb();
    const storage = keys('development');
    const rule = { unit: 'ms', min: 0, max: 600000, rank: true };

    for (let i = 0; i < 10; i++) {
      const res = await submitScore(db, storage, `p${i}`, 'tightrope', rule, {
        id: `id-${i}`, name: `P${i}`, comment: '', score: 1000 + i * 100, createdAt: `2026-01-01T00:00:0${i}.000Z`,
      });
      expect(res.ranked).toBe(true);
    }

    const outside = await submitScore(db, storage, 'p-out', 'tightrope', rule, {
      id: 'id-out', name: 'Out', comment: '', score: 500, createdAt: '2026-01-01T00:01:00.000Z',
    });
    expect(outside.ranked).toBe(false);
    expect(outside.rank).toBe(11);
    expect(outside.total).toBe(11);

    const tieEntry = {
      id: 'id-tie', name: 'Tie', comment: '', score: 1500, createdAt: '2026-01-01T00:02:00.000Z',
    };
    const tie = await submitScore(db, storage, 'p-tie', 'tightrope', rule, tieEntry);
    expect(tie.rank).toBe(5);
    expect(tie.total).toBe(12);

    const dup = await submitScore(db, storage, 'p-tie', 'tightrope', rule, tieEntry);
    expect(dup.rank).toBe(5);
    expect(dup.total).toBe(12);

    const nonRank = await submitScore(db, storage, 'p-s', 'snake', { unit: 'points', min: 0 }, {
      id: 'id-s', name: 'S', comment: '', score: 10, createdAt: '2026-01-01T00:03:00.000Z',
    });
    expect(nonRank.rank).toBeUndefined();
    expect(nonRank.total).toBeUndefined();
  });
});
