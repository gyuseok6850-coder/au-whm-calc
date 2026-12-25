"use client";

import { useId, useState } from "react";
import { parseInput } from "@/lib/num";

export interface NumberState {
  text: string;
  setText: (text: string) => void;
  value: number;
  max: number;
}

export function useNumber(initial: string, max = 10_000_000): NumberState {
  const [text, setText] = useState(initial);
  return { text, setText, value: parseInput(text, max), max };
}

const exceeds = (field: NumberState) => parseInput(field.text) > field.max;

/** 라벨이 없는 입력칸. 표 안에서는 이것만 쓰고 aria-label 을 준다. */
export function NumberInput({
  field,
  prefix,
  suffix,
  ...aria
}: {
  field: NumberState;
  prefix?: string;
  suffix?: string;
  id?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
}) {
  return (
    <span
      className={`flex min-w-0 items-center gap-1 rounded-lg border bg-sheet px-2 min-[360px]:px-3 focus-within:outline-3 focus-within:outline-offset-1 focus-within:outline-net ${
        exceeds(field) ? "border-alert" : "border-soft/50"
      }`}
    >
      {prefix && <span className="shrink-0 whitespace-nowrap text-soft">{prefix}</span>}
      <input
        {...aria}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        maxLength={14}
        aria-invalid={exceeds(field)}
        value={field.text}
        onChange={(event) => field.setText(event.target.value.replace(/[^\d.,]/g, ""))}
        onFocus={(event) => event.target.select()}
        className="money h-11 w-full min-w-0 bg-transparent text-right text-base font-medium outline-none"
      />
      {suffix && <span className="shrink-0 text-sm text-soft">{suffix}</span>}
    </span>
  );
}

export function NumberField({
  label,
  field,
  prefix,
  suffix,
  hint,
}: {
  label: string;
  field: NumberState;
  prefix?: string;
  suffix?: string;
  hint?: React.ReactNode;
}) {
  const id = useId();
  const tooBig = exceeds(field);
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label}
      </label>
      <NumberInput
        id={id}
        field={field}
        prefix={prefix}
        suffix={suffix}
        aria-describedby={hint || tooBig ? `${id}-hint` : undefined}
      />
      {(hint || tooBig) && (
        <p id={`${id}-hint`} className={`mt-1.5 text-sm ${tooBig ? "text-alert" : "text-soft"}`}>
          {tooBig ? `최대 ${field.max.toLocaleString("ko-KR")}까지 계산해요.` : hint}
        </p>
      )}
    </div>
  );
}

export function Choice<T extends string>({
  label,
  value,
  onChange,
  options,
  hint,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: readonly { value: T; label: string }[];
  hint?: React.ReactNode;
}) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-1.5 font-medium">{label}</legend>
      <div className="grid auto-cols-fr grid-flow-col gap-1 rounded-lg bg-paper p-1">
        {options.map((option) => (
          <label
            key={option.value}
            className="relative flex min-h-11 cursor-pointer items-center justify-center rounded-md px-2 text-center text-[0.9375rem] leading-snug text-soft has-checked:bg-net has-checked:font-semibold has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-net"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
      {hint && <p className="mt-1.5 text-sm text-soft">{hint}</p>}
    </fieldset>
  );
}
