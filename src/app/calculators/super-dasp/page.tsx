import Link from "next/link";
import { CalculatorPage } from "@/components/calculator-page";
import { SuperDaspCalculator } from "@/components/calculators/super-dasp";
import { SOURCES } from "@/lib/constants";
import { pageMetadata } from "@/lib/metadata";

const PATH = "/calculators/super-dasp";
export const metadata = pageMetadata(PATH);

const STEPS = [
  { when: "일하는 동안", what: "펀드 앱에서 급여일마다 Super가 들어오는지 확인합니다. 급여일로부터 영업일 7일 안에 도착하는 것이 원칙입니다." },
  { when: "출국 전", what: "모든 펀드의 이름과 회원번호를 적어 둡니다. myGov에 ATO를 연결하면 흩어진 계좌를 한 번에 볼 수 있습니다." },
  { when: "출국 전", what: "여권 사본, 비자 승인서, TFN, 급여명세서를 저장하고 펀드 연락처를 한국에서 쓸 이메일로 바꿉니다." },
  { when: "출국 후", what: "비자가 만료되거나 취소됐는지 확인합니다. 유효한 비자가 남아 있으면 신청서를 제출할 수 없습니다." },
  { when: "출국 후", what: "ATO의 DASP 온라인 시스템에서 펀드별로 신청합니다. 이용료는 없습니다." },
  { when: "신청 후", what: "서류가 갖춰지면 보통 28일 안에 세금을 뺀 금액이 지급됩니다. 펀드가 추가 서류를 요청하면 바로 답합니다." },
];

export default function Page() {
  return (
    <CalculatorPage
      path={PATH}
      heading="Super 적립액과 귀국 환급(DASP) 계산기"
      intro="호주에서 쌓은 연금을 귀국한 뒤 찾을 때 세금을 빼고 얼마를 받는지 계산해요. 워홀 비자와 다른 임시비자의 결과를 나란히 비교해요."
      calculator={<SuperDaspCalculator />}
      sources={["dasp", "superGuarantee", "paydaySuper"]}
      faqs={[
        {
          q: "왜 잔액이 고용주가 넣은 12%보다 적나요?",
          a: "펀드는 고용주 납입금에서 15%의 기여금세를 먼저 떼고, 운영 수수료와 보험료도 차감합니다. 투자 수익이나 손실도 반영됩니다. 이 계산기는 투자 수익을 0으로 보고 계산하므로, 정확한 잔액을 안다면 직접 입력하는 편이 좋습니다.",
        },
        {
          q: "학생비자에서 워홀비자로 바꿨다면 어떤 세율인가요?",
          a: "같은 펀드에 워홀 기간의 적립금이 들어 있으면 그 펀드에서 받는 금액 전체에 65%가 적용됩니다. 워홀 기간 적립금이 없는 다른 펀드라면 일반 세율 35%가 적용될 수 있습니다. 세율은 각 펀드가 따로 판단합니다.",
        },
        {
          q: "호주에 있는 동안 미리 찾을 수 있나요?",
          a: "DASP는 호주를 떠났고 비자가 끝난 뒤에만 제출할 수 있습니다. 신청서를 미리 작성해 저장해 두는 것은 가능합니다.",
        },
      ]}
    >
      <h2>환급 신청 체크리스트</h2>
      <ol className="!mt-6 space-y-5">
        {STEPS.map((step, index) => (
          <li key={step.what} className="flex gap-4">
            <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-net font-bold text-white">
              {index + 1}
            </span>
            <span>
              <span className="block font-semibold">{step.when}</span>
              {step.what}
            </span>
          </li>
        ))}
      </ol>
      <p>
        신청은{" "}
        <a href={SOURCES.dasp.url} target="_blank" rel="noopener noreferrer">
          ATO의 DASP 안내 페이지
        </a>
        에서 시작하세요. 수수료를 받는 대행업체를 쓰지 않아도 됩니다.
      </p>
      <h2>계산 방법</h2>
      <p>
        주급과 일한 기간을 곱한 금액의 12%가 고용주 적립액입니다. 기여금세 15%와 수수료를 뺀 잔액에 워홀 65%, 다른
        임시비자 35%의 세율을 적용합니다. 잔액 전체를 세율이 적용되는 taxable component로 봅니다. 본인이 세후 급여로
        추가 납입한 돈이 있다면 그 부분에는 세금이 붙지 않아 실제 수령액이 더 많습니다.
      </p>
      <p>
        제도와 신청 절차는 <Link href="/guides/dasp-super-refund-guide">Super 환급 가이드</Link>에서 더 자세히 설명합니다.
      </p>
    </CalculatorPage>
  );
}
