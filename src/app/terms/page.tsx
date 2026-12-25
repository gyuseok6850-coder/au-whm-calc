import Link from "next/link";
import { InfoPage } from "@/components/info-page";
import { Notice, SourceList } from "@/components/ui";
import { site } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/terms");

export default function Page() {
  return (
    <InfoPage heading="이용약관과 면책 안내">
      <p>시행일: 2026년 12월 25일</p>
      <Notice title="모든 계산 결과는 참고용 추정치입니다" tone="alert">
        {site.name}는 호주의 등록 세무사(registered tax agent), 재무 자문 면허 보유자, 등록 이민 대리인(registered
        migration agent)이 아닙니다. 사이트의 내용은 세무·재무·법률·이민 자문을 대신할 수 없습니다.
      </Notice>
      <h2>서비스 내용</h2>
      <p>
        사이트는 호주 워킹홀리데이와 유학생의 급여, 세금, Super를 가늠할 수 있는 계산기와 안내 글을 무료로 제공합니다.
        이용자는 사이트를 이용함으로써 이 약관에 동의한 것으로 봅니다.
      </p>
      <h2>계산 결과의 한계</h2>
      <ul>
        <li>실제 급여와 세금은 비자, 세법상 거주자 여부, 적용 Award, 직급, 공제 항목에 따라 달라집니다.</li>
        <li>세율과 최저임금은 바뀔 수 있으며, 사이트에 반영되기까지 시간이 걸릴 수 있습니다.</li>
        <li>원화 금액은 이용자가 입력한 환율로 환산한 값이며 실제 환전 금액이 아닙니다.</li>
      </ul>
      <p>
        세금 신고, 임금 청구, 비자 신청처럼 중요한 결정을 하기 전에는 반드시 공식 기관이나 자격을 갖춘 전문가에게
        확인하세요.
      </p>
      <h2>책임의 범위</h2>
      <p>
        운영자는 정확한 정보를 제공하려고 노력하지만 완전성이나 최신성을 보증하지 않습니다. 관련 법률이 허용하는 범위에서,
        계산 결과나 안내 글을 근거로 내린 결정 때문에 생긴 손해에 대해 책임지지 않습니다. 운영자의 고의나 중대한 과실로
        생긴 손해처럼 법률상 제한할 수 없는 책임은 제외합니다.
      </p>
      <h2>저작권과 이용</h2>
      <p>
        사이트의 글과 화면은 운영자에게 저작권이 있습니다. 출처를 밝히고 링크하는 것은 자유롭지만, 글을 그대로 복제해
        다시 게시하는 것은 허용하지 않습니다. 사이트 운영을 방해하는 자동 접속이나 공격도 금지합니다.
      </p>
      <h2>외부 링크와 약관 변경</h2>
      <p>
        외부 사이트의 내용은 해당 기관의 책임입니다. 약관이 바뀌면 이 페이지에 새 시행일과 함께 게시합니다. 문의는{" "}
        <Link href="/contact">문의 페이지</Link>에서 받습니다.
      </p>
      <div className="!mt-14">
        <SourceList keys={["whmGuide", "whmRates", "dasp", "minimumWage", "visaWorkers"]} />
      </div>
    </InfoPage>
  );
}
