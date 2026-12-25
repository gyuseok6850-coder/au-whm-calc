import Link from "next/link";
import { CalculatorPage } from "@/components/calculator-page";
import { SavingsCalculator } from "@/components/calculators/savings";
import { pageMetadata } from "@/lib/metadata";

const PATH = "/calculators/savings";
export const metadata = pageMetadata(PATH);

export default function Page() {
  return (
    <CalculatorPage
      path={PATH}
      heading="워홀·유학생 저축과 귀국 자금 시뮬레이터"
      intro="주급에서 생활비를 빼면 한 달에 얼마가 남고, 1년 뒤 한국에 얼마를 가져갈 수 있는지 계산해요."
      calculator={<SavingsCalculator />}
      sources={["whmRates", "residentWithholding", "studentVisa", "minimumWage", "dasp"]}
      faqs={[
        {
          q: "생활비 기본값은 호주 평균인가요?",
          a: "아닙니다. 계산 방법을 보여 주기 위한 예시 금액입니다. 렌트비는 도시, 방 형태, 계절에 따라 크게 다르므로 살 지역의 셰어하우스 시세를 직접 확인해 넣으세요.",
        },
        {
          q: "본드(보증금)는 초기 정착비에 넣어야 하나요?",
          a: "처음에 필요한 현금을 보려면 넣는 것이 맞습니다. 문제없이 퇴거하면 돌려받는 돈이므로, 귀국 자금만 따질 때는 빼고 다시 계산해 보세요. 중고차도 되팔 금액을 예상할 수 있다면 그만큼 빼면 됩니다.",
        },
        {
          q: "한국으로 송금할 때 비용도 반영되나요?",
          a: "아니요. 원화 금액은 입력한 환율을 그대로 곱한 값입니다. 실제로는 송금 수수료와 환율 차이가 있으므로, 이용할 송금 서비스가 제시하는 환율을 넣으면 더 현실적인 금액이 나옵니다.",
        },
      ]}
    >
      <h2>계산 방법</h2>
      <p>
        1년 실수령은 세금을 뺀 주급에 일하는 주 수를 곱한 금액입니다. 생활비는 일하지 않는 주에도 나가므로 주간 지출은
        52주, 월간 지출은 12개월로 계산합니다. 둘의 차이가 1년 저축이고, 12로 나누면 한 달 평균입니다.
      </p>
      <p>
        학생비자를 고르면 거주자 원천징수 기준으로 세금을 뺍니다. 학비는 생활비 항목에 없으므로 직접 부담한다면 여가·기타나
        초기 정착비에 더하세요. Tax Return 환급액과 Super 환급액은 받는 시점이 달라 저축에 넣지 않고 따로 보여 줍니다.
      </p>
      <p>
        초기 정착비 회수 시점은 저축이 1년 동안 고르게 쌓인다고 보고 구합니다. 도착 직후 일을 구하는 데 시간이 걸리면
        실제 회수는 그만큼 늦어집니다. 처음 몇 주를 버틸 생활비는 정착비와 따로 준비하는 편이 안전합니다.
      </p>
      <h2>결과를 바꾸는 가장 큰 변수</h2>
      <p>
        식비를 줄이는 것보다 일하는 주 수와 렌트비가 결과에 더 크게 영향을 줍니다. 일자리를 옮기며 4주를 쉬면 4주치 급여가
        사라지지만 렌트비는 계속 나갑니다. 주말 근무가 가능한 일자리라면{" "}
        <Link href="/calculators/wage">주급 계산기</Link>에서 할증을 포함한 세전 주급을 구해 여기에 넣어 보세요.
      </p>
    </CalculatorPage>
  );
}
