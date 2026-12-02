export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const NAV: { label: string; href: string }[] = [
  { label: "Platform", href: "/platform" },
  { label: "Solutions", href: "/solutions" },
  { label: "Industries", href: "/industries" },
  { label: "Market Opportunities", href: "/market-opportunities" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const ASSESSMENT_PATH = "/market-opportunities/assessment";
export const EARLY_ACCESS_PATH = "/platform#early-access";

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
