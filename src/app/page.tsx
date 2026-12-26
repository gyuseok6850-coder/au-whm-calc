import { QuickCalculator } from "@/components/calculators/quick";
import { WebApplicationLd } from "@/components/calculator-page";
import { FaqSection, RouteList, SourceList } from "@/components/ui";
import { routesIn } from "@/config/routes";
import { CASUAL_MINIMUM_WAGE, NATIONAL_MINIMUM_WAGE, NATIONAL_MINIMUM_WEEKLY } from "@/lib/constants";
import { aud } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/");

const FIGURES = [
  ["전국 최저시급", aud(NATIONAL_MINIMUM_WAGE), `주 38시간 ${aud(NATIONAL_MINIMUM_WEEKLY)}, 21세 이상`],
  ["캐주얼 최저시급", aud(CASUAL_MINIMUM_WAGE), "25% 로딩 포함"],
  ["워홀 소득세", "15%", "$45,000까지. 넘은 금액은 30%부터"],
  ["유학생(거주자) 비과세 한도", "$18,200", "1년 기준. 넘은 금액은 15%부터"],
  ["TFN 미제출", "45%", "워홀 기준 원천징수. 유학생은 47%"],
  ["Super", "12%", "급여와 별도로 고용주가 적립"],
  ["DASP 세율", "65%", "워홀 비자 기준. 다른 임시비자는 35%"],
] as const;

const FAQS = [
  {
    q: "유학생도 이 계산기를 쓸 수 있나요?",
    a: "네. 계산기에서 ‘학생비자 (거주자)’를 고르면 ATO의 거주자 원천징수 기준으로 실수령액을 계산합니다. 6개월 이상 과정에 다니며 호주에서 생활하는 유학생을 기준으로 하고, 고른 비자는 다른 계산기로 옮겨도 유지됩니다. 급여에서 떼인 세금이 1년 세금보다 많으면 Tax Return 때 돌려받는데, 이 금액은 세금 계산기에서 확인할 수 있습니다. 학기 중 근무시간은 2주에 48시간으로 제한됩니다.",
  },
  {
    q: "계산 결과가 급여명세서와 조금 달라요. 왜 그런가요?",
    a: "고용주는 ATO 세금표에 따라 센트를 버리거나 반올림해서 원천징수하고, 급여명세서에는 수당이나 초과근무가 따로 들어갈 수 있습니다. 몇 달러 정도의 차이는 자연스럽지만, 세금 비율이 15%가 아니라 30%나 45%라면 고용주 등록 여부와 TFN 제출 상태를 확인하세요.",
  },
  {
    q: "환율은 실시간인가요?",
    a: "아닙니다. 외부 환율 정보를 불러오지 않으며, 920원은 고쳐 쓰기 위한 참고용 기본값입니다. 입력한 환율은 이 브라우저에만 저장되고 다른 계산기에도 같이 적용됩니다.",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-12">
      <h1 className="text-[1.75rem] sm:text-[2.75rem]">이번 주 일한 돈, 통장에는 얼마 들어올까요?</h1>
      <p className="mt-3 max-w-2xl text-soft">
        비자를 고르고 시급과 근무시간을 넣으면 세금을 뺀 실수령액이 바로 나와요. 2026년 7월부터 적용된 2026–27 공식 수치로
        계산해요.
      </p>
      <div className="mt-8">
        <QuickCalculator />
      </div>

      <div className="mt-20 grid gap-16 lg:grid-cols-2 lg:gap-10">
        <section>
          <h2 className="mb-4 text-[1.375rem]">더 자세히 계산하기</h2>
          <RouteList routes={routesIn("calculator")} />
        </section>
        <section>
          <h2 className="mb-4 text-[1.375rem]">2026–27 핵심 숫자</h2>
          <dl className="border-t border-line">
            {FIGURES.map(([label, value, note]) => (
              <div key={label} className="flex items-baseline justify-between gap-4 border-b border-line py-3.5">
                <dt>
                  <span className="font-medium">{label}</span>
                  <span className="block text-sm text-soft">{note}</span>
                </dt>
                <dd className="money text-xl font-bold">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <div className="mt-20 space-y-16">
        <section className="max-w-2xl">
          <h2 className="mb-4 text-[1.375rem]">출국 준비부터 귀국까지 읽어 두면 좋은 글</h2>
          <RouteList routes={routesIn("guide")} />
        </section>
        <FaqSection faqs={FAQS} />
        <SourceList keys={["minimumWage", "whmRates", "residentWithholding", "studentVisa", "superGuarantee", "dasp"]} />
      </div>
      <WebApplicationLd path="/" />
    </div>
  );
}
