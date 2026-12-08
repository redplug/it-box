export type SavingType = 'deposit' | 'installment';
export type InterestMethod = 'simple' | 'compound';
export type TaxKind = 'general' | 'preferential' | 'exempt';
export function calculateSavings(
  type: SavingType,
  method: InterestMethod,
  monthlyOrPrincipal: number,
  rate: number,
  months: number,
  taxKind: TaxKind,
) {
  if (
    ![monthlyOrPrincipal, rate, months].every(Number.isFinite)
    || monthlyOrPrincipal <= 0
    || rate < 0
    || !Number.isInteger(months)
    || months <= 0
  ) {
    throw new Error('tools.savings-interest-calculator.errors.invalidInput');
  }
  const principal = type === 'deposit' ? monthlyOrPrincipal : monthlyOrPrincipal * months;
  const r = rate / 1200;
  const interest = Math.round(
    type === 'installment' && method === 'simple'
      ? Math.round((monthlyOrPrincipal * r * months * (months + 1)) / 2)
      : type === 'deposit' && method === 'simple'
        ? Math.round(principal * r * months)
        : type === 'deposit'
          ? Math.round(principal * (1 + r) ** months - principal)
          : r === 0
            ? 0
            : Array.from({ length: months }, (_, i) => (monthlyOrPrincipal * ((1 + r) ** (i + 1) - 1)) / r).reduce(
              (a, b) => a + b,
              0,
            ) - principal,
  );
  const tax = Math.floor(interest * { general: 0.154, preferential: 0.095, exempt: 0 }[taxKind]);
  return {
    principal,
    preTaxInterest: interest,
    tax,
    afterTaxAmount: principal + interest - tax,
    afterTaxInterest: interest - tax,
  };
}
