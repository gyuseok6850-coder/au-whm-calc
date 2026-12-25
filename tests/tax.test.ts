import { describe, expect, it } from "vitest";
import { WHM_BRACKETS } from "@/lib/constants";
import { foreignResidentTax, noTfnTax, splitByBracket, taxReturn, whmTax, withheldFromPay, withheldTax } from "@/lib/tax";

const registered = { hasTfn: true, registeredEmployer: true };

describe("WHM 세율 구간", () => {
  it.each([
    [0, 0],
    [1, 0.15],
    [45_000, 6_750],
    [45_001, 6_750.3],
    [135_000, 33_750],
    [135_001, 33_750.37],
    [190_000, 54_100],
    [190_001, 54_100.45],
  ])("$%d 의 세금은 $%d", (income, tax) => {
    expect(whmTax(income)).toBe(tax);
  });

  it("$45,000 를 넘어도 넘은 부분에만 30% 가 붙어 실수령은 줄지 않는다", () => {
    expect(46_000 - whmTax(46_000)).toBeGreaterThan(45_000 - whmTax(45_000));
    expect(whmTax(46_000) - whmTax(45_000)).toBe(300);
  });

  it("구간별 세금의 합이 전체 세금과 같다", () => {
    const shares = splitByBracket(200_000, WHM_BRACKETS);
    expect(shares.map((share) => share.income)).toEqual([45_000, 90_000, 55_000, 10_000]);
    expect(shares.reduce((sum, share) => sum + share.tax, 0)).toBe(whmTax(200_000));
  });
});

describe("원천징수", () => {
  it.each([
    [1_000, 450],
    [45_000, 20_250],
    [200_000, 90_000],
  ])("TFN 이 없으면 $%d 에서 일괄 45%% 인 $%d", (income, tax) => {
    expect(noTfnTax(income)).toBe(tax);
    expect(withheldTax(income, { hasTfn: false, registeredEmployer: true })).toBe(tax);
    expect(withheldTax(income, { hasTfn: false, registeredEmployer: false })).toBe(tax);
  });

  it("미등록 고용주는 첫 $1 부터 30%, 이후 비거주자 세율을 쓴다", () => {
    expect(withheldTax(45_000, { hasTfn: true, registeredEmployer: false })).toBe(13_500);
    expect(foreignResidentTax(135_000)).toBe(40_500);
    expect(foreignResidentTax(190_000)).toBe(60_850);
  });

  it("급여 한 번에서 떼는 세금은 그때까지의 누적 소득을 따른다", () => {
    expect(withheldFromPay(1_000, 0, registered)).toBe(150);
    expect(withheldFromPay(1_000, 44_500, registered)).toBe(225);
    expect(withheldFromPay(1_000, 45_000, registered)).toBe(300);
  });
});

describe("연말 정산", () => {
  it("45% 로 떼인 세금은 신고하면 WHM 세율과의 차액을 돌려받는다", () => {
    const result = taxReturn({ income: 40_000, deductions: 0, withheld: noTfnTax(40_000) });
    expect(result).toMatchObject({ liability: 6_000, refund: 12_000, owing: 0 });
  });

  it("덜 떼였으면 추가 납부액이 나온다", () => {
    const result = taxReturn({ income: 60_000, deductions: 0, withheld: 9_000 });
    expect(result).toMatchObject({ liability: 11_250, refund: 0, owing: 2_250 });
  });

  it("공제액은 과세소득을 줄인다", () => {
    expect(taxReturn({ income: 40_000, deductions: 1_000, withheld: 6_000 }).refund).toBe(150);
  });

  it("원천징수액은 소득보다 클 수 없다", () => {
    expect(taxReturn({ income: 100, deductions: 0, withheld: 999_999 }).withheld).toBe(100);
  });
});
