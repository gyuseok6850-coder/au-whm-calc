import { safe } from "./num";

const audFormat = new Intl.NumberFormat("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const wholeFormat = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 0 });

export const aud = (value: number) => `$${audFormat.format(safe(value))}`;
export const audWhole = (value: number) => `$${wholeFormat.format(safe(value))}`;
export const krw = (value: number) => `${wholeFormat.format(safe(value, 1e14))}원`;
export const percent = (rate: number) => `${Number((rate * 100).toFixed(1))}%`;
export const toKrw = (value: number, rate: number) => Math.round(safe(value) * safe(rate));
