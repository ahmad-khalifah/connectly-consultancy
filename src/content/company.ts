// Company facts and copy. Only what Connectly has stated goes here: no invented clients,
// figures, qualifications or histories.

export const COMPANY = {
  legalName: "Connectly Technologies Ltd",
  brand: "Connectly",
  positioning: "Connectly helps new tech startups reach underserved communities in Northern Nigeria and turn them into active users.",
  headline: "Take your startup beyond Lagos",
  intro: "Connectly helps new tech startups reach underserved communities in Northern Nigeria and turn them into active users: we find where your customers are, take you into their communities and stay until people use your product.",
  address: ["38 Ebitu Ukiwe Street", "Jabi", "Abuja"],
  // Public enquiry address, set per deployment (see .env.example). Null hides it.
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || null,
};

export type CapabilitySlug = "intelligence" | "entry" | "acquisition";

export interface Capability {
  slug: CapabilitySlug;
  name: string;
  oneLine: string;
  description: string;
  services: { name: string; detail: string }[];
}

export const CAPABILITIES: Capability[] = [
  {
    slug: "intelligence",
    name: "Market intelligence",
    oneLine: "Know who your customers are before you spend on reaching them.",
    description:
      "Sector-specific research into customers, digital access, financial behaviour, competition and adoption barriers, built on sourced data and field interviews. We tell you what the evidence shows and where it runs out.",
    services: [
      { name: "Market opportunity assessment", detail: "Which customers, which states and which channels, with every figure sourced and every assumption stated." },
      { name: "Customer research", detail: "Interviews and field research with the customers you want to reach, in their language." },
      { name: "Competitor and channel mapping", detail: "Who already serves your customers, how, and at what price." },
      { name: "Adoption barrier research", detail: "The trust, cost, access and language barriers your product will meet, and how to lower them." },
    ],
  },
  {
    slug: "entry",
    name: "Market entry",
    oneLine: "Get the right introductions and a launch plan that fits the market.",
    description:
      "Entry strategy, local partnerships and distribution: the relationships and decisions that decide whether a launch is accepted.",
    services: [
      { name: "Entry strategy", detail: "Where to start, who to reach first, what to change in your offer, and how to measure the pilot." },
      { name: "Local partnerships", detail: "Introductions to businesses, associations and institutions that already serve your customers." },
      { name: "Distribution channels", detail: "Agents, retailers, cooperatives and community networks that can carry your product." },
      { name: "Local representation", detail: "People on the ground who represent your company before you open an office." },
    ],
  },
  {
    slug: "acquisition",
    name: "Customer adoption",
    oneLine: "Win customers who keep using your product, not sign-ups who leave.",
    description:
      "Field and community-led acquisition, onboarding and follow-up, measured by how many people keep using your product, run with you until your own regional team is ready.",
    services: [
      { name: "Campaigns measured by active use", detail: "We report on customers who use your product again, not on how many signed up." },
      { name: "Onboarding to first real use", detail: "Helping each new customer or agent complete a first real payment, order, lesson or trip." },
      { name: "Follow-up and re-engagement", detail: "Checking in, in Hausa and English, with people who stop using the product, and finding out why." },
      { name: "Agent and operator recruitment", detail: "Recruiting, onboarding and supporting agents, merchants, drivers or field staff who stay active." },
    ],
  },
];

/** Customer groups companies reach through Connectly. Descriptions, not market-size claims. */
export const SEGMENTS = [
  { name: "Traders and small businesses", detail: "Market traders, shop owners and small manufacturers in the region’s commercial centres and markets." },
  { name: "Young consumers", detail: "Students and young adults adopting phones, payments, learning and entertainment services." },
  { name: "Farmers and cooperatives", detail: "Farming households, cooperatives, aggregators and the input dealers who serve them." },
  { name: "Households", detail: "Families buying energy, health, education and financial products, often through someone they trust." },
  { name: "Operators and agents", detail: "Drivers, agents and merchants who need to be recruited before end customers can be reached." },
  { name: "Institutions", detail: "Schools, clinics, associations and public bodies that can anchor adoption in a community." },
];

export const ENQUIRY_TYPES = [
  { value: "early-access", label: "Request early access to Connectly Intelligence" },
  { value: "market-assessment", label: "Request a market assessment" },
  { value: "expansion", label: "Discuss an expansion opportunity" },
  { value: "customer-acquisition", label: "Request customer acquisition support" },
  { value: "partnerships", label: "Request regional partnerships" },
  { value: "market-research", label: "Request market research" },
  { value: "operations", label: "Request operational support" },
] as const;

export type EnquiryType = (typeof ENQUIRY_TYPES)[number]["value"];

export interface TeamMember {
  slug: string;
  name: string;
  title: string;
  group: "founders" | "leads";
  /** Only responsibilities Connectly has stated. */
  bio: string;
  /** Path under /public/team once a real photograph is supplied. */
  photo: string | null;
}

export const TEAM: TeamMember[] = [
  {
    slug: "ahmad-adamu",
    name: "Ahmad Adamu",
    title: "Co-Founder, CEO & CTO",
    group: "founders",
    bio: "Ahmad leads the company and is responsible for technology strategy, AI systems, product development and engineering.",
    photo: null,
  },
  {
    slug: "muizzuddeen-abbas",
    name: "Muizzuddeen Abbas",
    title: "Co-Founder & COO",
    group: "founders",
    bio: "Muizzuddeen is responsible for business operations, execution, organisational processes and service delivery.",
    photo: null,
  },
  {
    slug: "maryam-adamu",
    name: "Maryam Adamu",
    title: "Co-Founder & CMO",
    group: "founders",
    bio: "Maryam is responsible for marketing, brand strategy, communications and positioning.",
    photo: null,
  },
  {
    slug: "phillip-adekola",
    name: "Phillip Adekola",
    title: "Head of AI & Data Engineering",
    group: "leads",
    bio: "Phillip leads AI and data engineering, including the data and research systems behind Connectly’s market intelligence.",
    photo: null,
  },
  {
    slug: "abdul-rahim-kurfi",
    name: "Abdul Rahim Kurfi",
    title: "Head of Market Intelligence",
    group: "leads",
    bio: "Abdul Rahim leads Connectly’s market intelligence work.",
    photo: null,
  },
  {
    slug: "maryam-musa",
    name: "Maryam Musa",
    title: "Head of Growth & Partnerships",
    group: "leads",
    bio: "Maryam leads growth and partnerships.",
    photo: null,
  },
];

export const HOW_IT_WORKS = [
  { title: "Assess the opportunity", detail: "Start with the Market Opportunity Assessment, then a deeper review of your customers, sector and target states." },
  { title: "Choose where to start", detail: "Agree the first state or city, the first customers and the measures that will tell you the pilot worked." },
  { title: "Build local relationships", detail: "Partners, associations and distribution channels that already reach your customers." },
  { title: "Launch and onboard", detail: "Field acquisition and onboarding until customers are using your product, not just signed up." },
  { title: "Measure use, then expand", detail: "See who is still using the product weeks later, fix what makes people stop, then take the next state." },
];

/** Connectly's key principle on customer adoption. */
export const QUALITY_PRINCIPLE = {
  title: "A sign-up is a promise. A returning customer is proof.",
  detail: "We deliver the proof.",
};
