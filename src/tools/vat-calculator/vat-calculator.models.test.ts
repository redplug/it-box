import { describe, expect, it } from 'vitest';
import { calculateVat } from './vat-calculator.models';

describe('vat-calculator', () => {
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
  });

  it('fix-vat-fraction', () => {
    expect(calculateVat('1000', 'supplyToTotal', 10.1, 'floor').totals, 'fail fix-vat-fraction').toEqual({
      supply: 1000,
      vat: 101,
      total: 1101,
    });
    expect(calculateVat('1000', 'supplyToTotal', 10.1, 'round').totals, 'fail fix-vat-fraction').toEqual({
      supply: 1000,
      vat: 101,
      total: 1101,
    });
    expect(calculateVat('1101', 'totalToSupply', 10.1, 'floor').totals, 'fail fix-vat-fraction').toEqual({
      supply: 1000,
      vat: 101,
      total: 1101,
    });
    expect(calculateVat('1101', 'totalToSupply', 10.1, 'round').totals, 'fail fix-vat-fraction').toEqual({
      supply: 1000,
      vat: 101,
      total: 1101,
    });
    expect(calculateVat('10000', 'supplyToTotal', 1.15, 'floor').totals.vat, 'fail fix-vat-fraction').toBe(115);
    expect(calculateVat('10115', 'totalToSupply', 1.15, 'floor').totals, 'fail fix-vat-fraction').toEqual({
      supply: 10000,
      vat: 115,
      total: 10115,
    });
  });
});
