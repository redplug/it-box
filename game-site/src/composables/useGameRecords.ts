import { ref, shallowRef } from 'vue';
import { getScoreRule } from '../games/score-rules.mjs';

export interface ScoreEntry {
  id: string;
  name: string;
  score: number;
  comment: string;
  createdAt: string;
}

interface Player {
  name: string | null;
}

interface Board {
  scores: ScoreEntry[];
}

interface SubmissionResponse extends Player, Board {
  ranked: boolean;
  rank?: number;
  total?: number;
}

export const playerName = ref<string | null>(null);
let playerRevision = 0;
export const roundResult = shallowRef<{ game: string; score: number; submissionId: string } | null>(null);

async function request<T>(game?: string, method = 'GET', data?: object): Promise<T> {
  const response = await fetch(`/api/game-records${game ? `?game=${encodeURIComponent(game)}` : ''}`, {
    method,
    headers: data ? { 'Content-Type': 'application/json' } : undefined,
    body: data ? JSON.stringify(data) : undefined,
  });
  if (!response.ok) throw new Error(`Game records HTTP ${response.status}`);
  return response.json();
}

export async function loadPlayer() {
  const revision = playerRevision;
  const { name } = await request<Player>();
  if (revision === playerRevision) playerName.value = name;
}

export async function updatePlayer(name: string) {
  const revision = ++playerRevision;
  const player = await request<Player>(undefined, 'PUT', { name });
  if (revision === playerRevision) playerName.value = player.name;
}

export async function loadScores(game: string) {
  return (await request<Board>(game)).scores;
}

export function finishRound(game: string, score: number) {
  if (getScoreRule(game)) roundResult.value = { game, score, submissionId: crypto.randomUUID() };
}

export async function recordScore(result: NonNullable<typeof roundResult.value>, name: string, comment: string) {
  const revision = ++playerRevision;
  const response = await request<SubmissionResponse>(result.game, 'POST', {
    score: result.score, submissionId: result.submissionId, name, comment,
  });
  if (revision === playerRevision) playerName.value = response.name;
  return response;
}

export function isRecordControl(event: KeyboardEvent) {
  return event.target instanceof Element && Boolean(event.target.closest('.game-player, .game-scoreboard'));
}
