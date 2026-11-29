// Market Opportunity Explorer: turns a company's answers into a preliminary report.
//
// How it works (also shown to users in the report's methodology note):
// - Facts come only from data/observations.ts, each with its source and status.
// - The product description is read with simple keyword rules to pick relevant barriers and
//   channels. Optional AI text only restates the description and is labelled as AI.
// - State priorities use a stated heuristic (2006 census size, proximity to current
//   operations, explicit preference). It is a starting point for discussion, not a forecast.

import { CAPABILITIES } from "@/content/company";
import { getIndustry } from "@/content/industries";
import { displayName, getState, neighboursOf, REGIONS, STATES, type State } from "@/data/geography";
import { getIndicator } from "@/data/indicators";
import { MEASUREMENT_LABELS, NATIONAL_AGE_2022, VERIFICATION_LABELS, type Observation } from "@/data/observations";
import { SOURCES } from "@/data/sources";
import { formatValue, nationalIndicator, stateIndicator } from "@/lib/indicators";
import type { ItemSource, ReportItem, ReportSection } from "@/lib/report-types";

import { AGE_GROUPS, CUSTOMER_TYPES, labelOf, OBJECTIVES, type ExplorerInput } from "./schema";

export interface StatePriority {
  slug: string;
  name: string;
  score: number;
  reasons: ReportItem[];
}

export interface ExplorerReport {
  generatedAt: string;
  company: string;
  product: string;
  industry: string;
  signals: string[];
  aiSummary: string | null;
  priorities: StatePriority[];
  sections: ReportSection[];
  methodology: string[];
}

// --- helpers --------------------------------------------------------------------------

export function sourceOf(o: Observation): ItemSource {
  const s = SOURCES[o.sourceId];
  return {
    label: `${s.publisher}: ${s.title}`,
    url: s.url,
    period: o.period,
    coverage: o.coverage,
    measurement: MEASUREMENT_LABELS[o.measurement],
    verification: VERIFICATION_LABELS[o.verification].label,
  };
}

const fact = (text: string, o: Observation): ReportItem => ({ kind: "fact", text, source: sourceOf(o) });
const assume = (text: string): ReportItem => ({ kind: "assumption", text });
const recommend = (text: string): ReportItem => ({ kind: "recommendation", text });
const gap = (text: string): ReportItem => ({ kind: "gap", text });

