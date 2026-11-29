// Expansion Readiness Assessment. A transparent rubric, not a validated or statistical measure:
// each answer maps to a level on six dimensions, and the overall stage follows from how many
// dimensions are at each level. The rubric reflects Connectly's practical view of what a
// market entry needs; it is published with the result so companies can disagree with it.

import { CAPABILITIES } from "@/content/company";
import { getState, REGIONS } from "@/data/geography";
import { prioritiseStates } from "@/lib/explorer/engine";
import { explorerInputSchema, OBJECTIVES, labelOf } from "@/lib/explorer/schema";
import type { ReportItem, ReportSection } from "@/lib/report-types";

import { BUDGET, CHANNELS, CUSTOMER_CLARITY, NORTHERN_PRESENCE, PARTNERSHIPS, PRODUCT_STAGES, type ReadinessInput } from "./schema";

export type Level = 0 | 1 | 2 | 3;
export const LEVEL_LABELS: Record<Level, string> = { 0: "Not started", 1: "Foundation", 2: "Developing", 3: "Strong" };

export interface Dimension {
  id: string;
  name: string;
  level: Level;
  answer: string;
  why: string;
}

export type Stage = "foundations" | "research-and-test" | "ready-to-pilot";

export const STAGE_TEXT: Record<Stage, { title: string; summary: string }> = {
  foundations: {
    title: "Build the foundations first",
    summary: "Several basics of a market entry are not in place yet. Focus on defining customers and budget, and on research, before committing to a launch.",
  },
  "research-and-test": {
    title: "Ready to research and test",
    summary: "You have enough in place to run focused research and a small test in one state. Close the gaps below before a full pilot.",
  },
  "ready-to-pilot": {
    title: "Ready to pilot",
    summary: "The main elements of an entry are in place. A defined pilot in one state, with clear measures of success, is a sensible next step.",
  },
};

export interface ReadinessResult {
  generatedAt: string;
  company: string;
  stage: Stage;
  dimensions: Dimension[];
  sections: ReportSection[];
  methodology: string[];
}

const STAGE_LEVEL: Record<string, Level> = { idea: 0, early: 1, growing: 2, multi: 3 };
const CLARITY_LEVEL: Record<string, Level> = { none: 0, broad: 1, segments: 2, validated: 3 };
const PRESENCE_LEVEL: Record<string, Level> = { none: 0, some: 2, established: 3 };
const BUDGET_LEVEL: Record<string, Level> = { unset: 0, research: 1, pilot: 2, multi: 3 };
const PARTNER_LEVEL: Record<string, Level> = { none: 0, elsewhere: 1, informal: 2, signed: 3 };

function channelLevel(channels: string[]): Level {
  const real = channels.filter((c) => c !== "none");
  if (real.length === 0) return 0;
  if (real.length === 1 && real[0] === "digital") return 1;
  const field = real.filter((c) => c === "agents" || c === "partners" || c === "sales-team").length;
  return field >= 2 ? 3 : 2;
}

export function scoreDimensions(input: ReadinessInput): Dimension[] {
  return [
    { id: "product", name: "Product maturity", level: STAGE_LEVEL[input.stage], answer: labelOf(PRODUCT_STAGES, input.stage), why: "A product with paying customers somewhere is easier to adapt than one still being proven." },
    { id: "customers", name: "Customer definition", level: CLARITY_LEVEL[input.customerClarity], answer: labelOf(CUSTOMER_CLARITY, input.customerClarity), why: "Knowing exactly who you are selling to decides where you launch and how you reach them." },
    { id: "presence", name: "Presence in the north", level: PRESENCE_LEVEL[input.northernPresence], answer: labelOf(NORTHERN_PRESENCE, input.northernPresence), why: "Existing customers in the region are a source of evidence, referrals and trust." },
    { id: "budget", name: "Budget", level: BUDGET_LEVEL[input.budget], answer: labelOf(BUDGET, input.budget), why: "The budget sets what is possible: research only, a pilot, or a wider launch." },
    { id: "distribution", name: "Distribution", level: channelLevel(input.channels), answer: input.channels.map((c) => labelOf(CHANNELS, c)).join(", "), why: "Many customers in the region are reached in person, through agents, partners or a sales team, not online alone." },
    { id: "partnerships", name: "Local partnerships", level: PARTNER_LEVEL[input.partnerships], answer: labelOf(PARTNERSHIPS, input.partnerships), why: "Partners customers already trust shorten the time it takes to be accepted." },
  ];
}

