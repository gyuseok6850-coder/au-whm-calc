"use client";

import Link from "next/link";
import { useState } from "react";
import { NATIONAL_MINIMUM_WAGE } from "@/lib/constants";
import { aud } from "@/lib/format";
import { cents } from "@/lib/num";
import { casualRate, firstPay, studentPay, weekCrossingFirstBracket, type Employment } from "@/lib/wage";
import { Choice, NumberField, useNumber } from "../fields";
import { FxField } from "../fx";
import { Payslip } from "../payslip";
import { CalculatorLayout, Panel } from "../ui";
import { StudentHoursNotice, VisaChoice, useVisa } from "../visa";

const EMPLOYMENT = [
  { value: "casual", label: "캐주얼" },
  { value: "permanent", label: "풀타임·파트타임" },
] as const;

const MINIMUM: Record<Employment, number> = {
  casual: casualRate(NATIONAL_MINIMUM_WAGE),
  permanent: NATIONAL_MINIMUM_WAGE,
};

export function QuickCalculator() {
  const isStudent = useVisa() === "student";
  const [employment, setEmployment] = useState<Employment>("casual");
  const rate = useNumber(MINIMUM.casual.toFixed(2), 500);
  const hours = useNumber("38", 168);

  const gross = cents(rate.value * hours.value);
  const pay = isStudent ? studentPay(gross) : firstPay(gross, { hasTfn: true, registeredEmployer: true });
  const crossing = weekCrossingFirstBracket(pay.gross);

  function changeEmployment(next: Employment) {
    // 최저시급을 그대로 두고 있을 때만 새 고용 형태의 최저시급으로 바꾼다.
    if (rate.value === MINIMUM[employment]) rate.setText(MINIMUM[next].toFixed(2));
    setEmployment(next);
  }

  return (
    <CalculatorLayout
      inputs={
        <Panel>
          <VisaChoice />
          <Choice label="고용 형태" value={employment} onChange={changeEmployment} options={EMPLOYMENT} />
          <NumberField
            label="내 시급 (세전)"
            field={rate}
            prefix="$"
            hint={`2026–27 전국 최저시급은 ${aud(MINIMUM[employment])}${
              employment === "casual" ? " (캐주얼 로딩 25% 포함)" : ""
            }이에요.`}
          />
          <NumberField label="이번 주 일한 시간" field={hours} suffix="시간" />
          <StudentHoursNotice weeklyHours={hours.value} />
          <FxField />
        </Panel>
      }
      results={
        <>
          <Payslip heading="Payslip 급여명세서 (1주)" netLabel="이번 주 통장에 들어오는 돈" pay={pay}>
            <p className="mt-4 text-sm text-soft">
              {isStudent
                ? "세법상 거주자가 TFN을 내고 이 일터에서 비과세 한도(tax-free threshold)를 청구했을 때 떼는 금액이에요. 1년 세금보다 많이 떼였다면 Tax Return 때 돌려받아요."
                : `417·462 비자, TFN 제출, WHM 등록 고용주 기준이에요. ${
                    crossing
                      ? `이대로 쉬지 않고 일하면 ${crossing}주차에 누적 소득이 $45,000를 넘고, 넘은 금액부터 세율이 30%가 돼요.`
                      : "올해 누적 소득이 $45,000를 넘기 전까지는 세율이 15%예요."
                  }`}
            </p>
          </Payslip>
          <p className="text-[0.9375rem]">
            주말이나 공휴일에도 일했다면{" "}
            <Link href="/calculators/wage" className="text-link">
              주급 계산기
            </Link>
            에서 할증까지 계산하세요.
          </p>
        </>
      }
    />
  );
}
