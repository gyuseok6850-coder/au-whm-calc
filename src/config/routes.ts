export type RouteGroup = "home" | "calculator" | "guide" | "info";

export interface RouteInfo {
  path: string;
  group: RouteGroup;
  /** 메뉴와 링크에 쓰는 짧은 이름 */
  label: string;
  /** <title> */
  title: string;
  description: string;
}

export const ROUTES = [
  {
    path: "/",
    group: "home",
    label: "홈",
    title: "호주 워홀 계산소 | 2026–27 시급·세금·Super 실수령 계산기",
    description:
      "호주 워홀과 유학생 주급이 세금을 떼고 통장에 얼마 들어오는지 바로 계산합니다. 2026–27 최저시급 $26.44, 캐주얼 $33.05, 비자별 세율, Super 12% 기준입니다.",
  },
  {
    path: "/calculators/wage",
    group: "calculator",
    label: "주급 계산기",
    title: "호주 주말·공휴일 시급 계산기 (캐주얼·정규직 주급 실수령) | 호주 워홀 계산소",
    description:
      "평일·토요일·일요일·공휴일 근무시간을 넣으면 할증 시급과 주급, 워홀·유학생 세금을 뺀 실수령액, Super 12%를 주·2주·월·연 단위와 원화로 보여 줍니다.",
  },
  {
    path: "/calculators/tax",
    group: "calculator",
    label: "세금 계산기",
    title: "호주 워홀·유학생 세금 환급 계산기 (Tax Return) | 호주 워홀 계산소",
    description:
      "워홀(417·462)과 유학생(거주자) 세율로 1년 세금을 구간별로 계산하고, TFN 미제출이나 미등록 고용주 때문에 더 떼인 세금의 예상 환급액을 확인합니다.",
  },
  {
    path: "/calculators/super-dasp",
    group: "calculator",
    label: "Super 환급 계산기",
    title: "호주 Super 환급(DASP) 계산기 – 워홀 65% vs 유학생 35% | 호주 워홀 계산소",
    description:
      "쌓인 슈퍼애뉴에이션을 귀국 후 돌려받을 때 실제로 받는 금액을 계산합니다. 워홀 65%와 유학생 등 임시비자 35% 세율을 AUD와 원화로 비교합니다.",
  },
  {
    path: "/calculators/savings",
    group: "calculator",
    label: "저축 시뮬레이터",
    title: "호주 워홀·유학생 저축 시뮬레이터 – 월 저축과 귀국 자금 | 호주 워홀 계산소",
    description:
      "주급에서 렌트비·식비·교통비·통신비·보험료를 빼고 한 달과 1년에 얼마가 남는지, 초기 정착비를 몇 주 만에 회수하는지 계산합니다.",
  },
  {
    path: "/guides/minimum-wage-2026",
    group: "guide",
    label: "2026–27 최저시급",
    title: "2026–27 호주 최저시급 $26.44, 캐주얼 $33.05와 Award 확인법 | 호주 워홀 계산소",
    description:
      "2026년 7월부터 적용된 호주 최저시급과 캐주얼 시급, 그리고 내 일자리에 적용되는 Modern Award 시급을 확인하는 방법을 정리했습니다.",
  },
  {
    path: "/guides/whm-tax-brackets-2026",
    group: "guide",
    label: "워홀 세율과 TFN",
    title: "호주 워홀 세율 15%→30% 구간과 TFN 45% 피하는 법 (2026–27) | 호주 워홀 계산소",
    description:
      "워홀 소득이 $45,000를 넘으면 실제로 무엇이 달라지는지, TFN을 내지 않아 45%를 떼였을 때 어떻게 돌려받는지 예시 금액으로 설명합니다.",
  },
  {
    path: "/guides/dasp-super-refund-guide",
    group: "guide",
    label: "Super 환급(DASP)",
    title: "호주 Super 환급 DASP 신청 방법과 65% 세금 총정리 | 호주 워홀 계산소",
    description:
      "2026년 7월 시작된 Payday Super와 12% 적립, 귀국 후 DASP 신청 순서, 워홀 비자 65% 세금이 붙는 범위와 준비 서류를 정리했습니다.",
  },
  {
    path: "/guides/penalty-rates-basics",
    group: "guide",
    label: "주말·공휴일 수당",
    title: "호주 페널티 레이트 기초 – 토·일·공휴일·야간 수당 | 호주 워홀 계산소",
    description:
      "토요일·일요일·공휴일·야간 근무에 붙는 페널티 레이트의 구조와 캐주얼 로딩 계산에서 자주 틀리는 부분, 급여명세서 확인 순서를 설명합니다.",
  },
  {
    path: "/about",
    group: "info",
    label: "소개",
    title: "사이트 소개와 계산 기준 | 호주 워홀 계산소",
    description:
      "호주 워홀 계산소가 어떤 공식 자료로 계산하는지, 무엇을 계산에 넣지 않는지, 수치를 언제 확인했는지 안내합니다.",
  },
  {
    path: "/privacy",
    group: "info",
    label: "개인정보처리방침",
    title: "개인정보처리방침 | 호주 워홀 계산소",
    description:
      "계산기에 입력한 금액은 서버로 전송되지 않습니다. 브라우저에 저장되는 값과 접속 기록, 방문 통계, 향후 광고 쿠키에 관한 방침을 안내합니다.",
  },
  {
    path: "/terms",
    group: "info",
    label: "이용약관",
    title: "이용약관과 면책 안내 | 호주 워홀 계산소",
    description:
      "계산 결과는 참고용 추정치이며 세무·재무·이민 자문이 아닙니다. 이용 조건과 책임의 범위, 공식 확인처를 안내합니다.",
  },
  {
    path: "/contact",
    group: "info",
    label: "문의",
    title: "문의하기 | 호주 워홀 계산소",
    description: "계산 오류나 바뀐 공식 수치를 알려 주는 방법과, 급여·세금·Super 문제를 직접 상담할 수 있는 호주 공식 기관을 안내합니다.",
  },
] as const satisfies readonly RouteInfo[];

export type RoutePath = (typeof ROUTES)[number]["path"];

export function routeInfo(path: RoutePath): RouteInfo {
  return ROUTES.find((route) => route.path === path)!;
}

export const routesIn = (group: RouteGroup): RouteInfo[] => ROUTES.filter((route) => route.group === group);