function list(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

// --- reading the description ------------------------------------------------------------

const SIGNAL_RULES: { id: string; label: string; pattern: RegExp }[] = [
  { id: "smartphone", label: "relies on a smartphone app or internet access", pattern: /\b(app|mobile app|android|ios|smartphone|online|web ?app|platform|internet|website)\b/i },
  { id: "low-connectivity", label: "works without a smartphone (USSD, SMS or agents)", pattern: /\b(ussd|sms|feature phone|offline|agent|agents|cash)\b/i },
  { id: "payments", label: "involves payments or money movement", pattern: /\b(pay|payment|payments|wallet|transfer|pos|checkout|collections?)\b/i },
  { id: "credit", label: "involves credit, loans or asset financing", pattern: /\b(loan|loans|credit|lend|lending|financ(e|ing)|instal(l)?ments?|bnpl|lease|leasing|repay)\b/i },
  { id: "subscription", label: "uses recurring or subscription payments", pattern: /\b(subscription|subscribe|monthly|weekly plan|recurring)\b/i },
  { id: "physical", label: "includes physical goods, equipment or delivery", pattern: /\b(device|devices|equipment|hardware|delivery|deliver|product kit|solar|vehicle|tricycle|keke|motorcycle|inventory|goods)\b/i },
  { id: "field-operators", label: "depends on recruiting local operators, agents or drivers", pattern: /\b(drivers?|riders?|agents?|operators?|field staff|merchants?|vendors?)\b/i },
  { id: "trust-sensitive", label: "asks customers to trust you with money, health or personal data", pattern: /\b(savings|insurance|health|medical|patient|kyc|identity|bvn|nin|personal data)\b/i },
  { id: "language", label: "needs content or support in local languages", pattern: /\b(hausa|fulfulde|kanuri|yoruba|igbo|tiv|nupe|local language|translation)\b/i },
];

export function readSignals(description: string): { id: string; label: string }[] {
  return SIGNAL_RULES.filter((r) => r.pattern.test(description)).map(({ id, label }) => ({ id, label }));
}

// --- locations ------------------------------------------------------------------------

/** States named in free text, by state name or capital ("Abuja" → FCT). */
export function statesMentioned(text: string): State[] {
  if (!text) return [];
  const found = new Set<string>();
  for (const s of STATES) {
    const names = [s.name, s.capital, ...(s.isFct ? ["Federal Capital Territory", "Abuja"] : [])];
    if (names.some((n) => new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(text))) found.add(s.slug);
  }
  return [...found].map((s) => getState(s)!);
}

function candidateStates(input: ExplorerInput): { states: State[]; explicit: Set<string> } {
  if (input.preferredAreas.length === 0) return { states: STATES, explicit: new Set() };
  const set = new Set<string>();
  const explicit = new Set<string>();
  for (const a of input.preferredAreas) {
    const region = REGIONS.find((r) => r.slug === a);
    if (region) STATES.filter((s) => s.region === region.slug).forEach((s) => set.add(s.slug));
    else {
      set.add(a);
      explicit.add(a);
    }
  }
  return { states: STATES.filter((s) => set.has(s.slug)), explicit };
}

// --- prioritisation -------------------------------------------------------------------

export const WEIGHTS = { size: 0.5, proximity: 0.3, preference: 0.2 } as const;

export function prioritiseStates(input: ExplorerInput): StatePriority[] {
  const { states, explicit } = candidateStates(input);
  const operating = statesMentioned(input.currentLocations);
  const operatingSet = new Set(operating.map((s) => s.slug));
  const neighbourOf = new Map<string, string>();
  for (const op of operating) for (const n of neighboursOf(op.slug)) if (!neighbourOf.has(n.slug)) neighbourOf.set(n.slug, displayName(op));

  const pops = states.map((s) => stateIndicator(s.slug, "population-2006"));
  const values = pops.map((p) => (p.status === "available" ? p.observation.value : 0));
  const max = Math.max(...values, 1);
  const gov = input.customerTypes.includes("government");

  const out = states.map((s, i) => {
    const reasons: ReportItem[] = [];
    const p = pops[i];
    let score = 0;
    if (p.status === "available") {
      score += WEIGHTS.size * (p.observation.value / max);
      reasons.push(fact(`${displayName(s)} counted ${formatValue("people", p.observation.value)} people in the 2006 census.`, p.observation));
    } else {
      reasons.push(gap(`No sourced population figure for ${displayName(s)}.`));
    }
    if (operatingSet.has(s.slug)) {
      score += WEIGHTS.proximity;
      reasons.push(assume(`You already operate in ${displayName(s)}, so a launch here can use your existing team and relationships.`));
    } else if (neighbourOf.has(s.slug)) {
      score += WEIGHTS.proximity * 0.7;
      reasons.push(assume(`${displayName(s)} shares a border with ${neighbourOf.get(s.slug)}, where you already operate, which should make it cheaper to support.`));
    }
    if (explicit.has(s.slug)) {
      score += WEIGHTS.preference;
      reasons.push(assume("You named this state as a preference."));
    }
    if (gov && s.isFct) {
      score += 0.15;
      reasons.push(assume("As the federal capital, the FCT is where federal ministries and agencies are based."));
    }
    return { slug: s.slug, name: displayName(s), score: Math.round(score * 100) / 100, reasons };
  });
  return out.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}

// --- qualitative rules ------------------------------------------------------------------

function barriers(input: ExplorerInput, signals: Set<string>): ReportItem[] {
  const out: ReportItem[] = [];
  if (signals.has("smartphone"))
    out.push(assume("Your product relies on smartphones or internet access. Smartphone ownership and reliable data coverage vary within states, and we do not yet hold sourced state figures, so check them in your target areas before launch."));
  if (signals.has("trust-sensitive") || signals.has("payments"))
    out.push(assume("Customers are being asked to trust a new provider with money or personal information. Endorsement by people they already trust, such as community leaders, associations or established businesses, often matters more than advertising."));
  if (signals.has("credit"))
    out.push(assume("Credit and asset financing depend on repayment discipline and how you handle collections. Repayment terms should match local income cycles, which differ for salaried workers, traders and farmers."));
  if (signals.has("field-operators"))
    out.push(assume("Your model depends on local operators, agents or drivers. Recruiting and keeping them is usually the hardest part of entering a new market where you have no existing network."));
  if (signals.has("physical"))
    out.push(assume("Physical products need delivery, installation or servicing outside the state capital. Plan for how support will work in smaller towns before you sell there."));
  if (!signals.has("language"))
    out.push(assume("Plan for Hausa and other local languages in sales, onboarding and support. English-only materials will limit reach in many communities."));
  if (input.customerTypes.includes("government"))
    out.push(assume("Selling to government involves procurement processes and long decision cycles. Budget time for stakeholder engagement before revenue."));
  if (input.customerTypes.includes("institutions"))
    out.push(assume("Institutions decide through proprietors, boards or management. Identify who signs off before investing in end-user marketing."));
  if (input.customerTypes.includes("farmers"))
    out.push(assume("Farmers’ cash flow is seasonal. Time launches and payment collection around planting and harvest."));
  const industry = getIndustry(input.industry);
  if (industry) out.push(assume(`For ${industry.name.toLowerCase()} in particular: ${industry.questions[0].charAt(0).toLowerCase()}${industry.questions[0].slice(1)}`));
  return out;
}

const CHANNELS: Record<string, string> = {
  consumers: "For consumers: community-led outreach through associations, religious and youth groups; local-language radio; WhatsApp groups; and in-person activations in markets and transport hubs.",
  smes: "For small businesses: market and trade associations, field sales visits to clusters of shops, and referrals from businesses already using the product.",
  enterprises: "For large companies: direct business development, introductions through local business networks, and a reference customer in the region.",
  government: "For government: formal engagement with the relevant ministries and agencies, alongside partners already working with them.",
  institutions: "For institutions: proprietor and professional associations, direct visits to decision-makers, and a small number of pilot institutions as references.",
  farmers: "For farmers: cooperatives, aggregators, extension workers and input dealers, with demonstrations in the field.",
};

function channels(input: ExplorerInput, signals: Set<string>): ReportItem[] {
  const out = input.customerTypes.map((c) => recommend(CHANNELS[c]));
  if (signals.has("smartphone") && !signals.has("low-connectivity"))
    out.push(recommend("Consider assisted onboarding by agents or field staff, so customers without a smartphone or data can still sign up."));
  if (signals.has("field-operators")) out.push(recommend("Recruit operators and agents through community networks and associations, and use early recruits to refer others."));
  return out;
}

function nextSteps(input: ExplorerInput): ReportItem[] {
  const map: Record<string, { cap: string; text: string }> = {
    "validate-demand": { cap: "intelligence", text: "A market assessment with field interviews in your first-choice state to test demand before you commit budget." },
    research: { cap: "intelligence", text: "A full market assessment covering customers, competitors, infrastructure and the data gaps in this report." },
    partnerships: { cap: "network", text: "Introductions to potential partners and associations that already serve your customers." },
    distribution: { cap: "network", text: "Mapping and introductions to distribution channels: agents, retailers and institutions." },
    "acquire-customers": { cap: "activation", text: "A pilot customer acquisition campaign in your first state, with agreed targets." },
    operations: { cap: "activation", text: "On-the-ground operational support while you build your own regional team." },
  };
  return input.objectives.map((o) => {
    const m = map[o];
    const cap = CAPABILITIES.find((c) => c.slug === m.cap)!;
    return recommend(`${cap.name}: ${m.text}`);
  });
}

// --- report ---------------------------------------------------------------------------

export function buildExplorerReport(input: ExplorerInput, aiSummary: string | null = null, now = new Date()): ExplorerReport {
  const industry = getIndustry(input.industry);
  const industryName = industry?.name ?? "Other";
  const signalList = readSignals(input.productDescription);
  const signals = new Set(signalList.map((s) => s.id));
  const { states } = candidateStates(input);
  const priorities = prioritiseStates(input);
  const top = priorities.slice(0, 3);
  const customerLabels = input.customerTypes.map((c) => labelOf(CUSTOMER_TYPES, c).toLowerCase());

  // A. Overview
  const overview: ReportItem[] = [
    {
      kind: "assumption",
      text: `${input.companyName} wants to take ${input.productName} (${industryName.toLowerCase()}) to ${customerLabels.join(", ")} in ${
        input.preferredAreas.length ? list(input.preferredAreas.map((a) => REGIONS.find((r) => r.slug === a)?.name ?? displayName(getState(a)!))) : "Northern Nigeria"
      }.`,
    },
  ];
  if (aiSummary) overview.push({ kind: "ai", text: aiSummary });
  const popTotal = states.reduce((acc, s) => {
    const r = stateIndicator(s.slug, "population-2006");
    return r.status === "available" && acc !== null ? acc + r.observation.value : null;
  }, 0 as number | null);
  const anyPop = stateIndicator(states[0].slug, "population-2006");
  if (popTotal !== null && anyPop.status === "available")
    overview.push(fact(`The ${states.length === 1 ? "state" : `${states.length} states`} in scope counted ${formatValue("people", popTotal)} people in the 2006 census, the most recent full count. Treat this as relative scale, not a current population.`, anyPop.observation));
  const relevant = industry?.indicators ?? [];
  const loaded = relevant.filter((id) => stateIndicator(states[0].slug, id).status === "available");
  if (relevant.length)
    overview.push(gap(`We hold sourced state-level data for ${loaded.length} of the ${relevant.length} indicators most relevant to ${industryName.toLowerCase()}. The rest need research before a final decision.`));

  // B. Customer segments
  const segments: ReportItem[] = input.customerTypes.map((c) => {
    const ages = input.ageGroups.length && c === "consumers" ? ` aged ${list(input.ageGroups.map((a) => labelOf(AGE_GROUPS, a).toLowerCase()))}` : "";
    return assume(`${labelOf(CUSTOMER_TYPES, c)}${ages}: start with those closest to the problem ${input.productName} solves, in the cities where you launch first, then widen to smaller towns once onboarding works.`);
  });
  if (signals.has("field-operators")) segments.push(assume("Local operators, agents or drivers are a second customer group: you need to win them as well as end users."));

  // C. Regional breakdown
  const regional: ReportItem[] = [];
  for (const r of REGIONS) {
    const inScope = states.filter((s) => s.region === r.slug);
    if (!inScope.length) continue;
    const pops = inScope.map((s) => ({ state: s, r: stateIndicator(s.slug, "population-2006") }));
    const available = pops.flatMap((p) => (p.r.status === "available" ? [{ state: p.state, obs: p.r.observation }] : []));
    if (available.length === inScope.length) {
      const total = available.reduce((a, p) => a + p.obs.value, 0);
      const largest = available.reduce((a, b) => (b.obs.value > a.obs.value ? b : a));
      regional.push(
        fact(
          `${r.name}: ${inScope.length} ${inScope.length === 1 ? "area" : "areas"} in scope (${list(inScope.map((s) => (s.isFct ? "FCT" : s.name)))}), with ${formatValue("people", total)} people in the 2006 census. The largest by that count is ${displayName(largest.state)}.`,
          largest.obs,
        ),
      );
    } else regional.push(gap(`${r.name}: population data incomplete for the states in scope.`));
  }

  // D. Demographics
  const demographics: ReportItem[] = [];
  for (const p of top) {
    const d = stateIndicator(p.slug, "population-density-2006");
    if (d.status === "available") demographics.push(fact(`${p.name}: about ${formatValue("people-per-km2", d.observation.value)} in 2006, averaged across the whole state.`, d.observation));
  }
  if (input.ageGroups.length) {
    const nat = nationalIndicator("population-latest-projection");
    const share = (groups: string[]) => NATIONAL_AGE_2022.filter((g) => groups.includes(g.group)).reduce((a, g) => a + g.total, 0) / NATIONAL_AGE_2022.reduce((a, g) => a + g.total, 0);
    const bands: Record<string, { groups: string[]; label: string }> = {
      "under-18": { groups: ["0-4", "5-9", "10-14"], label: "under 15 (the closest published band to under 18)" },
      "18-24": { groups: ["15-19", "20-24"], label: "15 to 24 (the closest published band to 18 to 24)" },
      "25-34": { groups: ["25-29", "30-34"], label: "25 to 34" },
      "35-44": { groups: ["35-39", "40-44"], label: "35 to 44" },
      "45-64": { groups: ["45-49", "50-54", "55-59", "60-64"], label: "45 to 64" },
      "65-plus": { groups: ["65-69", "70-74", "75-79", "80+"], label: "65 and over" },
    };
    if (nat.status === "available")
      for (const a of input.ageGroups) {
        const b = bands[a];
        demographics.push(fact(`Nationally, ${(share(b.groups) * 100).toFixed(1)}% of the projected 2022 population is aged ${b.label}. This is a national figure; we do not yet hold it by state.`, nat.observation));
      }
  }
  demographics.push(gap(`${getIndicator("age-distribution").label} and ${getIndicator("urban-rural").label.toLowerCase()} by state: data unavailable.`));

  // E. Connectivity
  const connectivity: ReportItem[] = [
    gap(`${getIndicator("internet-access").label} and ${getIndicator("mobile-connectivity").label.toLowerCase()} by state: data unavailable. Sources to review: ${getIndicator("internet-access").candidateSources!.join("; ")}.`),
  ];
  if (signals.has("smartphone")) connectivity.push(assume("Because your product needs internet access, this is the most important gap to close. We recommend checking coverage on the ground in your first-choice areas."));

  // F. Industry indicators
  const industryItems: ReportItem[] = relevant.map((id) => {
    const ind = getIndicator(id);
    const r = top.length ? stateIndicator(top[0].slug, id) : null;
    return r && r.status === "available"
      ? fact(`${ind.label}, ${top[0].name}: ${formatValue(ind.unit, r.observation.value)}.`, r.observation)
      : gap(`${ind.label}: data unavailable by state.${ind.candidateSources ? ` Sources to review: ${ind.candidateSources.join("; ")}.` : ""}`);
  });

  // H. Recommended states
  const recommended: ReportItem[] = top.flatMap((p, i) => [recommend(`Priority ${i + 1}: ${p.name}.`), ...p.reasons]);
  if (top.length) recommended.push(assume("This ranking weighs 2006 census size, closeness to where you already operate and your stated preferences. It does not measure demand for your product, which needs field research."));

  // J. Entry strategy
  const first = top[0];
  const second = first ? neighboursOf(first.slug).find((n) => states.some((s) => s.slug === n.slug)) ?? (top[1] ? getState(top[1].slug) : undefined) : undefined;
  const strategy: ReportItem[] = [
    recommend("Before launch: close the data gaps above with a short market assessment, including interviews with target customers and potential partners."),
    recommend(`Pilot: launch in ${first ? first.name : "one state"}, starting in one city, with a small set of agreed measures such as sign-ups, activation and retention over the first three months.`),
    recommend("Partners: secure at least one local partner or association before the pilot starts, so customers meet you through someone they already trust."),
  ];
  if (second) strategy.push(recommend(`Expand: once the pilot meets its measures, extend to ${displayName(second)}, using what the pilot taught you about pricing, onboarding and channels.`));

  const sections: ReportSection[] = [
    { id: "A", title: "Market overview", items: overview },
    { id: "B", title: "Potential customer segments", items: segments },
    { id: "C", title: "Regional opportunity breakdown", items: regional },
    { id: "D", title: "Relevant demographic indicators", items: demographics },
    { id: "E", title: "Connectivity indicators", items: connectivity },
    { id: "F", title: "Relevant industry indicators", intro: first ? `Shown for ${first.name}, your highest-priority state.` : undefined, items: industryItems },
    { id: "G", title: "Potential adoption barriers", items: barriers(input, signals) },
    { id: "H", title: "Recommended states to investigate", items: recommended },
    { id: "I", title: "Suggested customer acquisition channels", items: channels(input, signals) },
    { id: "J", title: "Recommended market entry strategy", items: strategy },
    { id: "K", title: "Suggested next steps with Connectly", items: nextSteps(input) },
  ];

  return {
    generatedAt: now.toISOString(),
    company: input.companyName,
    product: input.productName,
    industry: industryName,
    signals: signalList.map((s) => s.label),
    aiSummary,
    priorities: priorities.slice(0, 6),
    sections,
    methodology: [
      "Sourced facts come only from Connectly’s indicator dataset. Each shows its source, date, coverage, measurement type and verification status.",
      `State priorities use a fixed heuristic: ${WEIGHTS.size * 100}% relative 2006 census size, ${WEIGHTS.proximity * 100}% closeness to where you already operate, ${WEIGHTS.preference * 100}% your named preferences. It is a way to start a conversation, not a forecast or a validated score.`,
      "Barriers, segments and channels are drawn from rules based on your sector, your customers and keywords in your description. They are assumptions for you to test.",
      aiSummary
        ? "The AI-generated summary restates your own description. It was checked to contain no figures and is not used anywhere else in the report."
        : "No AI was used for this report.",
      `Objectives considered: ${list(input.objectives.map((o) => labelOf(OBJECTIVES, o).toLowerCase()))}.`,
    ],
  };
}
