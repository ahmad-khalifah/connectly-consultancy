// Sector intelligence configurations. Each sector lists the indicators that matter to a company
// in that sector, at the level where a source publishes them. `wanted` lists what the sector
// needs but Connectly does not yet hold from a reliable source. These are shown only as a
// plain-language coverage note, never as empty charts, zeros or placeholders.

export interface SectorIntelligence {
  slug: string;
  /** National indicators, most important first. */
  national: string[];
  /** Indicators published for geopolitical zones. */
  zone: string[];
  /** Indicators published for states. */
  state: string[];
  /** Population age band most relevant by default (see AGE_BANDS). */
  ageBand?: string;
  /** What we still need, in plain words. */
  wanted: string[];
}

const DIGITAL_CORE = ["women-own-mobile", "women-own-smartphone", "women-internet-12m", "individuals-using-internet"];

export const SECTOR_INTELLIGENCE: SectorIntelligence[] = [
  {
    slug: "fintech",
    national: [
      "adults-financially-included",
      "adults-formally-included",
      "adults-banked",
      "account-ownership",
      "mobile-money-account",
      "women-mobile-financial",
      ...DIGITAL_CORE,
      "mobile-subscriptions",
    ],
    zone: ["adults-financially-excluded"],
    state: ["women-bank-or-mobile-financial"],
    wanted: [
      "Smartphone and internet use by state",
      "Digital payment adoption by state",
      "SME and small business activity by state",
      "Urban and rural customer distribution by state",
      "Financial inclusion for North Central (published, but not yet read reliably)",
    ],
  },
  {
    slug: "healthtech",
    national: [...DIGITAL_CORE, "births-in-facility", "children-basic-vaccines"],
    zone: [],
    state: ["births-in-facility", "births-skilled-provider", "children-basic-vaccines"],
    wanted: ["Health facility distribution by state", "Digital health use", "Population by age group at state level"],
  },
  {
    slug: "edtech",
    national: ["women-literate", "households-own-mobile", ...DIGITAL_CORE],
    zone: [],
    state: [],
    ageBand: "school-age",
    wanted: ["School enrolment by state", "Literacy by state", "Digital learning adoption", "Household phone access by state"],
  },
  {
    slug: "agritech",
    national: ["adults-financially-excluded", "women-own-mobile", "women-internet-12m", "individuals-using-internet"],
    zone: ["adults-financially-excluded"],
    state: [],
    wanted: ["Farming population and agricultural households", "Crop production by state", "Farm sizes", "Agricultural market access"],
  },
  {
    slug: "mobility",
    national: ["women-own-smartphone", "account-ownership", "mobile-money-account", "individuals-using-internet"],
    zone: [],
    state: ["women-bank-or-mobile-financial"],
    wanted: ["Transport routes and hubs", "Vehicle and operator numbers by state"],
  },
  {
    slug: "e-commerce",
    national: ["individuals-using-internet", "women-internet-12m", "women-own-smartphone", "account-ownership", "women-mobile-financial"],
    zone: ["adults-financially-excluded"],
    state: ["women-bank-or-mobile-financial"],
    wanted: ["Online shopping adoption", "Delivery coverage beyond state capitals"],
  },
  {
    slug: "telecommunications",
    national: ["mobile-subscriptions", "internet-subscriptions", "broadband-penetration", "individuals-using-internet", "households-own-mobile", "women-own-mobile", "women-own-smartphone"],
    zone: [],
    state: [],
    wanted: ["Current active voice and internet subscriptions by state (latest NBS table not yet loaded)", "Network coverage by state"],
  },
  {
    slug: "clean-energy",
    national: ["adults-financially-included", "mobile-money-account", "women-own-mobile"],
    zone: ["adults-financially-excluded"],
    state: ["women-bank-or-mobile-financial"],
    wanted: ["Household electricity access by state", "Off-grid energy use"],
  },
  {
    slug: "smes-and-commerce",
    national: ["account-ownership", "adults-banked", "women-mobile-financial", "women-own-smartphone", "individuals-using-internet"],
    zone: ["adults-financially-excluded"],
    state: ["women-bank-or-mobile-financial"],
    wanted: ["Number of MSMEs by state", "Business cluster and market locations"],
  },
];

export function sectorIntelligence(slug: string): SectorIntelligence | undefined {
  return SECTOR_INTELLIGENCE.find((s) => s.slug === slug);
}
