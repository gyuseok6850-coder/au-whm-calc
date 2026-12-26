import Link from "next/link";
import { InfoPage } from "@/components/info-page";
import { site } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/privacy");

export default function Page() {
  return (
    <InfoPage heading="개인정보처리방침">
      <p>시행일: 2026년 12월 26일</p>
      <p>{site.name}(이하 “사이트”)는 회원 가입을 받지 않으며, 계산기에 입력한 내용을 수집하지 않습니다.</p>
      <h2>계산기에 입력한 값</h2>
      <p>
        시급, 근무시간, 소득, 생활비 등 입력값은 이용자의 브라우저 안에서만 계산에 쓰입니다. 서버로 전송하거나 저장하지
        않으며, 페이지를 닫거나 새로고침하면 사라집니다.
      </p>
      <h2>브라우저에 저장하는 값</h2>
      <p>
        이용자가 고친 환율만 브라우저의 로컬 저장소(localStorage)에 저장합니다. 다른 계산기에서 다시 입력하지 않도록
        하기 위한 것이며 개인을 식별하는 정보가 아닙니다. 브라우저 설정에서 사이트 데이터를 지우면 삭제됩니다.
      </p>
      <h2>접속 기록</h2>
      <p>
        사이트를 제공하는 호스팅 업체는 보안과 장애 대응을 위해 IP 주소, 브라우저 종류, 접속 시각, 요청한 페이지 같은
        기술 정보를 자동으로 기록할 수 있습니다. 사이트 운영자는 이 기록으로 개별 이용자를 식별하지 않습니다.
      </p>
      <h2>방문 통계</h2>
      <p>
        어떤 페이지가 얼마나 쓰이는지 알기 위해 호스팅 업체 Vercel의 Web Analytics를 사용합니다. 방문한 페이지 주소,
        유입 경로, 대략적인 지역, 기기와 브라우저 종류가 익명 통계로 기록됩니다. 쿠키를 쓰지 않고, 접속 요청으로 만든
        임시 식별값으로 방문자를 구분하며 이 값은 24시간이 지나면 폐기됩니다. 계산기에 입력한 값은 포함되지 않습니다.
        자세한 내용은{" "}
        <a href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" rel="noopener noreferrer">
          Vercel Web Analytics 개인정보 안내
        </a>
        에서 확인할 수 있습니다.
      </p>
      <h2>광고와 쿠키</h2>
      <p>
        현재 사이트에는 광고가 없고, 광고나 분석을 위한 쿠키를 사용하지 않습니다. 앞으로 Google AdSense 광고를 게재할 수
        있으며, 그 경우 Google을 포함한 제3자 공급업체가 쿠키를 사용해 이용자의 이전 방문 기록을 바탕으로 광고를 보여 줄
        수 있습니다. 광고를 시작하기 전에 이 방침을 고치고, 법에 따라 필요한 지역에서는 동의를 받겠습니다.
      </p>
      <p>
        맞춤 광고는{" "}
        <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">
          Google 광고 설정
        </a>
        에서 끌 수 있고, Google이 정보를 사용하는 방식은{" "}
        <a href="https://policies.google.com/technologies/partner-sites?hl=ko" target="_blank" rel="noopener noreferrer">
          Google 개인정보처리방침
        </a>
        에서 확인할 수 있습니다.
      </p>
      <h2>외부 링크</h2>
      <p>ATO와 Fair Work Ombudsman 등 외부 사이트로 이동하면 해당 사이트의 개인정보처리방침이 적용됩니다.</p>
      <h2>문의와 변경</h2>
      <p>
        이메일로 문의하면 답변을 위해 이메일 주소와 문의 내용을 이용하고, 처리가 끝나면 삭제합니다. 방침이 바뀌면 이
        페이지에 시행일과 함께 알립니다. 개인정보에 관한 문의는 <Link href="/contact">문의 페이지</Link>를 이용해 주세요.
      </p>
    </InfoPage>
  );
}
