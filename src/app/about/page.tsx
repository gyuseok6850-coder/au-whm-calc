import Link from "next/link";
import { InfoPage } from "@/components/info-page";
import { SourceList } from "@/components/ui";
import { VERIFIED_ON } from "@/lib/constants";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/about");

export default function Page() {
  return (
    <InfoPage heading="호주 워홀 계산소를 소개합니다">
      <p>
        호주 워킹홀리데이를 준비하거나 지금 일하고 있는 한국인이 자기 급여를 직접 확인할 수 있도록 만든 무료
        계산기입니다. 시급 공고만 보고는 알기 어려운 세금, 주말 할증, Super, 귀국 후 환급액을 한국어로 계산합니다.
      </p>
      <h2>어떤 기준으로 계산하나요</h2>
      <p>
        최저시급과 할증률은 Fair Work Ombudsman과 Modern Award, 세율과 Super는 호주 국세청(ATO)의 공개 자료를 따릅니다.
        지금 적용한 수치는 2026년 7월 1일부터 2027년 6월 30일까지의 2026–27 회계연도 기준이며, {VERIFIED_ON}에
        확인했습니다. 다음 회계연도 수치는 2027년 7월에 바뀔 수 있습니다.
      </p>
      <h2>계산하지 않는 것</h2>
      <ul>
        <li>
          유학생의 주급 실수령액. 거주자 세율은 세금 계산기의 연간 계산에만 적용하고, 다른 계산기의 실수령액은 417·462
          비자의 워홀 세율을 씁니다.
        </li>
        <li>같은 해에 워홀 비자와 학생비자로 모두 일한 경우의 합산 세금.</li>
        <li>초과근무, 야간 수당, 직급별 Award 시급. 할증률을 직접 고쳐 비슷하게 계산할 수는 있습니다.</li>
        <li>실시간 환율과 송금 수수료. 환율은 이용자가 직접 입력합니다.</li>
        <li>Super 펀드의 투자 수익과 손실.</li>
      </ul>
      <h2>운영 원칙</h2>
      <p>
        계산은 모두 이용자의 브라우저 안에서 이루어지고, 입력한 금액은 어디에도 전송하지 않습니다. 회원 가입도
        없습니다. 이 사이트는 개인이 운영하며 호주 정부, ATO, Fair Work Ombudsman과 제휴하거나 승인을 받은 곳이
        아닙니다.
      </p>
      <p>
        틀린 숫자나 바뀐 제도를 발견하면 <Link href="/contact">문의 페이지</Link>에서 알려 주세요. 공식 자료와 대조한 뒤
        고치겠습니다.
      </p>
      <div className="!mt-14">
        <SourceList
          keys={["minimumWage", "wageReview", "hospitalityAward", "retailAward", "whmRates", "schedule15", "superGuarantee", "paydaySuper", "dasp"]}
        />
      </div>
    </InfoPage>
  );
}
