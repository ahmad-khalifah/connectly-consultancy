import Link from "next/link";

import { Flywheel, IntelligenceCard, RequestForm, RetentionIllustration } from "@/components/home/HomeWidgets";
import { NorthMap } from "@/components/home/NorthMap";
import { Container } from "@/components/ui/primitives";
import { CASE_STUDIES } from "@/content/case-studies";
import { QUALITY_PRINCIPLE } from "@/content/company";
import { intelligencePlaces, mapLayer } from "@/lib/home-data";
import { ASSESSMENT_PATH } from "@/lib/site";

const ONE_LINER = "Connectly Intelligence shows companies where their customers are in Northern Nigeria, and our teams turn those people into active users.";

const CONTRAST = [
  {
    problem: ["Missing data", "Few reliable figures exist for northern states and towns, so expansion plans rest on guesses."],
    standard: ["Evidence with its confidence shown", "Every figure carries its source, year and coverage. Gaps are named, not filled."],
  },
  {
    problem: ["No local network", "Products need agents, merchants, partners and trust in each community. That takes years from Lagos."],
    standard: ["Teams on the ground", "We recruit, onboard and support the people your product depends on, in the towns where they live."],
  },
  {
    problem: ["Dead sign-ups", "Field campaigns bring sign-ups who never use the product again, and that is hard to see from head office."],
    standard: ["Measured by active use", "We count people who make a first real payment, order, lesson or trip, and who are still using it weeks later."],
  },
];

const ENTRY_STEPS = [
  { city: "Pilot city", detail: "One city where the evidence and your product fit best. Success measures agreed before launch." },
  { city: "Next city on the corridor", detail: "Expand along trade and transport routes where partners and customers already connect." },
  { city: "Next region", detail: "Move only when the pilot shows people keep using the product." },
];

const VETTING = ["Reach: do they already serve your customers?", "Track record: references from people they work with", "Fit: incentives that reward active use, not sign-ups", "Reporting: can they share verified results?"];

const ADOPTION = [
  ["Signed up", "The start, not the result. Each sign-up is checked."],
  ["First real use", "A first payment, order, lesson, ride or visit."],
  ["Still using it", "Using it again weeks later. This is what we report."],
];

function SectionLabel({ n, children, light = false }: { n?: string; children?: React.ReactNode; light?: boolean }) {
  return (
    <p className={`text-sm font-semibold ${light ? "text-accent-light" : "text-accent-ink"}`}>
      {n && <span className="mono mr-3 text-xs">{n}</span>}
      {children}
    </p>
  );
}

