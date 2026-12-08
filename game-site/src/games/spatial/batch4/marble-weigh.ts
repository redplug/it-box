import { box, type SpatialGame } from '../engine-shared';

export function marbleWeigh(): SpatialGame {
  const sides = Array(8).fill(0), touched = new Set<number>();
  let weighings = 0, candidates = Array.from({ length: 8 }, (_, i) => i), phase: 'weigh' | 'guess' = 'weigh', won = false, lost = false;
  const marbles = Array.from({ length: 8 }, (_, i) => `M${i + 1}`);
  const weigh = () => {
    const left = sides.flatMap((v, i) => (v === 1 ? [i] : [])), right = sides.flatMap((v, i) => (v === 2 ? [i] : []));
    if (left.length !== right.length) return;
    const groups = [left, right, candidates.filter((i) => !left.includes(i) && !right.includes(i))];
    const outcome = [0, 1, 2].sort((a, b) => groups[b].filter((i) => candidates.includes(i)).length - groups[a].filter((i) => candidates.includes(i)).length || a - b)[0];
    candidates = groups[outcome].filter((i) => candidates.includes(i));
  };
  return {
    blocks: () => [...marbles.map((name, i) => box(i % 4, Math.floor(i / 4), 0, sides[i] === 1 ? '#f1bb61' : sides[i] === 2 ? '#e47b85' : '#6881a3', name, 0.72, 0.72, 0.3)), box(1.5, 3, 0, '#77cfa7', 'L', 1.2, 0.8, 0.25), box(3.5, 3, 0, '#77cfa7', 'R', 1.2, 0.8, 0.25)],
    actions: () => phase === 'guess' ? marbles : weighings === 2 ? ['지목', ...marbles] : [...marbles, '달기'],
    play: (key) => {
      const i = marbles.indexOf(key);
      if (phase === 'guess') { if (i >= 0) { won = candidates.length === 1 && i === candidates[0]; lost = !won; } return; }
      if (key === '지목' && weighings === 2) { phase = 'guess'; return; }
      if (i >= 0) { sides[i] = (sides[i] + 1) % 3; touched.add(i); }
      if (key === '달기' && weighings < 2 && sides.filter((v) => v === 1).length === sides.filter((v) => v === 2).length && sides.some((v) => v === 1)) { weighings++; weigh(); sides.fill(0); touched.clear(); }
    },
    won: () => won,
    lost: () => lost,
    info: () => `달기 ${weighings}/2 · 후보 ${candidates.length}${phase === 'guess' ? ' · 지목' : ''}`,
  };
}
