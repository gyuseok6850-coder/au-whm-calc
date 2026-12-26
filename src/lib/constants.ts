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
/** 세법상 거주자는 최고 세율 45% 에 메디케어 레비 2% 가 더해진다. */
export const RESIDENT_NO_TFN_RATE = 0.47;

/** 거주자 비과세 한도. 연중에 거주자가 되면 pro-rata 부분만 개월 수로 나눈다. */
export const TAX_FREE_THRESHOLD = { fixed: 13_464, proRata: 4_736, full: 18_200 } as const;

/** 저소득 세액공제(LITO). 소득세를 0 까지만 줄이고 남은 금액은 환급되지 않는다. */
export const LOW_INCOME_OFFSET = {
  max: 700,
  firstTaper: { over: 37_500, rate: 0.05 },
  secondTaper: { over: 45_000, rate: 0.015 },
} as const;

/** 메디케어 레비(독신 기준). 하한을 넘은 금액의 10% 와 전체 소득의 2% 중 작은 쪽을 낸다. */
export const MEDICARE_LEVY = { rate: 0.02, threshold: 28_011, shadeInRate: 0.1 } as const;

/** [주급 상한(미만), a, b]: 원천징수액 = a × 주급 − b. ATO Schedule 1, 2026-07-01 시행 */
export type WithholdingScale = readonly (readonly [below: number, a: number, b: number])[];

/** Scale 1: 비과세 한도를 청구하지 않은 거주자 */
export const SCALE_NO_THRESHOLD: WithholdingScale = [
  [188, 0.15, 0.15],
  [371, 0.2084, 11.0185],
  [515, 0.179, 0.1066],
  [932, 0.3227, 74.1674],
  [2_246, 0.32, 71.6508],
  [3_303, 0.39, 228.8816],
  [Infinity, 0.47, 493.1893],
];

/** Scale 2: 비과세 한도를 청구한 거주자 */
export const SCALE_WITH_THRESHOLD: WithholdingScale = [
  [362, 0, 0],
  [538, 0.15, 54.3462],
  [673, 0.25, 108.2135],
  [721, 0.17, 54.3473],
  [865, 0.179, 60.8377],
  [1_282, 0.3227, 185.1935],
  [2_596, 0.32, 181.7319],
  [3_653, 0.39, 363.4627],
  [Infinity, 0.47, 655.7704],
];

export const SUPER_GUARANTEE_RATE = 0.12;
/** 펀드가 고용주 납입금에서 먼저 떼는 세금 */
export const SUPER_CONTRIBUTIONS_TAX_RATE = 0.15;

export const DASP_RATES = {
  whm: 0.65,
  temporaryTaxed: 0.35,
  temporaryUntaxed: 0.45,
} as const;
export type DaspKind = keyof typeof DASP_RATES;

/** 학생비자(500)로 학기 중에 2주 동안 일할 수 있는 시간. 석사 연구과정과 박사과정은 제한이 없다. */
export const STUDENT_FORTNIGHT_HOURS = 48;

/**
 * 세컨·써드 비자에 필요한 지정 근무일(달력 날짜). 영국 여권은 제외.
 * 세컨 비자는 2027-03-01 이후 접수분부터 secondVisaNew 를 적용한다.
 */
