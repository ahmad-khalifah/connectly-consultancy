// Market Opportunity Assessment.
//
// Rules this engine follows (and tests enforce):
// - Figures come only from the evidence layer (src/lib/evidence.ts), each with its source,
//   period, coverage, definition and denominator.
// - Population is never presented as customers. No customer numbers are calculated.
// - Phone ownership is never presented as smartphone or internet access.
// - National figures are labelled national. Regional and state figures appear only where
//   published. States are ranked only on an indicator every candidate state has.
// - Everything else is labelled as an assumption, a recommendation or a data gap.

import { CAPABILITIES } from "@/content/company";
import { getIndustry } from "@/content/industries";
import { displayName, getRegion, getState, neighboursOf, REGIONS, STATES, type State } from "@/data/geography";
import { sectorIntelligence } from "@/data/sectors";
import { AGE_BANDS, figure, formatPeople, formatValue, national, projectedPopulation, VERIFICATION_LABEL, zoneSeries, type Figure } from "@/lib/evidence";
import type { ItemSource, ReportItem, ReportSection } from "@/lib/report-types";

import { AGE_GROUPS, CUSTOMER_TYPES, labelOf, OBJECTIVES, type AssessmentInput } from "./schema";

export interface StatePick {
  slug: string;
  name: string;
  reasons: ReportItem[];
}

export interface AssessmentReport {
  generatedAt: string;
  company: string;
  product: string;
  industry: string;
  signals: string[];
  aiSummary: string | null;
  sections: ReportSection[];
  methodology: string[];
}

// --- helpers ---------------------------------------------------------------------------

export function sourceOf(f: Figure): ItemSource {
  return {
    label: `${f.source.publisher}: ${f.source.title}`,
    url: f.source.url,
    period: f.observation.referencePeriod,
    coverage: f.observation.coverage,
    measures: f.indicator.measures,
    denominator: f.indicator.denominator,
    measurement: f.indicator.measureType,
    verification: VERIFICATION_LABEL[f.observation.verification],
  };
}

const fact = (text: string, f: Figure): ReportItem => ({ kind: "fact", text, source: sourceOf(f) });
const assume = (text: string): ReportItem => ({ kind: "assumption", text });
const recommend = (text: string): ReportItem => ({ kind: "recommendation", text });
const gap = (text: string): ReportItem => ({ kind: "gap", text });

