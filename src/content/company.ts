// Company facts and copy. Only what Connectly has stated goes here: no invented clients,
// figures, qualifications or histories.

export const COMPANY = {
  legalName: "Connectly Technologies Ltd",
  brand: "Connectly",
  positioning: "The market access and intelligence infrastructure for Northern Nigeria.",
  headline: "Expand into Northern Nigeria with confidence.",
  intro:
    "Discover new markets, understand your customers and build effective pathways to adoption with Connectly’s market intelligence, regional networks and expansion capabilities.",
  address: ["38 Ebitu Ukiwe Street", "Jabi", "Abuja"],
  // Public enquiry address, set per deployment (see .env.example). Null hides it.
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || null,
};

export type CapabilitySlug = "intelligence" | "network" | "activation";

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
    name: "Connectly Intelligence",
    oneLine: "Understand the market before you commit to it.",
    description:
      "Research into markets, demographics, customer segments, infrastructure, commercial activity, competition and adoption barriers, built on sourced data and local enquiry.",
    services: [
      { name: "Market assessments", detail: "A structured view of a state or region for your product: who the customers are, what infrastructure exists and what stands in the way of adoption." },
      { name: "Customer segmentation", detail: "Who buys, who influences the purchase and how each group is best reached." },
      { name: "Competitive and channel mapping", detail: "Who already serves your customers, and through which channels." },
      { name: "Adoption barrier research", detail: "Field research into the trust, cost, access and language barriers your product will meet." },
    ],
  },
  {
    slug: "network",
    name: "Connectly Network",
    oneLine: "Meet the people who make a market work.",
    description:
      "Introductions to local representatives, organisations, potential partners, communities and distribution channels across Northern Nigeria.",
    services: [
      { name: "Local partnerships", detail: "Identifying and introducing businesses and organisations that can carry or co-deliver your product." },
      { name: "Distribution channels", detail: "Routes to market through agents, retailers, associations and institutions." },
      { name: "Community engagement", detail: "Working with community leaders and groups so your product is introduced the right way." },
      { name: "Local representation", detail: "People on the ground who can represent your company where you have no office yet." },
    ],
  },
  {
    slug: "activation",
    name: "Connectly Activation",
    oneLine: "Turn an entry plan into customers.",
    description:
      "Execution of market entry: customer acquisition, onboarding, localisation, partnerships and regional operations.",
    services: [
      { name: "Customer acquisition", detail: "Field and community-led campaigns to find and sign up your first customers in a new market." },
      { name: "Onboarding and recruitment", detail: "Recruiting and onboarding customers, agents or operators, such as drivers, merchants or field staff." },
      { name: "Localisation", detail: "Adapting product messaging, materials and support for local languages and expectations." },
      { name: "Regional operations", detail: "Running the day-to-day of a launch while you build your own team in the region." },
    ],
  },
];

export const ENQUIRY_TYPES = [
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
  { title: "Tell us what you’re taking north", detail: "Your product, your customers and what a good first year looks like. The Opportunity Explorer is a quick way to start." },
  { title: "Understand the market", detail: "Connectly Intelligence builds a sourced picture of the states that fit, and names the data gaps instead of hiding them." },
  { title: "Choose where to start", detail: "We agree a first state or city, the customers to reach first and what success looks like for the pilot." },
  { title: "Build local relationships", detail: "Connectly Network introduces the partners, representatives and channels the plan depends on." },
  { title: "Launch and acquire customers", detail: "Connectly Activation runs acquisition, onboarding and day-to-day operations on the ground." },
  { title: "Learn and expand", detail: "We review what the pilot taught us and plan the next state with real results, not assumptions." },
];
