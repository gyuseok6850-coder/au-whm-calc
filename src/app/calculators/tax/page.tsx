import Link from "next/link";
import { CalculatorPage } from "@/components/calculator-page";
import { TaxCalculator } from "@/components/calculators/tax";
import { pageMetadata } from "@/lib/metadata";

const PATH = "/calculators/tax";
export const metadata = pageMetadata(PATH);

export default function Page() {
  return (
    <CalculatorPage
      path={PATH}
      heading="호주 워홀 세금과 Tax Return 계산기"
      intro="1년 소득에 붙는 워홀 세금을 구간별로 계산하고, 이미 떼인 세금과 비교해 돌려받을 돈과 더 낼 돈을 보여 줘요."
      calculator={<TaxCalculator />}
      sources={["whmRates", "schedule15", "whmEmployers", "foreignRates", "whmGuide"]}
      faqs={[
        {
          q: "TFN 없이 45%를 떼였는데 전부 돌려받나요?",
          a: "전부는 아니고 워홀 세율과의 차액을 돌려받습니다. 예를 들어 $20,000를 벌고 45%인 $9,000를 떼였다면 확정 세액은 $3,000이므로 $6,000가 환급 대상입니다. TFN을 발급받아 Tax Return을 신고해야 합니다.",
        },
        {
          q: "여러 곳에서 일했는데 왜 세금을 더 내라고 하나요?",
          a: "$45,000 한도는 모든 고용주에게 받은 소득을 합쳐 계산합니다. 각 고용주는 다른 곳의 급여를 모르므로 모두 15%만 뗐다면, 합계가 $45,000를 넘은 부분의 차액을 신고할 때 내야 합니다. ‘직접 입력’으로 바꿔 실제로 떼인 세금을 넣으면 차액을 확인할 수 있습니다.",
        },
        {
          q: "소득이 $45,000 이하이면 신고하지 않아도 되나요?",
          a: "워홀 소득이 급여뿐이고 과세소득이 $45,001보다 적으면 신고 의무가 없을 수 있습니다. 하지만 15%보다 많이 떼였거나 공제받을 비용이 있다면 신고해야 돌려받습니다. 신고 기간은 보통 7월 1일부터 10월 31일까지입니다.",
        },
      ]}
    >
      <h2>계산 방법</h2>
      <p>
        과세소득은 워홀 소득에서 공제액을 뺀 금액입니다. 여기에 $45,000까지 15%, $135,000까지 30%, $190,000까지 37%, 그
        위로 45%를 적용해 확정 세액을 구합니다. 확정 세액보다 많이 떼였다면 환급, 적게 떼였다면 추가 납부입니다.
      </p>
      <p>
        ‘자동 추정’은 고용주 한 곳에서 1년 내내 같은 조건으로 일했다고 보고 떼인 세금을 계산합니다. TFN이 없으면 45%,
        미등록 고용주면 $135,000까지 30%를 적용합니다. 직장을 옮겼거나 중간에 TFN을 냈다면 직접 입력이 더 정확합니다.
      </p>
      <h2>이 계산에 들어 있지 않은 것</h2>
      <p>
        학생비자 등 다른 비자로 번 소득, 이자나 ABN 소득, 메디케어 레비, 세액공제(tax offset)는 계산하지 않습니다. 같은
        해에 워홀과 다른 비자로 모두 일했다면 소득을 나눠 신고해야 하므로 ATO 안내나 등록 세무사를 확인하세요. 세율
        구간의 자세한 설명은 <Link href="/guides/whm-tax-brackets-2026">워홀 세율과 TFN 가이드</Link>에 있습니다.
      </p>
    </CalculatorPage>
  );
}