function list(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** "62% of women age 15–49 own a mobile phone (Nigeria, Dec 2023 – May 2024)". */
function describe(f: Figure, phrase: string): string {
  const where = f.observation.geo.level === "national" ? "Nigeria" : f.observation.geo.level === "zone" ? getRegion(f.observation.geo.id)?.name : displayName(getState(f.observation.geo.id)!);
  return `${where}: ${formatValue(f)} ${phrase}.`;
}

// --- reading the description ------------------------------------------------------------

const SIGNAL_RULES: { id: string; label: string; pattern: RegExp }[] = [
  { id: "payments", label: "involves payments or money", pattern: /\b(pay|payment|payments|wallet|transfer|pos|checkout|collections?|savings?)\b/i },
  { id: "credit", label: "involves credit or asset financing", pattern: /\b(loan|loans|credit|lend|lending|financ(e|ing)|instal(l)?ments?|bnpl|lease|leasing|repay)\b/i },
  { id: "physical", label: "includes physical goods, equipment or delivery", pattern: /\b(device|devices|equipment|hardware|delivery|deliver|solar|vehicle|tricycle|keke|motorcycle|inventory|goods)\b/i },
  { id: "operators", label: "depends on local agents, merchants or operators", pattern: /\b(drivers?|riders?|agents?|operators?|field staff|merchants?|vendors?)\b/i },
  { id: "trust", label: "asks customers to trust you with money, health or personal data", pattern: /\b(savings|insurance|health|medical|patient|kyc|identity|bvn|nin|personal data)\b/i },
  { id: "language", label: "already plans for local languages", pattern: /\b(hausa|fulfulde|kanuri|tiv|nupe|local language|translation)\b/i },
];

export function readSignals(description: string) {
  return SIGNAL_RULES.filter((r) => r.pattern.test(description)).map(({ id, label }) => ({ id, label }));
}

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

function candidates(input: AssessmentInput): { states: State[]; explicit: Set<string> } {
  if (!input.preferredAreas.length) return { states: STATES, explicit: new Set() };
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

// --- states worth investigating ------------------------------------------------------------

export const PICK_WEIGHTS = { evidence: 0.4, proximity: 0.35, preference: 0.25 } as const;

export function pickStates(input: AssessmentInput): { picks: StatePick[]; ranked: boolean; basis: string } {
  const { states, explicit } = candidates(input);
  const config = sectorIntelligence(input.industry);
  const operating = statesMentioned(input.currentLocations);
  const operatingSet = new Set(operating.map((s) => s.slug));
  const neighbourOf = new Map<string, string>();
  for (const op of operating) for (const n of neighboursOf(op.slug)) if (!neighbourOf.has(n.slug)) neighbourOf.set(n.slug, displayName(op));

  // A sector indicator can be used only if every candidate state has it (comparable data).
  const indicatorId = config?.state.find((id) => states.every((s) => figure(id, "state", s.slug)));
  const values = indicatorId ? states.map((s) => figure(indicatorId, "state", s.slug)!.observation.value) : [];
  const max = Math.max(...values, 1);

  const signals = operatingSet.size + explicit.size + (indicatorId ? 1 : 0);
  if (signals === 0) return { picks: [], ranked: false, basis: "none" };

  const scored = states.map((s) => {
    const reasons: ReportItem[] = [];
    let score = 0;
    if (indicatorId) {
      const f = figure(indicatorId, "state", s.slug)!;
      score += PICK_WEIGHTS.evidence * (f.observation.value / max);
      reasons.push(fact(describe(f, f.indicator.measures.charAt(0).toLowerCase() + f.indicator.measures.slice(1).replace(/\.$/, "") + ` (out of ${f.indicator.denominator.replace(/\.$/, "").toLowerCase()})`), f));
    }
    if (operatingSet.has(s.slug)) {
      score += PICK_WEIGHTS.proximity;
      reasons.push(assume(`You already operate in ${displayName(s)}, so your team and relationships can support a launch here.`));
    } else if (neighbourOf.has(s.slug)) {
      score += PICK_WEIGHTS.proximity * 0.7;
      reasons.push(assume(`${displayName(s)} borders ${neighbourOf.get(s.slug)}, where you already operate, which usually makes it cheaper to support.`));
    }
    if (explicit.has(s.slug)) {
      score += PICK_WEIGHTS.preference;
      reasons.push(assume("You named this state as a preference."));
    }
    return { slug: s.slug, name: displayName(s), reasons, score };
  });
  const picks = scored.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)).slice(0, 3);
  const basis = [indicatorId ? "sector evidence" : null, operatingSet.size ? "proximity" : null, explicit.size ? "preference" : null].filter(Boolean).join(", ");
  return { picks: picks.map(({ slug, name, reasons }) => ({ slug, name, reasons })), ranked: true, basis };
}

// --- qualitative rules -----------------------------------------------------------------------

const CHANNELS: Record<string, string> = {
  consumers: "Consumers: community-led outreach through associations, religious and youth groups; local-language radio; WhatsApp groups; in-person activations in markets and transport hubs.",
  smes: "Small businesses: market and trade associations, field sales visits to clusters of shops, and referrals from early users.",
  enterprises: "Large companies: direct business development, introductions through local business networks, and a reference customer in the region.",
  government: "Government: formal engagement with the relevant ministries and agencies, alongside partners already working with them.",
  institutions: "Institutions: proprietor and professional associations, direct visits to decision-makers, and a few pilot institutions as references.",
  farmers: "Farmers: cooperatives, aggregators, extension workers and input dealers, with demonstrations in the field.",
};

function barriers(input: AssessmentInput, signals: Set<string>): ReportItem[] {
  const out: ReportItem[] = [];
  if (input.smartphone === "required")
    out.push(
      assume(
        "Your product needs a smartphone. Far fewer women own a smartphone than own any phone (see sections 3 and 4), so a smartphone-only product leaves out many phone owners. We do not yet hold smartphone figures for northern states; expect the gap to vary by state and between towns and villages.",
      ),
    );
  if (input.internet === "always")
    out.push(assume("Your product needs customers to be online. Owning a phone does not mean having data, coverage or the habit of using the internet; check connectivity and data costs in your launch areas."));
  if (signals.has("trust") || signals.has("payments"))
    out.push(assume("Customers are asked to trust a new provider with money or personal information. Endorsement by people they already trust (community leaders, associations, established businesses) usually matters more than advertising."));
  if (signals.has("credit")) out.push(assume("Credit and asset financing depend on collections. Repayment terms should follow local income cycles, which differ for salaried workers, traders and farmers."));
  if (signals.has("operators")) out.push(assume("Your model depends on local agents, merchants or operators. Recruiting and keeping them is usually the hardest part of entering a market where you have no network."));
  if (signals.has("physical")) out.push(assume("Physical products need delivery, installation or servicing outside the state capital. Plan support for smaller towns before selling there."));
  if (!signals.has("language")) out.push(assume("Plan for Hausa and other local languages in sales, onboarding and support."));
  if (input.customerTypes.includes("government")) out.push(assume("Selling to government involves procurement processes and long decision cycles."));
  if (input.customerTypes.includes("farmers")) out.push(assume("Farmers’ cash flow is seasonal. Time launches and collections around planting and harvest."));
  const industry = getIndustry(input.industry);
  if (industry) out.push(assume(`A question every ${industry.name.toLowerCase()} company should answer: ${industry.questions[0].charAt(0).toLowerCase()}${industry.questions[0].slice(1)}`));
  return out;
}

