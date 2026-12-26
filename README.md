# 호주 워홀 계산소

2026–27 회계연도 기준 호주 워킹홀리데이 시급·세금·Super 실수령 계산기. Next.js 정적 내보내기로 만들며 서버와 계정이 없습니다. 계산은 모두 브라우저에서 하며, 방문 통계(Vercel Web Analytics) 말고는 외부로 보내는 요청이 없습니다.

## 명령

| 명령 | 하는 일 |
| --- | --- |
| `npm run dev` | 개발 서버 |
| `npm test` | 계산·콘텐츠 단위 테스트 |
| `npm run typecheck` | 타입 검사 |
| `npm run build` | `out/` 으로 내보내고 메타데이터·링크를 검사 |
| `npm run og` | 공유 이미지 `public/og.png` 다시 만들기 |

## 배포 전에 할 일

1. 문의 이메일은 `src/config/site.ts` 의 `contactEmail` 에서 바꿉니다. 문의 페이지에만 나타납니다.
2. 실제 도메인을 환경 변수 `NEXT_PUBLIC_SITE_URL` 로 지정합니다. canonical, OpenGraph, 사이트맵에 쓰입니다. 지정하지 않으면 Vercel 프로덕션 도메인을 씁니다.
3. AdSense 스크립트를 넣을 때 `/privacy` 의 광고 항목도 함께 고칩니다.
4. 방문 통계는 `src/app/layout.tsx` 의 Vercel Web Analytics 로 모읍니다. Vercel 프로젝트의 Analytics 메뉴가 켜져 있어야 합니다.

## 매년 7월에 할 일

공식 수치와 출처는 `src/lib/constants.ts` 에 모여 있습니다. 값을 바꾸고 `VERIFIED_ON` 을 갱신한 뒤 테스트의 기대값, `src/content/guides.ts`, `src/content/guides-journey.ts` 와 각 페이지 본문에 직접 적힌 숫자, 공유 이미지를 확인하세요.

## 2027년 3월 1일에 할 일

세컨 비자 요건이 88일에서 120일로 바뀝니다. `/guides/second-third-visa-88days` 에서 지난 신청 기한과 추첨 일정을 정리하세요.

## 계산 기준

- 할증률은 정규직 기본 시급에 곱합니다. 캐주얼 비율에는 25% 로딩이 이미 들어 있습니다.
- `$26.44 × 38 = $1,004.72` 이며 공식 주급 `$1,004.90` 과의 차이는 시급 반올림 때문입니다.
- 모든 계산기에서 비자를 고를 수 있습니다. 워홀은 1년 세금의 평균, 유학생(거주자)은 비과세 한도를 청구한 주급 원천징수액을 뺍니다. 유학생 환급 예상액은 실수령액에 넣지 않고 따로 표시합니다.
- 거주자 원천징수는 ATO Schedule 1 의 주급 계수(Scale 1·2)를 쓰고, `tests/resident-tax.test.ts` 가 ATO 표본 데이터 48개 급여액과 대조합니다. 매년 7월에 계수, LITO, 메디케어 레비 하한을 함께 확인하세요.
- 같은 해의 워홀 소득과 학생비자 소득을 합산하는 계산은 다루지 않습니다.
- Super 잔액은 12% 적립액에서 펀드의 기여금세 15%를 뺀 뒤 DASP 세율을 적용합니다(끌 수 있음).
