import { describe, expect, it } from 'vitest';
import { pyeongToSquareMeters, squareMetersToPyeong } from './area-pyeong-converter.models';

describe('area-pyeong-converter', () =>
  it('matches required hand calculations', () => {
    expect(Number(squareMetersToPyeong(84).toFixed(2)), 'fail pyeong').toBe(25.41);
    expect(Number(pyeongToSquareMeters(32).toFixed(2)), 'fail pyeong').toBe(105.79);
    expect(() => squareMetersToPyeong(-1)).toThrow();
    expect(() => squareMetersToPyeong(Number.NaN)).toThrow();
  }));
