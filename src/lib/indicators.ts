import { getIndicator, INDICATORS, type Indicator } from "@/data/indicators";
import { NATIONAL_AGE_2022, OBSERVATIONS, type Observation } from "@/data/observations";
import { SOURCES, type Source } from "@/data/sources";
import { statesInRegion, type RegionSlug } from "@/data/geography";

export type IndicatorResult =
  | { status: "available"; indicator: Indicator; observation: Observation; source: Source }
  | { status: "unavailable"; indicator: Indicator };

/** The value for one state. Never falls back to a national or regional figure. */
export function stateIndicator(slug: string, indicatorId: string): IndicatorResult {
  const indicator = getIndicator(indicatorId);
  const observation = OBSERVATIONS.find(
    (o) => o.indicatorId === indicatorId && o.geography.level === "state" && o.geography.slug === slug,
  );
  if (!observation) return { status: "unavailable", indicator };
  return { status: "available", indicator, observation, source: SOURCES[observation.sourceId] };
}

export function stateIndicators(slug: string): IndicatorResult[] {
  return INDICATORS.map((i) => stateIndicator(slug, i.id));
}

export function nationalIndicator(indicatorId: string): IndicatorResult {
  const indicator = getIndicator(indicatorId);
  const observation = OBSERVATIONS.find((o) => o.indicatorId === indicatorId && o.geography.level === "national");
  if (!observation) return { status: "unavailable", indicator };
  return { status: "available", indicator, observation, source: SOURCES[observation.sourceId] };
}

/** Numeric values for every state that has one; states without data are absent. */
export function valuesByState(indicatorId: string): Map<string, number> {
  const m = new Map<string, number>();
  for (const o of OBSERVATIONS) {
    if (o.indicatorId === indicatorId && o.geography.level === "state") m.set(o.geography.slug, o.value);
  }
  return m;
}

/**
 * Sum of a count indicator across a region. Returns null unless every state in the region
 * has a value, so a partial total is never shown as a regional one.
 */
export function regionSum(region: RegionSlug, indicatorId: string): number | null {
  const values = valuesByState(indicatorId);
  let total = 0;
  for (const s of statesInRegion(region)) {
    const v = values.get(s.slug);
    if (v === undefined) return null;
    total += v;
  }
  return total;
}

export interface AgeBand {
  label: string;
  total: number;
  share: number;
}

/** National 2022 projection grouped into broad bands. National only; not a state figure. */
export function nationalAgeBands(): AgeBand[] {
  const bands: [string, string[]][] = [
    ["0–14", ["0-4", "5-9", "10-14"]],
    ["15–24", ["15-19", "20-24"]],
    ["25–34", ["25-29", "30-34"]],
    ["35–44", ["35-39", "40-44"]],
    ["45–64", ["45-49", "50-54", "55-59", "60-64"]],
    ["65+", ["65-69", "70-74", "75-79", "80+"]],
  ];
  const all = NATIONAL_AGE_2022.reduce((a, g) => a + g.total, 0);
  return bands.map(([label, groups]) => {
    const total = NATIONAL_AGE_2022.filter((g) => groups.includes(g.group)).reduce((a, g) => a + g.total, 0);
    return { label, total, share: total / all };
  });
}

const nf = new Intl.NumberFormat("en-NG");

export function formatValue(unit: Indicator["unit"], value: number): string {
  switch (unit) {
    case "people":
    case "count":
      return nf.format(value);
    case "km2":
      return `${nf.format(value)} km²`;
    case "people-per-km2":
      return `${nf.format(value)} per km²`;
    case "share":
      return `${(value * 100).toFixed(1)}%`;
  }
}

export function formatCompact(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}m`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`;
  return String(value);
}
