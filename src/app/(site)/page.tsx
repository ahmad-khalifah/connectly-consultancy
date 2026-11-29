import Link from "next/link";

import { RegionLedger } from "@/components/data/RegionLedger";
import { NorthMap, RegionLegend } from "@/components/maps/NorthMap";
import { ButtonLink, Container, ContactBand, Section, SectionHeading } from "@/components/ui/primitives";
import { CASE_STUDIES } from "@/content/case-studies";
import { CAPABILITIES, COMPANY, HOW_IT_WORKS, TEAM } from "@/content/company";
import { INDUSTRIES } from "@/content/industries";
import { REGIONS, statesInRegion } from "@/data/geography";

export default function Home() {
  const caseStudy = CASE_STUDIES.find((c) => c.published);
  return (
    <>
      {/* Hero */}
      <section className="overflow-hidden border-b border-line bg-paper">
        <Container className="grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1fr_1.1fr] lg:gap-6 lg:py-24">
          <div className="max-w-xl">
            <h1 className="text-[2.6rem] font-semibold leading-[1.05] text-ink sm:text-6xl">{COMPANY.headline}</h1>
            <p className="mt-6 text-lg text-muted sm:text-xl">{COMPANY.intro}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/market-opportunity-explorer">Explore market opportunities</ButtonLink>
              <ButtonLink href="/contact" variant="secondary">
                Discuss your expansion
              </ButtonLink>
            </div>
          </div>
          <figure className="relative">
            <NorthMap animate className="h-auto w-full" title="Northern Nigeria: 19 states and the FCT in three regions. Select a state to open its market profile." />
            <figcaption className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <RegionLegend />
              <span className="text-sm text-muted">Select a state to see its profile</span>
            </figcaption>
          </figure>
        </Container>
      </section>

      {/* A. Market opportunity */}
      <Section labelledBy="opportunity">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <SectionHeading
              id="opportunity"
              title="A large market, described carefully"
              intro="Northern Nigeria covers three regions, 19 states and the Federal Capital Territory. Every figure we show carries its source and how far it can be trusted, and where reliable data does not exist we say so."
            />
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/markets/dashboard" variant="secondary">
                Open the intelligence dashboard
              </ButtonLink>
            </div>
          </div>
          <RegionLedger />
        </div>
      </Section>

      {/* B. Capabilities */}
      <Section tone="pine" labelledBy="capabilities">
        <SectionHeading
          id="capabilities"
          light
          title="Three capabilities, one expansion partner"
          intro="We combine market intelligence, regional knowledge, technology, local networks and operational execution, so research leads straight into action."
        />
        <div className="mt-14 grid gap-px overflow-hidden rounded-lg bg-cream/15 lg:grid-cols-3">
          {CAPABILITIES.map((c) => (
            <article key={c.slug} className="flex flex-col bg-brand-deep p-7 sm:p-8">
              <h3 className="text-2xl font-semibold text-cream">{c.name}</h3>
              <p className="mt-2 font-display text-lg text-accent-light">{c.oneLine}</p>
              <p className="mt-4 text-cream/75">{c.description}</p>
              <ul className="mt-6 space-y-2 border-t border-cream/15 pt-5 text-sm text-cream/90">
                {c.services.map((s) => (
                  <li key={s.name}>{s.name}</li>
                ))}
              </ul>
              <Link href={`/solutions#${c.slug}`} className="mt-auto pt-8 text-sm font-semibold text-accent-light underline-offset-4 hover:underline">
                How {c.name.replace("Connectly ", "")} works
              </Link>
            </article>
          ))}
        </div>
      </Section>

      {/* C. Industries */}
      <Section labelledBy="industries">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading id="industries" title="Sectors we support" intro="Each sector meets the market differently. These are the questions we help companies answer before and during entry." />
          <ButtonLink href="/industries" variant="secondary">
            All industries
          </ButtonLink>
        </div>
        <ul className="mt-12 grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
          {INDUSTRIES.map((i) => (
            <li key={i.slug} className="border-b border-line sm:[&:nth-child(odd)]:border-r lg:[&:nth-child(odd)]:border-r-0 lg:[&:not(:nth-child(3n))]:border-r">
              <Link href={`/industries/${i.slug}`} className="group block h-full p-6 hover:bg-mist">
                <h3 className="text-xl font-semibold group-hover:text-brand">{i.name}</h3>
                <p className="mt-2 text-sm text-muted">{i.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* D. Coverage */}
      <Section tone="mist" labelledBy="coverage">
        <SectionHeading id="coverage" title="Coverage across the north" intro="Explore each region and state: sourced indicators, shared borders and the data gaps still to fill." />
        <div className="mt-12 grid gap-10 lg:grid-cols-3">
          {REGIONS.map((r) => (
            <div key={r.slug}>
              <div className="flex items-center gap-3">
                <span aria-hidden className="h-6 w-1.5 rounded-full" style={{ background: `var(--color-${r.short.toLowerCase()})` }} />
                <h3 className="text-2xl font-semibold">{r.name}</h3>
              </div>
              <p className="mt-3 text-sm text-muted">{r.summary}</p>
              <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2">
                {statesInRegion(r.slug).map((s) => (
                  <li key={s.slug}>
                    <Link href={`/markets/${s.slug}`} className="text-ink underline decoration-line underline-offset-4 hover:text-brand hover:decoration-brand">
                      {s.isFct ? "FCT" : s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      {/* E. How it works */}
      <Section labelledBy="how">
        <SectionHeading id="how" title="How Connectly works" intro="From first question to first customers, in six steps." />
        <ol className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {HOW_IT_WORKS.map((step, i) => (
            <li key={step.title} className="border-t-2 border-brand pt-5">
              <span className="tabular font-display text-sm font-semibold text-brand">Step {i + 1}</span>
              <h3 className="mt-2 text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 text-muted">{step.detail}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* F. Case study */}
      {caseStudy && (
        <Section tone="mist" labelledBy="experience">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-start">
            <SectionHeading id="experience" title="Practical experience on the ground" intro="Market access is won in the field. Here is an example of the work." />
            <article className="rounded-lg border border-line bg-paper p-7 sm:p-9">
              <p className="text-sm font-medium text-accent-ink">Mobility and transportation</p>
              <h3 className="mt-2 text-2xl font-semibold">{caseStudy.title}</h3>
              <p className="mt-4 text-muted">{caseStudy.summary}</p>
              <ButtonLink href={`/case-studies/${caseStudy.slug}`} variant="secondary" className="mt-7">
                Read the case study
              </ButtonLink>
            </article>
          </div>
        </Section>
      )}

      {/* G. Team */}
      <Section labelledBy="team">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading id="team" title="The people behind Connectly" intro="A team that combines technology, data, operations and growth." />
          <ButtonLink href="/team" variant="secondary">
            Meet the team
          </ButtonLink>
        </div>
        <ul className="mt-12 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {TEAM.map((m) => (
            <li key={m.slug} className="flex items-center gap-4">
              <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-soft font-display text-sm font-semibold text-brand">
                {m.name
                  .split(" ")
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join("")}
              </span>
              <span>
                <span className="block font-semibold">{m.name}</span>
                <span className="block text-sm text-muted">{m.title}</span>
              </span>
            </li>
          ))}
        </ul>
      </Section>

      {/* H. Contact */}
      <ContactBand />
    </>
  );
}
