"use client";

import { useState } from "react";
import { WHM_FIRST_BRACKET_LIMIT } from "@/lib/constants";
import { aud, audWhole, krw, percent, toKrw } from "@/lib/format";
import { taxReturn, whmTax, withheldTax } from "@/lib/tax";
import { BracketChart } from "../bracket-chart";
import { Choice, NumberField, useNumber } from "../fields";
import { FxField, useFx } from "../fx";
import { CalculatorLayout, Notice, Panel } from "../ui";

export function TaxCalculator() {
  const fx = useFx();
  const income = useNumber("52000");
  const deductions = useNumber("0");
  const typedWithheld = useNumber("0");
  const [tfn, setTfn] = useState<"yes" | "no">("yes");
  const [employer, setEmployer] = useState<"registered" | "unregistered">("registered");
  const [source, setSource] = useState<"auto" | "typed">("auto");

  const hasTfn = tfn === "yes";
  const autoWithheld = withheldTax(income.value, { hasTfn, registeredEmployer: employer === "registered" });
  const result = taxReturn({
    income: income.value,
    deductions: deductions.value,
    withheld: source === "auto" ? autoWithheld : typedWithheld.value,
  });
  const settlement = result.owing > 0 ? result.owing : result.refund;
  const nextHundred = whmTax(result.taxableIncome + 100) - result.liability;
  const toLimit = WHM_FIRST_BRACKET_LIMIT - result.taxableIncome;

  return (
    <CalculatorLayout
      inputs={
        <Panel>
          <NumberField
            label="한 회계연도의 워홀 소득 (세전)"
            field={income}
            prefix="$"
            hint="7월 1일부터 다음 해 6월 30일까지 모든 고용주에게 받은 급여를 더하세요. Super는 넣지 않아요."
          />
          <Choice
            label="고용주에게 TFN을 냈나요?"
            value={tfn}
            onChange={setTfn}
            options={[
              { value: "yes", label: "냈어요" },
              { value: "no", label: "안 냈어요" },
            ]}
          />
          {!hasTfn && (
            <Notice title="TFN이 없으면 급여에서 45%를 떼요" tone="alert">
              일을 시작하고 28일 안에 TFN을 내지 않으면 고용주는 소득과 관계없이 45%를 원천징수해야 해요. 더 떼인
              세금은 TFN을 받은 뒤 Tax Return을 신고해야 돌려받을 수 있어요.
            </Notice>
          )}
          {hasTfn && (
            <Choice
              label="고용주가 WHM 고용주로 등록했나요?"
              value={employer}
              onChange={setEmployer}
              options={[
                { value: "registered", label: "등록" },
                { value: "unregistered", label: "미등록" },
              ]}
              hint={
                employer === "registered"
                  ? "ATO에 등록한 고용주는 $45,000까지 15%를 떼요."
                  : "미등록 고용주는 첫 $1부터 30%를 떼요. 최종 세율은 같아서 신고하면 차액을 돌려받아요."
              }
            />
          )}
          <Choice
            label="이미 떼인 세금"
            value={source}
            onChange={setSource}
            options={[
              { value: "auto", label: "자동 추정" },
              { value: "typed", label: "직접 입력" },
            ]}
            hint={source === "auto" ? `위 조건이라면 1년에 ${aud(autoWithheld)}를 떼여요.` : undefined}
          />
          {source === "typed" && (
            <NumberField
              label="원천징수된 세금 합계"
              field={typedWithheld}
              prefix="$"
              hint="myGov의 Income statement에 있는 Tax withheld 금액이에요. 여러 곳에서 일했다면 모두 더하세요."
            />
          )}
          <NumberField
            label="공제액 (Deductions)"
            field={deductions}
            prefix="$"
            hint="작업화나 자격증 갱신비처럼 일 때문에 직접 쓴 비용이에요. 증빙이 필요해요."
          />
          <FxField />
        </Panel>
      }
      results={
        <>
          <section aria-label="연말 정산 결과" className="rounded-md bg-sheet px-5 pt-5 pb-6 sm:px-7">
            <h2 className="text-base text-soft">Tax Return 예상 결과</h2>
            <output className="mt-3 block" aria-live="polite">
              <span className="block text-[0.9375rem] font-medium">
                {result.owing > 0 ? "더 내야 하는 세금" : result.refund > 0 ? "돌려받는 세금" : "추가로 내거나 받을 세금"}
              </span>
              <span
                className={`money block text-[clamp(2.25rem,10vw,3.25rem)] leading-tight font-bold tracking-tight ${
                  result.owing > 0 ? "text-alert" : "text-net-deep"
                }`}
              >
                {aud(settlement)}
              </span>
              <span className="money block text-lg font-medium">약 {krw(toKrw(settlement, fx.value))}</span>
            </output>
            <dl className="money mt-5 space-y-2">
              <div className="flex justify-between gap-4">
                <dt>과세소득</dt>
                <dd className="font-medium">{aud(result.taxableIncome)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>
                  확정 세액
                  {result.taxableIncome > 0 && ` (평균 ${percent(result.liability / result.taxableIncome)})`}
                </dt>
                <dd className="font-medium">{aud(result.liability)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>이미 떼인 세금</dt>
                <dd className="font-medium">{aud(result.withheld)}</dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-ink pt-2 font-bold">
                <dt>세금을 다 낸 뒤 남는 소득</dt>
                <dd>{aud(income.value - result.liability)}</dd>
              </div>
            </dl>
            {!hasTfn && result.refund > 0 && (
              <p className="mt-4 text-sm text-soft">TFN을 발급받아 Tax Return을 신고했을 때 돌려받는 금액이에요.</p>
            )}
          </section>
          <BracketChart income={result.taxableIncome} />
          <Notice
            title={toLimit > 0 ? `$45,000까지 ${audWhole(toLimit)} 남았어요` : "$45,000 구간을 넘었어요"}
          >
            지금 소득에서 $100를 더 벌면 세금이 {aud(nextHundred)} 늘고 {aud(100 - nextHundred)}가 남아요.
            {toLimit <= 0 && " 넘은 금액에만 높은 세율이 붙기 때문에, 더 벌어서 손해를 보는 일은 없어요."}
          </Notice>
        </>
      }
    />
  );
}
