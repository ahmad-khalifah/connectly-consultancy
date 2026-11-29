import type { Metadata } from "next";

import { RegionalComparison } from "@/components/evidence/RegionalComparison";
import { ButtonLink, ContactBand, PageHeader, Section, SectionHeading } from "@/components/ui/primitives";
import { SOURCES } from "@/data/evidence/sources";
import { INDUSTRIES } from "@/content/industries";
import { VERIFICATION_LABEL, VERIFICATION_TEXT } from "@/lib/evidence";
import { ASSESSMENT_PATH } from "@/lib/site";

export const metadata: Metadata = {
  title: "Market Opportunities",
  description: "Compare the North West, North East and North Central by sector: digital access, financial inclusion, health service use and more, from sourced data. Then run a market opportunity assessment for your product.",
  alternates: { canonical: "/market-opportunities" },
};

const STANDARD = [
  "A figure is shown only with its source, publication date, reference period, geographic coverage, definition and population.",
  "National figures are never shown as regional or state figures, and regional figures are never estimated by spreading national ones.",
  "Phone ownership, smartphone ownership, SIM subscriptions, internet subscriptions and internet use are separate indicators and are never swapped.",
  "Where a figure is not published for a place, the place is left out and named. We do not show zeros, blanks or estimates in its place, and we do not rank places unless all of them have comparable data.",
  "Census counts are not used as current population. Population is shown only as a labelled official projection, and never as a number of customers.",
  "Figures read by automated tools are labelled as awaiting a manual check until a person has checked them.",
];

export default async function MarketOpportunitiesPage({ searchParams }: PageProps<"/market-opportunities">) {
  const sp = await searchParams;
  const sector = typeof sp.sector === "string" && INDUSTRIES.some((i) => i.slug === sp.sector) ? sp.sector : "fintech";
  return (
    <>
      <PageHeader
        title="Market opportunities in Northern Nigeria"
        intro="Choose your sector to see the customer, digital access and financial indicators that matter to it, compared across the North West, North East and North Central where the data allows. Then run an assessment for your own product."
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href={ASSESSMENT_PATH}>Run a market opportunity assessment</ButtonLink>
          <ButtonLink href="/contact" variant="secondary">
            Talk to our team
          </ButtonLink>
        </div>
      </PageHeader>

      <Section tone="mist" labelledBy="compare">
        <h2 id="compare" className="sr-only">
          Compare regions by sector
        </h2>
        <RegionalComparison key={sector} initialSector={sector} />
      </Section>

      <Section tone="pine" labelledBy="assessment-cta">
        <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 id="assessment-cta" className="text-3xl font-semibold text-cream sm:text-4xl">
              See what this means for your product
            </h2>
            <p className="mt-4 max-w-xl text-lg text-cream/80">
              The Market Opportunity Assessment takes your product, customers, smartphone and internet requirements and target states, and returns customer segments, the relevant evidence, adoption barriers, states worth investigating and acquisition channels, with every assumption stated.
            </p>
          </div>
          <div className="lg:text-right">
            <ButtonLink href={ASSESSMENT_PATH} variant="accent">
              Start the assessment
            </ButtonLink>
          </div>
        </div>
      </Section>

      <Section id="sources" labelledBy="sources-h" className="scroll-mt-16">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading id="sources-h" title="Our data standard" intro="Credibility matters more than a full-looking dashboard." />
            <ul className="mt-8 space-y-4">
              {STANDARD.map((s) => (
                <li key={s} className="border-l-2 border-accent pl-4">
                  {s}
                </li>
              ))}
            </ul>
            <h3 className="mt-10 text-lg font-semibold">Verification labels</h3>
            <dl className="mt-3 space-y-2 text-sm">
              {(["verified", "cross-checked", "transcribed", "secondary"] as const).map((k) => (
                <div key={k}>
                  <dt className="font-semibold">{VERIFICATION_LABEL[k]}</dt>
                  <dd className="text-muted">{VERIFICATION_TEXT[k]}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h3 className="text-lg font-semibold">Sources in use</h3>
            <ul className="mt-4 space-y-4">
              {Object.values(SOURCES).map((s) => (
                <li key={s.id} className="rounded-lg border border-line p-4 text-sm">
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-pine underline-offset-2 hover:underline">
                    {s.title}
                  </a>
                  <p className="mt-1 text-muted">
                    {s.publisher}. Published {s.published}.
                  </p>
                  <p className="mt-2 text-muted">{s.accessNote}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>
      <ContactBand />
    </>
  );
}
