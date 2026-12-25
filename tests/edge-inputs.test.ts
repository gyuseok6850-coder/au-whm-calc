import { describe, expect, it } from "vitest";
import { aud, krw, toKrw } from "@/lib/format";
import { parseInput } from "@/lib/num";
import { savingsPlan } from "@/lib/savings";
import { dasp, superBalance, superGuarantee } from "@/lib/super";
import { taxReturn, whmTax, withheldFromPay, withheldTax } from "@/lib/tax";
import { firstPay, payByPeriod, weekCrossingFirstBracket, weeklyPay } from "@/lib/wage";

const BAD = [NaN, -1, -1e12, 0, Infinity, -Infinity, 1e300, 1e-300];

function expectClean(value: unknown): void {
  if (typeof value === "number") {
    expect(Number.isFinite(value)).toBe(true);
    expect(value).toBeGreaterThanOrEqual(0);
  } else if (value && typeof value === "object") {
    Object.values(value).forEach(expectClean);
  }
}

describe.each(BAD)("입력이 %d 일 때 NaN·음수·무한대가 나오지 않는다", (bad) => {
  const day = { weekday: bad, saturday: bad, sunday: bad, publicHoliday: bad };

  it("세금", () => {
    for (const hasTfn of [true, false]) {
      for (const registeredEmployer of [true, false]) {
        const status = { hasTfn, registeredEmployer };
        expectClean([withheldTax(bad, status), withheldFromPay(bad, bad, status), payByPeriod(bad, bad, status)]);
        expectClean([payByPeriod(1_000, bad, status), firstPay(bad, status)]);
      }
    }
    expectClean([whmTax(bad), taxReturn({ income: bad, deductions: bad, withheld: bad })]);
    expectClean(taxReturn({ income: 1_000, deductions: 1e9, withheld: 0 }));
  });

  it("급여", () => {
    expectClean([weeklyPay(bad, day, day), weekCrossingFirstBracket(bad, bad)]);
  });

  it("Super 와 DASP", () => {
    expectClean([superGuarantee(bad), dasp(bad, "whm"), dasp(bad, "temporaryTaxed")]);
    expectClean(superBalance({ earnings: bad, applyContributionsTax: true, fees: bad }));
  });

  it("저축", () => {
    expectClean(
      savingsPlan({
        weeklyNet: bad,
        weeksWorked: bad,
        weekly: { rent: bad, food: bad, transport: bad, other: bad },
        monthly: { phone: bad, insurance: bad },
        setupCost: bad,
      }),
    );
  });

  it("표시 형식", () => {
    expect(aud(bad)).not.toMatch(/NaN|∞|-/);
    expect(krw(toKrw(bad, bad))).not.toMatch(/NaN|∞|-/);
  });
});

describe("입력칸 읽기", () => {
  it.each([
    ["", 0],
    ["abc", 0],
    ["-5", 0],
    ["1,250.50", 1_250.5],
    [".", 0],
    ["1.2.3", 1.2],
    ["Infinity", 0],
  ])("%j → %d", (text, value) => {
    expect(parseInput(text)).toBe(value);
  });

  it("최댓값을 넘기면 최댓값으로 자른다", () => {
    expect(parseInput("999", 168)).toBe(168);
  });
});
