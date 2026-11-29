// Insight articles. Every figure quoted here must also be in data/observations.ts with its
// source. Articles describe method and context; they do not publish new statistics.

export interface Insight {
  slug: string;
  title: string;
  summary: string;
  published: string; // ISO date
  sections: { heading?: string; paragraphs: string[] }[];
}

export const INSIGHTS: Insight[] = [
  {
    slug: "reading-northern-nigeria-data",
    title: "Measured, projected or modelled? Reading data on Northern Nigeria",
    summary:
      "Most figures you will see about the region are not measurements. Knowing which kind of number you have changes how much weight it can carry in an expansion plan.",
    published: "2026-11-29",
    sections: [
      {
        paragraphs: [
          "Expansion decisions often rest on a handful of numbers: how many people live in a state, how many have a phone, how many use a bank. Those numbers arrive with very different levels of certainty, and they are rarely labelled.",
          "On this site every figure carries five things: its source, the date it refers to, the area it covers, what kind of measurement it is, and whether we have checked it. Where we do not have a reliable figure, we say “Data unavailable” instead of filling the gap.",
        ],
      },
      {
        heading: "Four kinds of number",
        paragraphs: [
          "A census count is a measurement of everyone in an area on a given date. Nigeria’s most recent census was held in 2006. Its results are official, but they are also disputed, and they are now two decades old.",
          "A projection carries a census forward using assumptions about births, deaths and migration. The National Bureau of Statistics publishes national projections built on the 2006 base. Projections are useful for scale, but they inherit every weakness of the base and every assumption of the model.",
          "A survey estimate comes from a sample, such as a household or financial-access survey. It is a measurement, but with a margin of error that grows as you look at smaller areas or narrower groups.",
          "A modelled value is calculated from other data, such as satellite imagery and settlement maps, often for areas no survey has reached. It can be very useful at fine scale, but it is a model, and it should be presented as one.",
        ],
      },
      {
        heading: "The mistake to avoid",
        paragraphs: [
          "The most common error is to take a national or state average and treat it as true of every local government area or town. A state figure tells you about the state. It does not tell you about the town you plan to launch in. When local detail matters, it has to come from local data or field research.",
        ],
      },
    ],
  },
  {
    slug: "choosing-a-first-state",
    title: "Choosing a first state: a practical approach",
    summary:
      "There is no single best state to enter. There is a best first state for your product, your customers and the resources you can commit to the launch.",
    published: "2026-11-29",
    sections: [
      {
        paragraphs: [
          "Companies expanding into Northern Nigeria often start by asking which state is the biggest market. A better question is where a first launch is most likely to teach you what you need to know, at a cost you can sustain.",
        ],
      },
      {
        heading: "What we weigh",
        paragraphs: [
          "Customer fit comes first: where are the customers your product is built for, and how do they make buying decisions? Scale matters, but a large population of the wrong customers is not a market.",
          "Reach comes next. A state that borders one you already operate in, or that shares transport routes with it, is usually cheaper to support than a distant one. Shared borders are something we can measure from boundary data.",
          "Then come partners and channels. A launch goes faster where there are associations, institutions or distributors who already serve your customers and are willing to work with you.",
          "Finally, the gaps. If the data you need for a state does not exist, that is not a reason to avoid it, but it is a reason to budget for field research before committing.",
        ],
      },
      {
        heading: "Start small, then decide",
        paragraphs: [
          "We usually recommend a defined pilot in one state or city, with agreed measures of success, before committing to a region-wide roll-out. A pilot replaces assumptions with your own results, which are worth more than any secondary statistic.",
        ],
      },
    ],
  },
  {
    slug: "census-2006-in-2026",
    title: "What the 2006 census can and cannot tell you in 2026",
    summary:
      "The 2006 census remains the only complete state-level count. Here is how to use it without overreaching.",
    published: "2026-11-29",
    sections: [
      {
        paragraphs: [
          "The 2006 Population and Housing Census is the last full count of Nigeria’s population. It recorded 140,431,790 residents. Every official population projection since has been built from it.",
          "Twenty years on, the census is still useful for one thing above all: comparing the relative size of states. It is much weaker as a guide to how many people live in a state today, and weaker still for anything below state level.",
        ],
      },
      {
        heading: "Using it well",
        paragraphs: [
          "Use census figures to rank and compare, and say which year they refer to. Where you need a current figure, use an official projection, label it as a projection, and treat it as an order of magnitude rather than a count.",
          "On our state pages, the census figure sits alongside land area computed from current GRID3 boundaries and the number of local government areas in the Constitution. We do not show a current state population, because we have not yet loaded an official state-level projection we can cite.",
        ],
      },
    ],
  },
];

export function getInsight(slug: string): Insight | undefined {
  return INSIGHTS.find((i) => i.slug === slug);
}
