import type { RoutePath } from "@/config/routes";
import {
  CASUAL_MINIMUM_WAGE,
  DEFAULT_KRW_PER_AUD,
  NATIONAL_MINIMUM_WAGE,
  NATIONAL_MINIMUM_WEEKLY,
  type SourceKey,
} from "@/lib/constants";
import { aud, krw, toKrw } from "@/lib/format";
import { dasp, superBalance } from "@/lib/super";
import { foreignResidentTax, noTfnTax, whmTax } from "@/lib/tax";
import { DEFAULT_MULTIPLIERS, weeklyPay } from "@/lib/wage";
import type { Faq } from "@/components/ui";
import { JOURNEY_GUIDES } from "./guides-journey";

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  list?: string[];
  table?: { caption: string; head: string[]; rows: string[][] };
}

export interface Guide {
  slug: string;
  path: RoutePath;
  heading: string;
  summary: string;
  sections: GuideSection[];
  faqs: Faq[];
  /** 글 아래에 링크할 계산기 */
  calculators: RoutePath[];
  sources: SourceKey[];
  /** 처음 올린 날과 공식 자료를 마지막으로 확인한 날 */
  publishedOn?: string;
  verifiedOn?: string;
}

const MIN = aud(NATIONAL_MINIMUM_WAGE);
const CASUAL = aud(CASUAL_MINIMUM_WAGE);

const casualWeek = weeklyPay(
  NATIONAL_MINIMUM_WAGE,
  { weekday: 24, saturday: 8, sunday: 0, publicHoliday: 0 },
  DEFAULT_MULTIPLIERS.casual,
);
const [casualWeekday, casualSaturday, casualSunday, casualHoliday] = casualWeek.lines.map((line) => aud(line.rate));

const superExample = superBalance({ earnings: 48_000, applyContributionsTax: true, fees: 0 });
const superWhm = dasp(superExample.balance, "whm");
const superStudent = dasp(superExample.balance, "temporaryTaxed");

