import { CASUAL_LOADING, WHM_FIRST_BRACKET_LIMIT } from "./constants";
import { cents, safe } from "./num";
import { residentTax, residentWeeklyWithholding } from "./resident-tax";
import { superGuarantee } from "./super";
import { taxReturn, withheldFromPay, withheldTax, type TaxReturn, type TaxStatus } from "./tax";

export type Employment = "permanent" | "casual";
export const DAY_KINDS = ["weekday", "saturday", "sunday", "publicHoliday"] as const;
export type DayKind = (typeof DAY_KINDS)[number];
export type ByDay = Record<DayKind, number>;

export const DAY_LABELS: Record<DayKind, string> = {
  weekday: "평일",
  saturday: "토요일",
  sunday: "일요일",
  publicHoliday: "공휴일",
};

/**
 * 정규(permanent) 기본시급에 곱하는 비율(%). 캐주얼 값에는 25% 로딩이 이미 들어 있다.
 * Hospitality(MA000009)와 Retail(MA000004) Award 의 일반 근무 비율이다.
 */
export const DEFAULT_MULTIPLIERS: Record<Employment, ByDay> = {
  permanent: { weekday: 100, saturday: 125, sunday: 150, publicHoliday: 225 },
  casual: { weekday: 125, saturday: 150, sunday: 175, publicHoliday: 250 },
};

export const casualRate = (baseRate: number) => cents(safe(baseRate) * (1 + CASUAL_LOADING));

export function weeklyPay(baseRate: number, hours: ByDay, multipliers: ByDay) {
  const lines = DAY_KINDS.map((kind) => {
    const rate = cents((safe(baseRate) * safe(multipliers[kind])) / 100);
    return { kind, rate, hours: safe(hours[kind]), pay: cents(rate * safe(hours[kind])) };
  });
  return {
    lines,
    hours: lines.reduce((sum, line) => sum + line.hours, 0),
    gross: cents(lines.reduce((sum, line) => sum + line.pay, 0)),
  };
}

export interface PeriodPay {
  gross: number;
  tax: number;
  net: number;
  super: number;
}

function scale(pay: PeriodPay, factor: number): PeriodPay {
  const gross = cents(pay.gross * factor);
  const tax = cents(pay.tax * factor);
  return { gross, tax, net: cents(gross - tax), super: cents(pay.super * factor) };
}

/**
 * 연 소득 전체에 세율을 적용한 뒤 일한 주 수로 나눈 평균이다.
 * 월급은 그달 내내 일했을 때의 금액(주급 × 52 ÷ 12)이다.
 */
export function payByPeriod(weeklyGross: number, weeksPerYear: number, status: TaxStatus) {
  const weeks = safe(weeksPerYear, 52);
  const gross = cents(safe(weeklyGross) * weeks);
  const tax = withheldTax(gross, status);
  const year: PeriodPay = { gross, tax, net: cents(gross - tax), super: superGuarantee(gross) };
  const perWeek = weeks > 0 ? 1 / weeks : 0;
  return {
    week: scale(year, perWeek),
    fortnight: scale(year, perWeek * 2),
    month: scale(year, (perWeek * 52) / 12),
    year,
  };
}

/**
 * 유학생(거주자)의 주급 명세서. TFN 을 내고 비과세 한도를 청구했다고 본다.
 * 워홀과 달리 떼는 세금이 누적 소득이 아니라 그 주의 급여로 정해진다.
 */
export function studentPay(weeklyGross: number): PeriodPay {
  const gross = cents(safe(weeklyGross));
  const tax = residentWeeklyWithholding(gross, true);
  return { gross, tax, net: cents(gross - tax), super: superGuarantee(gross) };
}

/** 매주 같은 급여를 받는다고 볼 때 통장에 들어오는 돈. 환급은 넣지 않는다. */
export function studentPayByPeriod(weeklyGross: number, weeksPerYear: number) {
  const week = studentPay(weeklyGross);
  return {
    week,
    fortnight: scale(week, 2),
    month: scale(week, 52 / 12),
    year: scale(week, safe(weeksPerYear, 52)),
  };
}

/** 1년 내내 거주자였던 유학생이 메디케어 면제 없이 신고했을 때의 정산 결과 */
export function studentTaxReturn(year: PeriodPay): TaxReturn {
  return taxReturn(
    { income: year.gross, deductions: 0, withheld: year.tax },
    (income) => residentTax(income, { monthsResident: 12, medicareExempt: false }).total,
  );
}

/** 회계연도 초반의 급여명세서 한 장 (누적 소득 $45,000 이하) */
export function firstPay(gross: number, status: TaxStatus): PeriodPay {
  const amount = cents(safe(gross));
  const tax = withheldFromPay(amount, 0, status);
  return { gross: amount, tax, net: cents(amount - tax), super: superGuarantee(amount) };
}

/** 누적 소득이 $45,000 를 넘는 주. 1년 안에 넘지 않으면 null */
export function weekCrossingFirstBracket(weeklyGross: number, weeksPerYear = 52): number | null {
  const weekly = safe(weeklyGross);
  if (weekly * safe(weeksPerYear, 52) <= WHM_FIRST_BRACKET_LIMIT) return null;
  return Math.floor(WHM_FIRST_BRACKET_LIMIT / weekly) + 1;
}
