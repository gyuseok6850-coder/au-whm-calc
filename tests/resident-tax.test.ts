import { describe, expect, it } from "vitest";
import {
  lowIncomeOffset,
  medicareLevy,
  residentBrackets,
  residentTax,
  residentWeeklyWithholding,
  residentWithheld,
  taxFreeThreshold,
} from "@/lib/resident-tax";
import { splitByBracket, taxOn, taxReturn, whmTax } from "@/lib/tax";

const fullYear = { monthsResident: 12, medicareExempt: true };

describe("거주자 세율 구간", () => {
  it.each([
    [0, 0],
    [18_200, 0],
    [18_201, 0.15],
    [45_000, 4_020],
    [45_001, 4_020.3],
    [135_000, 31_020],
    [190_000, 51_370],
    [190_001, 51_370.45],
  ])("과세소득 $%d 의 소득세는 $%d", (income, tax) => {
    expect(taxOn(income, residentBrackets())).toBe(tax);
  });

  it("구간별 세금의 합이 전체 세금과 같다", () => {
    const shares = splitByBracket(60_000, residentBrackets());
    expect(shares.reduce((sum, share) => sum + share.tax, 0)).toBe(8_520);
  });
});

describe("연중에 거주자가 된 해의 비과세 한도", () => {
  it.each([
    [12, 18_200],
    [3, 14_648], // ATO 예시: 4월 17일에 거주자가 된 John
    [1, 13_859],
    [0, 13_859],
    [99, 18_200],
    [NaN, 13_859],
  ])("%d개월이면 $%d", (months, threshold) => {
    expect(taxFreeThreshold(months)).toBe(threshold);
  });

  it("개월 수가 짧으면 세금이 늘어난다", () => {
    const short = residentTax(30_000, { monthsResident: 3, medicareExempt: true });
    expect(short.incomeTax).toBe(2_302.8);
    expect(short.total).toBeGreaterThan(residentTax(30_000, fullYear).total);
  });
});

describe("저소득 세액공제(LITO)", () => {
  it.each([
    [0, 700],
    [37_500, 700],
    [40_000, 575],
    [45_000, 325],
    [60_000, 100],
    [66_667, 0],
    [100_000, 0],
  ])("과세소득 $%d 이면 $%d", (income, offset) => {
    expect(lowIncomeOffset(income)).toBe(offset);
  });

  it("소득세보다 많이 공제하지 않고, 메디케어 레비는 줄이지 않는다", () => {
    expect(residentTax(20_000, fullYear)).toEqual({ incomeTax: 270, offset: 270, medicare: 0, total: 0 });
    expect(residentTax(40_000, { monthsResident: 12, medicareExempt: false })).toEqual({
      incomeTax: 3_270,
      offset: 575,
      medicare: 800,
      total: 3_495,
    });
  });
});

describe("메디케어 레비", () => {
  it.each([
    [28_011, 0],
    [30_000, 198.9],
    [35_013, 700.2],
    [50_000, 1_000],
  ])("과세소득 $%d 이면 $%d", (income, levy) => {
    expect(medicareLevy(income)).toBe(levy);
  });
});

/** ATO "Withholding amounts sample data" (2026-06-17 갱신): [주급, scale 1, scale 2] */
const ATO_SAMPLES = [
  [116, 17, 0], [117, 18, 0], [187, 28, 0], [188, 28, 0], [249, 41, 0], [250, 41, 0], [361, 64, 0], [362, 65, 0],
  [370, 66, 1], [371, 66, 1], [514, 92, 23], [515, 92, 23], [537, 99, 26], [538, 100, 27], [672, 143, 60],
  [673, 143, 60], [720, 158, 68], [721, 159, 68], [864, 205, 94], [865, 205, 94], [907, 219, 108], [908, 219, 108],
  [931, 227, 116], [932, 227, 116], [1134, 292, 181], [1135, 292, 181], [1281, 339, 229], [1282, 339, 229],
  [1844, 519, 409], [1845, 519, 409], [2119, 607, 497], [2120, 607, 497], [2245, 647, 537], [2246, 647, 537],
  [2490, 743, 615], [2491, 743, 616], [2595, 784, 649], [2596, 784, 649], [2652, 806, 671], [2653, 806, 672],
  [2736, 839, 704], [2737, 839, 704], [2898, 902, 767], [2899, 902, 768], [3302, 1059, 925], [3303, 1060, 925],
  [3652, 1224, 1061], [3653, 1224, 1062],
] as const;

describe("거주자 원천징수", () => {
  it.each(ATO_SAMPLES)("주급 $%d: ATO 표본과 같다 (미청구 $%d, 청구 $%d)", (weekly, noClaim, claim) => {
    expect(residentWeeklyWithholding(weekly, false)).toBe(noClaim);
    expect(residentWeeklyWithholding(weekly, true)).toBe(claim);
  });

  it("센트는 버린다 (ATO 주급표 예시 $563.60)", () => {
    expect(residentWeeklyWithholding(563.6, true)).toBe(33);
    expect(residentWeeklyWithholding(563.6, false)).toBe(108);
  });

  it("TFN 이 없으면 일괄 47% 다", () => {
    expect(residentWithheld(20_000, { hasTfn: false, claimsThreshold: true, weeksWorked: 30 })).toBe(9_400);
  });

  it("같은 소득도 짧은 기간에 몰아 벌면 더 많이 떼인다", () => {
    const status = { hasTfn: true, claimsThreshold: true };
    expect(residentWithheld(26_000, { ...status, weeksWorked: 52 })).toBe(1_092);
    expect(residentWithheld(26_000, { ...status, weeksWorked: 26 })).toBe(3_588);
  });
});

describe("유학생 Tax Return", () => {
  const assess = (exempt: boolean) => (income: number) =>
    residentTax(income, { monthsResident: 12, medicareExempt: exempt }).total;

  it("TFN 없이 떼인 47% 는 거주자 세율과의 차액을 돌려받는다", () => {
    expect(taxReturn({ income: 20_000, deductions: 0, withheld: 9_400 }, assess(true)).refund).toBe(9_400);
  });

  it("메디케어 면제를 받으면 환급이 레비만큼 늘어난다", () => {
    const input = { income: 40_000, deductions: 0, withheld: 5_000 };
    expect(taxReturn(input, assess(true)).refund - taxReturn(input, assess(false)).refund).toBe(800);
  });

  it("같은 소득에서 유학생 세금이 워홀 세금보다 적다", () => {
    for (const income of [10_000, 20_000, 45_000, 60_000]) {
      expect(residentTax(income, fullYear).total).toBeLessThan(whmTax(income));
    }
  });
});

describe.each([NaN, -1, 0, Infinity, -Infinity, 1e300])("입력이 %d 여도 NaN·음수가 없다", (bad) => {
  it("모든 결과", () => {
    const results = [
      taxFreeThreshold(bad),
      lowIncomeOffset(bad),
      medicareLevy(bad),
      ...Object.values(residentTax(bad, { monthsResident: bad, medicareExempt: false })),
      residentWithheld(bad, { hasTfn: true, claimsThreshold: true, weeksWorked: bad }),
      residentWithheld(1_000, { hasTfn: true, claimsThreshold: false, weeksWorked: bad }),
      residentWithheld(bad, { hasTfn: false, claimsThreshold: false, weeksWorked: bad }),
    ];
    for (const value of results) {
      expect(Number.isFinite(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(0);
    }
  });
});
