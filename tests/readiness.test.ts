import { describe, expect, it } from "vitest";

import { buildReadinessResult, scoreDimensions, stageFor } from "@/lib/readiness/engine";
import { readinessSchema, type ReadinessInput } from "@/lib/readiness/schema";

const strong: ReadinessInput = readinessSchema.parse({
  companyName: "Acme",
  product: "Solar home systems sold on credit",
  stage: "multi",
  customerTypes: ["consumers"],
  customerClarity: "validated",
  currentMarkets: "Abuja",
  northernPresence: "some",
  objectives: ["acquire-customers"],
  preferredAreas: ["north-central"],
  budget: "pilot",
  channels: ["agents", "partners"],
  partnerships: "informal",
  outcomes: "A thousand paying customers",
  timeframe: "6m",
});

describe("readiness rubric", () => {
  it("validates required answers", () => {
    const r = readinessSchema.safeParse({ companyName: "A" });
    expect(r.success).toBe(false);
  });
  it("places a well-prepared company at 'ready to pilot'", () => {
    expect(stageFor(scoreDimensions(strong))).toBe("ready-to-pilot");
  });
  it("places a company with several gaps at 'build the foundations first'", () => {
    const weak = { ...strong, stage: "idea", customerClarity: "none", budget: "unset", channels: ["none"], partnerships: "none", northernPresence: "none" } as ReadinessInput;
    expect(stageFor(scoreDimensions(weak))).toBe("foundations");
  });
  it("treats a digital-only channel as a foundation, not strong distribution", () => {
    const d = scoreDimensions({ ...strong, channels: ["digital"] }).find((x) => x.id === "distribution")!;
    expect(d.level).toBe(1);
  });
  it("produces all six sections and explains its method", () => {
    const r = buildReadinessResult(strong);
    expect(r.sections.map((s) => s.id)).toEqual(["readiness", "opportunities", "geography", "challenges", "approach", "services"]);
    expect(r.methodology.join(" ")).toMatch(/not been validated/);
  });
  it("never presents a numeric score", () => {
    const r = buildReadinessResult(strong);
    const text = JSON.stringify(r.sections);
    expect(text).not.toMatch(/\b\d+\s*(%|\/|out of|points)/);
  });
  it("flags an unrealistic timeframe", () => {
    const r = buildReadinessResult({ ...strong, timeframe: "3m", budget: "unset", partnerships: "none" } as ReadinessInput);
    expect(JSON.stringify(r.sections)).toMatch(/three-month target/);
  });
});
