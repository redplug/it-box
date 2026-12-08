export function monthlyPaidHours(weekly: number) {
  if (!Number.isFinite(weekly) || weekly < 1 || weekly > 168) {
    throw new Error('tools.hourly-wage-converter.errors.invalidInput');
  }
  const holiday = weekly >= 15 ? (Math.min(weekly, 40) / 40) * 8 : 0;
  return Math.round(((weekly + holiday) * 365) / 7 / 12);
}
export function hourlyToMonthly(wage: number, weekly: number) {
  if (!Number.isFinite(wage) || wage < 0) {
    throw new Error('tools.hourly-wage-converter.errors.invalidInput');
  }
  const hours = monthlyPaidHours(weekly);
  const monthly = Math.round(wage * hours);
  return { hours, monthly, annual: monthly * 12 };
}
export function monthlyToHourly(monthly: number, weekly: number) {
  if (!Number.isFinite(monthly) || monthly < 0) {
    throw new Error('tools.hourly-wage-converter.errors.invalidInput');
  }
  const hours = monthlyPaidHours(weekly);
  return { hours, hourly: Math.floor(monthly / hours) };
}
