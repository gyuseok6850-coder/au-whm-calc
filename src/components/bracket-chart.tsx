"use client";

import type { Bracket } from "@/lib/constants";
import { aud, audWhole, percent } from "@/lib/format";
import { splitByBracket } from "@/lib/tax";

const DOMAIN = 240_000;
const TOP_RATE = 0.45;

function rangeLabel({ over, upTo }: Bracket) {
  if (over === 0) return `$0~${audWhole(upTo)}`;
  return upTo === Infinity ? `${audWhole(over + 1)}~` : `~${audWhole(upTo)}`;
}

/** 가로는 소득, 높이는 세율. 칠해진 면적이 곧 내는 소득세다. */
export function BracketChart({ income, brackets }: { income: number; brackets: readonly Bracket[] }) {
  const shares = splitByBracket(income, brackets);
  // 비과세 한도 눈금은 $45,000 눈금과 겹치므로 아래 표에서만 보여 준다.
  const ticks = brackets.map((bracket) => bracket.upTo).filter((value) => value >= 45_000 && value !== Infinity);
  return (
    <section className="rounded-md bg-sheet px-5 py-5 sm:px-7">
      <h2 className="text-lg">내 소득이 걸친 세율 구간</h2>
      <p className="mt-1 text-[0.9375rem] text-soft">
        칠해진 면적이 내는 소득세예요. 윗구간에 들어가도 아랫구간 세율은 그대로예요.
      </p>
      <div aria-hidden className="mt-5 flex h-40 items-end gap-0.5 border-b border-ink">
        {shares.map((share) => {
          const width = Math.min(share.upTo, DOMAIN) - share.over;
          const filled = Math.min(100, (share.income / width) * 100);
          return (
            <div
              key={share.over}
              title={`${percent(share.rate)} 구간: 소득 ${aud(share.income)}, 세금 ${aud(share.tax)}`}
              className="flex h-full min-w-0 flex-col justify-end"
              style={{ width: `${(width / DOMAIN) * 100}%` }}
            >
              <span
                className={`flex justify-center whitespace-nowrap ${share.rate === 0 ? "text-xs tracking-tighter" : "text-[0.9375rem]"} ${
                  share.income > 0 ? "font-bold" : "text-soft"
                }`}
              >
                {percent(share.rate)}
              </span>
              <div
                className="mt-1 overflow-hidden rounded-t-sm bg-paper"
                style={{ height: `${(share.rate / TOP_RATE) * 80}%` }}
              >
                <div className="bar-fill h-full bg-tax" style={{ width: `${filled}%` }} />
              </div>
            </div>
          );
        })}
      </div>
      <div aria-hidden className="relative mt-1 h-5 text-xs text-soft">
        {ticks.map((value) => (
          <span key={value} className="money absolute -translate-x-1/2" style={{ left: `${(value / DOMAIN) * 100}%` }}>
            {audWhole(value)}
          </span>
        ))}
      </div>
      <table className="data-table mt-4">
        <caption className="sr-only">세율 구간별 소득세</caption>
        <thead>
          <tr>
            <th scope="col">구간</th>
            <th scope="col">세율</th>
            <th scope="col">소득세</th>
          </tr>
        </thead>
        <tbody>
          {shares.map((share) => (
            <tr key={share.over} className={share.income > 0 ? "" : "text-soft"}>
              <td>{rangeLabel(share)}</td>
              <td>{percent(share.rate)}</td>
              <td>{aud(share.tax)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
