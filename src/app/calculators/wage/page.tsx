import Link from "next/link";
import { CalculatorPage } from "@/components/calculator-page";
import { WageCalculator } from "@/components/calculators/wage";
import { pageMetadata } from "@/lib/metadata";

const PATH = "/calculators/wage";
export const metadata = pageMetadata(PATH);

export default function Page() {
  return (
    <CalculatorPage
      path={PATH}
      heading="평일·주말·공휴일 시급과 주급 계산기"
      intro="비자를 고르고 요일별 근무시간을 넣으면 할증이 붙은 시급과 주급, 세금을 뺀 실수령액을 계산해요. Super 12%는 따로 보여 줘요."
      calculator={<WageCalculator />}
      sources={[
        "hospitalityAward",
        "retailAward",
        "payCalculator",
        "minimumWage",
        "schedule15",
        "residentWithholding",
        "studentVisa",
      ]}
      faqs={[
        {
          q: "캐주얼인데 왜 정규직 기준 시급을 넣나요?",
          a: "Award의 할증률은 정규직 기본 시급에 곱하도록 정해져 있고, 캐주얼 비율(평일 125%, 토요일 150% 등)에는 25% 로딩이 이미 들어 있습니다. 캐주얼 시급에 다시 곱하면 실제보다 많은 금액이 나옵니다. 캐주얼 시급만 안다면 1.25로 나눈 값을 넣으세요.",
        },
        {
          q: "평균 주급과 실제 통장에 찍힌 금액이 다른 이유는 무엇인가요?",
          a: "워홀 비자로 연 소득이 $45,000를 넘으면 이 계산기는 1년 세금을 일한 주 수로 나눈 평균을 보여 줍니다. 실제로는 누적 소득이 $45,000가 될 때까지 15%를 떼고, 그 뒤부터 30%를 떼기 때문에 앞쪽 주급이 더 많고 뒤쪽 주급이 더 적습니다.",
        },
        {
          q: "유학생 실수령액은 어떻게 계산하나요?",
          a: "세법상 거주자가 TFN을 내고 이 일터에서 비과세 한도를 청구했다고 보고, ATO의 주급 원천징수 공식으로 세금을 구합니다. 일터가 두 곳 이상이면 비과세 한도는 한 곳에서만 청구하므로 두 번째 일터에서는 세금을 더 떼입니다. 더 떼인 세금은 Tax Return 때 정산됩니다.",
        },
        {
          q: "초과근무 수당도 계산되나요?",
          a: "아니요. 이 계산기는 정규 근무시간의 요일별 할증만 다룹니다. 초과근무율과 적용 기준은 Award마다 다르고 Super도 보통 붙지 않습니다. 초과근무가 있다면 급여명세서와 Award를 직접 확인하세요.",
        },
      ]}
    >
      <h2>계산 방법</h2>
      <p>
        요일별 시급은 정규직 기본 시급에 할증률을 곱해 센트 단위로 반올림합니다. 여기에 근무시간을 곱해 더한 금액이 세전
        주급입니다. 워홀 비자는 세전 주급에 1년에 일하는 주 수를 곱해 연 소득을 구하고 417·462 비자의 WHM 세율을
        적용합니다. TFN을 냈고 고용주가 WHM 고용주로 등록했다고 가정합니다.
      </p>
      <p>
        학생비자를 고르면 급여명세서처럼 그 주의 급여에 ATO 주급 원천징수 공식을 적용합니다. 연 단위 실수령액은 매주 같은
        급여를 받는다고 본 금액이며, Tax Return 때 돌려받을 돈은 따로 표시합니다.
      </p>
      <p>
        Super는 세전 급여의 12%로 계산하며 실수령액에서 빼지 않습니다. 고용 계약에 “시급에 Super 포함”이라고 적혀
        있다면, 그 시급에서 Super를 뺀 금액이 최저 기준을 넘는지 확인해야 합니다.
      </p>
      <h2>할증률은 Award마다 다릅니다</h2>
      <p>
        기본값은 호스피탈리티와 리테일 Award의 일반 근무 비율입니다. 매니저 직급, 교대근무, 야간 근무, 농장이나 청소처럼
        다른 Award를 따르는 일자리는 비율이 다릅니다. 자세한 내용은{" "}
        <Link href="/guides/penalty-rates-basics">주말·공휴일 수당 가이드</Link>에 정리했습니다. 할증률은 비자와 관계없이
        같습니다.
      </p>
    </CalculatorPage>
  );
}
