import Link from "next/link";
import { FISCAL_YEAR, SOURCES, VERIFIED_ON, type SourceKey } from "@/lib/constants";
import type { RouteInfo } from "@/config/routes";

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function Panel({ children }: { children: React.ReactNode }) {
  return <div className="space-y-6 rounded-xl bg-sheet p-5 sm:p-7">{children}</div>;
}

export function CalculatorLayout({ inputs, results }: { inputs: React.ReactNode; results: React.ReactNode }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10">
      <div className="min-w-0">{inputs}</div>
      <div className="min-w-0 space-y-6">{results}</div>
    </div>
  );
}

export function Notice({ title, children, tone = "info" }: { title: string; children: React.ReactNode; tone?: "info" | "alert" }) {
  return (
    <div className={`border-l-4 bg-sheet py-3 pr-4 pl-4 ${tone === "alert" ? "border-alert" : "border-super"}`}>
      <p className={`font-semibold ${tone === "alert" ? "text-alert" : ""}`}>{title}</p>
      <div className="mt-1 text-[0.9375rem]">{children}</div>
    </div>
  );
}

export interface Faq {
  q: string;
  a: string;
}

/** 화면의 질문·답변과 FAQPage 구조화 데이터를 같은 원본에서 만든다. */
export function FaqSection({ faqs }: { faqs: readonly Faq[] }) {
  return (
    <section className="max-w-2xl">
      <h2 className="text-[1.375rem]">자주 묻는 질문</h2>
      <div className="mt-4 border-t border-line">
        {faqs.map((faq) => (
          <details key={faq.q} className="group border-b border-line">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">
              {faq.q}
              <span aria-hidden className="text-xl leading-none text-net group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="pb-5">{faq.a}</p>
          </details>
        ))}
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.q,
            acceptedAnswer: { "@type": "Answer", text: faq.a },
          })),
        }}
      />
    </section>
  );
}

export function SourceList({ keys, verifiedOn = VERIFIED_ON }: { keys: readonly SourceKey[]; verifiedOn?: string }) {
  return (
    <section className="max-w-2xl">
      <h2 className="text-lg">공식 출처</h2>
      <p className="mt-1 text-sm text-soft">
        {FISCAL_YEAR} 회계연도(2026년 7월 1일~2027년 6월 30일) 기준, {verifiedOn} 확인
      </p>
      <ul className="mt-3 space-y-2 text-[0.9375rem]">
        {keys.map((key) => (
          <li key={key}>
            <a href={SOURCES[key].url} target="_blank" rel="noopener noreferrer" className="text-link">
              {SOURCES[key].label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function RouteList({ routes }: { routes: readonly RouteInfo[] }) {
  return (
    <ul className="border-t border-line">
      {routes.map((route) => (
        <li key={route.path} className="border-b border-line">
          <Link href={route.path} className="group block py-4">
            <span className="text-lg font-semibold text-net-deep group-hover:underline">{route.label}</span>
            <span className="mt-1 block text-[0.9375rem] text-soft">{route.description}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
