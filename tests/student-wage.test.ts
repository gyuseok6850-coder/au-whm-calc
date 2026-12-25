import { describe, expect, it } from "vitest";
import { firstPay, studentPay, studentPayByPeriod, studentTaxReturn } from "@/lib/wage";

describe("유학생 주급", () => {
  it("ATO 주급표대로 떼고 Super 는 따로 쌓인다", () => {
    // 캐주얼 최저시급 $33.05 × 24시간 (학기 중 한도)
    expect(studentPay(793.2)).toEqual({ gross: 793.2, tax: 81, net: 712.2, super: 95.18 });
    expect(studentPay(361)).toEqual({ gross: 361, tax: 0, net: 361, super: 43.32 });
  });

  it("일반적인 주급에서 워홀러보다 적게 떼인다", () => {
    for (const gross of [300, 500, 793.2, 1_000]) {
      expect(studentPay(gross).tax).toBeLessThan(firstPay(gross, { hasTfn: true, registeredEmployer: true }).tax);
    }
  });

  it("기간별 금액은 주급의 배수다", () => {
    const pay = studentPayByPeriod(793.2, 40);
    expect(pay.fortnight).toEqual({ gross: 1_586.4, tax: 162, net: 1_424.4, super: 190.36 });
    expect(pay.month).toEqual({ gross: 3_437.2, tax: 351, net: 3_086.2, super: 412.45 });
    expect(pay.year).toEqual({ gross: 31_728, tax: 3_240, net: 28_488, super: 3_807.2 });
  });

  it("쉬는 주가 있으면 더 떼인 세금을 신고할 때 돌려받는다", () => {
    // 소득세 2,029.20 − LITO 700 + 메디케어 레비 371.70 = 1,700.90
    const result = studentTaxReturn(studentPayByPeriod(793.2, 40).year);
    expect(result).toMatchObject({ liability: 1_700.9, refund: 1_539.1, owing: 0 });
  });

  it("52주 내내 일하면 추가 납부액은 달러 반올림 오차(주 $1) 이내다", () => {
    for (let gross = 50; gross <= 2_500; gross += 25) {
      expect(studentTaxReturn(studentPayByPeriod(gross, 52).year).owing).toBeLessThanOrEqual(52);
    }
  });

  it.each([NaN, -1, 0, Infinity, 1e300, 1e-300])("입력이 %d 여도 NaN·음수가 없다", (bad) => {
    const pay = studentPayByPeriod(bad, bad);
    const values = [...Object.values(pay).flatMap((period) => Object.values(period)), ...Object.values(studentTaxReturn(pay.year))];
    for (const value of values) {
      expect(Number.isFinite(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(0);
    }
  });
});
