export const scoreRules = Object.freeze({
  'math-challenge': { unit: 'points', min: 0, max: 10 },
  'lights-out': { unit: 'moves', lower: true, min: 1 },
  'sliding-puzzle': { unit: 'moves', lower: true, min: 1 },
  'maze-escape': { unit: 'moves', lower: true, min: 1 },
  'sequence-memory': { unit: 'points', min: 0 },
  'code-breaker': { unit: 'attempts', lower: true, min: 1, max: 10 },
  'orbit-runner': { unit: 'meters', min: 72 },
  'prism-freight': { unit: 'moves', lower: true, min: 30 },
  'number-guessing': { unit: 'attempts', lower: true, min: 1, max: 10 },
  'number-baseball': { unit: 'attempts', lower: true, min: 1 },
  reaction: { unit: 'ms', lower: true, min: 0 },
  snake: { unit: 'points', min: 0 },
  '2048': { unit: 'points', min: 0 },
  minesweeper: { unit: 'seconds', lower: true, min: 0 },
  'memory-match': { unit: 'moves', lower: true, min: 8 },
  breakout: { unit: 'points', min: 0 },
  hangman: { unit: 'errors', lower: true, min: 0 },
  sokoban: { unit: 'moves', lower: true, min: 1 },
  flappy: { unit: 'points', min: 0 },
  typing: { unit: 'points', min: 0, max: 100 },
});

export function getScoreRule(slug) {
  return Object.hasOwn(scoreRules, slug) ? scoreRules[slug] : undefined;
}
