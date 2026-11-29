import { describe, expect, it } from "vitest";

import { getIndicator, INDICATORS } from "@/data/evidence/indicators";
import { OBSERVATIONS, POPULATION_2022_BY_AGE, POPULATION_2022_TOTAL, type Observation } from "@/data/evidence/observations";
import { SOURCES } from "@/data/evidence/sources";
import { STATES } from "@/data/geography";
import { SECTOR_INTELLIGENCE } from "@/data/sectors";
import { checkPublishable, figure, minimumRank, national, projectedPopulation, stateSeries, zoneSeries } from "@/lib/evidence";

describe("data display policy", () => {
  it("every stored figure meets the display standard (source, link, date, period, coverage, definition, denominator)", () => {
    for (const o of OBSERVATIONS) expect(checkPublishable(o), `${o.indicatorId}/${o.geo.id}`).toEqual([]);
  });

  it("rejects figures missing any essential field", () => {
    const base: Observation = { indicatorId: "women-own-mobile", geo: { level: "national", id: "nigeria" }, value: 62, referencePeriod: "2024", sourceId: "ndhs-2024-summary", coverage: "Nigeria", verification: "transcribed" };
    expect(checkPublishable({ ...base, referencePeriod: "" })).toContain("no reference period");
    expect(checkPublishable({ ...base, coverage: "" })).toContain("no geographic coverage");
    expect(checkPublishable({ ...base, sourceId: "made-up" })).toContain("unknown source");
    expect(checkPublishable({ ...base, value: 140 })).toContain("percentage out of range");
    expect(checkPublishable({ ...base, verification: "superseded" }).length).toBeGreaterThan(0);
  });

  it("can restrict public display to checked data only", () => {
    const o = OBSERVATIONS.find((x) => x.verification === "transcribed")!;
    expect(checkPublishable(o, minimumRank("cross-checked")).length).toBeGreaterThan(0);
    expect(checkPublishable(o, minimumRank(undefined))).toEqual([]);
  });

  it("every source has a publisher, https link and publication date", () => {
    for (const s of Object.values(SOURCES)) {
      expect(s.url.startsWith("https://")).toBe(true);
      expect(s.published).toMatch(/^\d{4}-\d{2}/);
      expect(s.publisher.length).toBeGreaterThan(3);
    }
  });

  it("every indicator states what it measures and its denominator", () => {
    for (const i of INDICATORS) {
      expect(i.measures.length, i.id).toBeGreaterThan(10);
      expect(i.denominator.length, i.id).toBeGreaterThan(3);
    }
  });

  it("keeps lookalike indicators distinct", () => {
    expect(getIndicator("mobile-subscriptions").unit).toBe("count");
    expect(getIndicator("mobile-subscriptions").caution).toMatch(/not the number of people/);
    expect(getIndicator("internet-subscriptions").caution).toMatch(/not people/i);
    expect(getIndicator("women-own-mobile").denominator).toBe("Women age 15–49.");
    expect(getIndicator("women-own-smartphone").id).not.toBe(getIndicator("women-own-mobile").id);
    expect(getIndicator("broadband-penetration").caution).toMatch(/not the share of people/);
  });

  it("never returns a national figure as a state or zone figure", () => {
    expect(national("women-own-smartphone")).not.toBeNull();
    for (const s of STATES) expect(figure("women-own-smartphone", "state", s.slug)).toBeNull();
    expect(figure("women-own-smartphone", "zone", "north-west")).toBeNull();
  });

  it("does not manufacture zone figures, and marks incomplete comparisons as not comparable", () => {
    const z = zoneSeries("adults-financially-excluded")!;
    expect(z.figures.map((f) => f.observation.geo.id).sort()).toEqual(["north-east", "north-west"]);
    expect(z.missing).toEqual(["north-central"]);
    expect(z.comparable).toBe(false);
    expect(zoneSeries("women-own-smartphone")).toBeNull();
  });

  it("allows state comparison only where every state has data from one source", () => {
    const s = stateSeries("women-bank-or-mobile-financial")!;
    expect(s.figures).toHaveLength(20);
    expect(s.comparable).toBe(true);
    expect(stateSeries("women-own-smartphone")).toBeNull();
  });

  it("sector configurations only reference known indicators", () => {
    const ids = new Set(INDICATORS.map((i) => i.id));
    for (const sec of SECTOR_INTELLIGENCE) for (const id of [...sec.national, ...sec.zone, ...sec.state]) expect(ids.has(id), `${sec.slug}: ${id}`).toBe(true);
  });

  it("population bands are documented sums of published groups and reconcile to the total", () => {
    expect(POPULATION_2022_BY_AGE.reduce((a, g) => a + g.total, 0)).toBe(POPULATION_2022_TOTAL);
    const p = projectedPopulation("25-34")!;
    expect(p.total).toBe(15_878_581 + 13_730_264);
    expect(p.method).toMatch(/Sum of the published/);
    expect(projectedPopulation("18-24")!.band.approximation).toMatch(/15 to 24/);
    expect(projectedPopulation("unknown")).toBeNull();
  });
});
