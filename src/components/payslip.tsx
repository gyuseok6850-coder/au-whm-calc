"use client";

import { SUPER_GUARANTEE_RATE } from "@/lib/constants";
import { aud, krw, percent, toKrw } from "@/lib/format";
import type { PeriodPay } from "@/lib/wage";
import { useFx } from "./fx";

export function Swatch({ className }: { className: string }) {
  return <span aria-hidden className={`mr-2 inline-block size-3 rounded-sm ${className}`} />;
}

/** 실수령·세금·Super 가 차지하는 비율. 같은 금액이 명세서 행에 글자로도 있다. */
function SplitBar({ pay }: { pay: PeriodPay }) {
  const total = pay.gross + pay.super;
  const parts = [
    { key: "net", name: "실수령", value: pay.net, color: "bg-net" },
    { key: "tax", name: "세금", value: pay.tax, color: "bg-tax" },
    { key: "super", name: "Super", value: pay.super, color: "bg-super" },
  ];
  return (
    <div aria-hidden className="flex h-3 gap-0.5 overflow-hidden rounded-sm bg-paper">
      {total > 0 &&
        parts.map((part) => (
          <div
            key={part.key}
            title={`${part.name} ${aud(part.value)}`}
            className={`bar-fill ${part.color}`}
            style={{ width: `${(part.value / total) * 100}%` }}
          />
        ))}
    </div>
  );
}

export function Payslip({
  heading,
  netLabel,
  pay,
  children,
}: {
  heading: string;
  netLabel: string;
  pay: PeriodPay;
  children?: React.ReactNode;
}) {
  const fx = useFx();
  const rate = pay.gross > 0 ? pay.tax / pay.gross : 0;
  return (
    <section aria-label={heading} className="rounded-md bg-sheet shadow-[0_1px_0_var(--color-line)]">
      <div className="px-5 pt-5 pb-6 sm:px-7">
        <h2 className="text-base text-soft">{heading}</h2>
        <output className="mt-3 block" aria-live="polite">
          <span className="block text-[0.9375rem] font-medium">{netLabel}</span>
          <span className="money block text-[clamp(2.25rem,10vw,3.25rem)] leading-tight font-bold tracking-tight text-net-deep">
            {aud(pay.net)}
          </span>
          <span className="money block text-lg font-medium">약 {krw(toKrw(pay.net, fx.value))}</span>
        </output>
        <div className="mt-5">
          <SplitBar pay={pay} />
        </div>
        <dl className="money mt-4 space-y-2">
          <div className="flex justify-between gap-4">
            <dt>세전 급여</dt>
            <dd className="font-medium">{aud(pay.gross)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>
              <Swatch className="bg-tax" />
              세금 {pay.gross > 0 && percent(rate)}
            </dt>
            <dd className="font-medium">−{aud(pay.tax)}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-ink pt-2 font-bold">
            <dt>
              <Swatch className="bg-net" />
              통장에 들어오는 돈
            </dt>
            <dd>{aud(pay.net)}</dd>
          </div>
        </dl>
        {children}
      </div>
      <div className="tear px-5 py-5 sm:px-7">
        <div className="money flex justify-between gap-4 font-medium">
          <span>
            <Swatch className="bg-super" />
            Super {percent(SUPER_GUARANTEE_RATE)}
          </span>
          <span>{aud(pay.super)}</span>
        </div>
        <p className="mt-1 text-sm text-soft">
          급여와 별도로 고용주가 연금 계좌에 넣는 돈이에요. 주급에 포함되지 않아요.
        </p>
      </div>
    </section>
  );
}
