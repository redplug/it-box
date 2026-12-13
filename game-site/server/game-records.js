const saveScore = `
  local function rankInfo(key, score, lower)
    local better = lower == '1'
      and redis.call('ZCOUNT', key, '-inf', '(' .. score)
      or redis.call('ZCOUNT', key, '(' .. score, '+inf')
    return 1 + better, redis.call('ZCARD', key)
  end

  local rows = redis.call('LRANGE', KEYS[1], 0, -1)
  local entry = cjson.decode(ARGV[1])
  local ranked = {}
  for i, row in ipairs(rows) do
    local item = cjson.decode(row)
    if item.id == entry.id then
      redis.call('SET', KEYS[2], item.name, 'EX', 31536000, 'NX')
      if ARGV[3] == '1' then
        local rank, total = rankInfo(KEYS[4], item.score, ARGV[2])
        return {1, rows, redis.call('GET', KEYS[2]), rank, total}
      end
      return {1, rows, redis.call('GET', KEYS[2])}
    end
    ranked[i] = item
  end

  local attempts = redis.call('INCR', KEYS[3])
  if attempts == 1 then redis.call('EXPIRE', KEYS[3], 60) end
  if attempts > 12 then return {-1, rows} end

  redis.call('SET', KEYS[2], entry.name, 'EX', 31536000)
  local rank, total
  if ARGV[3] == '1' then
    redis.call('ZADD', KEYS[4], 'NX', entry.score, entry.id)
    rank, total = rankInfo(KEYS[4], entry.score, ARGV[2])
  end

  local position = #ranked + 1
  for i, item in ipairs(ranked) do
    if (ARGV[2] == '1' and entry.score < item.score)
        or (ARGV[2] == '0' and entry.score > item.score)
        or (entry.score == item.score and entry.createdAt < item.createdAt) then
      position = i
      break
    end
  end
  if position > 10 then
    if ARGV[3] == '1' then return {0, rows, entry.name, rank, total} end
    return {0, rows, entry.name}
  end

  table.insert(rows, position, ARGV[1])
  if #rows > 10 then table.remove(rows) end
  redis.call('DEL', KEYS[1])
  redis.call('RPUSH', KEYS[1], unpack(rows))
  if ARGV[3] == '1' then return {1, rows, entry.name, rank, total} end
  return {1, rows, entry.name}
`;

export async function redis(command) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('Game records storage is not configured');
  const response = await fetch(url, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error('Game records storage request failed');
  const { result, error } = await response.json();
  if (error) throw new Error('Game records storage command failed');
  return result;
}

export function keys(environment) {
  const prefix = `itbox-games:${environment === 'production' ? 'production' : 'preview'}`;
  return {
    board: game => `${prefix}:board:${game}`,
    rank: game => `${prefix}:rank:${game}`,
    player: id => `${prefix}:player:${id}`,
    limit: id => `${prefix}:limit:${id}`,
  };
}

export function publicScores(rows) {
  return rows.map(row => {
    const { id, name, comment, score, createdAt } = JSON.parse(row);
    return { id, name, comment, score, createdAt };
  });
}

export async function submitScore(db, keys, player, game, rule, entry) {
  const [status, rows, name, rank, total] = await db([
    'EVAL', saveScore, 4, keys.board(game), keys.player(player), keys.limit(player), keys.rank(game),
    JSON.stringify(entry), rule.lower ? '1' : '0', rule.rank ? '1' : '0',
  ]);
  const result = { limited: status === -1, ranked: status === 1, name, scores: publicScores(rows) };
  if (rule.rank && status !== -1) {
    result.rank = rank;
    result.total = total;
  }
  return result;
}
