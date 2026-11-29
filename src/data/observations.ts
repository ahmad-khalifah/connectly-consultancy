// Every figure the site displays. An observation is one value for one indicator, one place
// and one period, with its source, measurement type and verification status.
//
// Rules (enforced by tests/data-integrity.test.ts):
// - every observation cites a source in sources.ts and an indicator in indicators.ts;
// - national figures are stored with geography "national" and are never returned for a state;
// - nothing is typed in without a source. Derived values are computed, not written by hand.

import derived from "./generated/state-derived.json";
import { STATES } from "./geography";

export type MeasurementType = "census" | "survey" | "administrative" | "projection" | "estimate" | "modelled" | "derived";

export type VerificationStatus = "verified" | "computed" | "secondary" | "pending-review";

export const MEASUREMENT_LABELS: Record<MeasurementType, string> = {
  census: "Census count",
  survey: "Survey estimate",
  administrative: "Administrative record",
  projection: "Official projection",
  estimate: "Estimate",
  modelled: "Modelled",
  derived: "Derived by Connectly",
};

export const VERIFICATION_LABELS: Record<VerificationStatus, { label: string; detail: string }> = {
  verified: { label: "Verified", detail: "Checked against the primary publication." },
  computed: { label: "Computed", detail: "Calculated by Connectly from the cited dataset. Reproducible with the scripts in this repository." },
  secondary: { label: "Secondary copy", detail: "Taken from a secondary copy of the official table. Not yet checked against the primary file." },
  "pending-review": { label: "Pending review", detail: "Transcribed from the primary source; awaiting a second review." },
};

export interface Observation {
  indicatorId: string;
  geography: { level: "state"; slug: string } | { level: "national" };
  value: number;
  /** Reference period of the value (census date, projection year…). */
  period: string;
  sourceId: string;
  measurement: MeasurementType;
  verification: VerificationStatus;
  coverage: string;
  note?: string;
}

// --- 2006 census, state totals -------------------------------------------------------
const CENSUS_2006: Record<string, number> = {
  kano: 9_401_288,
  kaduna: 6_113_503,
  katsina: 5_801_584,
  kebbi: 3_256_541,
  jigawa: 4_361_002,
  sokoto: 3_702_676,
  zamfara: 3_278_873,
  adamawa: 3_178_950,
  bauchi: 4_653_066,
  borno: 4_171_104,
  gombe: 2_365_040,
  taraba: 2_294_800,
  yobe: 2_321_339,
  benue: 4_253_641,
  kogi: 3_314_043,
  kwara: 2_365_353,
  nasarawa: 1_869_377,
  niger: 3_954_772,
  plateau: 3_206_531,
  fct: 1_406_239,
};
const CENSUS_CROSS_CHECKED = new Set(["niger", "yobe", "zamfara"]);

// --- Local government areas (First Schedule) -----------------------------------------
const LGA_COUNT: Record<string, number> = {
  kano: 44,
  kaduna: 23,
  katsina: 34,
  kebbi: 21,
  jigawa: 27,
  sokoto: 23,
  zamfara: 14,
  adamawa: 21,
  bauchi: 20,
  borno: 27,
  gombe: 11,
  taraba: 16,
  yobe: 17,
  benue: 23,
  kogi: 21,
  kwara: 16,
  nasarawa: 13,
  niger: 25,
  plateau: 17,
  fct: 6,
};

// --- National projected population by age group, 2022 (NBS DSB 2022, Annex 3) -------
export const NATIONAL_AGE_2022: { group: string; total: number }[] = [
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
export const NATIONAL_POPULATION_2022 = 216_783_381;

type DerivedStates = Record<string, { areaKm2: number }>;
const AREA = derived.states as DerivedStates;

function build(): Observation[] {
  const out: Observation[] = [];
  for (const s of STATES) {
    out.push({
      indicatorId: "population-2006",
      geography: { level: "state", slug: s.slug },
      value: CENSUS_2006[s.slug],
      period: "2006-03-21",
      sourceId: "npc-census-2006",
      measurement: "census",
      verification: "secondary",
      coverage: `Whole of ${s.longName}`,
      note: CENSUS_CROSS_CHECKED.has(s.slug)
        ? "Matches a second independent copy (City Population). Census results in Nigeria are disputed and should be treated with caution."
        : "Census results in Nigeria are disputed and should be treated with caution.",
    });
    out.push({
      indicatorId: "land-area",
      geography: { level: "state", slug: s.slug },
      value: AREA[s.slug].areaKm2,
      period: "Boundaries updated February 2023",
      sourceId: "grid3-adm1",
      measurement: "derived",
      verification: "computed",
      coverage: `Whole of ${s.longName}`,
      note: "Operational planning boundaries, not legal survey boundaries.",
    });
    out.push({
      indicatorId: "population-density-2006",
      geography: { level: "state", slug: s.slug },
      value: Math.round(CENSUS_2006[s.slug] / AREA[s.slug].areaKm2),
      period: "2006",
      sourceId: "npc-census-2006",
      measurement: "derived",
      verification: "computed",
      coverage: `Whole of ${s.longName}`,
      note: "2006 census population divided by land area from the 2023 GRID3 boundaries. The two were drawn in different years, so treat this as indicative. It is a state average and says nothing about density inside the state.",
    });
    out.push({
      indicatorId: "lga-count",
      geography: { level: "state", slug: s.slug },
      value: LGA_COUNT[s.slug],
      period: "Constitution as altered to 2023",
      sourceId: "constitution-1999-first-schedule",
      measurement: "administrative",
      verification: "pending-review",
      coverage: `Whole of ${s.longName}`,
      note: s.isFct ? "The FCT has six area councils rather than local government areas." : undefined,
    });
  }
  out.push({
    indicatorId: "population-2006",
    geography: { level: "national" },
    value: 140_431_790,
    period: "2006-03-21",
    sourceId: "nbs-dsb-2022",
    measurement: "census",
    verification: "verified",
    coverage: "Nigeria (national total)",
    note: "The census base from which the bulletin's projections start (Annex 1).",
  });
  out.push({
    indicatorId: "population-latest-projection",
    geography: { level: "national" },
    value: NATIONAL_POPULATION_2022,
    period: "2022",
    sourceId: "nbs-dsb-2022",
    measurement: "projection",
    verification: "verified",
    coverage: "Nigeria (national total only)",
    note: "Projection from the 2006 census base. Not available by state in this publication.",
  });
  return out;
}

export const OBSERVATIONS: Observation[] = build();
