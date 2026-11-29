import { describe, expect, it } from "vitest";

import { checkNoFigures, interpretProduct, type AiProvider } from "@/lib/ai/provider";
import { buildExplorerReport, prioritiseStates, readSignals, statesMentioned } from "@/lib/explorer/engine";
import { explorerInputSchema, type ExplorerInput } from "@/lib/explorer/schema";

const base = {
  companyName: "Acme Pay",
  website: "acme.example",
  industry: "fintech",
  productName: "Acme Wallet",
  productDescription: "A mobile app wallet that lets traders accept payments and save, with agents for cash in and cash out.",
  customerTypes: ["smes", "consumers"],
  ageGroups: ["18-24", "25-34"],
  currentLocations: "Lagos and Abuja",
  objectives: ["validate-demand", "partnerships"],
  preferredAreas: ["north-central", "kano"],
};

// Digits that are not statistics: priority order, our own data-coverage count, the visitor's own
// age ranges, and dataset names and years.
function stripAllowed(t: string) {
  return t
    .replace(/Priority \d+/, "")
    .replace(/\d+ of the \d+ indicators/, "")
    .replace(/\d+ to \d+|\d+ and over/g, "")
    .replace(/\bA2F\b/g, "")
    .replace(/\b(19|20)\d{2}(-\d{2})?\b/g, "");
}

function input(over: Partial<typeof base> = {}): ExplorerInput {
  return explorerInputSchema.parse({ ...base, ...over });
}

describe("explorer input validation", () => {
  it("accepts a complete submission and normalises the website", () => {
    expect(input().website).toBe("https://acme.example");
  });
  it("rejects missing required answers with field messages", () => {
    const r = explorerInputSchema.safeParse({ ...base, companyName: "", customerTypes: [], productDescription: "short" });
    expect(r.success).toBe(false);
    const paths = r.success ? [] : r.error.issues.map((i) => i.path[0]);
    expect(paths).toEqual(expect.arrayContaining(["companyName", "customerTypes", "productDescription"]));
  });
  it("rejects unknown states and industries", () => {
    expect(explorerInputSchema.safeParse({ ...base, preferredAreas: ["lagos"] }).success).toBe(false);
    expect(explorerInputSchema.safeParse({ ...base, industry: "crypto" }).success).toBe(false);
  });
});

describe("reading the description and locations", () => {
  it("detects product signals from keywords", () => {
    const ids = readSignals(base.productDescription).map((s) => s.label);
    expect(ids.join(" ")).toMatch(/smartphone/);
    expect(ids.join(" ")).toMatch(/payments/);
  });
  it("finds states by name or capital, and Abuja as the FCT", () => {
    expect(statesMentioned("Lagos and Abuja").map((s) => s.slug)).toEqual(["fct"]);
    expect(statesMentioned("offices in Jos and Kano").map((s) => s.slug).sort()).toEqual(["kano", "plateau"]);
    expect(statesMentioned("")).toEqual([]);
  });
});

describe("state prioritisation", () => {
  it("only ranks states inside the preferred areas", () => {
    const slugs = prioritiseStates(input()).map((p) => p.slug);
    expect(slugs).toContain("kano");
    expect(slugs).not.toContain("borno");
  });
  it("boosts the state the company operates in and its neighbours", () => {
    const p = prioritiseStates(input({ preferredAreas: ["north-central"], currentLocations: "Abuja" }));
    const fct = p.find((x) => x.slug === "fct")!;
    const kwara = p.find((x) => x.slug === "kwara")!;
    expect(fct.reasons.some((r) => /already operate/.test(r.text))).toBe(true);
    expect(p.find((x) => x.slug === "nasarawa")!.reasons.some((r) => /shares a border/.test(r.text))).toBe(true);
    expect(kwara.reasons.some((r) => /shares a border/.test(r.text))).toBe(false);
  });
});

describe("explorer report", () => {
  const report = buildExplorerReport(input(), null, new Date("2026-11-29T00:00:00Z"));

  it("contains sections A to K in order", () => {
    expect(report.sections.map((s) => s.id)).toEqual(["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K"]);
  });
  it("cites a source for every sourced fact", () => {
    for (const s of report.sections) for (const i of s.items) if (i.kind === "fact") expect(i.source?.url).toMatch(/^https:\/\//);
  });
  it("never states a figure outside a sourced fact", () => {
    for (const s of report.sections)
      for (const i of s.items)
        if (i.kind !== "fact") expect(stripAllowed(i.text), `${s.id}: ${i.text}`).not.toMatch(/\d/);
  });
  it("labels national figures as national", () => {
    const d = report.sections.find((s) => s.id === "D")!;
    const national = d.items.filter((i) => i.kind === "fact" && /Nationally/.test(i.text));
    expect(national.length).toBe(2);
    for (const n of national) expect(n.text).toMatch(/national figure/);
  });
  it("reports connectivity as a data gap rather than inventing values", () => {
    const e = report.sections.find((s) => s.id === "E")!;
    expect(e.items[0].kind).toBe("gap");
    expect(e.items[0].text).toMatch(/data unavailable/);
  });
  it("says no AI was used when none is configured", () => {
    expect(report.aiSummary).toBeNull();
    expect(report.methodology.join(" ")).toMatch(/No AI was used/);
  });
});

describe("AI guard", () => {
  const fake = (out: string): AiProvider => ({ id: "fake", generate: async () => out });
  it("rejects AI output containing figures", async () => {
    expect(checkNoFigures("Serves 20% of traders")).toBe(false);
    expect(checkNoFigures("Reaches millions")).toBe(true);
    expect(checkNoFigures("Reaches two million users")).toBe(false);
    expect(await interpretProduct(base, fake("It serves 5 million traders."))).toBeNull();
  });
  it("accepts plain restatements and labels them in the report", async () => {
    const text = await interpretProduct(base, fake("A wallet for traders to take payments. It is used through an app and agents."));
    expect(text).toMatch(/wallet/);
    const r = buildExplorerReport(input(), text);
    expect(r.sections[0].items.some((i) => i.kind === "ai")).toBe(true);
  });
  it("returns null when the provider fails", async () => {
    const failing: AiProvider = { id: "x", generate: async () => { throw new Error("down"); } };
    expect(await interpretProduct(base, failing)).toBeNull();
  });
});
