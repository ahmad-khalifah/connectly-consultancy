import { ASSESSMENT_PATH } from "@/lib/site";

/**
 * Copy for Connectly Intelligence, the platform at the centre of the site.
 * It is in development: only the assessment and regional data are live, and the copy must
 * never describe the field tools or dashboard as available.
 */
export const PLATFORM = {
  name: "Connectly Intelligence",
  headline: "Find your customers in Northern Nigeria. Then reach them.",
  intro:
    "Connectly Intelligence combines published data with data our field teams collect, so you can see where demand is across the North West, North East and North Central. Our teams then help you reach those customers.",
  status: "Connectly Intelligence is in development. The market assessment and regional data are available now.",
  aiRule:
    "AI helps us collect, translate and organise information. The data itself comes from published sources and from real people, and a person checks it before it counts. AI never produces our statistics.",
};

export const PROBLEMS = [
  {
    title: "The data is thin",
    detail: "Few reliable figures exist for northern states and towns, online or offline, so expansion decisions are often guesses.",
    answer: "We combine what is published with data collected on the ground, and show how reliable each figure is.",
  },
  {
    title: "There is no local network",
    detail: "Products need agents, merchants, partners and trust in each community. Building that from Lagos takes years.",
    answer: "Our team works on the ground in the North, recruiting and onboarding the people a business depends on.",
  },
  {
    title: "Results are hard to verify",
    detail: "Field campaigns are easy to inflate with duplicate or fake sign-ups, and hard to check from a head office.",
    answer: "We are building location, photo and phone checks into every sign-up we deliver.",
  },
] as const;

export type LayerStatus = "live" | "development";

export const LAYERS: { title: string; detail: string; status: LayerStatus }[] = [
  {
    title: "Published data, labelled honestly",
    detail: "National surveys, financial inclusion studies and official statistics, each shown with its source, year, coverage and verification status.",
    status: "live",
  },
  {
    title: "Field data from every campaign",
    detail: "Short, consented surveys recorded by our teams on phones that work offline, with location, date and who collected each entry.",
    status: "development",
  },
  {
    title: "Evidence and gaps, side by side",
    detail: "For each place you see the best evidence available and how reliable it is. Where data is missing we say so, and can collect it for you.",
    status: "live",
  },
];

export const AVAILABLE_NOW = [
  {
    title: "Market Opportunity Assessment",
    detail: "Describe your product and customers and get a preliminary assessment: segments, phone and internet access, sector indicators, regions and states to investigate.",
    href: ASSESSMENT_PATH,
    cta: "Run an assessment",
  },
  {
    title: "Regional comparison by sector",
    detail: "Compare the North West, North East and North Central on the indicators that matter for fintech, health, education, agriculture and more.",
    href: "/market-opportunities",
    cta: "Compare regions",
  },
] as const;

export const IN_DEVELOPMENT = [
  { title: "Field data collection", detail: "Offline forms for our field teams, with location, photo and consent built in." },
  { title: "Surveys in Hausa and English", detail: "Short surveys people answer over WhatsApp. Replies are translated and organised, then checked by a person." },
  { title: "Client dashboard", detail: "Verified sign-ups, activations and cost per customer by state and town, while a campaign runs." },
] as const;

export const EARLY_ACCESS_INTERESTS = [
  { value: "market-data", label: "Market data for my sector" },
  { value: "field-data", label: "Field data collection" },
  { value: "acquisition", label: "Verified customer or agent acquisition" },
  { value: "dashboard", label: "A dashboard for my campaigns" },
] as const;
