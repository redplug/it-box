import { describe, expect, it } from 'vitest';
import { calculateLoan, evaluateLoan } from './loan-calculator.models';

describe('loan-calculator', () => {
  it('matches required hand calculations', () => {
    const a = calculateLoan(100000000, 4, 360, 'amortizing');
    expect(a.monthlyPayment, 'fail loan-amortizing').toBe(477415);
    expect(a.schedule.length, 'fail loan-amortizing').toBe(360);
    expect(a.schedule.at(-1)?.balance, 'fail loan-amortizing').toBe(0);
    const b = calculateLoan(12000000, 6, 12, 'equalPrincipal');
    expect(b.schedule[0].payment, 'fail loan-equal-principal').toBe(1060000);
    expect(b.schedule[11].interest, 'fail loan-equal-principal').toBe(5000);
    const c = calculateLoan(10000000, 5, 12, 'bullet');
    expect(c.schedule[0].interest, 'fail loan-bullet interest').toBe(41667);
    expect(c.schedule[11].principal, 'fail loan-bullet').toBe(10000000);
    expect(() => calculateLoan(-1, 4, 2, 'bullet')).toThrow();
    expect(calculateLoan(100, 0, 3, 'amortizing').schedule.at(-1)?.balance, 'fail loan-zero-rate').toBe(0);
    expect(() => calculateLoan(1, 4, 0, 'bullet')).toThrow();
    expect(() => calculateLoan(1, 4, 601, 'amortizing'), 'fail loan-amortizing').toThrow();
    expect(() => calculateLoan(Number.NaN, 4, 2, 'bullet')).toThrow();
  });

  it('fix-loan-range', () => {
    const over = evaluateLoan(10000000, 4, 601, 'amortizing');
    expect(over.result, 'fail fix-loan-range').toBeNull();
    expect(over.error, 'fail fix-loan-range').toBe('tools.loan-calculator.errors.months');
    const ok = evaluateLoan(10000000, 4, 600, 'amortizing');
    expect(ok.error, 'fail fix-loan-range').toBeNull();
    expect(ok.result, 'fail fix-loan-range').not.toBeNull();
  });
});
