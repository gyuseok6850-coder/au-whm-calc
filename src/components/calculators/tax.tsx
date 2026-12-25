"use client";

import { useState } from "react";
import { WHM_BRACKETS, WHM_FIRST_BRACKET_LIMIT } from "@/lib/constants";
import { aud, audWhole, krw, percent, toKrw } from "@/lib/format";
import { cents } from "@/lib/num";
import { medicareLevy, residentBrackets, residentTax, residentWithheld, taxFreeThreshold } from "@/lib/resident-tax";
import { taxReturn, whmTax, withheldTax } from "@/lib/tax";
import { BracketChart } from "../bracket-chart";
import { Choice, NumberField, useNumber } from "../fields";
import { FxField, useFx } from "../fx";
import { CalculatorLayout, Notice, Panel } from "../ui";

function Row({ label, value, minus = false }: { label: string; value: number; minus?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt>{label}</dt>
      <dd className="font-medium">
        {minus && "−"}
        {aud(value)}
      </dd>
    </div>
  );
}

export function TaxCalculator() {
  const fx = useFx();
  const [visa, setVisa] = useState<"whm" | "student">("whm");
  const income = useNumber("52000");
  const deductions = useNumber("0");
  const typedWithheld = useNumber("0");
  const [tfn, setTfn] = useState<"yes" | "no">("yes");
  const [source, setSource] = useState<"auto" | "typed">("auto");
  // 워홀만 묻는 것
  const [employer, setEmployer] = useState<"registered" | "unregistered">("registered");
  // 유학생만 묻는 것
  const months = useNumber("12", 12);
  const weeks = useNumber("52", 52);
  const [threshold, setThreshold] = useState<"claimed" | "unclaimed">("claimed");
  const [medicare, setMedicare] = useState<"exempt" | "liable">("liable");

  const isStudent = visa === "student";
  const hasTfn = tfn === "yes";
  const residentStatus = { monthsResident: months.value, medicareExempt: medicare === "exempt" };
  const assess = isStudent ? (taxable: number) => residentTax(taxable, residentStatus).total : whmTax;

  const autoWithheld = isStudent
    ? residentWithheld(income.value, { hasTfn, claimsThreshold: threshold === "claimed", weeksWorked: weeks.value })
    : withheldTax(income.value, { hasTfn, registeredEmployer: employer === "registered" });
  const result = taxReturn(
    {
      income: income.value,
      deductions: deductions.value,
      withheld: source === "auto" ? autoWithheld : typedWithheld.value,
    },
    assess,
  );
  const resident = residentTax(result.taxableIncome, residentStatus);
  const levy = medicareLevy(result.taxableIncome);
  const settlement = result.owing > 0 ? result.owing : result.refund;

  const taxFree = taxFreeThreshold(months.value);
  const residentWeeks = Math.ceil((Math.max(1, months.value) * 52) / 12);
  const nextHundred = cents(assess(result.taxableIncome + 100) - result.liability);
  const isTaxFree = isStudent && result.taxableIncome < taxFree;
  const nextLimit = isTaxFree ? taxFree : WHM_FIRST_BRACKET_LIMIT;
  const toLimit = nextLimit - result.taxableIncome;

  return (
    <CalculatorLayout
      inputs={
        <Panel>
          <Choice
            label="어떤 비자로 일했나요?"
            value={visa}
            onChange={setVisa}
            options={[
              { value: "whm", label: "워홀 417·462" },
              { value: "student", label: "학생비자 (거주자)" },
            ]}
            hint={
              isStudent
                ? "6개월 이상 과정에 등록해 호주에서 지내는 유학생은 보통 세법상 거주자예요. 6개월보다 짧은 과정이라면 비거주자로 보아 첫 $1부터 30%가 붙을 수 있어요."
                : undefined
            }
          />
          <NumberField
            label={isStudent ? "한 회계연도의 급여 소득 (세전)" : "한 회계연도의 워홀 소득 (세전)"}
            field={income}
            prefix="$"
            hint="7월 1일부터 다음 해 6월 30일까지 모든 고용주에게 받은 급여를 더하세요. Super는 넣지 않아요."
          />
          {isStudent && (
            <NumberField
              label="이 회계연도에 호주 거주자였던 기간"
              field={months}
              suffix="개월"
              hint={`도착한 달도 한 달로 세요. 1년을 채우면 $18,200까지, 지금 입력으로는 ${audWhole(taxFree)}까지 세금이 없어요.`}
            />
          )}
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
            <Notice title={`TFN이 없으면 급여에서 ${isStudent ? "47%" : "45%"}를 떼요`} tone="alert">
              일을 시작하고 28일 안에 TFN을 내지 않으면 고용주는 소득과 관계없이{" "}
              {isStudent ? "47%(메디케어 레비 2% 포함)" : "45%"}를 원천징수해야 해요. 더 떼인 세금은 TFN을 받은 뒤 Tax
              Return을 신고해야 돌려받을 수 있어요.
            </Notice>
          )}
          {!isStudent && hasTfn && (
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
          {isStudent && (
            <Choice
              label="메디케어 레비 면제 확인서(MES)가 있나요?"
              value={medicare}
              onChange={setMedicare}
              options={[
                { value: "liable", label: "없어요" },
                { value: "exempt", label: "있어요" },
              ]}
              hint={
                medicare === "liable" && levy > 0
                  ? `메디케어 혜택을 받을 수 없는 유학생은 Services Australia에서 확인서를 받아 신고하면 ${aud(levy)}를 아낄 수 있어요.`
                  : "Medicare Entitlement Statement는 메디케어 혜택 대상이 아니라는 확인서예요. Services Australia에 신청해요."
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
            hint={source === "auto" ? `위 조건이라면 1년에 약 ${aud(autoWithheld)}를 떼여요.` : undefined}
          />
          {source === "auto" && isStudent && hasTfn && (
            <>
              <NumberField
                label="그 소득을 번 주 수"
                field={weeks}
                suffix="주"
                hint={
                  weeks.value > residentWeeks
                    ? `거주한 기간(약 ${residentWeeks}주)보다 길어요. 그 기간에 실제로 일한 주 수로 고치세요.`
                    : "세금은 주급 크기에 따라 떼여요. 방학에 몰아서 일했다면 실제로 일한 주 수를 넣으세요."
                }
              />
              <Choice
                label="TFN 양식에서 비과세 한도를 청구했나요?"
                value={threshold}
                onChange={setThreshold}
                options={[
                  { value: "claimed", label: "청구함" },
                  { value: "unclaimed", label: "안 함" },
                ]}
                hint="Tax-free threshold 질문에 Yes로 답했다면 청구한 거예요. 일터가 여러 곳이면 한 곳에서만 청구하므로, 떼인 세금을 직접 입력하는 편이 정확해요."
              />
            </>
          )}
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
            <h2 className="text-base text-soft">
              Tax Return 예상 결과 ({isStudent ? "유학생, 거주자 세율" : "워홀 세율"})
            </h2>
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
              <Row label="과세소득" value={result.taxableIncome} />
              {isStudent && (
                <>
                  <Row label="소득세" value={resident.incomeTax} />
                  <Row label="저소득 세액공제(LITO)" value={resident.offset} minus />
                  <Row label="메디케어 레비" value={resident.medicare} />
                </>
              )}
              <Row
                label={`확정 세액${
                  result.taxableIncome > 0 ? ` (평균 ${percent(result.liability / result.taxableIncome)})` : ""
                }`}
                value={result.liability}
              />
              <Row label="이미 떼인 세금" value={result.withheld} />
              <div className="flex justify-between gap-4 border-t border-ink pt-2 font-bold">
                <dt>세금을 다 낸 뒤 남는 소득</dt>
                <dd>{aud(income.value - result.liability)}</dd>
              </div>
            </dl>
            {!hasTfn && result.refund > 0 && (
              <p className="mt-4 text-sm text-soft">TFN을 발급받아 Tax Return을 신고했을 때 돌려받는 금액이에요.</p>
            )}
          </section>
          <BracketChart income={result.taxableIncome} brackets={isStudent ? residentBrackets(taxFree) : WHM_BRACKETS} />
          <Notice
            title={
              toLimit > 0
                ? `${isTaxFree ? "비과세 한도" : "30% 구간"} ${audWhole(nextLimit)}까지 ${audWhole(toLimit)} 남았어요`
                : "$45,000 구간을 넘었어요"
            }
          >
            지금 소득에서 $100를 더 벌면 세금이 {aud(nextHundred)} 늘고 {aud(100 - nextHundred)}가 남아요.
            {isStudent && !isTaxFree && " 줄어드는 저소득 세액공제와 메디케어 레비까지 반영한 금액이에요."}
            {toLimit <= 0 && " 넘은 금액에만 높은 세율이 붙기 때문에, 더 벌어서 손해를 보는 일은 없어요."}
          </Notice>
        </>
      }
    />
  );
}
