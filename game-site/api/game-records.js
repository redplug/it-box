import { createHash, randomUUID } from 'node:crypto';
import { getScoreRule } from '../src/games/score-rules.mjs';
import { keys, publicScores, redis, submitScore } from '../server/game-records.js';

const cookieName = 'itbox_game_player';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const singleLine = /^[^\p{Cc}\u2028\u2029]*$/u;

function field(value, limit) {
  if (typeof value !== 'string' || !singleLine.test(value)) return null;
  const text = value.trim();
  return Array.from(text).length <= limit ? text : null;
}

export function createHandler(db, environment) {
  const storage = keys(environment);

  return async function handler(req, res) {
    const send = (status, data) => res.status(status).json(data);
    res.setHeader('Cache-Control', 'private, no-store');
    const game = new URL(req.url, 'http://localhost').searchParams.get('game');
    const rule = game && getScoreRule(game);
    if (game && !rule) return send(404, { error: 'game' });

    const cookie = req.headers.cookie?.split(';').map(part => part.trim())
      .find(part => part.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);
    const player = cookie && uuid.test(cookie) ? cookie : null;

    try {
      if (req.method === 'GET') {
        if (game) return send(200, { scores: publicScores(await db(['LRANGE', storage.board(game), 0, 9])) });
        return send(200, { name: player ? await db(['GET', storage.player(player)]) : null });
      }
      if (req.method !== 'PUT' && req.method !== 'POST') {
        res.setHeader('Allow', 'GET, PUT, POST');
        return send(405, { error: 'method' });
      }
      const host = req.headers.host;
      if (req.headers.origin !== `https://${host}` &&
          !(environment === 'development' && req.headers.origin === `http://${host}`)) {
        return send(403, { error: 'origin' });
      }
      if (req.headers['content-type']?.split(';')[0] !== 'application/json') return send(415, { error: 'type' });
      if (Number(req.headers['content-length']) > 4096) return send(413, { error: 'size' });
      const body = req.body;
      const name = field(body?.name, 24);
      if (!name) return send(400, { error: 'name' });

      const id = player || randomUUID();
      function setPlayerCookie() {
        if (!player) {
          const secure = environment === 'development' ? '' : '; Secure';
          res.setHeader('Set-Cookie', `${cookieName}=${id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${secure}`);
        }
      }

      if (req.method === 'PUT' && !game) {
        await db(['SET', storage.player(id), name, 'EX', 31536000]);
        setPlayerCookie();
        return send(200, { name });
      }
      if (req.method !== 'POST' || !rule || !game) return send(400, { error: 'game' });
      const comment = field(body.comment ?? '', 60);
      const { score, submissionId } = body;
      if (comment === null || !Number.isSafeInteger(score) || score < rule.min ||
          score > (rule.max ?? 1_000_000_000) || typeof submissionId !== 'string' || !uuid.test(submissionId)) {
        return send(400, { error: 'score' });
      }
      const entry = {
        id: createHash('sha256').update(submissionId).digest('hex').slice(0, 32),
        name, comment, score, createdAt: new Date().toISOString(),
      };
      const { limited, ...result } = await submitScore(db, storage, id, game, rule, entry);
      if (limited) return send(429, { error: 'limit' });
      setPlayerCookie();
      return send(200, result);
    } catch {
      return send(503, { error: 'unavailable' });
    }
  };
}

export default createHandler(redis, process.env.VERCEL_ENV);
