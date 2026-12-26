import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { ROUTES } from "@/config/routes";
import { site } from "@/config/site";
import { GUIDES } from "@/content/guides";
import { SPECIFIED_WORK_DAYS } from "@/lib/constants";
import { firstPay } from "@/lib/wage";

describe("경로와 메타데이터", () => {
  it("요청한 18개 경로가 있고 제목과 설명이 겹치지 않는다", () => {
    expect(ROUTES).toHaveLength(18);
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
    expect(guide.calculators.length).toBeGreaterThanOrEqual(1);
    expect(guide.calculators.every((path) => path.startsWith("/calculators/"))).toBe(true);
  });

  it("가이드끼리 같은 문장, 소제목, 질문을 되풀이하지 않는다", () => {
    const seen = new Map<string, string>();
    for (const guide of GUIDES) {
      const texts = [
        guide.summary,
        ...guide.sections.flatMap((section) => [section.heading, ...section.paragraphs, ...(section.list ?? [])]),
        ...guide.faqs.flatMap((faq) => [faq.q, faq.a]),
      ];
      for (const sentence of texts.flatMap((text) => text.split(/(?<=[.?!])\s+/))) {
        if (sentence.length < 10) continue; // "네." 같은 짧은 답
        expect(seen.get(sentence) ?? guide.slug, sentence).toBe(guide.slug);
        seen.set(sentence, guide.slug);
      }
    }
  });

  it("확인하지 않은 비자비·항공료를 금액으로 적지 않는다", () => {
    const budget = GUIDES.find((guide) => guide.slug === "whm-initial-budget-checklist")!;
    const rows = budget.sections[0]!.table!.rows;
    for (const item of ["비자 신청비", "항공권"]) {
      expect(rows.find(([name]) => name === item)?.[1]).toBe("출국 시기별 변동 참고 범위");
    }
  });

  it("2월 28일에 88일을 채우는 마지막 시작일은 12월 3일이다", () => {
    const start = new Date(Date.UTC(2027, 1, 28) - (SPECIFIED_WORK_DAYS.secondVisa - 1) * 86_400_000);
    expect(start.toISOString().slice(0, 10)).toBe("2026-12-03");
    expect(SPECIFIED_WORK_DAYS.secondVisaNew - SPECIFIED_WORK_DAYS.secondVisa).toBe(32);
  });
});

describe("배포 설정", () => {
  it("ads.txt 가 정확하다", () => {
    expect(fs.readFileSync("public/ads.txt", "utf8").trim()).toBe(
      "google.com, pub-3039255932571982, DIRECT, f08c47fec0942fa0",
    );
  });

  it("문의 이메일이 자리표시자가 아닌 실제 주소다", () => {
    expect(site.contactEmail).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
    expect(site.contactEmail).not.toMatch(/example/);
  });

  it("공유 이미지에 적힌 금액이 계산 결과와 같다", () => {
    const pay = firstPay(33.05 * 38, { hasTfn: true, registeredEmployer: true });
    expect(pay).toEqual({ gross: 1_255.9, tax: 188.39, net: 1_067.51, super: 150.71 });
  });
});
