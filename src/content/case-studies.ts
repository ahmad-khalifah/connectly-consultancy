// Case studies. Copy `CASE_STUDY_TEMPLATE` for each new engagement.
//
// Rules: name a client only with written permission; publish a figure only if the client
// has agreed to it and Connectly can evidence it. Leave `results` empty rather than guess.

import type { CapabilitySlug } from "./company";

export interface CaseStudy {
  slug: string;
  title: string;
  /** "A tricycle financing company" unless the client agreed to be named. */
  client: string;
  clientNamed: boolean;
  industry: string; // slug from industries.ts
  market: string;
  summary: string;
  challenge: string;
  work: string[];
  capabilities: CapabilitySlug[];
  /** Agreed, evidenced results only. Empty means none are published. */
  results: { label: string; detail: string }[];
  published: boolean;
}

export const CASE_STUDY_TEMPLATE: CaseStudy = {
  slug: "short-url-slug",
  title: "What we helped the client do, in plain words",
  client: "A [sector] company",
  clientNamed: false,
  industry: "fintech",
  market: "Which state or region",
  summary: "One or two sentences for the case study list.",
  challenge: "What stood in the client's way when they entered the market.",
  work: ["What Connectly did, one item per line"],
  capabilities: ["intelligence"],
  results: [],
  published: false,
};

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "tricycle-financing-driver-recruitment",
    title: "Recruiting drivers for a tricycle financing company entering a new market",
    client: "A tricycle financing company",
    clientNamed: false,
    industry: "mobility",
    market: "A market in Northern Nigeria",
    summary:
      "A tricycle financing company entered a Northern Nigerian market with no established driver network. Connectly helped it recruit drivers locally.",
    challenge:
      "A financing business of this kind depends on drivers. The company was entering a market where it had no established driver network, so it needed a way to reach, recruit and support drivers locally.",
    work: [
      "Local market access: helping the company reach people in a market where it had no presence of its own.",
      "Driver recruitment: finding and recruiting drivers for the company's tricycle financing programme.",
      "Operational support: supporting the company's operations on the ground as it started up.",
    ],
    capabilities: ["entry", "acquisition"],
    results: [],
    published: false,
  },
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((c) => c.slug === slug && c.published);
}
