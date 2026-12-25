import {
  LOW_INCOME_OFFSET,
  MEDICARE_LEVY,
  RESIDENT_NO_TFN_RATE,
  SCALE_NO_THRESHOLD,
  SCALE_WITH_THRESHOLD,
  TAX_FREE_THRESHOLD,
  type Bracket,
} from "./constants";
import { cents, safe } from "./num";
import { taxOn } from "./tax";

/** 유학생처럼 세법상 거주자인 사람의 비과세 한도. 거주자가 된 달도 한 달로 센다. */
export function taxFreeThreshold(monthsResident: number): number {
  const months = Math.min(12, Math.max(1, Math.ceil(safe(monthsResident))));
  return Math.round(TAX_FREE_THRESHOLD.fixed + (TAX_FREE_THRESHOLD.proRata * months) / 12);
}

export function residentBrackets(threshold: number = TAX_FREE_THRESHOLD.full): Bracket[] {
  return [
    { over: 0, upTo: threshold, rate: 0 },
    { over: threshold, upTo: 45_000, rate: 0.15 },
    { over: 45_000, upTo: 135_000, rate: 0.3 },
    { over: 135_000, upTo: 190_000, rate: 0.37 },
    { over: 190_000, upTo: Infinity, rate: 0.45 },
  ];
}

export function lowIncomeOffset(taxableIncome: number): number {
  const income = safe(taxableIncome);
  const { max, firstTaper, secondTaper } = LOW_INCOME_OFFSET;
  const first = Math.max(0, Math.min(income, secondTaper.over) - firstTaper.over) * firstTaper.rate;
  const second = Math.max(0, income - secondTaper.over) * secondTaper.rate;
  return cents(Math.max(0, max - first - second));
}

export function medicareLevy(taxableIncome: number): number {
  const income = safe(taxableIncome);
  const shadedIn = Math.max(0, income - MEDICARE_LEVY.threshold) * MEDICARE_LEVY.shadeInRate;
  return cents(Math.min(shadedIn, income * MEDICARE_LEVY.rate));
}

export interface ResidentAssessment {
  incomeTax: number;
  /** 실제로 쓴 공제액. 소득세보다 클 수 없고 메디케어 레비는 줄이지 못한다. */
  offset: number;
  medicare: number;
  total: number;
}

export function residentTax(
  taxableIncome: number,
  { monthsResident, medicareExempt }: { monthsResident: number; medicareExempt: boolean },
): ResidentAssessment {
  const incomeTax = taxOn(taxableIncome, residentBrackets(taxFreeThreshold(monthsResident)));
  const offset = Math.min(incomeTax, lowIncomeOffset(taxableIncome));
  const medicare = medicareExempt ? 0 : medicareLevy(taxableIncome);
  return { incomeTax, offset, medicare, total: cents(incomeTax - offset + medicare) };
}

/** 주급 한 번에서 떼는 세금. ATO 공식대로 센트를 버리고 99센트를 더해 계산한 뒤 달러로 반올림한다. */
export function residentWeeklyWithholding(weeklyPay: number, claimsThreshold: boolean): number {
  const dollars = Math.floor(safe(weeklyPay));
  if (dollars === 0) return 0;
  const x = dollars + 0.99;
  const scale = claimsThreshold ? SCALE_WITH_THRESHOLD : SCALE_NO_THRESHOLD;
  const [, a, b] = scale.find(([below]) => x < below)!;
  return Math.max(0, Math.round(a * x - b));
}

/** 1년 소득을 일한 주 수로 고르게 나눠 받았다고 볼 때 떼이는 세금 합계 */
export function residentWithheld(
  income: number,
  { hasTfn, claimsThreshold, weeksWorked }: { hasTfn: boolean; claimsThreshold: boolean; weeksWorked: number },
): number {
  const total = safe(income);
  if (!hasTfn) return cents(total * RESIDENT_NO_TFN_RATE);
  const weeks = Math.min(52, Math.max(1, safe(weeksWorked)));
  return cents(residentWeeklyWithholding(total / weeks, claimsThreshold) * weeks);
}
