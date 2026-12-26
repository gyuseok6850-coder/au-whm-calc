import Link from "next/link";
import { notFound } from "next/navigation";
import { FaqSection, JsonLd, SourceList } from "@/components/ui";
import { routeInfo, routesIn } from "@/config/routes";
import { site } from "@/config/site";
import { GUIDES } from "@/content/guides";
import { VERIFIED_ON } from "@/lib/constants";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map(({ slug }) => ({ slug }));

async function findGuide(params: Props["params"]) {
  const { slug } = await params;
  return GUIDES.find((guide) => guide.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  return pageMetadata((await findGuide(params)).path);
}

export default async function GuidePage({ params }: Props) {
  const guide = await findGuide(params);
  const { publishedOn = VERIFIED_ON, verifiedOn = VERIFIED_ON } = guide;
  const url = new URL(guide.path, site.url).href;
  const publisher = { "@type": "Organization", name: site.name, url: site.url };
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6 sm:pt-14">
      <article>
        <h1 className="text-[1.75rem] sm:text-4xl">{guide.heading}</h1>
        <p className="mt-3 text-sm text-soft">{verifiedOn} 공식 자료 확인</p>
        <p className="mt-6 max-w-2xl text-lg font-medium">{guide.summary}</p>
        <div className="prose-ko">
          {guide.sections.map((section) => (
            <section key={section.heading} className="!mt-12">
              <h2 className="text-[1.375rem]">{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mt-4">
                  {paragraph}
                </p>
              ))}
              {section.table && (
                <div className="mt-6 overflow-x-auto">
                <table className="data-table">
                  <caption className="mb-2 text-left text-sm text-soft">{section.table.caption}</caption>
                  <thead>
                    <tr>
                      {section.table.head.map((cell) => (
                        <th key={cell} scope="col">
                          {cell}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {section.table.rows.map((row) => (
                      <tr key={row[0]}>
                        {row.map((cell, index) => (
                          <td key={index}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              )}
              {section.list && (
                <ul className="mt-4">
                  {section.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </article>
      <div className="mt-14 rounded-xl bg-sheet p-5 sm:p-7">
        <p className="font-semibold">내 숫자로 계산해 보세요</p>
        {guide.calculators.map(routeInfo).map((calculator) => (
          <div key={calculator.path} className="mt-1 not-first-of-type:mt-6">
            <p className="text-[0.9375rem] text-soft">{calculator.description}</p>
            <Link
              href={calculator.path}
              className="mt-4 inline-flex min-h-12 items-center rounded-lg bg-net px-5 font-semibold text-white hover:bg-net-deep"
            >
              {calculator.label} 열기
            </Link>
          </div>
        ))}
      </div>
      <div className="mt-16 space-y-16">
        <FaqSection faqs={guide.faqs} />
        <SourceList keys={guide.sources} verifiedOn={verifiedOn} />
        <nav aria-label="다른 가이드" className="max-w-2xl">
          <h2 className="text-lg">다른 가이드</h2>
          <ul className="mt-2">
            {routesIn("guide")
              .filter((route) => route.path !== guide.path)
              .map((route) => (
                <li key={route.path}>
                  <Link href={route.path} className="text-link inline-flex min-h-11 items-center">
                    {route.label}
                  </Link>
                </li>
              ))}
          </ul>
        </nav>
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: guide.heading,
          description: routeInfo(guide.path).description,
          image: new URL("/og.png", site.url).href,
          inLanguage: "ko-KR",
          datePublished: publishedOn,
          dateModified: verifiedOn,
          mainEntityOfPage: url,
          author: publisher,
          publisher,
        }}
      />
    </div>
  );
}
