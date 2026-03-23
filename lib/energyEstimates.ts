/**
 * Deterministic kWh estimates from audit inputs (aligned with BEE snippets in lib/prompt.ts).
 * Used to drive charts; top recommendation's savings_kwh is applied on top of current estimate.
 */

/** AC annual kWh at ~1.5T reference, implied typical usage in BEE table. */
const AC_STAR_ANNUAL_KWH: Record<number, number> = {
  1: 1650,
  2: 1450,
  3: 1250,
  4: 1050,
  5: 850,
};

const FAN_STAR_WATTS: Record<number, number> = {
  1: 75,
  2: 65,
  3: 55,
  4: 45,
  5: 35,
};

const REF_TON = 1.5;
const REF_HOURS_PER_DAY = 8;

function clampStar(value: number | string | 'unknown', fallback = 3): number {
  if (value === 'unknown') return fallback;
  const n = typeof value === 'number' ? value : parseInt(String(value), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(5, Math.max(1, Math.round(n)));
}

export interface AcEstimateInput {
  capacity_ton: number;
  current_star_rating: number | string;
  ac_type: 'window' | 'split';
  usage_hours_per_day: number;
}

export interface FanEstimateInput {
  usage_hours_per_day: number;
  current_star_rating: number | string | 'unknown';
}

/** Estimated total kWh/year for the user's current AC. */
export function estimateAcAnnualKWh(input: AcEstimateInput): number {
  const stars = clampStar(input.current_star_rating);
  const base = AC_STAR_ANNUAL_KWH[stars] ?? AC_STAR_ANNUAL_KWH[3];
  const ton = Math.max(0.5, Number(input.capacity_ton) || REF_TON);
  const hours = Math.max(1, Math.min(24, Number(input.usage_hours_per_day) || REF_HOURS_PER_DAY));
  const tonFactor = ton / REF_TON;
  const hourFactor = hours / REF_HOURS_PER_DAY;
  let annual = base * tonFactor * hourFactor;
  if (input.ac_type === 'window') annual *= 1.1;
  return Math.round(annual);
}

/** Estimated total kWh/year for current fan usage. */
export function estimateFanAnnualKWh(input: FanEstimateInput): number {
  const stars = clampStar(input.current_star_rating);
  const watts = FAN_STAR_WATTS[stars] ?? FAN_STAR_WATTS[3];
  const hours = Math.max(0, Math.min(24, Number(input.usage_hours_per_day) || 8));
  return Math.round((watts / 1000) * hours * 365);
}

/**
 * Implied annual kWh if user adopts the top recommendation (uses model-reported savings_kwh).
 */
export function recommendedAnnualKWh(currentAnnualKwh: number, savingsKwhYear: number): number {
  const savings = Math.max(0, Number(savingsKwhYear) || 0);
  const next = currentAnnualKwh - savings;
  if (!Number.isFinite(next)) return Math.max(0, Math.round(currentAnnualKwh * 0.85));
  return Math.max(0, Math.round(Math.min(next, currentAnnualKwh)));
}

/** Relative use by weekday (Mon–Sun); normalized so average multiplier is 1. */
const WEEKDAY_PATTERN = [1.0, 1.0, 1.02, 1.0, 1.05, 1.12, 1.1];

function normalizePattern(pattern: number[]): number[] {
  const avg = pattern.reduce((a, b) => a + b, 0) / pattern.length;
  return pattern.map((p) => p / avg);
}

/** Daily kWh (7 points, Mon–Sun) from annual totals — same shape for current vs recommended. */
export function annualToDailySeries(annualKwh: number): number[] {
  const dailyMean = annualKwh / 365;
  const norm = normalizePattern(WEEKDAY_PATTERN);
  return norm.map((m) => Math.round(dailyMean * m * 100) / 100);
}

/** Rough monthly kWh (12 values) with a simple AC-heavy summer curve or flat fan curve. */
export function annualToMonthlySeries(annualKwh: number, appliance: 'ac' | 'fan'): number[] {
  if (appliance === 'fan') {
    const m = annualKwh / 12;
    return Array.from({ length: 12 }, () => Math.round(m * 10) / 10);
  }
  // India: higher AC load Apr–Sep (indices 3–8)
  const weights = [0.6, 0.65, 0.75, 1.15, 1.35, 1.45, 1.4, 1.25, 1.0, 0.85, 0.7, 0.65];
  const sum = weights.reduce((a, b) => a + b, 0);
  return weights.map((w) => Math.round((annualKwh * w) / sum * 10) / 10);
}

export const KSEB_RATE_NUMERIC = 4.5;

export function monthlyRupeesFromMonthlyKwh(monthlyKwh: number[]): number[] {
  return monthlyKwh.map((k) => Math.round(k * KSEB_RATE_NUMERIC));
}