export function stageFor(dims: Dimension[]): Stage {
  const total = dims.reduce((a, d) => a + d.level, 0);
  const zeros = dims.filter((d) => d.level === 0).length;
  if (zeros >= 3 || total <= 6) return "foundations";
  if (total >= 13 && zeros === 0) return "ready-to-pilot";
  return "research-and-test";
}

const rec = (text: string): ReportItem => ({ kind: "recommendation", text });
const assume = (text: string): ReportItem => ({ kind: "assumption", text });

const CHALLENGE: Record<string, string> = {
  product: "Your product is still being proven. Entering a new region at the same time doubles the uncertainty; consider proving it in one market first, or treat the north as that market.",
  customers: "Your target customers in the north are not yet clearly defined. Without this, choosing a state and a channel is guesswork.",
  presence: "You have no customers in the north yet, so early adopters will be meeting your brand for the first time. Expect to invest in trust-building.",
  budget: "No budget is set. Even a research phase needs a defined budget and owner.",
  distribution: "You have no channel that reaches customers in person. In many northern markets, agents, partners or field teams are needed alongside digital channels.",
  partnerships: "You have no local partners yet. Customers are more likely to adopt a new product introduced by someone they already trust.",
};

const SERVICE: Record<string, { cap: "intelligence" | "network" | "activation"; text: string }> = {
  product: { cap: "intelligence", text: "customer interviews in a target state to test how the product fits local needs" },
  customers: { cap: "intelligence", text: "customer segmentation and a market assessment for your shortlisted states" },
  presence: { cap: "activation", text: "a first customer acquisition campaign in one city" },
  budget: { cap: "intelligence", text: "a scoped research phase to inform the budget for a pilot" },
  distribution: { cap: "network", text: "mapping and introductions to agents, retailers and distribution partners" },
  partnerships: { cap: "network", text: "introductions to associations, institutions and businesses that serve your customers" },
};

