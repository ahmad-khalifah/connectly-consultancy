import { describe, expect, it } from "vitest";

import { checkNoFigures, interpretProduct, type AiProvider } from "@/lib/ai/provider";
import { buildAssessment, pickStates, readSignals, statesMentioned } from "@/lib/assessment/engine";
import { assessmentSchema, type AssessmentInput } from "@/lib/assessment/schema";

const base = {
  companyName: "Acme Pay",
  website: "acme.example",
  industry: "fintech",
  productName: "Acme Wallet",
  productDescription: "A mobile app wallet that lets traders accept payments and save, with agents for cash in and cash out.",
  customerTypes: ["smes", "consumers"],
  ageGroups: ["18-24", "25-34"],
  smartphone: "required",
  internet: "always",
  currentLocations: "Lagos and Abuja",
  objectives: ["validate-demand", "partnerships"],
  preferredAreas: ["north-west"],
};

const input = (over: Partial<typeof base> = {}): AssessmentInput => assessmentSchema.parse({ ...base, ...over });

/** Digits that are not statistics: section numbers, priority order, the visitor's own age ranges, dataset names and years, ranking weights. */
function stripAllowed(t: string) {
  return t
    .replace(/Priority \d+/g, "")
    .replace(/sections? \d+( and \d+)?/g, "")
    .replace(/\d+ to \d+|\d+ and over|under \d+/g, "")
    .replace(/\b(A2F|NDHS|FR\d+)\b/g, "")
    .replace(/\b(19|20)\d{2}(-\d{2})?\b/g, "")
    .replace(/counts \d+%|operate \d+%|preference \d+%/g, "")
    .replace(/15–49|15-49/g, "");
}

describe("assessment input", () => {
  it("accepts a complete submission, normalises the website and requires the new requirement questions", () => {
    expect(input().website).toBe("https://acme.example");
    const r = assessmentSchema.safeParse({ ...base, smartphone: undefined, internet: undefined });
    expect(r.success).toBe(false);
    const paths = r.success ? [] : r.error.issues.map((i) => i.path[0]);
    expect(paths).toEqual(expect.arrayContaining(["smartphone", "internet"]));
  });
  it("rejects unknown states and industries", () => {
    expect(assessmentSchema.safeParse({ ...base, preferredAreas: ["lagos"] }).success).toBe(false);
    expect(assessmentSchema.safeParse({ ...base, industry: "crypto" }).success).toBe(false);
  });
});

