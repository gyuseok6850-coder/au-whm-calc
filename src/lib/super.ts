import {
  DASP_RATES,
  SUPER_CONTRIBUTIONS_TAX_RATE,
  SUPER_GUARANTEE_RATE,
  type DaspKind,
} from "./constants";
import { cents, safe } from "./num";

export const superGuarantee = (earnings: number) => cents(safe(earnings) * SUPER_GUARANTEE_RATE);

export function dasp(balance: number, kind: DaspKind) {
  const amount = cents(safe(balance));
  const tax = cents(amount * DASP_RATES[kind]);
  return { balance: amount, tax, net: cents(amount - tax) };
}

export interface SuperBalance {
  contributions: number;
  contributionsTax: number;
  fees: number;
  balance: number;
}

/** 고용주 납입금에서 기여금세와 수수료를 뺀, 실제로 계좌에 남는 금액 */
export function superBalance(input: {
  earnings: number;
  applyContributionsTax: boolean;
  fees: number;
}): SuperBalance {
  const contributions = superGuarantee(input.earnings);
  const contributionsTax = input.applyContributionsTax
    ? cents(contributions * SUPER_CONTRIBUTIONS_TAX_RATE)
    : 0;
  const fees = Math.min(cents(safe(input.fees)), cents(contributions - contributionsTax));
  return { contributions, contributionsTax, fees, balance: cents(contributions - contributionsTax - fees) };
}
