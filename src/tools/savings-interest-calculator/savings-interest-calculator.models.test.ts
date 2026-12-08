import { describe, expect, it } from 'vitest';
import { calculateSavings } from './savings-interest-calculator.models';

describe('savings-interest-calculator', () =>
  it('matches required hand calculations', () => {
    const x = calculateSavings('installment', 'simple', 1000000, 3.6, 12, 'general');
    expect(x.preTaxInterest, 'fail savings').toBe(234000);
    expect(x.tax, 'fail savings').toBe(36036);
    expect(x.afterTaxInterest, 'fail savings').toBe(197964);
    expect(
      calculateSavings('installment', 'compound', 1000000, 3.6, 12, 'general').preTaxInterest,
      'fail savings: installment monthly compounding',
    ).toBe(236593);
    expect(
      calculateSavings('deposit', 'compound', 10000000, 3.6, 12, 'general').preTaxInterest,
      'fail savings: deposit monthly compounding',
    ).toBe(366000);
    expect(() => calculateSavings('deposit', 'simple', -1, 3, 12, 'general')).toThrow();
    expect(
      calculateSavings('installment', 'compound', 100, 0, 2, 'general').preTaxInterest,
      'fail savings',
    ).toBe(0);
    expect(() => calculateSavings('deposit', 'simple', 1, 3, 0, 'general')).toThrow();
    expect(() => calculateSavings('deposit', 'simple', Number.NaN, 3, 12, 'general')).toThrow();
  }));
