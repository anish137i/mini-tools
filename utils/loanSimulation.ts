export const MAX_SIMULATION_MONTHS = 600;

export type SmartStrategyId =
  | 'monthly-top-up'
  | 'extra-emi-yearly'
  | 'annual-step-up';

export interface SimulateLoanInput {
  principal: number;
  annualRate: number;
  tenureMonths: number;
  baseEmi: number;
  extraMonthly?: number;
  extraEmiEvery12Months?: boolean;
  annualStepUpRate?: number;
  maxMonths?: number;
}

export interface LoanSimulationResult {
  months: number;
  totalInterest: number;
  totalPaid: number;
  remainingBalance: number;
  capped: boolean;
}

export interface SmartSuggestion {
  id: SmartStrategyId;
  badge: string;
  title: string;
  headline: string;
  detailLine: string;
  monthsSaved: number;
  interestSaved: number;
  newTenureMonths: number;
  newTotalInterest: number;
  newTotalAmount: number;
  extraMonthly?: number;
  targetEmi?: number;
  annualExtra?: number;
  stepUpRate?: number;
}

/**
 * Formats a numeric value in Indian numbering style (e.g., ₹1,25,000).
 */
export function formatCurrencyINR(value: number): string {
  if (!Number.isFinite(value)) return '₹0';
  const rounded = Math.round(value);
  return `₹${(rounded === 0 ? 0 : rounded).toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  })}`;
}

/**
 * Formats a duration in months, cleanly omitting zero years or zero months
 * (e.g., "8 months", "2 years", "3 years 4 months").
 */
