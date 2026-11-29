// Every figure Connectly may display. Nothing here is estimated, distributed or filled in.
// Zone figures exist only where the source publishes them; state figures only where the source
// publishes them. tests/evidence.test.ts enforces the rules in src/lib/evidence.ts.

export type GeoLevel = "national" | "zone" | "state";

export type Verification =
  /** Checked by a person against the primary publication. */
  | "verified"
  /** Read from the primary publication and confirmed by a second source or an arithmetic check. */
  | "cross-checked"
  /** Read from the primary publication by automated extraction; awaiting a person's check. */
  | "transcribed"
  /** Reported by credible secondary sources citing the primary; primary not yet loaded. */
  | "secondary"
  /** Replaced by newer data. Never displayed. */
  | "superseded";

export interface Observation {
  indicatorId: string;
  geo: { level: GeoLevel; id: string };
  value: number;
  /** The period the value describes (survey fieldwork, month, year). */
  referencePeriod: string;
  sourceId: string;
  /** Where in the source (table, page). */
  locator?: string;
  coverage: string;
  verification: Verification;
  note?: string;
}

const NDHS = { sourceId: "ndhs-2024-summary", referencePeriod: "Dec 2023 – May 2024 (survey fieldwork)" };

function national(indicatorId: string, value: number, extra: Partial<Observation> & Pick<Observation, "sourceId" | "referencePeriod" | "verification">): Observation {
  return { indicatorId, geo: { level: "national", id: "nigeria" }, value, coverage: "Nigeria (national)", ...extra };
}

// --- NDHS 2024, national -------------------------------------------------------------
const NDHS_NATIONAL: Observation[] = [
  national("women-own-mobile", 62, { ...NDHS, locator: "Summary report, p. 16", verification: "cross-checked", note: "Also quoted in the report's own summary text." }),
  national("women-own-smartphone", 30, { ...NDHS, locator: "Summary report, p. 16", verification: "cross-checked" }),
  national("women-internet-12m", 26, { ...NDHS, locator: "Summary report, p. 2", verification: "cross-checked", note: "The report notes recent internet use ranges from 3% of women in Kebbi to 72% in Lagos." }),
  national("households-own-mobile", 90, { ...NDHS, locator: "Summary report, p. 2", verification: "cross-checked" }),
  national("women-literate", 57, { ...NDHS, locator: "Summary report, p. 2", verification: "cross-checked" }),
  national("women-bank-account", 37, { ...NDHS, locator: "Summary report, p. 16", verification: "transcribed" }),
  national("women-mobile-financial", 26, { ...NDHS, locator: "Summary report, p. 16", verification: "transcribed" }),
  national("women-bank-or-mobile-financial", 37, { ...NDHS, locator: "Summary report, state indicators table", verification: "transcribed" }),
  national("births-in-facility", 43, { ...NDHS, locator: "Summary report, state indicators table", verification: "transcribed" }),
  national("births-skilled-provider", 46, { ...NDHS, locator: "Summary report, state indicators table", verification: "transcribed" }),
  national("children-basic-vaccines", 39, { ...NDHS, locator: "Summary report, state indicators table", verification: "transcribed" }),
];

// --- NDHS 2024, states (state indicators table; read twice, identical) ---------------
// [bank account or phone-based transactions, births in facility, births with skilled provider, basic vaccines]
const NDHS_STATES: Record<string, [number, number, number, number]> = {
  benue: [40, 59, 67, 25],
  fct: [74, 81, 82, 46],
  kogi: [38, 62, 61, 17],
  kwara: [55, 52, 55, 28],
  nasarawa: [38, 56, 69, 42],
  niger: [14, 30, 34, 28],
  plateau: [28, 46, 50, 25],
  adamawa: [18, 42, 24, 38],
  bauchi: [18, 31, 28, 51],
  borno: [17, 46, 38, 29],
  gombe: [23, 49, 38, 49],
  taraba: [20, 33, 34, 26],
  yobe: [18, 32, 35, 37],
  jigawa: [11, 21, 25, 57],
  kaduna: [27, 26, 36, 36],
  kano: [22, 33, 36, 36],
  katsina: [10, 16, 19, 45],
  kebbi: [4, 9, 10, 10],
  sokoto: [8, 13, 12, 8],
  zamfara: [10, 15, 13, 10],
};
const STATE_INDICATORS = ["women-bank-or-mobile-financial", "births-in-facility", "births-skilled-provider", "children-basic-vaccines"];

const NDHS_STATE_OBS: Observation[] = Object.entries(NDHS_STATES).flatMap(([slug, values]) =>
  values.map((value, i) => ({
    indicatorId: STATE_INDICATORS[i],
    geo: { level: "state" as const, id: slug },
    value,
    ...NDHS,
    locator: "Summary report, state indicators table",
    coverage: slug === "fct" ? "Federal Capital Territory (state-level survey estimate)" : "Whole state (state-level survey estimate)",
    verification: "transcribed" as const,
    note: "Read twice from the published table with identical results. Survey estimates for a state have wider margins of error than national ones.",
  })),
);

