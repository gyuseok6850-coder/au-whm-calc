/** 어떤 입력이 와도 0 이상 max 이하의 유한한 수로 바꾼다. */
export function safe(value: number, max = 1e9): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.min(value, max);
}

/** 입력칸의 문자열을 수로 읽는다. 쉼표는 무시하고, 읽을 수 없으면 0 이다. */
export function parseInput(text: string, max?: number): number {
  return safe(Number.parseFloat(text.replace(/[,\s]/g, "")), max);
}

/** 센트 단위 반올림. 33.049999… 같은 부동소수 오차를 먼저 걷어낸다. */
export function cents(value: number): number {
  return Math.round(Number((value * 100).toFixed(6))) / 100;
}
