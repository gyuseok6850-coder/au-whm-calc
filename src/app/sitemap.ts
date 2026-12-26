import type { MetadataRoute } from "next";
import { ROUTES } from "@/config/routes";
import { site } from "@/config/site";
import { GUIDES } from "@/content/guides";
import { VERIFIED_ON } from "@/lib/constants";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((route) => ({
    url: new URL(route.path, site.url).href,
    lastModified: GUIDES.find((guide) => guide.path === route.path)?.verifiedOn ?? VERIFIED_ON,
  }));
}
