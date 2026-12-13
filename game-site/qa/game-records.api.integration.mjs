import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { createHandler } from '../api/game-records.js';
import { keys, redis } from '../server/game-records.js';

const players = new Set();
const games = new Set();
const namespace = randomUUID();
const db = ([command, ...args]) => {
  if (command === 'EVAL') {
    const [script, count, ...rest] = args;
    return redis([command, script, count, ...rest.slice(0, count).map(key => `${namespace}:${key}`), ...rest.slice(count)]);
  }
  return redis([command, `${namespace}:${args[0]}`, ...args.slice(1)]);
};
const storage = keys('development');

async function request(method, game, body, session, headers = {}) {
  const result = { headers: {} };
  const req = {
    url: `/api/game-records${game ? `?game=${game}` : ''}`, method, body,
    headers: {
      host: 'localhost:5098', origin: 'http://localhost:5098', 'content-type': 'application/json',
      cookie: session, ...headers,
    },
  };
  const res = {
    setHeader(key, value) { result.headers[key] = value; },
    status(code) { result.status = code; return this; },
    json(data) { result.data = data; },
  };
  await createHandler(db, 'development')(req, res);
  const cookie = result.headers['Set-Cookie'];
  if (cookie) {
    result.session = cookie.split(';')[0];
    players.add(result.session.split('=')[1]);
  }
  if (game) games.add(game);
  return result;
}

const entry = (score, name = '테스트 🐈', comment = '한 줄') => ({ name, comment, score, submissionId: randomUUID() });

test('validates requests, persists player and records, and atomically keeps the best ten', async () => {
  try {
    assert.equal((await request('GET', 'tic-tac-toe')).status, 404);
    assert.equal((await request('GET', 'constructor')).status, 404);
    assert.equal((await request('POST', 'reaction', entry(10), null, { origin: 'https://example.test' })).status, 403);
    assert.equal((await request('POST', 'number-guessing', entry(11))).status, 400);
    assert.equal((await request('POST', 'snake', entry(-1))).status, 400);
    assert.equal((await request('POST', 'snake', entry(10, 'A', '猫'.repeat(61)))).status, 400);
    assert.equal((await request('POST', 'snake', entry(10, 'A', 'line\nbreak'))).status, 400);
    assert.deepEqual((await request('GET', 'reaction')).data, { scores: [] });

    const first = await request('POST', 'reaction', entry(4, '첫 이름', '🐈'.repeat(60)));
    assert.equal(first.status, 200);
    assert.match(first.headers['Set-Cookie'], /HttpOnly; SameSite=Lax/);
    assert.equal((await request('GET', undefined, undefined, first.session)).data.name, '첫 이름');
    await request('PUT', undefined, { name: '새 이름' }, first.session);
    const second = entry(4, '새 이름');
    assert.equal((await request('POST', 'reaction', second, first.session)).data.ranked, true);
    assert.equal((await request('POST', 'reaction', second, first.session)).data.scores.length, 2);

    const submissions = await Promise.all(Array.from({ length: 20 }, (_, index) => request('POST', 'reaction', entry(index + 5))));
    assert.ok(submissions.every(response => response.status === 200));
    const board = (await request('GET', 'reaction')).data.scores;
    assert.deepEqual(board.map(item => item.score), [4, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    assert.deepEqual(board.slice(0, 2).map(item => item.name), ['첫 이름', '새 이름']);
    assert.equal(board[0].comment, '🐈'.repeat(60));
    assert.ok(Number.isFinite(Date.parse(board[0].createdAt)));
    assert.equal(await db(['LLEN', storage.board('reaction')]), 10);
    assert.equal((await request('POST', 'reaction', entry(99))).data.ranked, false);
    assert.equal((await request('GET', 'reaction')).data.scores.length, 10);

    const higher = await Promise.all(Array.from({ length: 13 }, (_, index) => request('POST', 'snake', entry(index))));
    assert.ok(higher.every(response => response.status === 200));
    assert.deepEqual((await request('GET', 'snake')).data.scores.map(item => item.score), [12, 11, 10, 9, 8, 7, 6, 5, 4, 3]);
    const limited = await Promise.all(Array.from({ length: 11 }, () => request('POST', 'snake', entry(1), first.session)));
    assert.equal(limited.filter(response => response.status === 429).length, 1);

    const rankEntries = await Promise.all(Array.from({ length: 10 }, (_, index) => request('POST', 'tightrope', entry(1000 + index * 100))));
    assert.ok(rankEntries.every(response => response.status === 200));
    const outsideRank = await request('POST', 'tightrope', entry(500));
    assert.equal(outsideRank.data.ranked, false);
    assert.equal(outsideRank.data.rank, 11);
    assert.equal(outsideRank.data.total, 11);
    const tie = entry(1500);
    const tieRes = await request('POST', 'tightrope', tie);
    assert.equal(tieRes.data.rank, 5);
    assert.equal(tieRes.data.total, 12);
    const dupRes = await request('POST', 'tightrope', tie);
    assert.equal(dupRes.data.rank, 5);
    assert.equal(dupRes.data.total, 12);
  } finally {
    await Promise.all([
      ...Array.from(games, game => db(['DEL', storage.board(game)])),
      ...Array.from(games, game => db(['DEL', storage.rank(game)])),
      ...Array.from(players).flatMap(player => [db(['DEL', storage.player(player)]), db(['DEL', storage.limit(player)])]),
    ]);
  }
});
