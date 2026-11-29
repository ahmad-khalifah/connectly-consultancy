// Indicator catalogue. Each indicator the brief asks for is listed, including those we have
// no verified data for yet: those carry `candidateSources` so the gap is visible and the
// next dataset to load is obvious. Candidate sources are leads, not citations.

export type IndicatorGroup = "people" | "connectivity" | "services" | "economy" | "geography";

export interface Indicator {
  id: string;
  label: string;
  group: IndicatorGroup;
  unit: "people" | "km2" | "count" | "people-per-km2" | "share";
  description: string;
  /** Datasets that may provide this at state level. Not yet reviewed or loaded. */
  candidateSources?: string[];
}

export const GROUP_LABELS: Record<IndicatorGroup, string> = {
  people: "People",
  connectivity: "Connectivity",
  services: "Health and education",
  economy: "Economic activity",
  geography: "Land and administration",
};

export const INDICATORS: Indicator[] = [
  {
    id: "population-2006",
    label: "Population, 2006 census",
    group: "people",
    unit: "people",
    description: "Resident population counted in the 2006 Population and Housing Census. Nigeria has not held a census since.",
  },
  {
    id: "population-latest-projection",
    label: "Population, latest official projection",
    group: "people",
    unit: "people",
    description: "Official state-level projection from the National Population Commission or NBS.",
    candidateSources: ["NBS Demographic Statistics Bulletin 2020 (state projection table)", "NPC state projections"],
  },
  {
    id: "population-density-2006",
    label: "Population density, 2006",
    group: "people",
    unit: "people-per-km2",
    description: "2006 census population divided by land area computed from current GRID3 boundaries.",
  },
  {
    id: "age-distribution",
    label: "Age distribution",
    group: "people",
    unit: "share",
    description: "Share of residents in each age group.",
    candidateSources: ["NPC 2006 census priority tables by state and age", "NDHS 2023-24 household listing"],
  },
  {
    id: "urban-rural",
    label: "Urban and rural distribution",
    group: "people",
    unit: "share",
    description: "Share of residents living in urban and rural settlements.",
    candidateSources: ["GRID3 settlement extents with modelled population", "Connectly Intelligence urban classification"],
  },
  {
    id: "internet-access",
    label: "Internet access",
    group: "connectivity",
    unit: "share",
    description: "Share of adults or households with internet access.",
    candidateSources: ["NCC subscriber statistics", "NDHS 2023-24", "EFInA A2F 2023"],
  },
  {
    id: "mobile-connectivity",
    label: "Mobile connectivity",
    group: "connectivity",
    unit: "share",
    description: "Mobile phone ownership or active mobile subscriptions.",
    candidateSources: ["NCC subscriber statistics", "NDHS 2023-24 mobile phone ownership"],
  },
  {
    id: "financial-inclusion",
    label: "Financial inclusion",
    group: "economy",
    unit: "share",
    description: "Share of adults using formal financial services.",
    candidateSources: ["EFInA Access to Financial Services in Nigeria (A2F) 2023"],
  },
  {
    id: "health-facilities",
    label: "Healthcare facilities",
    group: "services",
    unit: "count",
    description: "Number of health facilities recorded in the state.",
    candidateSources: ["Nigeria Health Facility Registry", "GRID3 Nigeria health facilities"],
  },
  {
    id: "education-institutions",
    label: "Educational institutions",
    group: "services",
    unit: "count",
    description: "Number of schools and tertiary institutions recorded in the state.",
    candidateSources: ["GRID3 Nigeria schools", "UBEC / NEMIS school census"],
  },
  {
    id: "commercial-activity",
    label: "Commercial activity",
    group: "economy",
    unit: "count",
    description: "Businesses or MSMEs operating in the state.",
    candidateSources: ["SMEDAN/NBS National MSME Survey"],
  },
  {
    id: "agricultural-activity",
    label: "Agricultural activity",
    group: "economy",
    unit: "share",
    description: "Households engaged in farming, or crop and livestock output.",
    candidateSources: ["NBS General Household Survey (LSMS-ISA)", "NAERLS Agricultural Performance Survey"],
  },
  {
    id: "transport-infrastructure",
    label: "Transport infrastructure",
    group: "geography",
    unit: "count",
    description: "Road network length and other transport links.",
    candidateSources: ["OpenStreetMap Nigeria road network (ODbL)", "FERMA federal road inventory"],
  },
  {
    id: "land-area",
    label: "Land area",
    group: "geography",
    unit: "km2",
    description: "Area of the state polygon in the current GRID3 boundary file.",
  },
  {
    id: "lga-count",
    label: "Local government areas",
    group: "geography",
    unit: "count",
    description: "Local government areas listed in the Constitution (area councils for the FCT).",
  },
];

export function getIndicator(id: string): Indicator {
  const i = INDICATORS.find((x) => x.id === id);
  if (!i) throw new Error(`unknown indicator ${id}`);
  return i;
}
