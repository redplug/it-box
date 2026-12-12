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

  it('fix-laser-path', () => {
    const beamBlocks = (game: ReturnType<typeof creators['laser-relay']>) =>
      game.blocks().filter((b) => b.color === '#f6df77');
    const initial = creators['laser-relay']();
    const initialBeam = beamBlocks(initial);
    expect(initialBeam.some((b) => b.x > 3), 'fail fix-laser-path').toBe(false);

    const once = creators['laser-relay']();
    for (const action of once.actions()) once.play(action);
    expect(once.won(), 'fail fix-laser-path').toBe(false);
    expect(beamBlocks(once).some((b) => b.y < 1), 'fail fix-laser-path').toBe(true);

    const solved = creators['laser-relay']();
    for (const move of spatialSolutions['laser-relay']) solved.play(move);
    expect(solved.won(), 'fail fix-laser-path').toBe(true);
    expect(beamBlocks(solved).some((b) => b.x > 3), 'fail fix-laser-path').toBe(true);
  });

  it('fix-pipe-connect', () => {
    const once = creators['pipe-link']();
    for (const action of once.actions()) once.play(action);
    expect(once.won(), 'fail fix-pipe-connect').toBe(false);

    const firstRowOnly = creators['pipe-link']();
    for (const move of ['1', '2', '3', '4']) firstRowOnly.play(move);
    expect(firstRowOnly.won(), 'fail fix-pipe-connect').toBe(false);

    const solved = creators['pipe-link']();
    for (const move of spatialSolutions['pipe-link']) solved.play(move);
    expect(solved.won(), 'fail fix-pipe-connect').toBe(true);
    expect(solved.blocks().filter((b) => b.color === '#47b7d2').length, 'fail fix-pipe-connect').toBeGreaterThanOrEqual(5);
  });
});
