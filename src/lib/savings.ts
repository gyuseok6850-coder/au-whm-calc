import { cents, safe } from "./num";

export interface WeeklyCosts {
  rent: number;
  food: number;
  transport: number;
  other: number;
}
export interface MonthlyCosts {
  phone: number;
  insurance: number;
}

/** 계산기 기본값과 가이드 예산표가 함께 쓰는 예시 금액. 호주 평균이 아니다. */
export const EXAMPLE_COSTS = {
  weekly: { rent: 250, food: 120, transport: 50, other: 60 },
  monthly: { phone: 30, insurance: 60 },
  setupCost: 3_500,
} as const;

export interface SavingsPlan {
  yearlyIncome: number;
  yearlyCosts: number;
  /** 남는 돈과 모자라는 돈은 동시에 0 보다 클 수 없다. */
  yearlySaved: number;
  yearlyShortfall: number;
  monthlySaved: number;
  monthlyShortfall: number;
  /** 초기 정착비를 모두 회수하는 데 걸리는 주 수. 회수할 수 없으면 null */
  breakEvenWeeks: number | null;
  /** 1년 저축에서 초기 정착비를 뺀 금액 */
  takeHome: number;
  notRecovered: number;
}

export function savingsPlan(input: {
  weeklyNet: number;
  weeksWorked: number;
  weekly: WeeklyCosts;
  monthly: MonthlyCosts;
  setupCost: number;
}): SavingsPlan {
  const sum = (costs: object) => Object.values(costs).reduce<number>((total, cost) => total + safe(cost), 0);

  const yearlyIncome = cents(safe(input.weeklyNet) * safe(input.weeksWorked, 52));
  const yearlyCosts = cents(sum(input.weekly) * 52 + sum(input.monthly) * 12);
  const balance = cents(yearlyIncome - yearlyCosts);
  const yearlySaved = Math.max(0, balance);
  const yearlyShortfall = Math.max(0, -balance);
  const setupCost = cents(safe(input.setupCost));

  return {
    yearlyIncome,
    yearlyCosts,
    yearlySaved,
    yearlyShortfall,
    monthlySaved: cents(yearlySaved / 12),
    monthlyShortfall: cents(yearlyShortfall / 12),
    breakEvenWeeks: setupCost === 0 ? 0 : yearlySaved > 0 ? Math.ceil((setupCost / yearlySaved) * 52) : null,
    takeHome: Math.max(0, cents(yearlySaved - setupCost)),
    notRecovered: Math.max(0, cents(setupCost - yearlySaved)),
  };
}
