import { routeInfo, type RoutePath } from "@/config/routes";
import { site } from "@/config/site";
import type { SourceKey } from "@/lib/constants";
import { FaqSection, JsonLd, SourceList, type Faq } from "./ui";

export function WebApplicationLd({ path }: { path: RoutePath }) {
  const route = routeInfo(path);
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: path === "/" ? site.name : `${route.label} – ${site.name}`,
        url: new URL(path, site.url).href,
        description: route.description,
        applicationCategory: "FinanceApplication",
        operatingSystem: "Any",
        browserRequirements: "JavaScript 필요",
        inLanguage: "ko",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
      }}
    />
  );
}

export function CalculatorPage({
  path,
  heading,
  intro,
  calculator,
  children,
  faqs,
  sources,
}: {
  path: RoutePath;
  heading: string;
  intro: string;
  calculator: React.ReactNode;
  children: React.ReactNode;
  faqs: readonly Faq[];
  sources: readonly SourceKey[];
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-12">
      <h1 className="text-[1.625rem] sm:text-4xl">{heading}</h1>
      <p className="mt-3 max-w-2xl text-soft">{intro}</p>
      <div className="mt-8">{calculator}</div>
      <div className="mt-20 space-y-16">
        <div className="prose-ko">{children}</div>
        <FaqSection faqs={faqs} />
        <SourceList keys={sources} />
      </div>
      <WebApplicationLd path={path} />
    </div>
  );
}