export function formatDuration(totalMonths: number, compact = false): string {
  const safeMonths = Math.max(0, Math.round(totalMonths));
  const years = Math.floor(safeMonths / 12);
  const months = safeMonths % 12;

  const yearLabel = compact
    ? years === 1
      ? 'yr'
      : 'yrs'
    : years === 1
      ? 'year'
      : 'years';
  const monthLabel = compact
    ? months === 1
      ? 'mo'
      : 'mos'
    : months === 1
      ? 'month'
      : 'months';

  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ${yearLabel}`);
  if (months > 0) parts.push(`${months} ${monthLabel}`);

  return parts.length > 0 ? parts.join(' ') : compact ? '0 mos' : '0 months';
}

/**
 * Rounds baseEmi up to the nearest ₹1,000. If the difference is less than ₹200,
 * rounds up to the next ₹1,000 so the monthly top-up remains meaningful.
 */
export function calculateMonthlyTopUp(baseEmi: number): {
  targetEmi: number;
  extraMonthly: number;
} {
  if (!Number.isFinite(baseEmi) || baseEmi <= 0) {
    return { targetEmi: 0, extraMonthly: 0 };
  }

  let targetEmi = Math.ceil(baseEmi / 1000) * 1000;
  if (targetEmi - baseEmi < 200) {
    targetEmi += 1000;
  }

  return {
    targetEmi,
    extraMonthly: targetEmi - baseEmi,
  };
}

/**
 * Runs a month-by-month amortization simulation assuming extra payments
 * reduce loan tenure (not EMI). Loop is capped to prevent infinite execution.
 */
export function simulateLoan({
  principal,
  annualRate,
  tenureMonths,
  baseEmi,
  extraMonthly = 0,
  extraEmiEvery12Months = false,
  annualStepUpRate = 0,
  maxMonths = MAX_SIMULATION_MONTHS,
}: SimulateLoanInput): LoanSimulationResult {
  if (
    !Number.isFinite(principal) ||
    !Number.isFinite(annualRate) ||
    !Number.isFinite(tenureMonths) ||
    !Number.isFinite(baseEmi) ||
    principal <= 0 ||
    annualRate < 0 ||
    tenureMonths <= 0 ||
    baseEmi <= 0
  ) {
    return {
      months: 0,
      totalInterest: 0,
      totalPaid: 0,
      remainingBalance: 0,
      capped: false,
    };
  }

  const loopCap = Math.max(1, Math.min(Math.floor(maxMonths), MAX_SIMULATION_MONTHS));
  const monthlyRate = annualRate / 12 / 100;
  let balance = principal;
  let totalInterest = 0;
  let totalPaid = 0;
  let currentEmi = baseEmi + Math.max(0, extraMonthly);
  let month = 0;

  while (balance > 0.01 && month < loopCap) {
    month += 1;

    // Step up the recurring EMI by annualStepUpRate every 12 months (months 13, 25, ...)
    if (annualStepUpRate > 0 && month > 1 && (month - 1) % 12 === 0) {
      currentEmi *= 1 + annualStepUpRate;
    }

    const interest = balance * monthlyRate;
    totalInterest += interest;

    let scheduledPayment = currentEmi;
    if (extraEmiEvery12Months && month % 12 === 0) {
      scheduledPayment += baseEmi;
    }

    const totalDue = balance + interest;
    if (scheduledPayment >= totalDue) {
      totalPaid += totalDue;
      balance = 0;
    } else {
      totalPaid += scheduledPayment;
      balance = totalDue - scheduledPayment;
    }
  }

  return {
    months: month,
    totalInterest,
    totalPaid,
    remainingBalance: balance,
    capped: balance > 0.01,
  };
}

/**
 * Computes the 3 preset tenure-reduction Smart Suggestions against the
 * baseline amortization schedule. Strategies with no meaningful savings
 * (or tenure < 12 months for annual strategies) are omitted cleanly.
 */
export function buildSmartSuggestions(params: {
  principal: number;
  annualRate: number;
  tenureMonths: number;
  baseEmi: number;
}): SmartSuggestion[] {
  const { principal, annualRate, tenureMonths, baseEmi } = params;
  const roundedTenureMonths = Math.round(tenureMonths);

  if (
    !Number.isFinite(principal) ||
    !Number.isFinite(annualRate) ||
    !Number.isFinite(roundedTenureMonths) ||
    !Number.isFinite(baseEmi) ||
    principal <= 0 ||
    annualRate <= 0 ||
    roundedTenureMonths <= 0 ||
    baseEmi <= 0
  ) {
    return [];
  }

  const baseline = simulateLoan({
    principal,
    annualRate,
    tenureMonths: roundedTenureMonths,
    baseEmi,
  });

  if (baseline.months <= 0 || baseline.capped) {
    return [];
  }

  const suggestions: SmartSuggestion[] = [];

  // 1. Monthly Top-Up (Round-Up)
  const { targetEmi, extraMonthly } = calculateMonthlyTopUp(baseEmi);
  if (extraMonthly > 0) {
    const topUpSim = simulateLoan({
      principal,
      annualRate,
      tenureMonths: roundedTenureMonths,
      baseEmi,
      extraMonthly,
    });
    const monthsSaved = baseline.months - topUpSim.months;
    const interestSaved = Math.max(0, baseline.totalInterest - topUpSim.totalInterest);

    if (monthsSaved > 0 && !topUpSim.capped) {
      suggestions.push({
        id: 'monthly-top-up',
        badge: 'Lowest Effort',
        title: 'Monthly Round-Up',
        headline: `Save ${formatDuration(monthsSaved)} by paying ${formatCurrencyINR(extraMonthly)} more/month`,
        detailLine: `New EMI: ${formatCurrencyINR(targetEmi)}/mo`,
        monthsSaved,
        interestSaved,
        newTenureMonths: topUpSim.months,
        newTotalInterest: topUpSim.totalInterest,
        newTotalAmount: topUpSim.totalPaid,
        extraMonthly,
        targetEmi,
      });
    }
  }

  // Annual strategies require at least 12 months of tenure to apply meaningfully
  if (roundedTenureMonths >= 12) {
    // 2. 1 Extra EMI Per Year
    const extraEmiSim = simulateLoan({
      principal,
      annualRate,
      tenureMonths: roundedTenureMonths,
      baseEmi,
      extraEmiEvery12Months: true,
    });
    const extraEmiMonthsSaved = baseline.months - extraEmiSim.months;
    const extraEmiInterestSaved = Math.max(
      0,
      baseline.totalInterest - extraEmiSim.totalInterest
    );

    if (extraEmiMonthsSaved > 0 && !extraEmiSim.capped) {
      suggestions.push({
        id: 'extra-emi-yearly',
        badge: 'Bonus Strategy',
        title: '1 Extra EMI / Year',
        headline: `Save ${formatDuration(extraEmiMonthsSaved)} with 1 extra EMI/year`,
        detailLine: `Extra ${formatCurrencyINR(baseEmi)}/yr`,
        monthsSaved: extraEmiMonthsSaved,
        interestSaved: extraEmiInterestSaved,
        newTenureMonths: extraEmiSim.months,
        newTotalInterest: extraEmiSim.totalInterest,
        newTotalAmount: extraEmiSim.totalPaid,
        annualExtra: baseEmi,
      });
    }

    // 3. 5% Annual Step-Up
    const stepUpRate = 0.05;
    const stepUpSim = simulateLoan({
      principal,
      annualRate,
      tenureMonths: roundedTenureMonths,
      baseEmi,
      annualStepUpRate: stepUpRate,
    });
    const stepUpMonthsSaved = baseline.months - stepUpSim.months;
    const stepUpInterestSaved = Math.max(
      0,
      baseline.totalInterest - stepUpSim.totalInterest
    );

    if (stepUpMonthsSaved > 0 && !stepUpSim.capped) {
      const year2Emi = baseEmi * (1 + stepUpRate);
      suggestions.push({
        id: 'annual-step-up',
        badge: 'Salary Growth',
        title: '5% Annual Step-Up',
        headline: `Save ${formatDuration(stepUpMonthsSaved)} with a 5% annual step-up`,
        detailLine: `Yr 2 EMI: ${formatCurrencyINR(year2Emi)}/mo`,
        monthsSaved: stepUpMonthsSaved,
        interestSaved: stepUpInterestSaved,
        newTenureMonths: stepUpSim.months,
        newTotalInterest: stepUpSim.totalInterest,
        newTotalAmount: stepUpSim.totalPaid,
        stepUpRate,
      });
    }
  }

  return suggestions;
}