export const GUIDES: Guide[] = [
  {
    slug: "minimum-wage-2026",
    path: "/guides/minimum-wage-2026",
    heading: `2026–27 호주 최저시급: 기본 ${MIN}, 캐주얼 ${CASUAL}`,
    summary: `2026년 7월 1일부터 호주 전국 최저시급은 ${MIN}입니다. 캐주얼은 25% 로딩이 붙어 ${CASUAL}입니다. 다만 카페, 식당, 마트, 농장, 청소처럼 워홀러가 많이 일하는 업종은 대부분 별도의 Award 시급을 따릅니다.`,
    sections: [
      {
        heading: "숫자부터 정리하면",
        paragraphs: [
          `전국 최저임금(National Minimum Wage)은 주 38시간 기준 ${aud(NATIONAL_MINIMUM_WEEKLY)}, 시급으로는 ${MIN}입니다. 시급에 38시간을 곱하면 ${aud(NATIONAL_MINIMUM_WAGE * 38)}라서 공식 주급과 18센트 차이가 납니다. 주급을 먼저 정한 뒤 38로 나눠 센트 단위로 반올림했기 때문이며, 어느 쪽도 틀린 숫자가 아닙니다.`,
          `인상된 금액은 2026년 7월 1일 이후 처음 시작하는 급여 주기부터 적용됩니다. 급여 주기가 7월 6일에 시작하는 사업장이라면 7월 6일 근무분부터 오른 시급을 받습니다. 7월 첫 주 명세서에 예전 시급이 찍혀 있다면 주기가 언제 시작했는지 먼저 확인하세요.`,
        ],
        table: {
          caption: "2026–27 전국 최저임금",
          head: ["구분", "시급", "38시간"],
          rows: [
            ["풀타임·파트타임", MIN, aud(NATIONAL_MINIMUM_WEEKLY)],
            ["캐주얼 (25% 로딩 포함)", CASUAL, aud(CASUAL_MINIMUM_WAGE * 38)],
          ],
        },
      },
      {
        heading: "내 시급은 최저시급이 아니라 Award가 정합니다",
        paragraphs: [
          "전국 최저시급은 Award나 회사별 협약(enterprise agreement)이 적용되지 않는 21세 이상 근로자를 위한 금액입니다. 호주에는 업종별 최저 근로조건을 정한 Modern Award가 있고, 호스피탈리티, 소매, 청소, 원예농업 같은 일자리는 대부분 여기에 들어갑니다.",
          "Award는 직급(level)마다 시급이 다르고 주말 할증, 야간 수당, 유니폼 수당까지 정해 둡니다. 그래서 “최저시급은 넘으니까 괜찮다”는 말만 듣고 넘어가면 안 됩니다. 커피를 만들거나 계산대를 맡는 사람은 입문 직급보다 높은 시급을 받아야 하는 경우가 많습니다.",
          "2026년에는 Award 최저시급도 4.75% 올랐습니다. 입문 직급의 첫 6개월에는 전국 최저시급보다 조금 낮은 $25.74가 적용될 수 있지만, 그 기간이 지나면 최소한 전국 최저시급 이상이어야 합니다.",
        ],
      },
      {
        heading: "내 Award 시급을 확인하는 순서",
        paragraphs: ["계약서에 Award 이름이 적혀 있지 않더라도 직접 확인할 수 있습니다."],
        list: [
          "계약서와 급여명세서에서 Award 이름, 직급(classification), 고용 형태를 찾습니다.",
          "Fair Work Ombudsman의 Pay and Conditions Tool에 업종과 하는 일을 넣어 직급별 시급을 봅니다.",
          "캐주얼이라면 표의 캐주얼 시급에 25% 로딩이 이미 들어 있는지 확인합니다. 대부분 포함된 금액입니다.",
          "주말과 공휴일 시급을 따로 확인하고, 명세서에 요일별 시간이 나뉘어 있는지 봅니다.",
          "차이가 있으면 근무표와 명세서를 모아 고용주에게 먼저 문의하고, 해결되지 않으면 Fair Work Ombudsman에 도움을 요청합니다.",
        ],
      },
      {
        heading: "이런 제안은 조심하세요",
        paragraphs: [
          `“현금으로 시급 $20, 대신 세금은 없음” 같은 제안은 겉보기와 다릅니다. 캐주얼 최저시급 ${CASUAL}에서 15% 세금을 빼도 시간당 ${aud(CASUAL_MINIMUM_WAGE * 0.85)}가 남고, Super 12%도 따로 쌓입니다. 현금 급여는 기록이 없어서 다쳤을 때 산재 처리나 세컨드 비자 증빙에도 불리합니다.`,
          "비자 조건을 이유로 최저시급보다 적게 주는 것은 허용되지 않습니다. 비자 종류와 관계없이 호주에서 일하는 사람은 같은 최저 기준을 적용받습니다.",
        ],
      },
    ],
    faqs: [
      {
        q: "워홀 비자나 학생비자도 똑같은 최저시급을 받나요?",
        a: "네. 전국 최저시급과 Award는 비자 종류와 관계없이 적용됩니다. 다만 21세 미만이거나 견습·훈련생이면 별도의 낮은 비율이 적용될 수 있습니다.",
      },
      {
        q: "캐주얼이 시급이 높은데 더 유리한가요?",
        a: "캐주얼은 25%를 더 받는 대신 유급 연차와 유급 병가가 없고 근무시간이 보장되지 않습니다. 근무시간이 일정하고 오래 일할 곳이라면 파트타임이나 풀타임이 나을 수 있습니다.",
      },
      {
        q: "트라이얼(무급 시범 근무)은 합법인가요?",
        a: "기술을 보여 주는 데 필요한 짧은 시간이고 직접 감독을 받는 경우에만 무급이 허용됩니다. 그보다 길게 일하거나 실제 업무를 맡았다면 그 시간의 임금을 받아야 합니다.",
      },
    ],
    calculators: ["/calculators/wage"],
    sources: ["minimumWage", "wageReview", "payCalculator", "visaWorkers"],
  },
  {
    slug: "whm-tax-brackets-2026",
    path: "/guides/whm-tax-brackets-2026",
    heading: "호주 워홀 세율: 15%에서 30%로 넘어갈 때 생기는 일",
    summary:
      "417·462 비자로 번 돈은 첫 $1부터 15%, $45,000를 넘은 부분부터 30%의 세금을 냅니다. 구간을 넘는다고 전체 소득의 세율이 바뀌지는 않습니다. 정작 큰돈이 새는 곳은 TFN을 늦게 냈을 때의 45% 원천징수입니다.",
    sections: [
      {
        heading: "2026–27 워홀 세율표",
        paragraphs: [
          "워킹홀리데이 메이커(WHM)에게는 호주 거주자가 받는 $18,200 비과세 구간이 없습니다. 대신 $45,000까지 15%의 단일 세율이 적용됩니다. 소득은 7월 1일부터 다음 해 6월 30일까지를 한 해로 계산하므로, 3월에 입국해 다음 해 2월에 떠난다면 소득이 두 회계연도로 나뉩니다. 이 경우 $45,000 한도도 해마다 새로 시작합니다.",
        ],
        table: {
          caption: "2026–27 WHM 세율과 구간 끝까지의 누적 세금",
          head: ["소득 구간", "세율", "누적 세금"],
          rows: [
            ["$0~$45,000", "15%", aud(whmTax(45_000))],
            ["$45,001~$135,000", "30%", aud(whmTax(135_000))],
            ["$135,001~$190,000", "37%", aud(whmTax(190_000))],
            ["$190,001 이상", "45%", "소득에 따라"],
          ],
        },
      },
      {
        heading: "$45,000를 넘으면 손해일까",
        paragraphs: [
          `아닙니다. 30%는 $45,000를 넘은 금액에만 붙습니다. 1년에 $45,000를 벌면 세금은 ${aud(whmTax(45_000))}, $50,000를 벌면 ${aud(whmTax(50_000))}입니다. $5,000를 더 벌어 세금은 ${aud(whmTax(50_000) - whmTax(45_000))} 늘고 ${aud(5_000 - whmTax(50_000) + whmTax(45_000))}가 남습니다. “구간을 넘기 전에 일을 그만둬야 한다”는 조언은 맞지 않습니다.`,
          "주의할 점은 일터가 여러 곳일 때입니다. $45,000 한도는 고용주별이 아니라 한 사람의 1년 소득 전체를 기준으로 합니다. 그런데 새 고용주는 이전 직장에서 얼마를 받았는지 모르기 때문에 계속 15%만 뗄 수 있습니다. 두 곳에서 $30,000씩 받고 모두 15%만 떼였다면 1년 소득은 $60,000이고, " +
            `확정 세액 ${aud(whmTax(60_000))}에서 이미 낸 $9,000를 뺀 ${aud(whmTax(60_000) - 9_000)}를 신고할 때 더 내야 합니다. 합계가 $45,000에 가까워지면 고용주에게 알리거나 차액을 미리 떼어 두세요.`,
        ],
      },
      {
        heading: "TFN이 없으면 45%를 떼입니다",
        paragraphs: [
          `일을 시작하고 28일 안에 TFN을 알려 주지 않으면 고용주는 급여에서 45%를 떼야 합니다. 주급 $1,000라면 $150 대신 ${aud(noTfnTax(1_000))}가 빠집니다. 더 떼인 돈은 사라지는 것이 아니라서, TFN을 받은 뒤 Tax Return을 신고하면 WHM 세율로 다시 계산해 차액을 돌려받습니다. 하지만 회계연도가 끝날 때까지 수천 달러가 묶일 수 있습니다.`,
        ],
        list: [
          "TFN은 호주에 도착한 뒤 온라인으로 무료 신청합니다. 수수료를 요구하는 대행 사이트를 쓸 필요가 없습니다.",
          "번호를 기다리는 중이라면 신청했다는 사실을 TFN declaration 양식에 표시해 제출합니다.",
          "번호를 받으면 바로 고용주에게 알리고, 다음 명세서의 세금이 15%로 바뀌었는지 확인합니다.",
          "TFN은 고용주, 은행, Super 펀드, ATO에만 알려 줍니다. 구직 단계나 메신저로 요구하면 응하지 마세요.",
        ],
      },
      {
        heading: "30%가 떼였다면 고용주 등록 여부를 확인하세요",
        paragraphs: [
          `TFN을 냈는데도 30%가 빠진다면 고용주가 ATO에 WHM 고용주로 등록하지 않았을 가능성이 있습니다. 미등록 고용주는 첫 $1부터 비거주자 세율을 적용합니다. 1년에 $40,000를 벌었다면 ${aud(foreignResidentTax(40_000))}를 떼이지만 확정 세액은 ${aud(whmTax(40_000))}이므로, 신고하면 ${aud(foreignResidentTax(40_000) - whmTax(40_000))}를 돌려받습니다.`,
          "회계연도가 끝나면 7월 1일부터 10월 31일 사이에 myTax로 신고합니다. 급여 소득만 있고 $45,000 이하라면 신고 의무가 없을 수 있지만, 세금을 더 떼였거나 공제받을 비용이 있다면 신고해야 돌려받습니다. 한국은 ATO가 안내하는 차별금지 조항(NDA) 국가 목록에 없으므로, 일부 국가 국적자가 거주자 세율로 환급받았다는 후기는 한국 여권 소지자에게 그대로 적용되지 않습니다.",
        ],
      },
    ],
    faqs: [
      {
        q: "학생비자도 15% 세율인가요?",
        a: "아닙니다. WHM 세율은 417·462 비자로 번 소득에만 적용됩니다. 학생비자로 6개월 이상 공부하며 머무는 경우 보통 세법상 거주자로 보아 $18,200까지 비과세이고, 2026–27년에는 $45,000까지 15%, 그 위로 30% 이상이 적용됩니다. 거주자 여부는 개인 상황에 따라 달라집니다. 세금 계산기에서 학생비자를 고르면 저소득 세액공제와 메디케어 레비까지 반영한 환급액을 볼 수 있습니다.",
      },
      {
        q: "워홀러도 메디케어 레비 2%를 내나요?",
        a: "대부분의 워홀러는 세법상 비거주자라서 메디케어 레비를 내지 않습니다. 세법상 거주자로 판정되면 달라질 수 있으니 ATO의 거주자 판정 도구나 등록 세무사를 통해 확인하세요.",
      },
      {
        q: "호주를 먼저 떠나도 환급받을 수 있나요?",
        a: "네. 해외에서도 myTax나 등록 세무사를 통해 신고할 수 있습니다. 환급금은 호주 은행 계좌로 받는 것이 간단하므로 환급이 끝날 때까지 계좌를 닫지 않는 편이 좋습니다.",
      },
    ],
    calculators: ["/calculators/tax"],
    sources: ["whmRates", "schedule15", "whmGuide", "whmEmployers", "residentRates"],
  },
  {
    slug: "dasp-super-refund-guide",
    path: "/guides/dasp-super-refund-guide",
    heading: "호주 Super 환급(DASP) 총정리: 적립 12%, 세금 65%",
    summary:
      "고용주는 급여와 별도로 12%를 연금 계좌에 넣어야 합니다. 임시비자 소지자는 호주를 떠난 뒤 이 돈을 DASP로 찾을 수 있지만, 417·462 비자로 일했다면 세금이 65%입니다. 얼마를 받게 되고 무엇을 준비해야 하는지 순서대로 정리했습니다.",
    sections: [
      {
        heading: "2026년 7월부터 Super는 급여일에 맞춰 들어옵니다",
        paragraphs: [
          "예전에는 고용주가 Super를 분기마다 한 번 납부해도 됐습니다. 그래서 일을 그만두고 몇 달이 지나서야 미납 사실을 아는 일이 많았습니다. 2026년 7월 1일에 시작된 Payday Super 제도에서는 급여를 줄 때마다 12%를 내야 하고, 급여일로부터 영업일 7일 안에 펀드에 도착해야 합니다. 새로 입사한 직원처럼 기한이 더 긴 예외도 있습니다.",
          "워홀러에게는 반가운 변화입니다. 주급을 받고 2주쯤 지났는데 펀드 앱에 입금 내역이 없다면 바로 물어볼 수 있기 때문입니다. 급여명세서에 Super 금액이 적혀 있어도 실제로 입금됐다는 뜻은 아니므로 펀드 계좌에서 직접 확인하세요.",
        ],
      },
      {
        heading: "실제로 얼마를 받을까",
        paragraphs: [
          `주급 $1,000로 48주 일했다고 해 보겠습니다. 고용주가 넣은 12%는 ${aud(superExample.contributions)}입니다. 펀드는 여기서 15%의 기여금세 ${aud(superExample.contributionsTax)}를 먼저 떼므로 잔액은 약 ${aud(superExample.balance)}가 됩니다. 수수료와 보험료가 있으면 더 줄어듭니다.`,
          `이 잔액에 DASP 세율을 적용하면 결과가 크게 갈립니다. 원화는 참고 환율 ${DEFAULT_KRW_PER_AUD}원으로 환산했습니다.`,
        ],
        table: {
          caption: "잔액에 따른 DASP 실수령 예시",
          head: ["비자", "세금", "실수령"],
          rows: [
            ["워홀 417·462 (65%)", aud(superWhm.tax), `${aud(superWhm.net)} (${krw(toKrw(superWhm.net, DEFAULT_KRW_PER_AUD))})`],
            [
              "그 외 임시비자 (35%)",
              aud(superStudent.tax),
              `${aud(superStudent.net)} (${krw(toKrw(superStudent.net, DEFAULT_KRW_PER_AUD))})`,
            ],
          ],
        },
      },
      {
        heading: "학생비자와 워홀비자를 모두 거쳤다면",
        paragraphs: [
          "65%는 워홀 기간에 쌓인 돈에만 붙는다고 생각하기 쉽지만 그렇지 않습니다. 한 펀드에서 받는 금액에 417·462 비자로 일한 기간의 적립금이 포함돼 있으면, 학생비자 때 쌓인 돈까지 그 펀드의 지급액 전체에 65%가 적용됩니다.",
          "세율은 펀드마다 따로 정해집니다. 그래서 학생 때만 쓴 펀드와 워홀 때 쓴 펀드가 나뉘어 있다면 합치기 전에 세율이 어떻게 달라지는지 펀드나 등록 세무사에게 확인하세요. 반대로 계좌가 많으면 수수료가 여러 번 빠지므로, 잔액이 적은 계좌를 오래 방치하는 것도 손해입니다.",
        ],
      },
      {
        heading: "신청 순서와 준비물",
        paragraphs: [
          "신청은 ATO의 DASP 온라인 시스템에서 무료로 할 수 있습니다. 호주에 있는 동안 신청서를 작성해 저장할 수 있지만, 제출은 호주를 떠났고 유효한 비자가 없을 때만 가능합니다.",
        ],
        list: [
          "출국 전에 모든 펀드의 이름, 회원번호(member number), 잔액을 기록합니다. myGov에 ATO를 연결하면 잊고 있던 계좌도 볼 수 있습니다.",
          "펀드에 등록된 이메일과 전화번호를 한국에서도 쓸 수 있는 것으로 바꿉니다.",
          "여권 사본, 비자 승인서, TFN을 한곳에 저장합니다.",
          "출국한 뒤 비자가 끝났는지 VEVO에서 확인합니다. 기간이 남았다면 만료를 기다리거나, 가능한 비자인지 확인해 내무부에 조기 취소를 요청합니다.",
          "DASP 온라인 시스템에서 펀드별로 신청합니다. 서류가 모두 갖춰지면 보통 28일 안에 지급됩니다.",
        ],
      },
      {
        heading: "6개월이 지나면 돈이 옮겨집니다",
        paragraphs: [
          "비자가 끝나고 출국한 지 6개월이 지나도 신청하지 않으면 펀드는 돈을 ATO로 넘길 수 있습니다. 돈이 없어지는 것은 아니며 같은 온라인 시스템에서 ATO를 상대로 신청하면 됩니다. 종이로 신청할 때 잔액이 $5,000 이상이면 내무부의 이민 상태 확인서(Form 1194)가 추가로 필요하므로 온라인 신청이 더 간단합니다.",
        ],
      },
    ],
    faqs: [
      {
        q: "DASP로 낸 65% 세금을 Tax Return으로 돌려받을 수 있나요?",
        a: "아닙니다. DASP에서 떼는 세금은 최종 세금입니다. DASP는 과세소득에 포함되지 않으므로 Tax Return에 적지 않고, 신고해도 돌려받을 수 없습니다.",
      },
      {
        q: "호주에 다시 갈 계획인데 신청하지 않고 두어도 되나요?",
        a: "의무는 아닙니다. 다만 출국과 비자 만료 후 6개월이 지나면 ATO로 옮겨질 수 있고, 그동안 펀드 수수료가 빠질 수 있습니다. 영주권을 받게 되면 DASP로 찾을 수 없고 일반 연금 규정을 따릅니다.",
      },
      {
        q: "고용주가 Super를 안 넣었어요. 귀국한 뒤에도 받을 수 있나요?",
        a: "먼저 고용주와 펀드에 확인하고, 해결되지 않으면 ATO에 미납 Super를 신고할 수 있습니다. 급여명세서와 근무 기록이 근거가 되므로 출국 전에 모두 저장해 두세요.",
      },
    ],
    calculators: ["/calculators/super-dasp"],
    sources: ["dasp", "paydaySuper", "superGuarantee"],
  },
  {
    slug: "penalty-rates-basics",
    path: "/guides/penalty-rates-basics",
    heading: "호주 페널티 레이트: 토·일·공휴일·야간 수당 읽는 법",
    summary:
      "페널티 레이트는 주말, 공휴일, 이른 새벽이나 늦은 밤처럼 남들이 쉬는 시간에 일할 때 기본 시급에 곱하는 할증입니다. 비율은 업종별 Modern Award가 정하며, 캐주얼은 로딩을 두 번 곱하지 않는 것이 계산의 핵심입니다.",
    sections: [
      {
        heading: "호스피탈리티와 리테일의 기본 비율",
        paragraphs: [
          "워홀러가 가장 많이 일하는 두 업종은 일반 근무의 주말·공휴일 비율이 같습니다. 아래 비율은 모두 같은 직급의 정규직 기본 시급에 곱합니다. 매니저 직급이나 교대근무(shiftwork)는 비율이 다를 수 있습니다.",
        ],
        table: {
          caption: `Hospitality·Retail Award 할증률과 기본 시급 ${MIN}일 때의 캐주얼 시급`,
          head: ["요일", "정규직", "캐주얼", "캐주얼 시급"],
          rows: [
            ["평일", "100%", "125%", casualWeekday!],
            ["토요일", "125%", "150%", casualSaturday!],
            ["일요일", "150%", "175%", casualSunday!],
            ["공휴일", "225%", "250%", casualHoliday!],
          ],
        },
      },
      {
        heading: "캐주얼 시급에 다시 곱하면 틀립니다",
        paragraphs: [
          `가장 흔한 실수는 캐주얼 시급 ${CASUAL}에 토요일 150%를 곱해 ${aud(CASUAL_MINIMUM_WAGE * 1.5)}를 기대하는 것입니다. 표의 150%에는 캐주얼 로딩 25%가 이미 들어 있습니다. 따라서 정규직 기본 시급 ${MIN}에 곱한 ${casualSaturday}가 맞습니다.`,
          "비율은 더하는 방식으로 읽으면 쉽습니다. 토요일 정규직 125%에 캐주얼 로딩 25%포인트를 더하면 150%, 일요일 150%에 25%포인트를 더하면 175%입니다. 계약서에 캐주얼 시급만 적혀 있다면 1.25로 나눠 기본 시급을 구한 뒤 할증률을 곱하세요.",
          `예를 들어 기본 시급 ${MIN}인 캐주얼이 평일 24시간, 토요일 8시간을 일하면 ${aud(casualWeek.lines[0]!.pay)}와 ${aud(casualWeek.lines[1]!.pay)}를 더해 세전 ${aud(casualWeek.gross)}가 됩니다.`,
        ],
      },
      {
        heading: "야간 수당은 방식이 두 가지입니다",
        paragraphs: [
          "야간에는 비율로 곱하는 Award도 있고 시간당 일정 금액을 더하는 Award도 있습니다. 호스피탈리티는 평일 저녁 7시부터 자정까지 시간당 $2.95, 자정부터 아침 7시까지 $4.42를 더합니다(2026년 7월 급여 가이드의 성인 정규직 기준). 리테일은 평일 저녁 6시 이후 근무에 비율로 할증을 붙입니다.",
          "초과근무(overtime)는 페널티 레이트와 다른 항목입니다. 정해진 하루 또는 주간 근무시간을 넘겨 일했을 때 적용되며, 처음 몇 시간은 150%, 그 뒤로는 200%인 Award가 많습니다. 같은 시간에 주말 할증과 초과근무 할증을 모두 곱하지는 않고, 보통 Award가 정한 더 높은 쪽 하나를 적용합니다.",
        ],
      },
      {
        heading: "급여명세서에서 확인할 것",
        paragraphs: [
          "고용주는 급여일로부터 영업일 1일 안에 명세서를 줘야 합니다. 명세서를 받으면 다음 순서로 확인하세요.",
        ],
        list: [
          "평일, 토요일, 일요일, 공휴일 시간이 따로 적혀 있는지 봅니다. 모두 한 줄로 합쳐져 있으면 할증이 빠졌을 수 있습니다.",
          "내가 기록한 출퇴근 시간과 명세서의 시간을 비교합니다. 근무표 사진을 매주 저장해 두면 도움이 됩니다.",
          "근무한 날이 그 주(state)의 공휴일인지 확인합니다. 공휴일은 주마다 다릅니다.",
          "“주말 수당을 포함한 고정 시급(flat rate)”이라고 하면, 같은 시간에 Award대로 받았을 금액보다 적지 않은지 계산해 봅니다.",
        ],
      },
      {
        heading: "일정을 고를 때",
        paragraphs: [
          "세금은 요일과 관계없이 1년 소득에 붙으므로 주말 할증이 붙은 급여도 같은 15% 구간에서 계산됩니다. 같은 32시간이라도 평일에만 일할 때와 주말 이틀을 넣을 때 주급이 달라지니, 주급 계산기에서 근무표를 바꿔 가며 비교해 보세요.",
        ],
      },
    ],
    faqs: [
      {
        q: "모든 업종의 주말 할증률이 같은가요?",
        a: "아닙니다. Award마다 다릅니다. 예를 들어 원예농업(Horticulture)은 호스피탈리티와 주말 규정이 다르고, 회사별 협약이 있으면 협약의 비율을 따릅니다. 계산기의 할증률은 직접 고칠 수 있습니다.",
      },
      {
        q: "공휴일에 일하지 않아도 급여를 받나요?",
        a: "풀타임과 파트타임은 원래 일하는 요일이 공휴일이면 쉬더라도 그날 정규 근무시간의 기본 급여를 받습니다. 캐주얼은 일하지 않은 공휴일의 급여를 받지 않습니다.",
      },
      {
        q: "페널티 레이트에도 Super 12%가 붙나요?",
        a: "정규 근무시간에 한 주말·공휴일 근무라면 할증을 포함한 금액에 Super가 붙습니다. 초과근무 수당에는 대체로 붙지 않습니다.",
      },
    ],
    calculators: ["/calculators/wage"],
    sources: ["hospitalityAward", "retailAward", "payCalculator", "minimumWage"],
  },
  ...JOURNEY_GUIDES,
];
