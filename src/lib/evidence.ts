// The display gate. Every number the site shows passes through here. A figure is public only if
// it has a source (publisher, link, publication date), a reference period, a geographic coverage,
// an indicator definition with a denominator, a valid value, and a verification status at or
// above the configured minimum. Anything else is simply not returned: pages adapt to what exists.

import { getIndicator, INDICATORS, type Indicator } from "@/data/evidence/indicators";
import { OBSERVATIONS, POPULATION_2022_BY_AGE, POPULATION_2022_TOTAL, POPULATION_PROJECTION, type GeoLevel, type Observation, type Verification } from "@/data/evidence/observations";
import { SOURCES, type Source } from "@/data/evidence/sources";
import { REGIONS, STATES, type RegionSlug } from "@/data/geography";

export interface Figure {
  observation: Observation;
  indicator: Indicator;
  source: Source;
}

const RANK: Record<Verification, number> = { verified: 3, "cross-checked": 2, transcribed: 1, secondary: 1, superseded: -1 };

export const VERIFICATION_TEXT: Record<Verification, string> = {
  verified: "Checked by Connectly against the original publication.",
  "cross-checked": "Read from the original publication and confirmed by a second source or an arithmetic check.",
  transcribed: "Read from the original publication by automated extraction. Awaiting a manual check.",
  secondary: "Taken from credible reports of the original release. The original table is not yet loaded.",
  superseded: "Replaced by newer data.",
};

export const VERIFICATION_LABEL: Record<Verification, string> = {
  verified: "Verified",
  "cross-checked": "Cross-checked",
  transcribed: "Awaiting manual check",
  secondary: "From secondary reports",
  superseded: "Superseded",
};

/** Minimum verification for public display: "any" (default), "cross-checked" or "verified". */
export function minimumRank(env: string | undefined = process.env.NEXT_PUBLIC_DATA_MIN_STATUS): number {
  if (env === "verified") return 3;
  if (env === "cross-checked") return 2;
  return 1;
}

export function checkPublishable(o: Observation, minRank = minimumRank()): string[] {
  const problems: string[] = [];
  const source = SOURCES[o.sourceId];
  let indicator: Indicator | undefined;
  try {
    indicator = getIndicator(o.indicatorId);
  } catch {
    problems.push("unknown indicator");
  }
  if (!source) problems.push("unknown source");
  else {
    if (!source.url?.startsWith("https://")) problems.push("source has no link");
    if (!source.published) problems.push("source has no publication date");
    if (!source.publisher) problems.push("source has no publisher");
  }
  if (indicator && (!indicator.measures || !indicator.denominator)) problems.push("indicator has no definition or denominator");
  if (!o.referencePeriod) problems.push("no reference period");
  if (!o.coverage) problems.push("no geographic coverage");
  if (!Number.isFinite(o.value)) problems.push("value is not a number");
  if (indicator?.unit === "percent" && (o.value < 0 || o.value > 100)) problems.push("percentage out of range");
  if (RANK[o.verification] < minRank) problems.push(`verification '${o.verification}' below the display minimum`);
  return problems;
}

function toFigure(o: Observation): Figure {
  return { observation: o, indicator: getIndicator(o.indicatorId), source: SOURCES[o.sourceId] };
}

const published = () => OBSERVATIONS.filter((o) => checkPublishable(o).length === 0);

export function figure(indicatorId: string, level: GeoLevel, id: string): Figure | null {
  const o = published().find((x) => x.indicatorId === indicatorId && x.geo.level === level && x.geo.id === id);
  return o ? toFigure(o) : null;
}

export function national(indicatorId: string): Figure | null {
  return figure(indicatorId, "national", "nigeria");
}

export function nationalFigures(ids: string[]): Figure[] {
  return ids.map(national).filter((f): f is Figure => f !== null);
}

export interface Series {
  indicator: Indicator;
  figures: Figure[];
  /** Places the comparison is meant to cover. */
  expected: string[];
  /** Places with no published figure (shown as a coverage note, never as zero). */
  missing: string[];
  /** Ranking or sorting is allowed only when every expected place has comparable data. */
  comparable: boolean;
}

