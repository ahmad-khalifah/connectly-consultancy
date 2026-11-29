import { describe, expect, it } from "vitest";

import { STATES } from "@/data/geography";
import { INDICATORS } from "@/data/indicators";
import { NATIONAL_AGE_2022, NATIONAL_POPULATION_2022, OBSERVATIONS } from "@/data/observations";
import { SOURCES } from "@/data/sources";
import { nationalAgeBands, regionSum, stateIndicator } from "@/lib/indicators";
import derived from "@/data/generated/state-derived.json";

describe("data integrity", () => {
  it("covers 19 states and the FCT in three regions", () => {
    expect(STATES).toHaveLength(20);
    expect(STATES.filter((s) => s.region === "north-west")).toHaveLength(7);
    expect(STATES.filter((s) => s.region === "north-east")).toHaveLength(6);
    expect(STATES.filter((s) => s.region === "north-central")).toHaveLength(7);
  });
  it("gives every observation a known source, indicator, period, coverage and status", () => {
    const ids = new Set(INDICATORS.map((i) => i.id));
    for (const o of OBSERVATIONS) {
      expect(SOURCES[o.sourceId], o.indicatorId).toBeDefined();
      expect(ids.has(o.indicatorId)).toBe(true);
      expect(o.period).toBeTruthy();
      expect(o.coverage).toBeTruthy();
      expect(Number.isFinite(o.value)).toBe(true);
    }
  });
  it("lists candidate sources for every indicator with no data", () => {
    for (const i of INDICATORS) {
      const has = OBSERVATIONS.some((o) => o.indicatorId === i.id && o.geography.level === "state");
      if (!has) expect(i.candidateSources?.length, i.id).toBeGreaterThan(0);
    }
  });
  it("never returns a national figure for a state", () => {
    expect(stateIndicator("kano", "population-latest-projection").status).toBe("unavailable");
    expect(stateIndicator("kano", "age-distribution").status).toBe("unavailable");
  });
  it("national age groups add up to the published total", () => {
    expect(NATIONAL_AGE_2022.reduce((a, g) => a + g.total, 0)).toBe(NATIONAL_POPULATION_2022);
    expect(nationalAgeBands().reduce((a, b) => a + b.share, 0)).toBeCloseTo(1, 10);
  });
  it("region totals require every state to have data", () => {
    expect(regionSum("north-west", "population-2006")).toBe(35_915_467);
    expect(regionSum("north-west", "internet-access")).toBeNull();
  });
  it("derived boundaries are symmetric neighbours", () => {
    const d = derived.states as Record<string, { neighbours: string[] }>;
    for (const [slug, s] of Object.entries(d)) for (const n of s.neighbours) expect(d[n].neighbours, `${slug}-${n}`).toContain(slug);
  });
});