// --- EFInA A2F 2023 -----------------------------------------------------------------
const A2F = { sourceId: "efina-a2f-2023", referencePeriod: "2023 (survey year)" };
const EFINA: Observation[] = [
  national("adults-financially-included", 74, { ...A2F, locator: "p. 15; Figure 12", verification: "cross-checked", note: "Matches EFInA's launch announcement." }),
  national("adults-formally-included", 64, { ...A2F, locator: "p. 15", verification: "cross-checked" }),
  national("adults-banked", 52, { ...A2F, locator: "p. 16", verification: "cross-checked" }),
  national("adults-financially-excluded", 26, { ...A2F, locator: "p. 15", verification: "cross-checked" }),
  {
    indicatorId: "adults-financially-excluded",
    geo: { level: "zone", id: "north-west" },
    value: 47,
    ...A2F,
    locator: "p. 15; p. 43",
    coverage: "North West geopolitical zone",
    verification: "cross-checked",
    note: "Same figure in EFInA's launch announcement.",
  },
  {
    indicatorId: "adults-financially-excluded",
    geo: { level: "zone", id: "north-east" },
    value: 38,
    ...A2F,
    locator: "p. 15; p. 43",
    coverage: "North East geopolitical zone",
    verification: "cross-checked",
    note: "Same figure in EFInA's launch announcement.",
  },
  // North Central: the report's zone chart could not be read reliably, so no figure is held.
];

// --- Global Findex 2025 (2024 data) ---------------------------------------------------
const FINDEX = { sourceId: "findex-2025", referencePeriod: "2024 (survey year)" };
const FINDEX_OBS: Observation[] = [
  national("account-ownership", 63.3, { ...FINDEX, verification: "cross-checked", note: "63.26% on World Bank data pages; shown rounded." }),
  national("mobile-money-account", 32.8, { ...FINDEX, verification: "transcribed", note: "32.79% in the World Bank digital finance country table; shown rounded." }),
];

// --- NCC, September 2026 ---------------------------------------------------------------
const NCC = { sourceId: "ncc-industry-2026-09", referencePeriod: "September 2026" };
const NCC_OBS: Observation[] = [
  national("mobile-subscriptions", 200_102_038, { ...NCC, verification: "secondary", note: "Two independent reports of the NCC release give this figure." }),
  national("internet-subscriptions", 160_900_000, { ...NCC, verification: "secondary", note: "Reported as approximately 160.9 million; shown as reported." }),
  national("broadband-penetration", 59.05, { ...NCC, verification: "secondary", note: "About 128 million broadband subscriptions." }),
];

// --- ITU -------------------------------------------------------------------------------
const ITU: Observation[] = [
  national("individuals-using-internet", 39.2, {
    sourceId: "itu-internet-use",
    referencePeriod: "2023",
    verification: "secondary",
    note: "39.21 per 100 people in the series; shown rounded. ITU revises past estimates when new data arrive.",
  }),
];

// --- NBS projection 2022 (national, by age group) ---------------------------------------
export const POPULATION_2022_BY_AGE: { group: string; total: number }[] = [
  { group: "0-4", total: 33_596_028 },
  { group: "5-9", total: 30_071_017 },
  { group: "10-14", total: 27_577_906 },
  { group: "15-19", total: 21_861_366 },
  { group: "20-24", total: 18_893_498 },
  { group: "25-29", total: 15_878_581 },
  { group: "30-34", total: 13_730_264 },
  { group: "35-39", total: 12_833_938 },
  { group: "40-44", total: 11_231_454 },
  { group: "45-49", total: 8_700_249 },
  { group: "50-54", total: 6_828_653 },
  { group: "55-59", total: 5_373_790 },
  { group: "60-64", total: 4_054_353 },
  { group: "65-69", total: 2_711_898 },
  { group: "70-74", total: 1_723_741 },
  { group: "75-79", total: 985_308 },
  { group: "80+", total: 731_337 },
];
export const POPULATION_2022_TOTAL = 216_783_381;
export const POPULATION_PROJECTION = {
  sourceId: "nbs-dsb-2022",
  referencePeriod: "2022 (projection year)",
  coverage: "Nigeria (national only; no state or zone breakdown in this source)",
  verification: "cross-checked" as Verification,
  locator: "Annex 3",
};

export const OBSERVATIONS: Observation[] = [...NDHS_NATIONAL, ...NDHS_STATE_OBS, ...EFINA, ...FINDEX_OBS, ...NCC_OBS, ...ITU];
