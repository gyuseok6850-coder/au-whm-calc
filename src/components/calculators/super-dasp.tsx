"use client";

import { useState } from "react";
import { DASP_RATES, type DaspKind } from "@/lib/constants";
import { aud, krw, percent, toKrw } from "@/lib/format";
import { cents } from "@/lib/num";
import { dasp, superBalance } from "@/lib/super";
import { Choice, NumberField, useNumber } from "../fields";
import { FxField, useFx } from "../fx";
import { Swatch } from "../payslip";
import { CalculatorLayout, Notice, Panel } from "../ui";

function Payout({ title, note, balance, kind }: { title: string; note: string; balance: number; kind: DaspKind }) {
  const fx = useFx();
  const result = dasp(balance, kind);
  const kept = 1 - DASP_RATES[kind];
  return (
    <section aria-label={title} className="rounded-md bg-sheet px-5 py-5 sm:px-7">
      <h2 className="text-lg">{title}</h2>
      <p className="text-sm text-soft">{note}</p>
      <output className="mt-3 block" aria-live="polite">
        <span className="money block text-[clamp(2rem,9vw,2.75rem)] leading-tight font-bold tracking-tight text-net-deep">
          {aud(result.net)}
        </span>
        <span className="money block font-medium">약 {krw(toKrw(result.net, fx.value))}</span>
      </output>
      <div aria-hidden className="mt-4 flex h-3 gap-0.5 overflow-hidden rounded-sm">
        <div className="bg-net" style={{ width: `${kept * 100}%` }} />
        <div className="bg-tax" style={{ width: `${(1 - kept) * 100}%` }} />
      </div>
      <p className="money mt-3 flex flex-wrap justify-between gap-x-4 text-[0.9375rem]">
        <span>
          <Swatch className="bg-net" />
          수령 {percent(kept)}
        </span>
        <span>
          <Swatch className="bg-tax" />
          세금 {percent(DASP_RATES[kind])}, {aud(result.tax)}
        </span>
      </p>
    </section>
  );
}

export function SuperDaspCalculator() {
  const [mode, setMode] = useState<"earnings" | "balance">("earnings");
  const weeklyPay = useNumber("1000", 100_000);
  const weeks = useNumber("48", 260);
  const fees = useNumber("0", 100_000);
  const typedBalance = useNumber("5000");
  const [applyTax, setApplyTax] = useState(true);

  const built = superBalance({
    earnings: cents(weeklyPay.value * weeks.value),
    applyContributionsTax: applyTax,
    fees: fees.value,
  });
  const balance = mode === "earnings" ? built.balance : typedBalance.value;
  const gap = cents(dasp(balance, "temporaryTaxed").net - dasp(balance, "whm").net);

  return (
    <CalculatorLayout
      inputs={
        <Panel>
          <Choice
            label="Super 잔액"
            value={mode}
            onChange={setMode}
            options={[
              { value: "earnings", label: "급여로 추정" },
              { value: "balance", label: "잔액 직접 입력" },
            ]}
          />
          {mode === "earnings" ? (
            <>
              <NumberField
                label="평균 주급 (세전)"
                field={weeklyPay}
                prefix="$"
                hint="보통 근무시간의 급여예요. 초과근무 수당에는 대개 Super가 붙지 않아요."
              />
              <NumberField label="일한 기간" field={weeks} suffix="주" />
              <NumberField
                label="펀드 수수료·보험료 합계"
                field={fees}
                prefix="$"
                hint="펀드 앱이나 명세서에서 확인할 수 있어요. 모르면 0으로 두세요."
              />
              <label className="flex min-h-11 cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={applyTax}
                  onChange={(event) => setApplyTax(event.target.checked)}
                  className="mt-1 size-5 shrink-0 accent-net"
                />
                <span>
                  <span className="font-medium">펀드가 떼는 15% 기여금세 반영</span>
                  <span className="block text-sm text-soft">
                    고용주가 넣은 12%에서 펀드가 먼저 세금을 떼요. 그래서 잔액은 적립액보다 적어요.
                  </span>
                </span>
              </label>
            </>
          ) : (
            <NumberField
              label="현재 Super 잔액"
              field={typedBalance}
              prefix="$"
              hint="펀드 앱에 보이는 금액이에요. 펀드가 여러 개면 펀드마다 따로 계산하세요."
            />
          )}
          <FxField />
          {mode === "earnings" && (
            <dl className="money space-y-2 border-t border-line pt-5">
              <div className="flex justify-between gap-4">
                <dt>고용주 적립액 12%</dt>
                <dd>{aud(built.contributions)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>기여금세 15%</dt>
                <dd>−{aud(built.contributionsTax)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>수수료·보험료</dt>
                <dd>−{aud(built.fees)}</dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-ink pt-2 font-bold">
                <dt>
                  <Swatch className="bg-super" />
                  예상 잔액
                </dt>
                <dd>{aud(built.balance)}</dd>
              </div>
            </dl>
          )}
        </Panel>
      }
      results={
        <>
          <Payout title="워홀 비자(417·462)로 일했다면" note="이 비자로 일하며 쌓인 돈이 있는 펀드" balance={balance} kind="whm" />
          <Payout
            title="학생비자 등 다른 임시비자만 있었다면"
            note="일반 펀드(taxed element) 기준. Untaxed element는 45%"
            balance={balance}
            kind="temporaryTaxed"
          />
          <Notice title={`비자에 따라 ${aud(gap)} 차이가 나요`}>
            한 펀드에 워홀 기간 적립금이 섞여 있으면 학생비자 때 쌓은 돈까지 전체에 65%가 적용돼요. 세율은 펀드마다 따로
            정해져요.
          </Notice>
        </>
      }
    />
  );
}
