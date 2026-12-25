import Link from "next/link";
import { routesIn, type RouteGroup } from "@/config/routes";
import { site } from "@/config/site";

const COLUMNS: { heading: string; group: RouteGroup }[] = [
  { heading: "계산기", group: "calculator" },
  { heading: "가이드", group: "guide" },
  { heading: "사이트 안내", group: "info" },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-sheet">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {COLUMNS.map(({ heading, group }) => (
            <nav key={group} aria-label={heading}>
              <p className="font-semibold">{heading}</p>
              <ul className="mt-2 text-[0.9375rem] text-soft">
                {routesIn(group).map((route) => (
                  <li key={route.path}>
                    <Link href={route.path} className="inline-flex min-h-10 items-center hover:text-net hover:underline">
                      {route.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-10 max-w-2xl text-sm text-soft">
          {site.name}의 계산 결과는 참고용 추정치이며 세무·재무·이민 자문이 아닙니다. 호주 정부 기관(ATO, Fair Work
          Ombudsman)과 관련이 없는 개인 운영 사이트입니다.
        </p>
      </div>
    </footer>
  );
}
