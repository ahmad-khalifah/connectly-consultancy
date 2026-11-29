// Sector pages. These describe the questions companies in each sector need answered and how
// Connectly's capabilities apply. They make no claim of completed projects or sector
// statistics. Add an `experience` entry only when there is a real engagement to cite.

import type { CapabilitySlug } from "./company";

export interface Industry {
  slug: string;
  name: string;
  summary: string;
  questions: string[];
  support: { capability: CapabilitySlug; detail: string }[];
  /** Indicators most relevant to the sector (ids from data/indicators.ts). */
  indicators: string[];
  /** Case study slugs, only for real engagements. */
  experience?: string[];
}

export const INDUSTRIES: Industry[] = [
  {
    slug: "fintech",
    name: "Fintech",
    summary: "Payments, savings, credit and insurance products reaching customers who may be using formal financial services for the first time.",
    questions: [
      "Where do cash-based customers already transact, and who do they trust to hold money?",
      "Which agent and merchant networks reach beyond the state capital?",
      "What identity documents can customers realistically provide at onboarding?",
      "How should the product be explained in Hausa or other local languages, and by whom?",
    ],
    support: [
      { capability: "intelligence", detail: "Mapping customer segments, existing financial touchpoints and adoption barriers state by state." },
      { capability: "network", detail: "Introductions to merchant associations, agent networks and community groups." },
      { capability: "activation", detail: "Agent recruitment, merchant onboarding and field acquisition campaigns." },
    ],
    indicators: ["financial-inclusion", "mobile-connectivity", "population-2006", "commercial-activity"],
  },
  {
    slug: "healthtech",
    name: "HealthTech",
    summary: "Telemedicine, pharmacy, diagnostics and health financing products working alongside existing clinics, pharmacies and community health workers.",
    questions: [
      "Which facilities and pharmacies serve your target patients, and how are they supplied?",
      "Who makes health decisions in a household, and who influences them?",
      "What connectivity can a clinic or patient rely on day to day?",
      "Which institutions need to be engaged before a product can be introduced?",
    ],
    support: [
      { capability: "intelligence", detail: "Facility, connectivity and demographic context for target states, with data gaps named." },
      { capability: "network", detail: "Introductions to facility operators, pharmacies and community organisations." },
      { capability: "activation", detail: "Onboarding facilities and community-level awareness for patient-facing products." },
    ],
    indicators: ["health-facilities", "population-2006", "internet-access", "urban-rural"],
  },
  {
    slug: "edtech",
    name: "EdTech",
    summary: "Learning platforms, school management tools and skills programmes for schools, tertiary institutions and young people.",
    questions: [
      "Which schools and institutions match your product, and who decides on adoption?",
      "What devices and connectivity do learners and teachers actually have?",
      "Which languages and curricula does the product need to support?",
      "How do parents and communities view the kind of learning you offer?",
    ],
    support: [
      { capability: "intelligence", detail: "Institution mapping and connectivity context for the states you are considering." },
      { capability: "network", detail: "Introductions to school proprietors, associations and institutions." },
      { capability: "activation", detail: "School onboarding, teacher engagement and learner acquisition." },
    ],
    indicators: ["education-institutions", "age-distribution", "internet-access", "mobile-connectivity"],
  },
  {
    slug: "agritech",
    name: "Agritech",
    summary: "Inputs, mechanisation, financing, storage and market access for farmers, cooperatives and agro-processors.",
    questions: [
      "Which crops and value chains matter in each state, and in which season?",
      "Which cooperatives, off-takers and aggregators already organise farmers?",
      "How will farmers pay, and when in the season do they have cash?",
      "What field presence does the product need to build trust?",
    ],
    support: [
      { capability: "intelligence", detail: "Value-chain and seasonal context for target states, drawn from survey and field research." },
      { capability: "network", detail: "Introductions to cooperatives, aggregators and farmer associations." },
      { capability: "activation", detail: "Farmer recruitment and onboarding through trusted local channels." },
    ],
    indicators: ["agricultural-activity", "population-2006", "land-area", "transport-infrastructure"],
  },
  {
    slug: "mobility",
    name: "Mobility and transportation",
    summary: "Vehicle financing, ride-hailing, logistics and fleet services that depend on recruiting and keeping local operators.",
    questions: [
      "Where do operators come from, and what makes them stay with a platform?",
      "Which unions, associations and community leaders need to be engaged?",
      "How do repayment and earnings work for operators in this market?",
      "Which routes and hubs carry the demand your service needs?",
    ],
    support: [
      { capability: "intelligence", detail: "Route, hub and operator context for the cities you are considering." },
      { capability: "network", detail: "Introductions to transport associations and community leaders." },
      { capability: "activation", detail: "Operator and driver recruitment, screening support and onboarding." },
    ],
    indicators: ["transport-infrastructure", "population-2006", "population-density-2006"],
    experience: ["tricycle-financing-driver-recruitment"],
  },
  {
    slug: "e-commerce",
    name: "E-commerce",
    summary: "Online marketplaces, social commerce and delivery services connecting sellers and buyers across the region.",
    questions: [
      "How do customers prefer to order and pay: online, by phone or through an agent?",
      "Which delivery routes are reliable beyond the main cities?",
      "Which existing markets and traders could become sellers on your platform?",
      "What builds enough trust for a first online purchase?",
    ],
    support: [
      { capability: "intelligence", detail: "Customer, payment and logistics context for target cities." },
      { capability: "network", detail: "Introductions to trader associations, logistics operators and market leaders." },
      { capability: "activation", detail: "Seller onboarding and buyer acquisition campaigns." },
    ],
    indicators: ["internet-access", "financial-inclusion", "commercial-activity", "transport-infrastructure"],
  },
  {
    slug: "telecommunications",
    name: "Telecommunications",
    summary: "Connectivity, devices and digital services where coverage, affordability and awareness all shape adoption.",
    questions: [
      "Where is demand going unmet, and by whom: households, businesses or institutions?",
      "What price points and payment models fit each customer group?",
      "Which institutions and communities can anchor early adoption?",
      "Which local partners can sell, install and support the service?",
    ],
    support: [
      { capability: "intelligence", detail: "Demand and infrastructure context for target states, with sourced connectivity data where it exists." },
      { capability: "network", detail: "Introductions to institutions, community leaders and resellers." },
      { capability: "activation", detail: "Customer acquisition and reseller onboarding." },
    ],
    indicators: ["mobile-connectivity", "internet-access", "population-2006", "urban-rural"],
  },
  {
    slug: "clean-energy",
    name: "Clean energy",
    summary: "Solar home systems, mini-grids, productive-use equipment and clean cooking, often sold on credit to households and small businesses.",
    questions: [
      "Which customers have the clearest need and ability to pay?",
      "How will installation, maintenance and collections work outside the capital?",
      "Which community structures need to approve or champion the product?",
      "What financing terms match local income cycles?",
    ],
    support: [
      { capability: "intelligence", detail: "Customer and settlement context for target areas." },
      { capability: "network", detail: "Introductions to community leaders, installers and distribution partners." },
      { capability: "activation", detail: "Customer acquisition, agent recruitment and onboarding." },
    ],
    indicators: ["urban-rural", "financial-inclusion", "population-2006", "agricultural-activity"],
  },
  {
    slug: "smes-and-commerce",
    name: "SMEs and commerce",
    summary: "Products and services for traders, shop owners and small manufacturers, who make up much of the region’s commercial life.",
    questions: [
      "Which markets, clusters and associations bring your target businesses together?",
      "How do traders currently buy, sell, borrow and keep records?",
      "Who do business owners trust for advice on new tools?",
      "What would make a trader switch from what they use today?",
    ],
    support: [
      { capability: "intelligence", detail: "Business cluster and commercial context for target cities." },
      { capability: "network", detail: "Introductions to market leaders and trade associations." },
      { capability: "activation", detail: "Merchant acquisition and onboarding, in market." },
    ],
    indicators: ["commercial-activity", "financial-inclusion", "population-2006", "mobile-connectivity"],
  },
];

export function getIndustry(slug: string): Industry | undefined {
  return INDUSTRIES.find((i) => i.slug === slug);
}
