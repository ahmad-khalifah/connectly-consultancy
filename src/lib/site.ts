export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const NAV: { label: string; href: string; children?: { label: string; href: string; detail?: string }[] }[] = [
  { label: "About", href: "/about" },
  {
    label: "Solutions",
    href: "/solutions",
    children: [
      { label: "Connectly Intelligence", href: "/solutions#intelligence", detail: "Market research and data" },
      { label: "Connectly Network", href: "/solutions#network", detail: "Partners and channels" },
      { label: "Connectly Activation", href: "/solutions#activation", detail: "Launch and acquisition" },
    ],
  },
  { label: "Industries", href: "/industries" },
  {
    label: "Markets",
    href: "/markets",
    children: [
      { label: "Market coverage", href: "/markets", detail: "Three regions, 20 states" },
      { label: "Intelligence dashboard", href: "/markets/dashboard", detail: "Map and indicators" },
      { label: "Data and methodology", href: "/methodology", detail: "Sources and verification" },
    ],
  },
  {
    label: "Tools",
    href: "/market-opportunity-explorer",
    children: [
      { label: "Market Opportunity Explorer", href: "/market-opportunity-explorer", detail: "Preliminary opportunity report" },
      { label: "Expansion Readiness Assessment", href: "/expansion-readiness", detail: "How ready are you to expand?" },
    ],
  },
  { label: "Insights", href: "/insights" },
  { label: "Case studies", href: "/case-studies" },
  { label: "Team", href: "/team" },
];

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
