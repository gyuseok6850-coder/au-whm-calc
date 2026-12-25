import { describe, expect, it } from "vitest";
import { CASUAL_MINIMUM_WAGE, NATIONAL_MINIMUM_WAGE, NATIONAL_MINIMUM_WEEKLY } from "@/lib/constants";
import { DEFAULT_MULTIPLIERS, casualRate, firstPay, payByPeriod, weekCrossingFirstBracket, weeklyPay } from "@/lib/wage";

const registered = { hasTfn: true, registeredEmployer: true };
const hours = (weekday = 0, saturday = 0, sunday = 0, publicHoliday = 0) => ({ weekday, saturday, sunday, publicHoliday });

describe("최저임금", () => {
  it("$26.44 × 38시간은 $1,004.72 로, 공식 주급 $1,004.90 과 18센트 차이가 난다", () => {
    const { gross } = weeklyPay(NATIONAL_MINIMUM_WAGE, hours(38), DEFAULT_MULTIPLIERS.permanent);
    expect(gross).toBe(1_004.72);
    expect(NATIONAL_MINIMUM_WEEKLY - gross).toBeCloseTo(0.18, 10);
    expect((NATIONAL_MINIMUM_WEEKLY / 38).toFixed(2)).toBe("26.44");
  });

  it("캐주얼 로딩 25% 를 더하면 $33.05 다", () => {
    expect(casualRate(NATIONAL_MINIMUM_WAGE)).toBe(CASUAL_MINIMUM_WAGE);
  });
});

describe("요일별 시급", () => {
  it("정규직 할증 시급", () => {
    const { lines } = weeklyPay(26.44, hours(1, 1, 1, 1), DEFAULT_MULTIPLIERS.permanent);
    expect(lines.map((line) => line.rate)).toEqual([26.44, 33.05, 39.66, 59.49]);
  });

  it("캐주얼 할증은 $33.05 가 아니라 정규 기본시급에 곱한다", () => {
    const { lines } = weeklyPay(26.44, hours(1, 1, 1, 1), DEFAULT_MULTIPLIERS.casual);
    expect(lines.map((line) => line.rate)).toEqual([33.05, 39.66, 46.27, 66.1]);
  });

  it("요일별 금액의 합이 주급이다", () => {
    const result = weeklyPay(26.44, hours(20, 8, 6, 0), DEFAULT_MULTIPLIERS.casual);
    expect(result.gross).toBe(661 + 317.28 + 277.62);
    expect(result.hours).toBe(34);
  });
});

describe("기간별 실수령", () => {
  it("연 소득이 $45,000 이하면 모든 기간에 15% 가 적용된다", () => {
    const pay = payByPeriod(800, 52, registered);
    expect(pay.week).toEqual({ gross: 800, tax: 120, net: 680, super: 96 });
    expect(pay.fortnight).toEqual({ gross: 1_600, tax: 240, net: 1_360, super: 192 });
    expect(pay.month.gross).toBe(3_466.67);
    expect(pay.year).toEqual({ gross: 41_600, tax: 6_240, net: 35_360, super: 4_992 });
  });

  it("$45,000 를 넘는 해에는 구간 세율을 적용한 뒤 평균을 낸다", () => {
    const pay = payByPeriod(1_000, 50, registered);
    expect(pay.year.tax).toBe(8_250);
    expect(pay.week.tax).toBe(165);
  });

  it("일한 주 수가 줄어도 주급은 그대로다", () => {
    expect(payByPeriod(800, 26, registered).week.gross).toBe(800);
    expect(payByPeriod(800, 26, registered).year.gross).toBe(20_800);
  });

  it("Super 는 실수령에서 빠지지 않는다", () => {
    const pay = firstPay(1_000, registered);
    expect(pay).toEqual({ gross: 1_000, tax: 150, net: 850, super: 120 });
  });

  it("누적 $45,000 를 넘는 주를 찾는다", () => {
    expect(weekCrossingFirstBracket(1_000)).toBe(46);
    expect(weekCrossingFirstBracket(800)).toBeNull();
    expect(weekCrossingFirstBracket(1_000, 45)).toBeNull();
    expect(weekCrossingFirstBracket(0)).toBeNull();
  });
});
