/** 빌드 결과(out/)를 검사한다: 메타데이터, 구조화 데이터, 내부 링크, 외부 리소스. */
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve(import.meta.dirname, "../out");
const problems = [];
const check = (ok, message) => ok || problems.push(message);
const read = (file) => fs.readFileSync(path.join(OUT, file), "utf8");
const first = (html, pattern) => html.match(pattern)?.[1];

const paths = [...read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
const pages = new Map(paths.map((route) => [route, read(route === "/" ? "index.html" : `${route.slice(1)}.html`)]));
const seen = { title: new Set(), description: new Set() };

for (const [route, html] of pages) {
  const title = first(html, /<title>(.*?)<\/title>/);
  const description = first(html, /<meta name="description" content="(.*?)"/);
  const canonical = first(html, /<link rel="canonical" href="(.*?)"/);
  check(title && !seen.title.has(title), `${route}: 제목이 없거나 겹칩니다`);
  check(description && !seen.description.has(description), `${route}: 설명이 없거나 겹칩니다`);
  seen.title.add(title);
  seen.description.add(description);
  check(canonical && new URL(canonical).pathname === route, `${route}: canonical 이 다릅니다 (${canonical})`);
  for (const property of ["og:title", "og:description", "og:url", "og:image"]) {
    check(html.includes(`property="${property}"`), `${route}: ${property} 가 없습니다`);
  }
  check((html.match(/<h1[ >]/g) ?? []).length === 1, `${route}: h1 이 하나가 아닙니다`);
  check(!/\bNaN\b/.test(html), `${route}: NaN 이 있습니다`);
  const hasMailLink = /href="mailto:[^"@]+@[^"@]+"/.test(html);
  check(hasMailLink === (route === "/contact"), `${route}: 메일 링크는 문의 페이지에만 있어야 합니다`);
  check(route === "/contact" || !html.includes("gmail.com"), `${route}: 문의 페이지 밖에 메일 주소가 있습니다`);

  const types = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(
    ([, json]) => JSON.parse(json)["@type"],
  );
  const isCalculator = route === "/" || route.startsWith("/calculators/");
  check(!isCalculator || types.includes("WebApplication"), `${route}: WebApplication 이 없습니다`);
  check(!(isCalculator || route.startsWith("/guides/")) || types.includes("FAQPage"), `${route}: FAQPage 가 없습니다`);
  check(!route.startsWith("/guides/") || types.includes("Article"), `${route}: Article 이 없습니다`);
  check(!route.startsWith("/guides/") || /<a [^>]*href="\/calculators\/[^>]*bg-net|<a [^>]*bg-net[^>]*href="\/calculators\//.test(html), `${route}: 계산기 버튼이 없습니다`);

  for (const [, href] of html.matchAll(/<a [^>]*href="(\/[^"#]*)"/g)) {
    check(pages.has(href), `${route}: 없는 페이지로 가는 링크 ${href}`);
  }
  for (const [, src] of html.matchAll(/<(?:script|img|link rel="(?:stylesheet|preload)")[^>]*(?:src|href)="(https?:[^"]+)"/g)) {
    problems.push(`${route}: 외부 리소스 ${src}`);
  }
}
for (const file of ["ads.txt", "robots.txt", "og.png", "404.html"]) {
  check(fs.existsSync(path.join(OUT, file)), `${file} 이 없습니다`);
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`내보내기 검사 통과: 사이트맵 ${pages.size}개 경로`);
