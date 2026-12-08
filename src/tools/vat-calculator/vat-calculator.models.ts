export type VatMode = 'supplyToTotal' | 'totalToSupply';
export type Rounding = 'floor' | 'round';
export function calculateVat(lines: string, mode: VatMode, rate: number, rounding: Rounding) {
  if (!Number.isFinite(rate) || rate < 0) {
    throw new Error('tools.vat-calculator.errors.invalidInput');
  }
  const amounts = lines
    .split(/\r?\n/)
    .filter(x => x.trim())
    .map((x) => {
      const s = x.replace(/[ ,]/g, '');
      if (!/^\d+$/.test(s) || Number(s) <= 0) {
        throw new Error('tools.vat-calculator.errors.invalidInput');
      }
      return Number(s);
    });
  if (!amounts.length) {
    throw new Error('tools.vat-calculator.errors.invalidInput');
  }
  const round = (n: number) => (rounding === 'floor' ? Math.floor(n) : Math.round(n));
  const rows = amounts.map((amount) => {
    const vat = mode === 'supplyToTotal' ? round((amount * rate) / 100) : round((amount * rate) / (100 + rate));
    const supply = mode === 'supplyToTotal' ? amount : amount - vat;
    return { supply, vat, total: supply + vat };
  });
  return {
    rows,
    totals: rows.reduce((a, r) => ({ supply: a.supply + r.supply, vat: a.vat + r.vat, total: a.total + r.total }), {
      supply: 0,
      vat: 0,
      total: 0,
    }),
  };
}