export default function Home() {
  const { values, meta } = mapLayer();
  const places = intelligencePlaces();
  const caseStudy = CASE_STUDIES.find((c) => c.published);

  return (
    <>
      {/* Hero */}
      <section className="overflow-hidden bg-brand-deep text-cream">
        <Container className="grid items-center gap-10 pb-14 pt-10 sm:pt-14 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14 lg:pb-20 lg:pt-20">
          <div>
            <h1 className="text-[2.5rem] font-bold leading-[1.02] tracking-[-0.03em] sm:text-[3.5rem] lg:text-[3.9rem]">
              Most tech stops at Lagos. Your next active users are in the North
            </h1>
            <p className="mt-6 max-w-xl text-lg text-cream/75">{ONE_LINER}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={ASSESSMENT_PATH} className="whitespace-nowrap rounded-md bg-accent px-5 py-3.5 text-center font-semibold text-brand-deep transition-colors hover:bg-accent-light">
                Request market assessment
              </Link>
              <a href="#early-access" className="whitespace-nowrap rounded-md border border-cream px-5 py-3.5 text-center font-semibold text-cream transition-colors hover:bg-cream/10">
                Join dashboard early access
              </a>
            </div>
          </div>
          <NorthMap values={values} meta={meta} />
        </Container>
      </section>

      {/* Problem vs standard */}
      <section aria-labelledby="standard" className="bg-mist py-16 sm:py-24">
        <Container>
          <SectionLabel>Why Southern tech stalls in the North</SectionLabel>
          <h2 id="standard" className="mt-3 max-w-3xl text-3xl sm:text-[2.6rem]">
            Three reasons expansion fails, and the standard we hold instead
          </h2>
          <div className="mt-12 border-t border-ink/20">
            <div className="hidden grid-cols-2 gap-10 py-3 md:grid">
              <p className="text-sm font-semibold text-muted">The problem</p>
              <p className="text-sm font-semibold text-accent-ink">The Connectly standard</p>
            </div>
            {CONTRAST.map((c) => (
              <div key={c.problem[0]} className="grid gap-4 border-b border-ink/20 py-7 md:grid-cols-2 md:gap-10">
                <div>
                  <p className="text-xs font-semibold text-muted md:hidden">The problem</p>
                  <h3 className="mt-1 text-xl text-ink/70 md:mt-0">{c.problem[0]}</h3>
                  <p className="mt-1.5 text-muted">{c.problem[1]}</p>
                </div>
                <div className="border-l-2 border-ink/40 pl-4 md:pl-6">
                  <p className="text-xs font-semibold text-accent-ink md:hidden">The Connectly standard</p>
                  <h3 className="mt-1 text-xl md:mt-0">{c.standard[0]}</h3>
                  <p className="mt-1.5 text-ink/85">{c.standard[1]}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Pillar 01: Intelligence */}
      <section id="intelligence" aria-labelledby="p1" className="scroll-mt-16 bg-paper py-16 sm:py-24">
        <Container className="grid items-start gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionLabel n="01">How Connectly works</SectionLabel>
            <h2 id="p1" className="mt-3 text-3xl sm:text-[2.6rem]">
              Connectly Intelligence
            </h2>
            <p className="mt-4 text-lg text-muted">
              Published data and data our teams collect on the ground, in one place. Each figure shows its source and how far you can trust it. Where nothing reliable exists, we say so.
            </p>
            <ul className="mt-6 space-y-2 text-ink/85">
              <li>Survey and official figures, with year and coverage</li>
              <li>Field data from every campaign, with consent and location</li>
              <li>Gaps flagged, and filled by collecting real data</li>
            </ul>
            <Link href="/platform" className="mt-7 inline-block font-semibold text-accent-ink underline underline-offset-4">
              How Connectly Intelligence works
            </Link>
          </div>
          <IntelligenceCard places={places} />
        </Container>
      </section>

      {/* Pillar 02: Market entry */}
      <section aria-labelledby="p2" className="bg-mist py-16 sm:py-24">
        <Container className="grid items-start gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionLabel n="02" />
            <h2 id="p2" className="mt-3 text-3xl sm:text-[2.6rem]">
              Market entry
            </h2>
            <p className="mt-4 text-lg text-muted">
              We vet local partners, choose distribution routes and sequence your launch city by city, so you grow from evidence rather than everywhere at once.
            </p>
          </div>
          <div className="grid gap-4">
            <div className="rounded-xl border border-line bg-paper p-5 sm:p-6">
              <p className="text-sm font-semibold">Launch sequence, an example</p>
              <ol className="mt-4 grid gap-4 sm:grid-cols-3 sm:gap-3">
                {ENTRY_STEPS.map((s, i) => (
                  <li key={s.city} className="relative sm:pt-7">
                    <span aria-hidden className="absolute left-0 right-0 top-2 hidden h-px bg-ink/20 sm:block" />
                    <span aria-hidden className={`absolute left-0 top-0 hidden h-4 w-4 rounded-full border-2 sm:block ${i === 0 ? "border-ink bg-ink" : "border-ink bg-paper"}`} />
                    <p className="text-xs text-muted">Stage {i + 1}</p>
                    <p className="mt-1 font-display text-lg font-bold">{s.city}</p>
                    <p className="mt-1 text-sm text-muted">{s.detail}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-xl border border-line bg-paper p-5 sm:p-6">
              <p className="text-sm font-semibold">Partner vetting</p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {VETTING.map((v) => (
                  <li key={v} className="flex gap-2.5 text-sm">
                    <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-sm bg-ink" />
                    {v}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      {/* Pillar 03: Customer adoption */}
      <section aria-labelledby="p3" className="bg-paper py-16 sm:py-24">
        <Container>
          <SectionLabel n="03" />
          <h2 id="p3" className="mt-3 text-3xl sm:text-[2.6rem]">
            Customer adoption
          </h2>
          <figure className="mt-10 border-y border-line py-10 sm:py-14">
            <blockquote>
              <p className="max-w-4xl font-display text-[2rem] font-bold leading-[1.05] tracking-[-0.03em] sm:text-[3.25rem]">{QUALITY_PRINCIPLE.title}</p>
              <p className="mt-5 max-w-3xl text-xl leading-snug text-muted sm:text-2xl">
                <span className="font-semibold text-ink tabular">200</span> engaged paying customers is a stronger signal than <span className="tabular">2,000</span> sign-ups who never
                return
              </p>
            </blockquote>
            <figcaption className="mt-5 text-sm font-semibold text-accent-ink">Our key principle</figcaption>
          </figure>
        </Container>
        <Container className="mt-12 grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="text-lg text-muted">Sign-ups are easy to buy and easy to fake. We measure success by people who keep using your product, and follow up with those who stop.</p>
            <ol className="mt-7 space-y-3">
              {ADOPTION.map(([t, d], i) => (
                <li key={t} className={`rounded-lg border p-4 ${i === 2 ? "border-brand bg-brand text-cream" : "border-line"}`}>
                  <p className={`text-xs ${i === 2 ? "text-cream/75" : "text-muted"}`}>Stage {i + 1}</p>
                  <p className="font-display text-lg font-bold">{t}</p>
                  <p className={`text-sm ${i === 2 ? "text-cream/80" : "text-muted"}`}>{d}</p>
                </li>
              ))}
            </ol>
          </div>
          <RetentionIllustration />
        </Container>
      </section>

      {/* Field proof */}
      {caseStudy && (
        <section id="field-ops" aria-labelledby="field" className="scroll-mt-16 bg-brand py-16 text-cream sm:py-24">
          <Container>
            <SectionLabel light>Field proof</SectionLabel>
            <h2 id="field" className="mt-3 max-w-3xl text-3xl sm:text-[2.6rem]">
              Keke driver recruitment, on the ground
            </h2>
            <article className="mt-10 grid gap-8 rounded-xl bg-brand-deep p-6 sm:p-9 lg:grid-cols-2 lg:gap-12">
              <div>
                <p className="text-sm text-accent-light">Mobility, {caseStudy.client.charAt(0).toLowerCase() + caseStudy.client.slice(1)}</p>
                <h3 className="mt-2 text-2xl">{caseStudy.title}</h3>
                <p className="mt-4 text-cream/75">{caseStudy.challenge}</p>
                <p className="mt-6 text-sm font-semibold text-cream">Results</p>
                <p className="mt-1 text-sm text-cream/75">Not published yet. We show figures only once the client agrees and we can evidence them.</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-cream">What we did</p>
                <ol className="mt-3 space-y-4">
                  {caseStudy.work.map((w, i) => {
                    const [head, ...rest] = w.split(": ");
                    return (
                      <li key={w} className="grid grid-cols-[2rem_1fr] gap-2">
                        <span className="mono pt-1 text-xs text-accent-light">{String(i + 1).padStart(2, "0")}</span>
                        <span>
                          <span className="block font-semibold">{head}</span>
                          {rest.length > 0 && (
                            <span className="block text-sm text-cream/75">
                              {rest.join(": ").charAt(0).toUpperCase() + rest.join(": ").slice(1)}
                            </span>
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ol>
                <p className="mt-7 text-sm font-semibold text-cream">Our method from here</p>
                <p className="mt-2 text-sm text-cream/80">
                  Recruit, onboard, then follow up until each driver or customer is active. What we learn in the field is recorded with consent and fed into Connectly Intelligence.
                </p>
              </div>
            </article>
            <Link href="/about#experience" className="mt-6 inline-block font-semibold text-accent-light underline underline-offset-4">
              Read the full case study
            </Link>
          </Container>
        </section>
      )}

      {/* Flywheel */}
      <section aria-labelledby="flywheel" className="bg-mist py-16 sm:py-24">
        <Container>
          <SectionLabel>Why it matters to investors</SectionLabel>
          <h2 id="flywheel" className="mt-3 max-w-3xl text-3xl sm:text-[2.6rem]">
            Every campaign makes the next one better aimed
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            A consultancy starts from zero with each client. Connectly keeps the verified ground data from every campaign, so the platform and the field network become more valuable over time.
          </p>
          <div className="mt-12">
            <Flywheel />
          </div>
        </Container>
      </section>

      {/* Status and request */}
      <section id="request" aria-labelledby="request-title" className="scroll-mt-16 bg-brand-deep py-16 text-cream sm:py-24">
        <span id="early-access" className="block scroll-mt-16" />
        <Container className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <SectionLabel light>Start here</SectionLabel>
            <h2 id="request-title" className="mt-3 text-3xl sm:text-[2.6rem]">
              Find out where your users are
            </h2>
            <p className="mt-4 text-lg text-cream/75">Request a market assessment, or join early access to the field data tools and client dashboard.</p>
            <ul className="mt-8 space-y-3">
              <li className="rounded-lg border border-accent-light/50 p-4">
                <p className="mono flex items-center gap-2 text-xs text-accent-light">
                  <span aria-hidden className="h-2 w-2 rounded-full bg-accent-light" /> Live
                </p>
                <p className="mt-1 font-semibold">Regional data and Market Opportunity Assessment</p>
                <Link href={ASSESSMENT_PATH} className="mt-1 inline-block text-sm text-cream/80 underline underline-offset-4">
                  Try the self-serve assessment now
                </Link>
              </li>
              <li className="rounded-lg border border-cream/20 p-4">
                <p className="mono flex items-center gap-2 text-xs text-cream/80">
                  <span aria-hidden className="h-2 w-2 rounded-full border border-cream/80" /> Early access
                </p>
                <p className="mt-1 font-semibold">Field data tools and client dashboard</p>
                <p className="mt-1 text-sm text-cream/75">In development. Early users shape what we build first.</p>
              </li>
            </ul>
          </div>
          <RequestForm />
        </Container>
      </section>
    </>
  );
}
