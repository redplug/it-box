import { describe, expect, it } from 'vitest';
import { hourlyToMonthly, monthlyPaidHours, monthlyToHourly } from './hourly-wage-converter.models';

describe('hourly-wage-converter', () =>
  it('matches required hand calculations', () => {
    expect(monthlyPaidHours(40), 'fail wage').toBe(209);
    expect(monthlyPaidHours(14), 'fail wage').toBe(61);
    expect(hourlyToMonthly(10000, 40), 'fail wage').toEqual({ hours: 209, monthly: 2090000, annual: 25080000 });
    expect(monthlyToHourly(2090000, 40), 'fail wage').toEqual({ hours: 209, hourly: 10000 });
    expect(() => monthlyPaidHours(0)).toThrow();
    expect(() => monthlyPaidHours(169)).toThrow();
  }));
