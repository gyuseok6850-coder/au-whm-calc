/** 배포 전에 확인할 값: url 과 contactEmail */
export const site = {
  name: "호주 워홀 계산소",
  tagline: "2026–27 호주 워홀·유학생 시급·세금·연금(Super) 실수령 계산기",
  /**
   * 실제 도메인이 정해지면 NEXT_PUBLIC_SITE_URL 로 지정한다.
   * 지정하지 않으면 Vercel 이 빌드할 때 알려 주는 프로덕션 도메인을 쓴다.
   */
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "https://au-whm-calc.example.com")
  ).replace(/\/+$/, ""),
  /** 자리표시자. 운영용 주소로 바꾸면 문의 페이지에 메일 링크가 나타난다. */
  contactEmail: "contact@example.com",
};

export const hasContactEmail = !site.contactEmail.endsWith("@example.com");
