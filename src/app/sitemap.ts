import type { MetadataRoute } from "next";

import { CASE_STUDIES } from "@/content/case-studies";
import { INDUSTRIES } from "@/content/industries";
import { INSIGHTS } from "@/content/insights";
import { STATES } from "@/data/geography";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "/", "/about", "/solutions", "/industries", "/markets", "/markets/dashboard", "/market-opportunity-explorer",
    "/expansion-readiness", "/insights", "/case-studies", "/team", "/contact", "/methodology", "/privacy",
  ];
  return [
    ...pages.map((p) => ({ url: absoluteUrl(p), changeFrequency: "monthly" as const, priority: p === "/" ? 1 : 0.7 })),
    ...INDUSTRIES.map((i) => ({ url: absoluteUrl(`/industries/${i.slug}`), priority: 0.6 })),
    ...STATES.map((s) => ({ url: absoluteUrl(`/markets/${s.slug}`), priority: 0.6 })),
    ...INSIGHTS.map((a) => ({ url: absoluteUrl(`/insights/${a.slug}`), lastModified: a.published, priority: 0.5 })),
    ...CASE_STUDIES.filter((c) => c.published).map((c) => ({ url: absoluteUrl(`/case-studies/${c.slug}`), priority: 0.5 })),
  ];
}
