import type { MetadataRoute } from "next";

import { INDUSTRIES } from "@/content/industries";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "/", "/platform", "/about", "/solutions", "/industries", "/market-opportunities", "/market-opportunities/assessment", "/contact", "/privacy",
  ];
  return [
    ...pages.map((p) => ({ url: absoluteUrl(p), changeFrequency: "monthly" as const, priority: p === "/" ? 1 : 0.7 })),
    ...INDUSTRIES.map((i) => ({ url: absoluteUrl(`/industries/${i.slug}`), priority: 0.6 })),
  ];
}
