"use client";

import { useCallback, useSyncExternalStore } from "react";
import { DEFAULT_KRW_PER_AUD } from "@/lib/constants";
import { parseInput } from "@/lib/num";
import { NumberField } from "./fields";

const KEY = "au-whm-calc:krw-per-aud";
const MAX_RATE = 10_000;
const listeners = new Set<() => void>();
let current: string | null = null;

function read(): string {
  if (current === null) {
    try {
      current = localStorage.getItem(KEY) ?? String(DEFAULT_KRW_PER_AUD);
    } catch {
      current = String(DEFAULT_KRW_PER_AUD);
    }
  }
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** 모든 계산기가 함께 쓰는 환율. 이 브라우저에만 저장한다. */
export function useFx() {
  const text = useSyncExternalStore(subscribe, read, () => String(DEFAULT_KRW_PER_AUD));
  const setText = useCallback((next: string) => {
    current = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // 저장이 막힌 브라우저에서는 이번 방문 동안만 유지된다.
    }
    listeners.forEach((listener) => listener());
  }, []);
  return { text, setText, value: parseInput(text, MAX_RATE), max: MAX_RATE };
}

export function FxField() {
  return (
    <NumberField
      label="환율 (직접 수정)"
      field={useFx()}
      prefix="A$1 ="
      suffix="원"
      hint={`실시간 환율이 아니에요. ${DEFAULT_KRW_PER_AUD}원은 참고용 기본값이니 오늘 환율로 고쳐 쓰세요.`}
    />
  );
}
