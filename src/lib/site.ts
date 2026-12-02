export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

/** Main links. The first five show in the desktop header; all show in the mobile menu. */
export const NAV: { label: string; href: string }[] = [
  { label: "Intelligence", href: "/platform" },
  { label: "Field Ops", href: "/#field-ops" },
  { label: "Market data", href: "/market-opportunities" },
  { label: "Industries", href: "/industries" },
  { label: "About", href: "/about" },
  { label: "Solutions", href: "/solutions" },
  { label: "Contact", href: "/contact" },
];

export const ASSESSMENT_PATH = "/market-opportunities/assessment";
export const EARLY_ACCESS_PATH = "/platform#early-access";

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
