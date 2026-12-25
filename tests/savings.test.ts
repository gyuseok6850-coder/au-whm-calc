import { describe, expect, it } from "vitest";
import { savingsPlan } from "@/lib/savings";

const base = {
  weeklyNet: 1_000,
  weeksWorked: 52,
  weekly: { rent: 250, food: 120, transport: 50, other: 60 },
  monthly: { phone: 30, insurance: 70 },
  setupCost: 3_000,
};

describe("저축 시뮬레이션", () => {
  it("수입에서 주간·월간 지출을 뺀다", () => {
    const plan = savingsPlan(base);
    expect(plan.yearlyIncome).toBe(52_000);
    expect(plan.yearlyCosts).toBe(480 * 52 + 100 * 12);
    expect(plan.yearlySaved).toBe(25_840);
    expect(plan.monthlySaved).toBe(2_153.33);
    expect(plan.takeHome).toBe(22_840);
  });

  it("초기 정착비 회수 주 수를 올림한다", () => {
    expect(savingsPlan(base).breakEvenWeeks).toBe(7);
    expect(savingsPlan({ ...base, setupCost: 0 }).breakEvenWeeks).toBe(0);
  });

  it("쉬는 주에도 생활비는 나간다", () => {
    expect(savingsPlan({ ...base, weeksWorked: 40 }).yearlySaved).toBe(13_840);
  });

  it("적자는 음수 저축이 아니라 부족액으로 나온다", () => {
    const plan = savingsPlan({ ...base, weeklyNet: 100 });
    expect(plan.yearlySaved).toBe(0);
    expect(plan.yearlyShortfall).toBe(20_960);
    expect(plan.breakEvenWeeks).toBeNull();
    expect(plan.notRecovered).toBe(3_000);
  });
});