describe("assessment report", () => {
  const report = buildAssessment(input(), null, new Date("2026-11-29T00:00:00Z"));
  const all = report.sections.flatMap((s) => s.items.map((i) => ({ ...i, section: s.id })));

  it("has the eleven sections in the order of the brief", () => {
    expect(report.sections.map((s) => s.title)).toEqual([
      "Potential customer segments",
      "Relevant population estimates",
      "Phone ownership",
      "Smartphone access",
      "Internet access and adoption",
      "Indicators for fintech",
      "Regional comparison",
      "Potential adoption barriers",
      "States worth investigating",
      "Suggested acquisition channels",
      "How Connectly can help",
    ]);
  });

  it("gives every sourced fact a link, period, coverage, definition and denominator", () => {
    for (const i of all.filter((x) => x.kind === "fact")) {
      expect(i.source?.url, i.text).toMatch(/^https:\/\//);
      expect(i.source?.period).toBeTruthy();
      expect(i.source?.coverage).toBeTruthy();
      expect(i.source?.measures).toBeTruthy();
      expect(i.source?.denominator).toBeTruthy();
    }
  });

  it("never states a figure outside a sourced fact", () => {
    for (const i of all) if (i.kind !== "fact") expect(stripAllowed(i.text), `${i.section}: ${i.text}`).not.toMatch(/\d/);
  });

  it("never presents population as customers", () => {
    const pop = report.sections.find((s) => s.id === "2")!;
    for (const i of pop.items.filter((x) => x.kind === "fact")) {
      expect(i.text).not.toMatch(/customer/i);
      expect(i.source?.method).toMatch(/Sum of the published/);
    }
    expect(pop.items.some((i) => /not your market/i.test(i.text))).toBe(true);
    expect(JSON.stringify(report)).not.toMatch(/potential customers:? \d/i);
  });

  it("keeps SIM subscriptions, phone ownership, smartphones and internet use apart", () => {
    const phones = report.sections.find((s) => s.id === "3")!.items.map((i) => i.text).join(" ");
    expect(phones).toMatch(/SIM subscriptions, not people/);
    expect(phones).toMatch(/own a mobile phone/);
    expect(phones).not.toMatch(/smartphone/i);
    const internet = report.sections.find((s) => s.id === "5")!.items.map((i) => i.text).join(" ");
    expect(internet).toMatch(/Subscriptions, not people/);
    expect(internet).toMatch(/not the share of people online/);
  });

  it("labels national figures as Nigeria and regional figures by region", () => {
    const phones = report.sections.find((s) => s.id === "3")!.items.filter((i) => i.kind === "fact");
    for (const p of phones) expect(p.text.startsWith("Nigeria:")).toBe(true);
    const regional = report.sections.find((s) => s.id === "7")!.items;
    expect(regional.some((i) => i.text.startsWith("North West:"))).toBe(true);
    expect(regional.some((i) => i.kind === "gap" && /North Central/.test(i.text))).toBe(true);
  });

  it("warns about smartphone and internet requirements", () => {
    const barriers = report.sections.find((s) => s.id === "8")!.items.map((i) => i.text).join(" ");
    expect(barriers).toMatch(/needs a smartphone/);
    expect(barriers).toMatch(/needs customers to be online/);
  });

  it("says no AI was used when none is configured", () => {
    expect(report.methodology.join(" ")).toMatch(/No AI was used/);
  });
});

describe("states worth investigating", () => {
  it("ranks only within the chosen region, on evidence every candidate state has", () => {
    const { picks, ranked } = pickStates(input());
    expect(ranked).toBe(true);
    const nw = ["kano", "kaduna", "katsina", "kebbi", "jigawa", "sokoto", "zamfara"];
    for (const p of picks) expect(nw).toContain(p.slug);
    expect(picks[0].reasons.some((r) => r.kind === "fact")).toBe(true);
  });
  it("uses borders with current operations", () => {
    const { picks } = pickStates(input({ preferredAreas: ["north-central"], currentLocations: "Abuja" }));
    expect(picks.some((p) => p.reasons.some((r) => /already operate|borders/.test(r.text)))).toBe(true);
  });
  it("refuses to rank when there is no comparable evidence and no preference", () => {
    const r = pickStates(input({ industry: "edtech", preferredAreas: [], currentLocations: "" }));
    expect(r.ranked).toBe(false);
    const report = buildAssessment(input({ industry: "edtech", preferredAreas: [], currentLocations: "" }));
    expect(report.sections.find((s) => s.id === "9")!.items[0].kind).toBe("gap");
  });
});

describe("description and locations", () => {
  it("reads product signals and places", () => {
    expect(readSignals(base.productDescription).map((s) => s.id)).toEqual(expect.arrayContaining(["payments", "operators"]));
    expect(statesMentioned("Lagos and Abuja").map((s) => s.slug)).toEqual(["fct"]);
    expect(statesMentioned("offices in Jos and Kano").map((s) => s.slug).sort()).toEqual(["kano", "plateau"]);
  });
});

describe("AI guard", () => {
  const fake = (out: string): AiProvider => ({ id: "fake", generate: async () => out });
  it("discards AI output that contains figures", async () => {
    expect(checkNoFigures("Serves 20% of traders")).toBe(false);
    expect(await interpretProduct(base, fake("It serves 5 million traders."))).toBeNull();
  });
  it("labels accepted AI text as AI-generated and keeps it out of the evidence", async () => {
    const text = await interpretProduct(base, fake("A wallet for traders to take payments through an app and agents."));
    const r = buildAssessment(input(), text);
    const ai = r.sections.flatMap((s) => s.items).filter((i) => i.kind === "ai");
    expect(ai).toHaveLength(1);
    expect(ai[0].source).toBeUndefined();
  });
});