export function buildReadinessResult(input: ReadinessInput, now = new Date()): ReadinessResult {
  const dims = scoreDimensions(input);
  const stage = stageFor(dims);
  const weak = dims.filter((d) => d.level <= 1);
  const strong = dims.filter((d) => d.level >= 2);

  // Geographic priorities reuse the Opportunity Explorer heuristic.
  const explorerInput = explorerInputSchema.parse({
    companyName: input.companyName,
    industry: "other",
    productName: input.companyName,
    productDescription: input.product.padEnd(30, "."),
    customerTypes: input.customerTypes,
    objectives: input.objectives,
    currentLocations: input.currentMarkets,
    preferredAreas: input.preferredAreas,
  });
  const top = prioritiseStates(explorerInput).slice(0, 3);
  const areaNames = input.preferredAreas.map((a) => REGIONS.find((r) => r.slug === a)?.name ?? getState(a)?.name ?? a);

  const readiness: ReportItem[] = [
    assume(`${STAGE_TEXT[stage].title}. ${STAGE_TEXT[stage].summary}`),
    ...dims.map((d) => assume(`${d.name}: ${LEVEL_LABELS[d.level]}. You told us: ${d.answer}.`)),
  ];

  const opportunities: ReportItem[] = [];
  if (strong.length) opportunities.push(assume(`Your strengths for entry are ${strong.map((d) => d.name.toLowerCase()).join(", ")}. Build the launch around them.`));
  for (const o of input.objectives) {
    const t: Record<string, string> = {
      "validate-demand": "Testing demand early keeps the cost of being wrong low, and gives you evidence for investors and partners.",
      "acquire-customers": "A focused acquisition campaign in one city can produce reference customers quickly if the channel is right.",
      partnerships: "Partnerships can give you reach and credibility faster than building your own presence.",
      distribution: "Building distribution early creates an asset competitors find hard to copy.",
      operations: "A local operation lets you respond to customers quickly and learn faster.",
      research: "Research before commitment lets you choose the state and channel with evidence.",
    };
    opportunities.push(assume(`${labelOf(OBJECTIVES, o)}: ${t[o]}`));
  }

  const geography: ReportItem[] = [
    ...(areaNames.length ? [assume(`You are considering ${areaNames.join(", ")}.`)] : [assume("You have not named preferred areas, so all of Northern Nigeria was considered.")]),
    ...top.map((p, i) => rec(`Priority ${i + 1}: ${p.name}. ${p.reasons.filter((r) => r.kind !== "fact").map((r) => r.text).join(" ")}`.trim())),
    assume("Priorities weigh relative state size in the 2006 census, closeness to where you already operate and your stated preferences. Run the Market Opportunity Explorer for the sourced figures behind them."),
  ];

  const challenges: ReportItem[] = weak.map((d) => assume(CHALLENGE[d.id]));
  if (input.timeframe === "3m" && stage !== "ready-to-pilot")
    challenges.push(assume("Your timeframe is short for your current readiness. A three-month target is realistic for research and a small test, not for a full launch."));
  if (!challenges.length) challenges.push(assume("No major gaps stand out from your answers. The main risk is assuming that what worked elsewhere will work unchanged in the north."));

  const approach: ReportItem[] =
    stage === "foundations"
      ? [rec("Define your target customers and a budget for a research phase."), rec("Run a short market assessment of two or three shortlisted states."), rec("Decide on a pilot only once the research is in.")]
      : stage === "research-and-test"
        ? [rec(`Run focused research in ${top[0]?.name ?? "your first-choice state"}: customer interviews and partner conversations.`), rec("Test your offer with a small group of customers before a full pilot."), rec("Close the gaps listed under adoption challenges before scaling.")]
        : [rec(`Launch a defined pilot in ${top[0]?.name ?? "one state"}, in one city first.`), rec("Agree measures of success up front: sign-ups, activation, retention and cost per customer."), rec("Plan the second state now, so you can move once the pilot meets its measures.")];

  const gapsToServices = (weak.length ? weak : dims.slice(0, 2)).map((d) => {
    const s = SERVICE[d.id];
    const cap = CAPABILITIES.find((c) => c.slug === s.cap)!;
    return rec(`${cap.name}: ${s.text}.`);
  });

  return {
    generatedAt: now.toISOString(),
    company: input.companyName,
    stage,
    dimensions: dims,
    sections: [
      { id: "readiness", title: "Market readiness", items: readiness },
      { id: "opportunities", title: "Potential opportunities", items: opportunities },
      { id: "geography", title: "Geographic priorities", items: geography },
      { id: "challenges", title: "Adoption challenges", items: challenges },
      { id: "approach", title: "Recommended entry approach", items: approach },
      { id: "services", title: "Potential Connectly services", items: gapsToServices },
    ],
    methodology: [
      "This assessment uses a fixed rubric, not a statistical model. It has not been validated as a predictor of success, and no number is presented as one.",
      "Each of six dimensions is placed at one of four levels from your answers: Not started, Foundation, Developing or Strong. The rubric for each answer is shown beside the result.",
      "The overall stage follows simple rules: three or more dimensions not started, or a low overall position, means ‘Build the foundations first’; every dimension started and most at Developing or Strong means ‘Ready to pilot’; anything between means ‘Ready to research and test’.",
      "The rubric reflects Connectly’s practical view of what a market entry needs. Your situation may differ, and we are happy to discuss where you disagree.",
      "Geographic priorities reuse the Opportunity Explorer’s stated heuristic. No AI was used in this assessment.",
    ],
  };
}
