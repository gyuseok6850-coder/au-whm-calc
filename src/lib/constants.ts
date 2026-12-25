/**
 * 2026–27 회계연도(2026-07-01 ~ 2027-06-30) 공식 수치.
 * 매년 7월에 바뀌므로 값과 출처를 이 파일에서만 관리한다.
 */
export const FISCAL_YEAR = "2026–27";
export const VERIFIED_ON = "2026-12-25";

export const WEEKLY_FULL_TIME_HOURS = 38;
export const NATIONAL_MINIMUM_WAGE = 26.44;
/** 공식 주급은 주 단위로 먼저 정해지므로 26.44 × 38 = 1,004.72 와 18센트 다르다. */
export const NATIONAL_MINIMUM_WEEKLY = 1004.9;
export const CASUAL_LOADING = 0.25;
export const CASUAL_MINIMUM_WAGE = 33.05;

export interface Bracket {
  /** 이 금액을 "초과한" 소득부터 세율을 적용한다. */
  over: number;
  upTo: number;
  rate: number;
}

export const WHM_BRACKETS: readonly Bracket[] = [
  { over: 0, upTo: 45_000, rate: 0.15 },
  { over: 45_000, upTo: 135_000, rate: 0.3 },
  { over: 135_000, upTo: 190_000, rate: 0.37 },
  { over: 190_000, upTo: Infinity, rate: 0.45 },
];

/** WHM 고용주로 등록하지 않은 사업장이 원천징수할 때 쓰는 세율 */
export const FOREIGN_RESIDENT_BRACKETS: readonly Bracket[] = [
  { over: 0, upTo: 135_000, rate: 0.3 },
  { over: 135_000, upTo: 190_000, rate: 0.37 },
  { over: 190_000, upTo: Infinity, rate: 0.45 },
];

export const WHM_FIRST_BRACKET_LIMIT = 45_000;
export const NO_TFN_RATE = 0.45;

export const SUPER_GUARANTEE_RATE = 0.12;
/** 펀드가 고용주 납입금에서 먼저 떼는 세금 */
export const SUPER_CONTRIBUTIONS_TAX_RATE = 0.15;

export const DASP_RATES = {
  whm: 0.65,
  temporaryTaxed: 0.35,
  temporaryUntaxed: 0.45,
} as const;
export type DaspKind = keyof typeof DASP_RATES;

/** 실시간 환율이 아니다. 사용자가 고쳐 쓰는 참고용 기본값이다. */
export const DEFAULT_KRW_PER_AUD = 920;

export const SOURCES = {
  minimumWage: {
    label: "Fair Work Ombudsman, Minimum wages",
    url: "https://www.fairwork.gov.au/pay-and-wages/minimum-wages",
  },
  wageReview: {
    label: "Fair Work Ombudsman, Annual Wage Review 2026",
    url: "https://www.fairwork.gov.au/about-us/workplace-laws/annual-wage-review/annual-wage-review-2026",
  },
  hospitalityAward: {
    label: "Hospitality Industry (General) Award [MA000009]",
    url: "https://library.fairwork.gov.au/award/?krn=MA000009",
  },
  retailAward: {
    label: "General Retail Industry Award [MA000004]",
    url: "https://library.fairwork.gov.au/award/?krn=MA000004",
  },
  payCalculator: {
    label: "Fair Work Ombudsman, Pay and Conditions Tool",
    url: "https://calculate.fairwork.gov.au/",
  },
  visaWorkers: {
    label: "Fair Work Ombudsman, Visa holders and migrant workers",
    url: "https://www.fairwork.gov.au/tools-and-resources/fact-sheets/rights-and-obligations/visa-holders-and-migrant-workers-workplace-rights-and-entitlements",
  },
  whmRates: {
    label: "ATO, Tax rates – working holiday makers",
    url: "https://www.ato.gov.au/tax-rates-and-codes/tax-rates-working-holiday-makers",
  },
  schedule15: {
    label: "ATO, Schedule 15 – Tax table for working holiday makers",
    url: "https://www.ato.gov.au/tax-rates-and-codes/schedule-15-tax-table-for-working-holiday-makers",
  },
  whmGuide: {
    label: "ATO, Working holiday makers",
    url: "https://www.ato.gov.au/individuals-and-families/coming-to-australia-or-going-overseas/coming-to-australia/working-holiday-makers",
  },
  whmEmployers: {
    label: "ATO, Employers of working holiday makers",
    url: "https://www.ato.gov.au/businesses-and-organisations/hiring-and-paying-your-workers/engaging-a-worker/hiring-a-new-worker/employers-of-working-holiday-makers",
  },
  residentRates: {
    label: "ATO, Tax rates – Australian residents",
    url: "https://www.ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents",
  },
  foreignRates: {
    label: "ATO, Tax rates – foreign residents",
    url: "https://www.ato.gov.au/tax-rates-and-codes/tax-rates-foreign-residents",
  },
  superGuarantee: {
    label: "ATO, Super guarantee",
    url: "https://www.ato.gov.au/tax-rates-and-codes/key-superannuation-rates-and-thresholds/super-guarantee",
  },
  paydaySuper: {
    label: "ATO, About Payday Super",
    url: "https://www.ato.gov.au/businesses-and-organisations/super-for-employers/about-payday-super",
  },
  dasp: {
    label: "ATO, Departing Australia superannuation payment (DASP)",
    url: "https://www.ato.gov.au/individuals-and-families/super-for-individuals-and-families/super/temporary-residents-and-superannuation/departing-australia-superannuation-payment-dasp",
  },
} as const;
export type SourceKey = keyof typeof SOURCES;
