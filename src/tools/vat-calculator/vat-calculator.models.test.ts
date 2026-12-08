import { describe, expect, it } from 'vitest';
import { calculateVat } from './vat-calculator.models';

describe('vat-calculator', () =>
  it('matches required hand calculations', () => {
    expect(calculateVat('1000000', 'supplyToTotal', 10, 'floor').totals, 'fail vat').toEqual({
      supply: 1000000,
      vat: 100000,
      total: 1100000,
    });
    expect(calculateVat('110000', 'totalToSupply', 10, 'floor').totals, 'fail vat').toEqual({
      supply: 100000,
      vat: 10000,
      total: 110000,
    });
    expect(calculateVat('10999', 'totalToSupply', 10, 'floor').totals.vat, 'fail vat').toBe(999);
    expect(() => calculateVat('oops', 'supplyToTotal', 10, 'floor')).toThrow();
    expect(() => calculateVat('', 'supplyToTotal', 10, 'floor')).toThrow();
  }));
