"use client";

import { useState } from "react";
import { NATIONAL_MINIMUM_WAGE } from "@/lib/constants";
import { aud, krw, toKrw } from "@/lib/format";
import { EXAMPLE_COSTS, savingsPlan } from "@/lib/savings";
import { dasp, superBalance } from "@/lib/super";
import { casualRate, payByPeriod, studentPayByPeriod } from "@/lib/wage";
import { Choice, NumberField, useNumber } from "../fields";
import { FxField, useFx } from "../fx";
import { CalculatorLayout, Notice, Panel } from "../ui";
import { StudentRefundNotice, VisaChoice, useVisa } from "../visa";

const STATUS = { hasTfn: true, registeredEmployer: true };

export function SavingsCalculator() {
  const fx = useFx();
  const isStudent = useVisa() === "student";
  const [mode, setMode] = useState<"gross" | "net">("gross");
  const gross = useNumber((casualRate(NATIONAL_MINIMUM_WAGE) * 38).toFixed(2), 100_000);
  const net = useNumber("1000", 100_000);
  const weeks = useNumber("48", 52);
  const rent = useNumber(String(EXAMPLE_COSTS.weekly.rent), 100_000);
  const food = useNumber(String(EXAMPLE_COSTS.weekly.food), 100_000);
  const transport = useNumber(String(EXAMPLE_COSTS.weekly.transport), 100_000);
  const other = useNumber(String(EXAMPLE_COSTS.weekly.other), 100_000);
  const phone = useNumber(String(EXAMPLE_COSTS.monthly.phone), 100_000);
  const insurance = useNumber(String(EXAMPLE_COSTS.monthly.insurance), 100_000);
  const setupCost = useNumber(String(EXAMPLE_COSTS.setupCost), 1_000_000);

  const pay = isStudent
    ? studentPayByPeriod(gross.value, weeks.value)
    : payByPeriod(gross.value, weeks.value, STATUS);
  const weeklyNet = mode === "gross" ? pay.week.net : net.value;
  const plan = savingsPlan({
    weeklyNet,
    weeksWorked: weeks.value,
    weekly: { rent: rent.value, food: food.value, transport: transport.value, other: other.value },
    monthly: { phone: phone.value, insurance: insurance.value },
    setupCost: setupCost.value,
  });
  const inDeficit = plan.yearlyShortfall > 0;
  const refund = dasp(
    superBalance({ earnings: pay.year.gross, applyContributionsTax: true, fees: 0 }).balance,
    isStudent ? "temporaryTaxed" : "whm",
  ).net;
  const breakEven = plan.breakEvenWeeks;

  return (
    <CalculatorLayout
      inputs={
        <Panel>
          <VisaChoice />
          <Choice
            label="주급 입력 방식"
            value={mode}
            onChange={setMode}
            options={[
              { value: "gross", label: "세전 주급" },
              { value: "net", label: "실수령 주급" },
            ]}
          />
          {mode === "gross" ? (
            <NumberField
              label="세전 주급"
              field={gross}
              prefix="$"
              hint={
                isStudent
                  ? `거주자 세금을 떼면 ${aud(weeklyNet)}예요. 학기 중에는 2주에 48시간까지만 일할 수 있어요. 캐주얼 최저시급으로 주 24시간이면 세전 ${aud(casualRate(NATIONAL_MINIMUM_WAGE) * 24)}예요.`
                  : `워홀 세금을 빼면 1년 평균 ${aud(weeklyNet)}예요. 기본값은 캐주얼 최저시급으로 38시간 일한 금액이에요.`
              }
            />
          ) : (
            <NumberField label="통장에 들어오는 주급" field={net} prefix="$" />
          )}
          <NumberField label="1년에 일하는 주 수" field={weeks} suffix="주" hint="쉬는 주에도 생활비는 52주 내내 나가는 것으로 계산해요." />
          <fieldset>
            <legend className="font-medium">생활비</legend>
            <p className="mb-3 text-sm text-soft">예시 금액이에요. 도시와 생활 방식에 맞게 고치세요.</p>
            <div className="grid grid-cols-2 gap-x-3 gap-y-4">
              <NumberField label="렌트비" field={rent} prefix="$" suffix="/주" />
              <NumberField label="식비" field={food} prefix="$" suffix="/주" />
              <NumberField label="교통비" field={transport} prefix="$" suffix="/주" />
              <NumberField label="여가·기타" field={other} prefix="$" suffix="/주" />
              <NumberField label="통신비" field={phone} prefix="$" suffix="/월" />
              <NumberField label="보험료" field={insurance} prefix="$" suffix="/월" />
            </div>
          </fieldset>
          <NumberField
            label="초기 정착비"
            field={setupCost}
            prefix="$"
            hint="항공권, 비자, 첫 숙소, 본드(보증금), 중고차처럼 처음에 들어간 돈이에요."
          />
          <FxField />
        </Panel>
      }
      results={
        <>
          <section aria-label="저축 결과" className="rounded-md bg-sheet">
            <div className="px-5 pt-5 pb-6 sm:px-7">
              <h2 className="text-base text-soft">한 달 평균</h2>
              <output className="mt-3 block" aria-live="polite">
                <span className="block text-[0.9375rem] font-medium">{inDeficit ? "매달 모자라는 돈" : "매달 남는 돈"}</span>
                <span
                  className={`money block text-[clamp(2.25rem,10vw,3.25rem)] leading-tight font-bold tracking-tight ${
                    inDeficit ? "text-alert" : "text-net-deep"
                  }`}
                >
                  {aud(inDeficit ? plan.monthlyShortfall : plan.monthlySaved)}
                </span>
                <span className="money block text-lg font-medium">
                  약 {krw(toKrw(inDeficit ? plan.monthlyShortfall : plan.monthlySaved, fx.value))}
                </span>
              </output>
              <dl className="money mt-5 space-y-2">
                <div className="flex justify-between gap-4">
                  <dt>1년 실수령</dt>
                  <dd className="font-medium">{aud(plan.yearlyIncome)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>1년 생활비</dt>
                  <dd className="font-medium">−{aud(plan.yearlyCosts)}</dd>
                </div>
                <div className="flex justify-between gap-4 border-t border-ink pt-2 font-bold">
                  <dt>{inDeficit ? "1년 부족액" : "1년 저축"}</dt>
                  <dd className="text-right">
                    {aud(inDeficit ? plan.yearlyShortfall : plan.yearlySaved)}
                    <span className="block font-medium">
                      {krw(toKrw(inDeficit ? plan.yearlyShortfall : plan.yearlySaved, fx.value))}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>
            <div className="tear px-5 py-5 sm:px-7">
              <dl className="money space-y-2">
                <div className="flex justify-between gap-4">
                  <dt>초기 정착비</dt>
                  <dd className="font-medium">−{aud(setupCost.value)}</dd>
                </div>
                <div className="flex justify-between gap-4 font-bold">
                  <dt>{plan.notRecovered > 0 || inDeficit ? "1년 뒤에도 모자라는 돈" : "1년 뒤 귀국 자금"}</dt>
                  <dd className="text-right">
                    {aud(plan.takeHome || plan.notRecovered + plan.yearlyShortfall)}
                    <span className="block font-medium">
                      {krw(toKrw(plan.takeHome || plan.notRecovered + plan.yearlyShortfall, fx.value))}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>
          </section>
          {breakEven === null ? (
            <Notice title="지금 조건으로는 정착비를 회수할 수 없어요" tone="alert">
              생활비가 수입보다 많거나 같아요. 렌트비나 근무시간을 바꿔 보세요.
            </Notice>
          ) : (
            <section className="rounded-md bg-sheet px-5 py-5 sm:px-7">
              <h2 className="text-lg">
                {breakEven === 0
                  ? "회수할 정착비가 없어요"
                  : breakEven <= 52
                    ? `${breakEven}주째에 초기 정착비를 회수해요`
                    : `초기 정착비 회수에 ${breakEven.toLocaleString("ko-KR")}주가 걸려요`}
              </h2>
              <div aria-hidden className="mt-3 h-3 overflow-hidden rounded-sm bg-net">
                <div className="bar-fill h-full border-r-2 border-sheet bg-super" style={{ width: `${Math.min(100, (breakEven / 52) * 100)}%` }} />
              </div>
              <p className="mt-2 text-sm text-soft">
                막대 전체가 52주예요. 노란 부분은 정착비를 갚는 기간, 녹색은 실제로 돈이 모이는 기간이에요.
              </p>
            </section>
          )}
          {mode === "gross" && isStudent && <StudentRefundNotice year={pay.year} weeks={weeks.value} />}
          {mode === "gross" && refund > 0 && (
            <Notice title={`귀국 후 Super 환급은 별도로 약 ${aud(refund)}`}>
              원화로 {krw(toKrw(refund, fx.value))} 정도예요. 비자가 끝나고 호주를 떠난 뒤 신청하는 돈이라 귀국 자금에
              더하지 않았어요. 펀드 수수료는 빼지 않은 금액이에요.
              {isStudent && " 학생비자로만 일했을 때의 세율 35%로 계산했어요."}
            </Notice>
          )}
        </>
      }
    />
  );
}