function channels(input: AssessmentInput, signals: Set<string>): ReportItem[] {
  const out = input.customerTypes.map((c) => recommend(CHANNELS[c]));
  if (input.smartphone !== "not-needed" || input.internet !== "not-needed")
    out.push(recommend("Offer assisted sign-up through agents or field staff, so customers without a smartphone or data can still join."));
  if (signals.has("operators")) out.push(recommend("Recruit agents and operators through community networks and associations, and ask early recruits to refer others."));
  return out;
}

function connectlyHelp(input: AssessmentInput): ReportItem[] {
  const map: Record<string, { cap: string; text: string }> = {
    "validate-demand": { cap: "intelligence", text: "customer interviews in your first-choice state to test demand before you commit budget" },
    research: { cap: "intelligence", text: "a full assessment of your customers, competitors and channels, closing the data gaps in this report with field research" },
    partnerships: { cap: "entry", text: "introductions to partners and associations that already serve your customers" },
    distribution: { cap: "entry", text: "mapping and introductions to agents, retailers and institutions that can carry your product" },
    "acquire-customers": { cap: "acquisition", text: "a pilot acquisition campaign in your first state, with agreed targets" },
    operations: { cap: "acquisition", text: "on-the-ground operations while you build your own regional team" },
  };
  return input.objectives.map((o) => {
    const m = map[o];
    return recommend(`${CAPABILITIES.find((c) => c.slug === m.cap)!.name}: ${m.text}.`);
  });
}

// --- report ------------------------------------------------------------------------------------

