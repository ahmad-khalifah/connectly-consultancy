export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

/** Main links, kept short for first-time visitors. */
export const NAV: { label: string; href: string }[] = [
  { label: "What we do", href: "/solutions" },
  { label: "Market data", href: "/market-opportunities" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const ASSESSMENT_PATH = "/market-opportunities/assessment";
export const EARLY_ACCESS_PATH = "/platform#early-access";

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