export const SPECIFIED_WORK_DAYS = { secondVisa: 88, secondVisaNew: 120, thirdVisa: 179 } as const;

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
  residentWithholding: {
    label: "ATO, Schedule 1 – Withholding coefficients (weekly)",
    url: "https://www.ato.gov.au/tax-rates-and-codes/payg-withholding-schedule-1-statement-of-formulas-for-calculating-amounts-to-be-withheld/coefficients-to-use-in-formulas-for-withholding-from-weekly-payments",
  },
  newcomerThreshold: {
    label: "ATO, Tax-free threshold for newcomers to Australia",
    url: "https://www.ato.gov.au/individuals-and-families/coming-to-australia-or-going-overseas/coming-to-australia/tax-free-threshold-for-newcomers-to-australia",
  },
  lowIncomeOffset: {
    label: "ATO, Low income tax offset",
    url: "https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/tax-offsets/low-income-tax-offset",
  },
  medicareExemption: {
    label: "ATO, Medicare levy exemption – foreign and temporary residents",
    url: "https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy/medicare-levy-exemption/foreign-residents-exemption-from-medicare-levy",
  },
  taxResidency: {
    label: "ATO, Your tax residency",
    url: "https://www.ato.gov.au/individuals-and-families/coming-to-australia-or-going-overseas/your-tax-residency",
  },
  studentVisa: {
    label: "Home Affairs, Student visa (subclass 500)",
    url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500",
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
  tfnApplication: {
    label: "ATO, TFN application – permanent migrants and temporary visitors",
    url: "https://www.ato.gov.au/individuals-and-families/tax-file-number/apply-for-a-tfn/foreign-passport-holders-permanent-migrants-and-temporary-visitors-tfn-application",
  },
  tfnDeclaration: {
    label: "ATO, Tax file number and withholding declarations",
    url: "https://www.ato.gov.au/businesses-and-organisations/hiring-and-paying-your-workers/payg-withholding/payments-you-need-to-withhold-from/payments-to-employees/tax-file-number-and-withholding-declarations",
  },
  whmNetIncome: {
    label: "ATO, A4 Working holiday maker net income 2026",
    url: "https://www.ato.gov.au/individuals-and-families/your-tax-return/instructions-to-complete-your-tax-return/paper-tax-return-instructions/2026/adjustment-questions-a1-a4-individual-tax-return-2026/a4-working-holiday-maker-net-income-2026",
  },
  lodgeDeadline: {
    label: "ATO, Lodgment deadline reminder 2026",
    url: "https://www.ato.gov.au/media-centre/the-final-countdown-ato-reminds-taxpayers-to-lodge-now",
  },
  lodgeBeforeLeaving: {
    label: "ATO, Lodge your tax return before leaving Australia",
    url: "https://www.ato.gov.au/individuals-and-families/your-tax-return/how-to-lodge-your-tax-return/lodge-your-tax-return-before-leaving-australia",
  },
  lateLodgment: {
    label: "ATO, If you don't lodge",
    url: "https://www.ato.gov.au/individuals-and-families/financial-difficulties-and-disasters/if-you-don-t-lodge",
  },
  standardDeduction: {
    label: "ATO, Standard deduction for work-related expenses",
    url: "https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/work-related-deductions/standard-deduction-for-work-related-expenses",
  },
  contractorSuper: {
    label: "ATO, Work out if you have to pay super",
    url: "https://www.ato.gov.au/businesses-and-organisations/super-for-employers/work-out-if-you-have-to-pay-super",
  },
  rideSourcingGst: {
    label: "ATO, Ride-sourcing – registrations",
    url: "https://www.ato.gov.au/businesses-and-organisations/income-deductions-and-concessions/sharing-economy-and-tax/ride-sourcing/registrations",
  },
  abnEntitlement: {
    label: "Australian Business Register, ABN entitlement",
    url: "https://www.abr.gov.au/business-super-funds-charities/applying-abn/abn-entitlement",
  },
  shamContracting: {
    label: "Fair Work Ombudsman, Sham contracting",
    url: "https://www.fairwork.gov.au/find-help-for/independent-contractors/sham-contracting",
  },
  deliveryStandards: {
    label: "Fair Work Ombudsman, Minimum standards for on-demand delivery workers",
    url: "https://www.fairwork.gov.au/find-help-for/regulated-workers/minimum-standards-for-on-demand-delivery-workers",
  },
  firstWhv: {
    label: "Home Affairs, First Working Holiday visa (subclass 417)",
    url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/first-working-holiday-417",
  },
  specifiedWork: {
    label: "Home Affairs, Specified work (subclass 417)",
    url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/specified-work",
  },
  whmRuleChanges: {
    label: "Home Affairs, Changes to WHM visa application rules",
    url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/changes-to-whm-visa-application-rules-subclasses-417-462",
  },
  whmRegistration: {
    label: "Home Affairs, Registration and invitation process for second and third WHMs",
    url: "https://immi.homeaffairs.gov.au/what-we-do/whm-program/latest-news/new-registration-and-invitation-process-for-second-and-third-whms",
  },
  sixMonthLimit: {
    label: "Home Affairs, 6 month work limitation",
    url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/6-month-work-limitation",
  },
} as const;
export type SourceKey = keyof typeof SOURCES;
