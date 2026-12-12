export type LoanMethod = 'amortizing' | 'equalPrincipal' | 'bullet';
export function calculateLoan(principal: number, rate: number, months: number, method: LoanMethod) {
  if (!Number.isInteger(months) || months < 1 || months > 600) {
    throw new Error('tools.loan-calculator.errors.months');
  }
  if (
    ![principal, rate, months].every(Number.isFinite)
    || principal <= 0
    || rate < 0
  ) {
    throw new Error('tools.loan-calculator.errors.invalidInput');
  }
  const monthlyRate = rate / 1200;
  let balance = principal;
  let totalInterest = 0;
  const schedule = Array.from({ length: months }, (_, i) => {
    const interest = Math.round(balance * monthlyRate);
    const p
      = method === 'equalPrincipal'
        ? i === months - 1
          ? balance
          : Math.floor(principal / months)
        : method === 'bullet'
          ? i === months - 1
            ? balance
            : 0
          : monthlyRate === 0
            ? i === months - 1
              ? balance
              : Math.floor(principal / months)
            : i === months - 1
              ? balance
              : Math.min(balance, Math.round((principal * monthlyRate) / (1 - (1 + monthlyRate) ** -months)) - interest);
    const payment = p + interest;
    balance -= p;
    totalInterest += interest;
    return { period: i + 1, payment, principal: p, interest, balance };
  });
  return { monthlyPayment: schedule[0].payment, totalInterest, totalRepayment: principal + totalInterest, schedule };
}

export function evaluateLoan(principal: number, rate: number, months: number, method: LoanMethod) {
  try {
    return { result: calculateLoan(principal, rate, months, method), error: null as string | null };
  }
  catch (e) {
    return {
      result: null,
      error: e instanceof Error ? e.message : 'tools.loan-calculator.errors.invalidInput',
    };
  }
}
