import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { ROUTES } from "@/config/routes";
import { hasContactEmail, site } from "@/config/site";
import { GUIDES } from "@/content/guides";
import { firstPay } from "@/lib/wage";

describe("경로와 메타데이터", () => {
  it("요청한 13개 경로가 있고 제목과 설명이 겹치지 않는다", () => {
    expect(ROUTES).toHaveLength(13);
    for (const key of ["path", "title", "description"] as const) {
      expect(new Set(ROUTES.map((route) => route[key])).size).toBe(ROUTES.length);
    }
  });

  it.each(ROUTES.map((route) => [route.path, route] as const))("%s 의 설명 길이가 검색 결과에 맞다", (_, route) => {
    expect(route.description.length).toBeGreaterThanOrEqual(50);
    expect(route.description.length).toBeLessThanOrEqual(160);
  });
});

describe("가이드", () => {
  it("모든 가이드 경로에 본문이 있다", () => {
    const paths = ROUTES.filter((route) => route.group === "guide").map((route) => route.path);
    expect(GUIDES.map((guide) => guide.path)).toEqual(paths);
    expect(GUIDES.every((guide) => guide.path === `/guides/${guide.slug}`)).toBe(true);
  });

  it.each(GUIDES.map((guide) => [guide.slug, guide] as const))("%s 는 FAQ 를 빼고 한글 700자 이상이다", (_, guide) => {
    const body = guide.sections.flatMap((section) => [section.heading, ...section.paragraphs, ...(section.list ?? [])]);
    const hangul = body.join("").match(/[가-힣]/g) ?? [];
    expect(hangul.length).toBeGreaterThanOrEqual(700);
    expect(guide.faqs.length).toBeGreaterThanOrEqual(3);
    expect(JSON.stringify(guide)).not.toMatch(/NaN|undefined|Infinity/);
  });
});

describe("배포 설정", () => {
  it("ads.txt 가 정확하다", () => {
    expect(fs.readFileSync("public/ads.txt", "utf8").trim()).toBe(
      "google.com, pub-3039255932571982, DIRECT, f08c47fec0942fa0",
    );
  });

  it("개인 Gmail 이 들어 있지 않고, 자리표시자는 링크로 내보내지 않는다", () => {
    expect(site.contactEmail).not.toMatch(/@gmail\.com$/);
    expect(hasContactEmail).toBe(!site.contactEmail.endsWith("@example.com"));
  });

  it("공유 이미지에 적힌 금액이 계산 결과와 같다", () => {
    const pay = firstPay(33.05 * 38, { hasTfn: true, registeredEmployer: true });
    expect(pay).toEqual({ gross: 1_255.9, tax: 188.39, net: 1_067.51, super: 150.71 });
  });
});
