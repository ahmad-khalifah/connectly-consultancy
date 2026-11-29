import Link from "next/link";

import { StatCard } from "@/components/evidence/Evidence";
import { AssessmentPreview } from "@/components/home/AssessmentPreview";
import { ButtonLink, Container, ContactBand, Section, SectionHeading } from "@/components/ui/primitives";
import { CASE_STUDIES } from "@/content/case-studies";
import { CAPABILITIES, COMPANY, HOW_IT_WORKS, SEGMENTS, TEAM } from "@/content/company";
import { INDUSTRIES } from "@/content/industries";
import { figure, national, type Figure } from "@/lib/evidence";

export default function Home() {
  const caseStudy = CASE_STUDIES.find((c) => c.published);
  const founders = TEAM.filter((m) => m.group === "founders");
  const opportunity = [national("mobile-subscriptions"), national("women-own-mobile"), national("women-own-smartphone"), figure("adults-financially-excluded", "zone", "north-west")].filter(
    (f): f is Figure => f !== null,
  );

  return (
    <>
      {/* Hero */}
      <section className="overflow-hidden border-b border-line">
        <Container className="grid items-center gap-14 py-16 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:py-24">
          <div>
            <h1 className="max-w-xl text-[2.75rem] font-semibold leading-[1.02] tracking-tight text-ink sm:text-[3.75rem]">{COMPANY.headline}</h1>
            <p className="mt-6 max-w-lg text-lg text-muted sm:text-xl">{COMPANY.intro}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/market-opportunities">Explore market opportunities</ButtonLink>
              <ButtonLink href="/contact" variant="secondary">
                Talk to our team
              </ButtonLink>
            </div>
            <p className="mt-8 max-w-md text-sm text-muted">For founders, CEOs and growth teams taking a product into the North West, North East and North Central.</p>
          </div>
          <AssessmentPreview />
        </Container>
      </section>

      {/* A. Commercial opportunity */}
      <Section labelledBy="opportunity">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.8fr]">
          <div>
            <SectionHeading
              id="opportunity"
              title="Connected, but under-served"
              intro="Most households have a phone, but far fewer people have a smartphone or a bank account. That gap is where products win or fail. Every figure here is sourced, and you can open its definition."
            />
            <ButtonLink href="/market-opportunities" variant="secondary" className="mt-8">
              Compare regions by sector
            </ButtonLink>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {opportunity.map((f) => (
              <StatCard key={`${f.indicator.id}-${f.observation.geo.id}`} f={f} />
            ))}
          </div>
        </div>
      </Section>

      {/* B. Customer segments */}
      <Section tone="mist" labelledBy="segments">
        <SectionHeading id="segments" title="Customers you can reach" intro="Who companies come to us to reach. We help you decide which group to start with, and how to reach them." />
        <ul className="mt-12 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {SEGMENTS.map((s) => (
            <li key={s.name} className="bg-paper p-6">
              <h3 className="text-lg font-semibold">{s.name}</h3>
              <p className="mt-2 text-sm text-muted">{s.detail}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* C. Capabilities */}
      <Section tone="pine" labelledBy="capabilities">
        <SectionHeading id="capabilities" light title="From insight to customers" intro="Three capabilities, used on their own or together, so research turns directly into acquisition." />
        <div className="mt-12 grid gap-px overflow-hidden rounded-xl bg-cream/15 lg:grid-cols-3">
          {CAPABILITIES.map((c) => (
            <article key={c.slug} className="flex flex-col bg-brand-deep p-7 sm:p-8">
              <h3 className="text-2xl font-semibold text-cream">{c.name}</h3>
              <p className="mt-3 text-cream/80">{c.oneLine}</p>
              <ul className="mt-6 space-y-2 border-t border-cream/15 pt-5 text-sm text-cream/90">
                {c.services.map((s) => (
                  <li key={s.name}>{s.name}</li>
                ))}
              </ul>
              <Link href={`/solutions#${c.slug}`} className="mt-auto pt-8 text-sm font-semibold text-accent-light underline-offset-4 hover:underline">
                More on {c.name.toLowerCase()}
              </Link>
            </article>
          ))}
        </div>
      </Section>

      {/* D. Industries */}
      <Section labelledBy="industries">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading id="industries" title="Industries we support" intro="Each sector page shows the customer and market data that matter for that sector, and the questions to answer before entry." />
          <ButtonLink href="/industries" variant="secondary">
            All industries
          </ButtonLink>
        </div>
        <ul className="mt-10 flex flex-wrap gap-3">
          {INDUSTRIES.map((i) => (
            <li key={i.slug}>
              <Link href={`/industries/${i.slug}`} className="inline-block rounded-full border border-line px-5 py-2.5 font-medium transition-colors hover:border-brand hover:bg-brand hover:text-white">
                {i.name}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* E. How we help */}
      <Section tone="mist" labelledBy="how">
        <SectionHeading id="how" title="How we help companies expand" />
        <ol className="mt-12 grid gap-6 md:grid-cols-5">
          {HOW_IT_WORKS.map((step, i) => (
            <li key={step.title} className="relative rounded-xl bg-paper p-6">
              <span className="tabular font-display text-3xl font-semibold text-accent">{i + 1}</span>
              <h3 className="mt-3 text-lg font-semibold leading-snug">{step.title}</h3>
              <p className="mt-2 text-sm text-muted">{step.detail}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* F. Experience */}
      {caseStudy && (
        <Section labelledBy="experience">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.2fr]">
            <SectionHeading id="experience" title="Experience on the ground" intro="Market access is won in the field: recruiting the people a business depends on, in a market where it has no network yet." />
            <article className="rounded-xl border border-line p-7 sm:p-9">
              <p className="text-sm font-medium text-accent-ink">Mobility and transportation</p>
              <h3 className="mt-2 text-2xl font-semibold">{caseStudy.title}</h3>
              <p className="mt-4 text-muted">{caseStudy.summary}</p>
              <ButtonLink href="/about#experience" variant="secondary" className="mt-7">
                Read about the work
              </ButtonLink>
            </article>
          </div>
        </Section>
      )}

      {/* G. Founding team */}
      <Section tone="mist" labelledBy="team">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading id="team" title="Founding team" intro="Technology, operations and marketing leadership, with heads of AI and data, market intelligence, and growth." />
          <ButtonLink href="/about#team" variant="secondary">
            Meet the team
          </ButtonLink>
        </div>
        <ul className="mt-10 grid gap-6 sm:grid-cols-3">
          {founders.map((m) => (
            <li key={m.slug} className="rounded-xl bg-paper p-6">
              <span aria-hidden className="grid h-14 w-14 place-items-center rounded-full bg-brand font-display text-lg font-semibold text-cream">
                {m.name
                  .split(" ")
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join("")}
              </span>
              <p className="mt-4 text-lg font-semibold">{m.name}</p>
              <p className="text-sm text-muted">{m.title}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* H. Contact */}
      <ContactBand />
    </>
  );
}
