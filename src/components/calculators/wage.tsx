"use client";

import { useState } from "react";
import { NATIONAL_MINIMUM_WAGE } from "@/lib/constants";
import { aud, krw, toKrw } from "@/lib/format";
import { parseInput } from "@/lib/num";
import { withheldFromPay } from "@/lib/tax";
import {
  DAY_KINDS,
  DAY_LABELS,
  DEFAULT_MULTIPLIERS,
  casualRate,
  payByPeriod,
  studentPayByPeriod,
  weekCrossingFirstBracket,
  weeklyPay,
  type DayKind,
  type Employment,
} from "@/lib/wage";
import { Choice, NumberField, NumberInput, useNumber } from "../fields";
import { FxField, useFx } from "../fx";
import { Payslip } from "../payslip";
import { CalculatorLayout, Notice, Panel } from "../ui";
import { StudentHoursNotice, StudentRefundNotice, VisaChoice, useVisa } from "../visa";

const EMPLOYMENT = [
  { value: "casual", label: "캐주얼" },
  { value: "permanent", label: "풀타임·파트타임" },
] as const;
const STATUS = { hasTfn: true, registeredEmployer: true };
const MAX_HOURS: Record<DayKind, number> = { weekday: 120, saturday: 24, sunday: 24, publicHoliday: 48 };
const MAX_MULTIPLIER = 1_000;
const PERIODS = [
  { key: "week", label: "주급" },
  { key: "fortnight", label: "2주급" },
  { key: "month", label: "월급" },
  { key: "year", label: "연봉" },
] as const;

type TextByDay = Record<DayKind, string>;

const toText = (values: Record<DayKind, number>) =>
  Object.fromEntries(DAY_KINDS.map((kind) => [kind, String(values[kind])])) as TextByDay;
const toNumbers = (texts: TextByDay, max: (kind: DayKind) => number) =>
  Object.fromEntries(DAY_KINDS.map((kind) => [kind, parseInput(texts[kind], max(kind))])) as Record<DayKind, number>;

