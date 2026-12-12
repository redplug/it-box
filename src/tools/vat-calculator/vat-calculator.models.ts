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
  const normalizedRate = rate.toFixed(10).replace(/\.?0+$/, '');
  const dotIndex = normalizedRate.indexOf('.');
  const decimals = dotIndex >= 0 ? normalizedRate.length - dotIndex - 1 : 0;
  const scale = 10n ** BigInt(decimals);
  const rateInt = BigInt(normalizedRate.replace('.', ''));
  const divide = (num: bigint, den: bigint) =>
    rounding === 'floor' ? Number(num / den) : Number((num * 2n + den) / (2n * den));
  const rows = amounts.map((amount) => {
    const amountBig = BigInt(amount);
    const vat
      = mode === 'supplyToTotal'
        ? divide(amountBig * rateInt, 100n * scale)
        : divide(amountBig * rateInt, 100n * scale + rateInt);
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