export function buildAssessment(input: AssessmentInput, aiSummary: string | null = null, now = new Date()): AssessmentReport {
  const industry = getIndustry(input.industry);
  const industryName = industry?.name ?? "Other";
  const config = sectorIntelligence(input.industry);
  const signalList = readSignals(input.productDescription);
  const signals = new Set(signalList.map((s) => s.id));
  const { states } = candidates(input);
  const scope = input.preferredAreas.length ? list(input.preferredAreas.map((a) => getRegion(a)?.name ?? displayName(getState(a)!))) : "Northern Nigeria";

  // 1. Segments
  const segments: ReportItem[] = [];
  if (aiSummary) segments.push({ kind: "ai", text: aiSummary });
  for (const c of input.customerTypes) {
    const ages = c === "consumers" && input.ageGroups.length ? ` aged ${list(input.ageGroups.map((a) => labelOf(AGE_GROUPS, a).toLowerCase()))}` : "";
    segments.push(assume(`${labelOf(CUSTOMER_TYPES, c)}${ages}: start with those closest to the problem ${input.productName} solves, in the towns where you launch first, then widen once onboarding works.`));
  }
  if (input.smartphone === "required") segments.push(assume("Within each group, your reachable customers are those with a smartphone and the means to use it, a narrower group than phone owners."));
  if (signals.has("operators")) segments.push(assume("Agents, merchants or operators are a second customer group: you need to win them as well as end users."));

  // 2. Population
  const population: ReportItem[] = [];
  for (const a of input.ageGroups) {
    const p = projectedPopulation(a);
    if (!p) continue;
    population.push({
      kind: "fact",
      text: `Nigeria: about ${formatPeople(p.total)} people aged ${p.band.label} in the official 2022 projection.`,
      source: {
        label: `${p.source.publisher}: ${p.source.title}`,
        url: p.source.url,
        period: p.referencePeriod,
        coverage: p.coverage,
        measures: "Projected resident population in the age group.",
        denominator: "Not a percentage: a number of people.",
        measurement: "Official projection",
        verification: "Cross-checked",
        method: p.method,
      },
    });
  }
  population.push(
    gap("These are national projections. We do not show a current population for northern states or regions: the 2006 census is too old to describe today’s market and no official current state estimate is loaded."),
    assume("Population is not your market. We do not calculate a number of potential customers here, because that needs evidence on access, need and ability to pay for your product that a full assessment gathers in the field."),
  );
  if (!input.ageGroups.length) population.unshift(gap("Choose a target age group to see the projected national population for it."));

  // 3. Phones
  const phones: ReportItem[] = [];
  const own = national("women-own-mobile");
  const hh = national("households-own-mobile");
  const subs = national("mobile-subscriptions");
  if (own) phones.push(fact(describe(own, "of women age 15–49 own a mobile phone"), own));
  if (hh) phones.push(fact(describe(hh, "of households have at least one mobile phone"), hh));
  if (subs) phones.push(fact(`Nigeria: ${formatValue(subs)} active mobile lines (${subs.observation.referencePeriod}). These are SIM subscriptions, not people: one person can hold several lines.`, subs));
  phones.push(gap("Phone ownership by state, and men’s phone ownership, are published in the NDHS 2024 final report but are not yet loaded."));

  // 4. Smartphones
  const smartphones: ReportItem[] = [];
  const smart = national("women-own-smartphone");
  if (smart) smartphones.push(fact(describe(smart, "of women age 15–49 own a smartphone"), smart));
  if (smart && own) smartphones.push(assume("Owning a phone is not owning a smartphone. Compare this figure with phone ownership in section 3: the difference is the group a smartphone-only product cannot reach directly."));
  smartphones.push(gap("Smartphone ownership by state or region is not yet loaded."));
  if (input.smartphone === "required") smartphones.push(recommend("Test your product with customers who use basic phones before launch, or plan an assisted route for them."));

  // 5. Internet
  const internet: ReportItem[] = [];
  const itu = national("individuals-using-internet");
  const women12 = national("women-internet-12m");
  const isubs = national("internet-subscriptions");
  const bb = national("broadband-penetration");
  if (itu) internet.push(fact(describe(itu, "of the population used the internet in the last three months (ITU estimate)"), itu));
  if (women12) internet.push(fact(describe(women12, "of women age 15–49 used the internet in the last 12 months"), women12));
  if (isubs) internet.push(fact(`Nigeria: ${formatValue(isubs)} active internet subscriptions (${isubs.observation.referencePeriod}). Subscriptions, not people.`, isubs));
  if (bb) internet.push(fact(`Nigeria: broadband penetration of ${formatValue(bb)} (${bb.observation.referencePeriod}), NCC’s ratio of broadband subscriptions to population, not the share of people online.`, bb));
  if (women12)
    internet.push({
      kind: "fact",
      text: "The same survey reports that recent internet use among women ranges from 3% in Kebbi, the lowest of any state, to 72% in Lagos, the highest.",
      source: { ...sourceOf(women12), coverage: "Lowest and highest states, as quoted in the summary report", verification: "Cross-checked" },
    });
  internet.push(gap("Internet use for each northern state is not yet loaded, so we do not compare states on it."));
  if (input.internet === "always") internet.push(recommend("Check coverage and data costs in your first launch area before committing to an online-only product."));

  // 6. Sector indicators
  const sector: ReportItem[] = [];
  const shown = new Set(["women-own-mobile", "households-own-mobile", "mobile-subscriptions", "women-own-smartphone", "individuals-using-internet", "women-internet-12m", "internet-subscriptions", "broadband-penetration"]);
  if (config) {
    for (const id of config.national) {
      if (shown.has(id)) continue;
      const f = national(id);
      if (f) sector.push(fact(describe(f, `${f.indicator.short.toLowerCase()} (out of ${f.indicator.denominator.replace(/\.$/, "").toLowerCase()})`), f));
    }
    if (config.wanted.length) sector.push(gap(`Not yet held for ${industryName.toLowerCase()}: ${list(config.wanted.map((w) => w.charAt(0).toLowerCase() + w.slice(1)))}.`));
  } else {
    sector.push(gap("We have no sector configuration for this industry yet. The digital access indicators above apply to most consumer products."));
  }

  // 7. Regional comparison
  const regional: ReportItem[] = [];
  for (const id of config?.zone ?? []) {
    const z = zoneSeries(id);
    if (!z) continue;
    for (const f of z.figures) regional.push(fact(describe(f, `${f.indicator.short.toLowerCase()} (out of ${f.indicator.denominator.replace(/\.$/, "").toLowerCase()})`), f));
    const nat = national(id);
    if (nat) regional.push(fact(describe(nat, `${nat.indicator.short.toLowerCase()} nationally, for comparison`), nat));
    if (z.missing.length) regional.push(gap(`Not available for ${list(z.missing.map((m) => getRegion(m)?.name ?? m))}: the figure is not published in a form we could read reliably, so we do not compare all three regions on it.`));
  }
  for (const id of config?.state ?? []) {
    const figs = states.map((s) => figure(id, "state", s.slug)).filter((f): f is Figure => f !== null);
    if (!figs.length) continue;
    const ind = figs[0].indicator;
    regional.push(
      fact(
        `${ind.label} (out of ${ind.denominator.replace(/\.$/, "").toLowerCase()}), ${input.preferredAreas.length ? "in the states you are considering" : "across northern states"}: ${figs.map((f) => `${displayName(getState(f.observation.geo.id)!).replace("Federal Capital Territory", "FCT")} ${formatValue(f)}`).join(", ")}.`,
        figs[0],
      ),
    );
  }
  if (!regional.length) regional.push(gap(`We do not yet hold regional or state figures for ${industryName.toLowerCase()}. Your market assessment would collect them in the field.`));

  // 9. States
  const { picks, ranked, basis } = pickStates(input);
  const statesSection: ReportItem[] = [];
  if (ranked && picks.length) {
    for (const [i, p] of picks.entries()) statesSection.push(recommend(`Priority ${i + 1}: ${p.name}.`), ...p.reasons);
    statesSection.push(
      assume(
        `Order based on ${basis}. Sector evidence counts ${PICK_WEIGHTS.evidence * 100}%, closeness to where you operate ${PICK_WEIGHTS.proximity * 100}% and your stated preference ${PICK_WEIGHTS.preference * 100}%. Higher sector values are treated as more existing behaviour to build on; an under-served state can be the better opportunity if you can afford to build the market. This is a way to start a conversation, not a forecast of demand.`,
      ),
    );
  } else {
    statesSection.push(gap(`We cannot rank states for ${industryName.toLowerCase()} from published data alone, and you have not named current locations or preferred states. Tell us where you operate today or which states interest you, or ask us for a field assessment.`));
  }

  // 11. Connectly
  const help = connectlyHelp(input);

  const sections: ReportSection[] = [
    { id: "1", title: "Potential customer segments", items: segments },
    { id: "2", title: "Relevant population estimates", items: population },
    { id: "3", title: "Phone ownership", items: phones },
    { id: "4", title: "Smartphone access", items: smartphones },
    { id: "5", title: "Internet access and adoption", items: internet },
    { id: "6", title: `Indicators for ${industryName.toLowerCase()}`, items: sector },
    { id: "7", title: "Regional comparison", intro: `Scope: ${scope}.`, items: regional },
    { id: "8", title: "Potential adoption barriers", items: barriers(input, signals) },
    { id: "9", title: "States worth investigating", items: statesSection },
    { id: "10", title: "Suggested acquisition channels", items: channels(input, signals) },
    { id: "11", title: "How Connectly can help", items: help },
  ];

  return {
    generatedAt: now.toISOString(),
    company: input.companyName,
    product: input.productName,
    industry: industryName,
    signals: signalList.map((s) => s.label),
    aiSummary,
    sections,
    methodology: [
      "Every figure comes from Connectly’s evidence register and shows its source, period, coverage, what it measures and who it is out of. Figures that do not meet our data standard are not shown.",
      "National figures describe Nigeria as a whole and are not used as regional or state estimates.",
      "We do not calculate potential customers. Population figures are national projections, shown for scale only.",
      "SIM subscriptions, phone ownership, smartphone ownership and internet use are reported separately because they measure different things.",
      `States are ranked only on an indicator that every candidate state has from the same source, combined with closeness to where you operate and your stated preferences (weights ${PICK_WEIGHTS.evidence}, ${PICK_WEIGHTS.proximity}, ${PICK_WEIGHTS.preference}). Shared borders come from GRID3 state boundaries.`,
      "Segments, barriers and channels come from rules based on your sector, customers, requirements and keywords in your description. They are assumptions to test.",
      aiSummary ? "The AI-generated line restates your own description. It was checked to contain no figures and is not used anywhere else." : "No AI was used for this report.",
      `Objectives considered: ${list(input.objectives.map((o) => labelOf(OBJECTIVES, o).toLowerCase()))}.`,
    ],
  };
}

export const ALL_AGE_BANDS = AGE_BANDS;