export function WageCalculator() {
  const fx = useFx();
  const isStudent = useVisa() === "student";
  const [employment, setEmployment] = useState<Employment>("casual");
  const baseRate = useNumber(NATIONAL_MINIMUM_WAGE.toFixed(2), 500);
  const weeks = useNumber("48", 52);
  const [hours, setHours] = useState<TextByDay>({ weekday: "24", saturday: "8", sunday: "0", publicHoliday: "0" });
  const [multipliers, setMultipliers] = useState<Record<Employment, TextByDay>>({
    casual: toText(DEFAULT_MULTIPLIERS.casual),
    permanent: toText(DEFAULT_MULTIPLIERS.permanent),
  });

  const texts = multipliers[employment];
  const defaults = toText(DEFAULT_MULTIPLIERS[employment]);
  const edited = DAY_KINDS.some((kind) => texts[kind] !== defaults[kind]);
  const setMultiplierTexts = (next: TextByDay) => setMultipliers({ ...multipliers, [employment]: next });

  const week = weeklyPay(
    baseRate.value,
    toNumbers(hours, (kind) => MAX_HOURS[kind]),
    toNumbers(texts, () => MAX_MULTIPLIER),
  );
  const pay = isStudent
    ? studentPayByPeriod(week.gross, weeks.value)
    : payByPeriod(week.gross, weeks.value, STATUS);
  const crossing = isStudent ? null : weekCrossingFirstBracket(week.gross, weeks.value);
  const earlyNet = week.gross - withheldFromPay(week.gross, 0, STATUS);
  const lateNet = week.gross - withheldFromPay(week.gross, 45_000, STATUS);

  return (
    <CalculatorLayout
      inputs={
        <Panel>
          <VisaChoice />
          <Choice label="고용 형태" value={employment} onChange={setEmployment} options={EMPLOYMENT} />
          <NumberField
            label="정규직 기준 기본 시급"
            field={baseRate}
            prefix="$"
            hint={
              employment === "casual"
                ? `캐주얼 로딩 25%를 더하기 전 시급이에요. 캐주얼 평일 시급은 ${aud(casualRate(baseRate.value))}가 돼요. 계약서에 캐주얼 시급만 있다면 1.25로 나눠서 넣으세요.`
                : "계약서나 Award에 적힌 평일 시급이에요."
            }
          />
          {baseRate.value > 0 && baseRate.value < NATIONAL_MINIMUM_WAGE && (
            <Notice title={`전국 최저시급 ${aud(NATIONAL_MINIMUM_WAGE)}보다 낮아요`} tone="alert">
              21세 이상이라면 비자 종류와 관계없이 최저시급 이상을 받아야 해요. 견습·연소자 등 예외인지 Fair Work
              Ombudsman에서 확인하세요.
            </Notice>
          )}
          <div>
            <h2 className="text-base font-medium tracking-normal">일주일 근무시간과 할증률</h2>
            <div className="mt-2 grid grid-cols-[2.875rem_minmax(0,0.8fr)_minmax(0,1.2fr)_3.5rem] items-center gap-x-1.5 sm:gap-x-3 gap-y-2">
              <span />
              <span className="text-right text-sm text-soft">시간</span>
              <span className="text-right text-sm text-soft">할증률</span>
              <span className="text-right text-sm text-soft">시급</span>
              {week.lines.map(({ kind, rate }) => (
                <div key={kind} className="contents">
                  <span className="text-[0.9375rem] font-medium">{DAY_LABELS[kind]}</span>
                  <NumberInput
                    aria-label={`${DAY_LABELS[kind]} 근무시간`}
                    field={{
                      text: hours[kind],
                      setText: (text) => setHours({ ...hours, [kind]: text }),
                      value: 0,
                      max: MAX_HOURS[kind],
                    }}
                  />
                  <NumberInput
                    aria-label={`${DAY_LABELS[kind]} 할증률(%)`}
                    suffix="%"
                    field={{
                      text: texts[kind],
                      setText: (text) => setMultiplierTexts({ ...texts, [kind]: text }),
                      value: 0,
                      max: MAX_MULTIPLIER,
                    }}
                  />
                  <span className="money text-right text-[0.9375rem]">{aud(rate)}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-sm text-soft">
              기본 할증률은 Hospitality·Retail Award의 일반 근무 기준이에요. 정확한 비율은 업종별 Modern Award와
              직급, 근무 시간대에 따라 다르니 내 Award에 맞게 고치세요.
              {employment === "casual" && " 캐주얼 할증률에는 25% 로딩이 이미 들어 있어요."}
            </p>
            {edited && (
              <button type="button" onClick={() => setMultiplierTexts(defaults)} className="text-link min-h-11 text-[0.9375rem]">
                할증률 기본값으로 되돌리기
              </button>
            )}
          </div>
          <StudentHoursNotice weeklyHours={week.hours} />
          <NumberField
            label="1년에 일하는 주 수"
            field={weeks}
            suffix="주"
            hint={`이동하거나 쉬는 기간을 빼고 넣으세요. 연 소득과 ${isStudent ? "예상 환급액" : "세율 구간"}을 정하는 데 써요.`}
          />
          <FxField />
        </Panel>
      }
      results={
        <>
          <Payslip heading={`Payslip 급여명세서 (주 ${Number(week.hours.toFixed(2))}시간)`} netLabel={isStudent ? "주급 실수령" : "평균 주급 실수령"} pay={pay.week}>
            {crossing && (
              <p className="mt-4 text-sm text-soft">
                연 소득이 $45,000를 넘어서 1년 평균으로 계산했어요. 실제 명세서에는 {crossing}주차 전까지{" "}
                {aud(earlyNet)}, 그 뒤로는 {aud(lateNet)}가 찍혀요.
              </p>
            )}
            {isStudent && (
              <p className="mt-4 text-sm text-soft">
                세법상 거주자가 TFN을 내고 이 일터에서 비과세 한도(tax-free threshold)를 청구했을 때 떼는 금액이에요.
              </p>
            )}
          </Payslip>
          {isStudent && <StudentRefundNotice year={pay.year} weeks={weeks.value} />}
          <section className="rounded-md bg-sheet px-5 py-5 sm:px-7">
            <h2 className="text-lg">기간별 실수령</h2>
            <dl className="mt-2">
              {PERIODS.map(({ key, label }) => (
                <div key={key} className="flex items-start justify-between gap-4 border-b border-line py-3 last:border-0">
                  <dt className="font-medium">{label}</dt>
                  <dd className="money text-right">
                    <span className="block text-lg leading-snug font-bold">{aud(pay[key].net)}</span>
                    <span className="block">{krw(toKrw(pay[key].net, fx.value))}</span>
                    <span className="block text-sm text-soft">
                      세전 {aud(pay[key].gross)}, 세금 {aud(pay[key].tax)}
                    </span>
                    <span className="block text-sm text-soft">Super {aud(pay[key].super)} 별도</span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="text-sm text-soft">
              월급은 한 달 내내 일했을 때(주급 × 52 ÷ 12), 연봉은 {weeks.value}주 일했을 때 금액이에요.
            </p>
          </section>
        </>
      }
    />
  );
}
