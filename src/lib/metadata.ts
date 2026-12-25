import type { Metadata } from "next";
import { routeInfo, type RoutePath } from "@/config/routes";
import { site } from "@/config/site";

export function pageMetadata(path: RoutePath): Metadata {
  const { title, description, group } = routeInfo(path);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: site.name,
      locale: "ko_KR",
      type: group === "guide" ? "article" : "website",
      images: [{ url: "/og.png", width: 1200, height: 630, alt: `${site.name} – ${site.tagline}` }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  };
}
