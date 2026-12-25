import { InfoPage } from "@/components/info-page";
import { hasContactEmail, site } from "@/config/site";
import { SOURCES } from "@/lib/constants";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/contact");

function External({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export default function Page() {
  return (
    <InfoPage heading="문의하기">
      <p>계산이 틀렸거나 공식 수치가 바뀌었다면 알려 주세요. 확인한 뒤 고치겠습니다.</p>
      <p className="text-lg">
        이메일:{" "}
        {hasContactEmail ? (
          <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
        ) : (
          <span>{site.contactEmail} (예시 주소이며, 문의용 메일은 준비 중입니다)</span>
        )}
      </p>
      <h2>함께 적어 주면 빨리 확인할 수 있어요</h2>
      <ul>
        <li>어느 계산기에서 어떤 값을 넣었는지</li>
        <li>화면에 나온 결과와 예상한 결과</li>
        <li>근거가 되는 ATO나 Fair Work 페이지 주소</li>
      </ul>
      <p>TFN, 여권 번호, 은행 계좌, 급여명세서 원본처럼 민감한 정보는 보내지 마세요.</p>
      <h2>개인 상황은 공식 기관에 문의하세요</h2>
      <p>개별 급여나 세금 문제는 상담해 드릴 수 없습니다. 아래 기관에서 직접 도움을 받을 수 있습니다.</p>
      <ul>
        <li>
          임금, 근무 조건, 명세서 문제: <External href={SOURCES.visaWorkers.url}>Fair Work Ombudsman</External>
        </li>
        <li>
          세금 신고와 TFN: <External href={SOURCES.whmGuide.url}>호주 국세청(ATO) 워홀 안내</External>
        </li>
        <li>
          Super 환급: <External href={SOURCES.dasp.url}>ATO DASP 안내</External>
        </li>
        <li>
          비자 조건: <External href="https://immi.homeaffairs.gov.au/">호주 내무부(Home Affairs)</External>
        </li>
      </ul>
    </InfoPage>
  );
}
