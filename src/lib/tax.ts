import { FOREIGN_RESIDENT_BRACKETS, NO_TFN_RATE, WHM_BRACKETS, type Bracket } from "./constants";
import { cents, safe } from "./num";

export interface BracketShare extends Bracket {
  income: number;
  tax: number;
}

export function splitByBracket(income: number, brackets: readonly Bracket[]): BracketShare[] {
  const total = safe(income);
  return brackets.map((bracket) => {
    const inside = Math.max(0, Math.min(total, bracket.upTo) - bracket.over);
    return { ...bracket, income: inside, tax: cents(inside * bracket.rate) };
  });
}

export function taxOn(income: number, brackets: readonly Bracket[]): number {
  const total = safe(income);
  return cents(
    brackets.reduce(
      (sum, { over, upTo, rate }) => sum + Math.max(0, Math.min(total, upTo) - over) * rate,
      0,
    ),
  );
}

export const whmTax = (income: number) => taxOn(income, WHM_BRACKETS);
export const foreignResidentTax = (income: number) => taxOn(income, FOREIGN_RESIDENT_BRACKETS);
export const noTfnTax = (income: number) => cents(safe(income) * NO_TFN_RATE);

export interface TaxStatus {
  hasTfn: boolean;
  registeredEmployer: boolean;
}

/** 고용주가 1년 동안 급여에서 떼는 세금 */
export function withheldTax(income: number, { hasTfn, registeredEmployer }: TaxStatus): number {
  if (!hasTfn) return noTfnTax(income);
  return registeredEmployer ? whmTax(income) : foreignResidentTax(income);
}

/** 올해 이미 earlier 만큼 번 사람이 pay 를 받을 때 그 급여에서 떼는 세금 */
export function withheldFromPay(pay: number, earlier: number, status: TaxStatus): number {
  const before = safe(earlier);
  return cents(withheldTax(before + safe(pay), status) - withheldTax(before, status));
}

export interface TaxReturn {
  taxableIncome: number;
  /** 확정 세액. TFN 을 갖고 신고하면 원천징수 방식과 무관하게 본인 세율로 정산된다. */
  liability: number;
  withheld: number;
  refund: number;
  owing: number;
}

/** assess 는 과세소득을 받아 확정 세액을 돌려준다. 기본은 WHM 세율이다. */
export function taxReturn(
  input: { income: number; deductions: number; withheld: number },
  assess: (taxableIncome: number) => number = whmTax,
): TaxReturn {
  const income = safe(input.income);
  const taxableIncome = Math.max(0, income - safe(input.deductions));
  const withheld = Math.min(safe(input.withheld), income);
  const liability = assess(taxableIncome);
  const difference = cents(withheld - liability);
  return {
    taxableIncome,
    liability,
    withheld,
    refund: Math.max(0, difference),
    owing: Math.max(0, -difference),
  };
}
