"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { STUDENT_FORTNIGHT_HOURS } from "@/lib/constants";
import { aud, krw, toKrw } from "@/lib/format";
import { studentTaxReturn, type PeriodPay } from "@/lib/wage";
import { Choice } from "./fields";
import { useFx } from "./fx";
import { Notice } from "./ui";

export type Visa = "whm" | "student";

// 페이지를 옮겨도 선택이 유지되지만 저장하지는 않으므로 새로고침하면 처음으로 돌아간다.
let current: Visa = "whm";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function setVisa(next: Visa) {
  current = next;
  listeners.forEach((listener) => listener());
}

/** 모든 계산기가 함께 쓰는 비자 선택 */
export function useVisa(): Visa {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => "whm" as const,
  );
}

export function VisaChoice() {
  const visa = useVisa();
  return (
    <Choice
      label="어떤 비자로 일하나요?"
      value={visa}
      onChange={setVisa}
      options={[
        { value: "whm", label: "워홀 417·462" },
        { value: "student", label: "학생비자 (거주자)" },
      ]}
      hint={
        visa === "student"
          ? "6개월 이상 과정에 등록해 호주에서 지내는 유학생은 보통 세법상 거주자예요. 6개월보다 짧은 과정이라면 비거주자로 보아 첫 $1부터 30%가 붙을 수 있어요."
          : undefined
      }
    />
  );
}

export function StudentHoursNotice({ weeklyHours }: { weeklyHours: number }) {
  if (useVisa() !== "student" || weeklyHours * 2 <= STUDENT_FORTNIGHT_HOURS) return null;
  return (
    <Notice title={`학기 중에는 2주에 ${STUDENT_FORTNIGHT_HOURS}시간까지 일할 수 있어요`} tone="alert">
      이 시간을 매주 일하면 2주에 {Number((weeklyHours * 2).toFixed(2))}시간이에요. 방학에는 제한이 없고, 석사
      연구과정과 박사과정은 학기 중에도 제한이 없어요. 한도를 넘기면 비자 조건 위반이 될 수 있어요.
    </Notice>
  );
}

/** 급여에서 떼인 세금과 1년 확정 세액의 차이. 실수령액에는 넣지 않는다. */
export function StudentRefundNotice({ year, weeks }: { year: PeriodPay; weeks: number }) {
  const fx = useFx();
  const { refund } = studentTaxReturn(year);
  if (refund <= 0) return null;
  return (
    <Notice title={`Tax Return 때 약 ${aud(refund)}를 돌려받을 수 있어요`}>
      1년에 {weeks}주를 이 주급으로 일했을 때이고, 원화로 {krw(toKrw(refund, fx.value))} 정도예요. 실수령액에는 더하지
      않았어요. 메디케어 면제나 연중 입국까지 반영하려면{" "}
      <Link href="/calculators/tax" className="text-link">
        세금 계산기
      </Link>
      를 쓰세요.
    </Notice>
  );
}
