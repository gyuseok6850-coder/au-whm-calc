import { describe, expect, it } from "vitest";
import { dasp, superBalance, superGuarantee } from "@/lib/super";

describe("Super 12%", () => {
  it.each([
    [1_000, 120],
    [1_004.72, 120.57],
    [45_000, 5_400],
    [0, 0],
  ])("$%d 의 적립액은 $%d", (earnings, amount) => {
    expect(superGuarantee(earnings)).toBe(amount);
  });

  it("기여금세 15% 와 수수료를 뺀 금액이 잔액이다", () => {
    expect(superBalance({ earnings: 50_000, applyContributionsTax: true, fees: 100 })).toEqual({
      contributions: 6_000,
      contributionsTax: 900,
      fees: 100,
      balance: 5_000,
    });
    expect(superBalance({ earnings: 50_000, applyContributionsTax: false, fees: 0 }).balance).toBe(6_000);
  });

  it("수수료가 적립액보다 커도 잔액은 0 아래로 내려가지 않는다", () => {
    expect(superBalance({ earnings: 1_000, applyContributionsTax: true, fees: 9_999 }).balance).toBe(0);
  });
});

describe("DASP", () => {
  it("WHM 은 65% 를 떼고 35% 를 받는다", () => {
    expect(dasp(10_000, "whm")).toEqual({ balance: 10_000, tax: 6_500, net: 3_500 });
  });
  it("그 외 임시비자는 35% 를 떼고 65% 를 받는다", () => {
    expect(dasp(10_000, "temporaryTaxed")).toEqual({ balance: 10_000, tax: 3_500, net: 6_500 });
  });
  it("untaxed element 는 45% 를 뗀다", () => {
    expect(dasp(10_000, "temporaryUntaxed").net).toBe(5_500);
  });
});