function series(indicatorId: string, level: "zone" | "state", expected: string[]): Series | null {
  const indicator = getIndicator(indicatorId);
  const figures = expected
    .map((id) => figure(indicatorId, level, id))
    .filter((f): f is Figure => f !== null);
  if (figures.length === 0) return null;
  const have = new Set(figures.map((f) => f.observation.geo.id));
  const sources = new Set(figures.map((f) => f.observation.sourceId + f.observation.referencePeriod));
  const missing = expected.filter((id) => !have.has(id));
  return { indicator, figures, expected, missing, comparable: missing.length === 0 && sources.size === 1 };
}

export function zoneSeries(indicatorId: string): Series | null {
  return series(indicatorId, "zone", REGIONS.map((r) => r.slug));
}

export function stateSeries(indicatorId: string, region?: RegionSlug): Series | null {
  const ids = STATES.filter((s) => !region || s.region === region).map((s) => s.slug);
  return series(indicatorId, "state", ids);
}

/** Indicators with at least one published state figure. */
export function indicatorsWithStateData(): string[] {
  return INDICATORS.map((i) => i.id).filter((id) => published().some((o) => o.indicatorId === id && o.geo.level === "state"));
}

// --- Formatting ---------------------------------------------------------------------------

const nf = new Intl.NumberFormat("en-NG");

export function formatValue(f: Figure | { indicator: Indicator; observation: { value: number } }): string {
  const { unit } = f.indicator;
  const v = f.observation.value;
  if (unit === "percent") return `${v}%`;
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)} million`;
  return nf.format(v);
}

export function sourceLine(f: Figure): string {
  return `${f.source.short}, ${f.observation.referencePeriod}`;
}

// --- Derived: population in age bands (documented method) ---------------------------------

export interface AgeBand {
  id: string;
  label: string;
  groups: string[];
  /** When the requested band does not match the published five-year groups exactly. */
  approximation?: string;
}

export const AGE_BANDS: AgeBand[] = [
  { id: "under-18", label: "under 15", groups: ["0-4", "5-9", "10-14"], approximation: "The source publishes five-year groups, so under 18 is shown as under 15." },
  { id: "18-24", label: "15 to 24", groups: ["15-19", "20-24"], approximation: "The source publishes five-year groups, so 18 to 24 is shown as 15 to 24." },
  { id: "25-34", label: "25 to 34", groups: ["25-29", "30-34"] },
  { id: "35-44", label: "35 to 44", groups: ["35-39", "40-44"] },
  { id: "45-64", label: "45 to 64", groups: ["45-49", "50-54", "55-59", "60-64"] },
  { id: "65-plus", label: "65 and over", groups: ["65-69", "70-74", "75-79", "80+"] },
  { id: "school-age", label: "5 to 14", groups: ["5-9", "10-14"] },
];

export interface DerivedPopulation {
  band: AgeBand;
  total: number;
  share: number;
  method: string;
  source: Source;
  referencePeriod: string;
  coverage: string;
}

/** Sum of published five-year groups. National only; never a customer count. */
export function projectedPopulation(bandId: string): DerivedPopulation | null {
  const band = AGE_BANDS.find((b) => b.id === bandId);
  if (!band) return null;
  const rows = POPULATION_2022_BY_AGE.filter((g) => band.groups.includes(g.group));
  if (rows.length !== band.groups.length) return null;
  const total = rows.reduce((a, r) => a + r.total, 0);
  return {
    band,
    total,
    share: total / POPULATION_2022_TOTAL,
    method: `Sum of the published projected totals for age groups ${band.groups.join(", ")}.${band.approximation ? ` ${band.approximation}` : ""}`,
    source: SOURCES[POPULATION_PROJECTION.sourceId],
    referencePeriod: POPULATION_PROJECTION.referencePeriod,
    coverage: POPULATION_PROJECTION.coverage,
  };
}

export function formatPeople(n: number): string {
  return n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)} million` : nf.format(n);
}
