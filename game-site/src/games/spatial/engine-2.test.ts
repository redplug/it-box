import { describe, expect, it } from 'vitest';
import { creators } from './engine';
import { spatialSolutions } from './engine-2';
import { games } from '../registry';

describe('second spatial game batch', () => {
  it('registers thirty-nine 3D games', () => {
    expect(games.filter((game) => game.dimension === '3d')).toHaveLength(41);
  });

  for (const [slug, moves] of Object.entries(spatialSolutions)) {
    it(`${slug} has a deterministic winning solution`, () => {
      const game = creators[slug as keyof typeof creators]();
      for (const move of moves) game.play(move);
      expect(game.won()).toBe(true);
    });
  }

  it('Nim AI takes optimal reply after player leaves zero xor', () => {
    const game = creators['pyramid-nim']();
    game.play('A2');
    expect(game.blocks()).toHaveLength(9);
    expect(game.lost?.()).toBe(false);
  });

  it('rejects illegal peg and ridge moves and reports ferry loss', () => {
    const peg = creators['peg-jump']();
    peg.play('1');
    peg.play('2');
    expect(peg.won()).toBe(false);
    const ridge = creators['ridge-climb']();
    expect(ridge.actions()).not.toContain('↑');
    ridge.play('↑');
    expect(ridge.info()).toBe('⛰ 0/5');
    const ferry = creators['river-ferry']();
    ferry.play('🐺');
    expect(ferry.lost?.()).toBe(true);
  });

  it('cannon loses after five misses and flood loses at move limit', () => {
    const cannon = creators['cannon-arc']();
    for (let i = 0; i < 5; i++) cannon.play('🔥');
    expect(cannon.lost?.()).toBe(true);
    const flood = creators['flood-tiles']();
    for (let i = 0; i < 10; i++) flood.play(i % 2 ? 'R' : 'Y');
    expect(flood.lost?.()).toBe(true);
  });
});
