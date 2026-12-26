/** 사이트 이름, 주소, 문의 이메일 */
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
  /** 문의 페이지에만 공개하는 주소 */
  contactEmail: "gyuseok6850@gmail.com",
};
